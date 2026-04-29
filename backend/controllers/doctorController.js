const Doctor = require('../models/Doctor');
const User   = require('../models/User');

// ── @route   GET /api/doctors
// ── @access  All authenticated users
const getAllDoctors = async (req, res) => {
  try {
    const { specialization, name, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (specialization) filter.specialization = { $regex: specialization, $options: 'i' };
    if (name)           filter.name           = { $regex: name, $options: 'i' };

    const skip    = (page - 1) * limit;
    const doctors = await Doctor.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .select('-__v')
      .sort({ name: 1 });

    const total = await Doctor.countDocuments(filter);

    res.status(200).json({
      success: true,
      count:   doctors.length,
      total,
      pages:   Math.ceil(total / limit),
      data:    doctors,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/doctors/:id
// ── @access  All authenticated users
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'email');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   POST /api/doctors
// ── @access  Admin
const createDoctor = async (req, res) => {
  try {
    const {
      name, email, password,
      specialization, qualification, experience,
      contact, consultationFee, department, schedule,
    } = req.body;

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and specialization are required',
      });
    }

    // Create user account for doctor
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, role: 'doctor' });

    const doctor = await Doctor.create({
      user:           user._id,
      name,
      specialization,
      qualification,
      experience,
      contact,
      consultationFee,
      department,
      schedule:       schedule || [],
    });

    res.status(201).json({ success: true, message: 'Doctor created successfully', data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/doctors/:id
// ── @access  Admin, Doctor (own profile)
const updateDoctor = async (req, res) => {
  try {
    let doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Doctor can only update own profile
    if (req.user.role === 'doctor' && doctor.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new:           true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Doctor updated successfully', data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   DELETE /api/doctors/:id
// ── @access  Admin
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Soft-delete by deactivating
    doctor.isActive = false;
    await doctor.save();

    res.status(200).json({ success: true, message: 'Doctor deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/doctors/:id/schedule
// ── @access  Admin, Doctor (own)
const updateSchedule = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    if (req.user.role === 'doctor' && doctor.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    doctor.schedule = req.body.schedule;
    await doctor.save();

    res.status(200).json({ success: true, message: 'Schedule updated successfully', data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/doctors/:id/schedule
// ── @access  All authenticated users
const getDoctorSchedule = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select('name specialization schedule consultationFee');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/doctors/my-profile
// ── @access  Doctor
const getMyProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }
    res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  updateSchedule,
  getDoctorSchedule,
  getMyProfile,
};

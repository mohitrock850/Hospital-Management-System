const Patient = require('../models/Patient');
const User    = require('../models/User');
const { generatePatientId } = require('../utils/generateId');

// ── @route   GET /api/patients
// ── @access  Admin, Receptionist, Doctor
const getAllPatients = async (req, res) => {
  try {
    const { name, bloodGroup, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (name)       filter.name       = { $regex: name, $options: 'i' };
    if (bloodGroup) filter.bloodGroup = bloodGroup;

    const skip     = (page - 1) * limit;
    const patients = await Patient.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Patient.countDocuments(filter);

    res.status(200).json({
      success: true,
      count:   patients.length,
      total,
      pages:   Math.ceil(total / limit),
      data:    patients,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/patients/:id
// ── @access  Admin, Receptionist, Doctor, Patient (own)
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Patient can only view their own record
    if (req.user.role === 'patient' && patient.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   POST /api/patients
// ── @access  Admin, Receptionist
const createPatient = async (req, res) => {
  try {
    const { name, age, gender, contact, email, address, bloodGroup, allergies, emergencyContact } = req.body;

    if (!name || !age || !contact) {
      return res.status(400).json({ success: false, message: 'Name, age, and contact are required' });
    }

    const patientId = generatePatientId();

    const patient = await Patient.create({
      patientId,
      name,
      age,
      gender,
      contact,
      email,
      address,
      bloodGroup,
      allergies,
      emergencyContact,
    });

    res.status(201).json({ success: true, message: 'Patient registered successfully', data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/patients/:id
// ── @access  Admin, Receptionist, Patient (own)
const updatePatient = async (req, res) => {
  try {
    let patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    if (req.user.role === 'patient' && patient.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Prevent patientId from being changed
    delete req.body.patientId;

    patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new:          true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Patient updated successfully', data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   DELETE /api/patients/:id
// ── @access  Admin only
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    await Patient.findByIdAndDelete(req.params.id);

    // Also remove linked User account if exists
    if (patient.user) {
      await User.findByIdAndDelete(patient.user);
    }

    res.status(200).json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/patients/my-profile
// ── @access  Patient
const getMyProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user.id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }
    res.status(200).json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   POST /api/patients/:id/medical-history
// ── @access  Doctor, Admin
const addMedicalHistory = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    patient.medicalHistory.push(req.body);
    await patient.save();

    res.status(200).json({ success: true, message: 'Medical history added', data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getMyProfile,
  addMedicalHistory,
};

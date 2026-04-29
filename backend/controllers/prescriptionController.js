const Prescription = require('../models/Prescription');
const Doctor       = require('../models/Doctor');
const Patient      = require('../models/Patient');
const Appointment  = require('../models/Appointment');

// ── @route   POST /api/prescriptions
// ── @access  Doctor
const createPrescription = async (req, res) => {
  try {
    const {
      patientId, appointmentId, diagnosis,
      symptoms, medicines, labTests, notes, followUpDate,
    } = req.body;

    if (!patientId || !diagnosis) {
      return res.status(400).json({ success: false, message: 'patientId and diagnosis are required' });
    }

    // Get doctor profile
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    // Validate patient
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // If appointmentId provided, verify it belongs to this doctor
    if (appointmentId) {
      const appt = await Appointment.findById(appointmentId);
      if (!appt || appt.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Appointment not found or does not belong to you',
        });
      }

      // Mark appointment as completed
      appt.status = 'completed';
      await appt.save();
    }

    const prescription = await Prescription.create({
      patient:      patientId,
      doctor:       doctor._id,
      appointment:  appointmentId || null,
      diagnosis,
      symptoms:     symptoms    || [],
      medicines:    medicines   || [],
      labTests:     labTests    || [],
      notes,
      followUpDate,
    });

    await prescription.populate([
      { path: 'patient', select: 'name patientId age' },
      { path: 'doctor',  select: 'name specialization' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data:    prescription,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/prescriptions
// ── @access  Admin
const getAllPrescriptions = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const prescriptions = await Prescription.find()
      .populate('patient', 'name patientId')
      .populate('doctor',  'name specialization')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Prescription.countDocuments();

    res.status(200).json({
      success: true,
      count:   prescriptions.length,
      total,
      pages:   Math.ceil(total / limit),
      data:    prescriptions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/prescriptions/:id
// ── @access  Admin, Doctor (own), Patient (own)
const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient',     'name patientId age bloodGroup allergies')
      .populate('doctor',      'name specialization qualification')
      .populate('appointment', 'date time reason');

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    // Access control
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor || prescription.doctor._id.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user.id });
      if (!patient || prescription.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    res.status(200).json({ success: true, data: prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/prescriptions/patient/:patientId
// ── @access  Admin, Doctor, Patient (own)
const getPatientPrescriptions = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Patient can only see own prescriptions
    if (req.user.role === 'patient') {
      const myPatient = await Patient.findOne({ user: req.user.id });
      if (!myPatient || myPatient._id.toString() !== req.params.patientId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const prescriptions = await Prescription.find({ patient: req.params.patientId })
      .populate('doctor',      'name specialization')
      .populate('appointment', 'date time')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count:   prescriptions.length,
      data:    prescriptions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/prescriptions/my-prescriptions
// ── @access  Doctor (own issued), Patient (own received)
const getMyPrescriptions = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      filter.doctor = doctor._id;
    }

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user.id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
      filter.patient = patient._id;
    }

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name patientId age')
      .populate('doctor',  'name specialization')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/prescriptions/:id
// ── @access  Doctor (own)
const updatePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor || prescription.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied – not your prescription' });
    }

    const updated = await Prescription.findByIdAndUpdate(req.params.id, req.body, {
      new:           true,
      runValidators: true,
    }).populate('patient', 'name patientId').populate('doctor', 'name specialization');

    res.status(200).json({ success: true, message: 'Prescription updated', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  getPatientPrescriptions,
  getMyPrescriptions,
  updatePrescription,
};

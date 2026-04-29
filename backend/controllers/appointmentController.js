const Appointment = require('../models/Appointment');
const Doctor      = require('../models/Doctor');
const Patient     = require('../models/Patient');

// ── Helper: convert "HH:MM" to total minutes ─────────────────────────────────
const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// ── Helper: get day name from "YYYY-MM-DD" ───────────────────────────────────
const getDayName = (dateStr) => {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  return days[new Date(dateStr).getDay()];
};

// ── @route   POST /api/appointments/check-availability
// ── @access  All authenticated users
const checkAvailability = async (req, res) => {
  try {
    const { doctorId, date } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const dayName     = getDayName(date);
    const daySchedule = doctor.schedule.find(
      (s) => s.day === dayName && s.isAvailable
    );

    if (!daySchedule) {
      return res.status(200).json({
        success:   true,
        available: false,
        message:   `Dr. ${doctor.name} is not available on ${dayName}`,
        slots:     [],
      });
    }

    // Generate 30-min slots between startTime and endTime
    const start  = toMinutes(daySchedule.startTime);
    const end    = toMinutes(daySchedule.endTime);
    const allSlots = [];
    for (let m = start; m < end; m += 30) {
      const hh = String(Math.floor(m / 60)).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      allSlots.push(`${hh}:${mm}`);
    }

    // Find booked slots for that day
    const bookedAppointments = await Appointment.find({
      doctor: doctorId,
      date,
      status: { $ne: 'cancelled' },
    }).select('time');

    const bookedTimes  = bookedAppointments.map((a) => a.time);
    const freeSlots    = allSlots.filter((slot) => !bookedTimes.includes(slot));

    res.status(200).json({
      success:   true,
      available: freeSlots.length > 0,
      doctor:    { name: doctor.name, specialization: doctor.specialization },
      date,
      day:       dayName,
      slots:     {
        all:    allSlots,
        booked: bookedTimes,
        free:   freeSlots,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   POST /api/appointments
// ── @access  Receptionist, Patient
const createAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, time, reason } = req.body;

    if (!patientId || !doctorId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'patientId, doctorId, date, and time are required',
      });
    }

    // ── Validate patient and doctor exist ─────────────────────────────────────
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // ── Validate appointment date is not in the past ──────────────────────────
    const today         = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDate = new Date(date);
    if (appointmentDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Appointment date cannot be in the past',
      });
    }

    // ── Validate doctor works on this day ─────────────────────────────────────
    const dayName     = getDayName(date);
    const daySchedule = doctor.schedule.find(
      (s) => s.day === dayName && s.isAvailable
    );

    if (!daySchedule) {
      return res.status(400).json({
        success: false,
        message: `Dr. ${doctor.name} is not available on ${dayName}`,
      });
    }

    // ── Validate time is within working hours ────────────────────────────────
    const requestedMin = toMinutes(time);
    const startMin     = toMinutes(daySchedule.startTime);
    const endMin       = toMinutes(daySchedule.endTime);

    if (requestedMin < startMin || requestedMin >= endMin) {
      return res.status(400).json({
        success: false,
        message: `Requested time is outside Dr. ${doctor.name}'s working hours (${daySchedule.startTime} – ${daySchedule.endTime})`,
      });
    }

    // ── Check for double-booking ──────────────────────────────────────────────
    const conflict = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      status: { $ne: 'cancelled' },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `Dr. ${doctor.name} already has an appointment at ${time} on ${date}`,
      });
    }

    // ── Create the appointment ────────────────────────────────────────────────
    const appointment = await Appointment.create({
      patient:  patientId,
      doctor:   doctorId,
      date,
      time,
      reason,
      bookedBy: req.user.id,
      status:   'confirmed',
    });

    await appointment.populate([
      { path: 'patient', select: 'name patientId contact' },
      { path: 'doctor',  select: 'name specialization consultationFee' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data:    appointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/appointments
// ── @access  Admin, Receptionist
const getAllAppointments = async (req, res) => {
  try {
    const { date, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (date)   filter.date   = date;
    if (status) filter.status = status;

    const skip         = (page - 1) * limit;
    const appointments = await Appointment.find(filter)
      .populate('patient', 'name patientId contact')
      .populate('doctor',  'name specialization')
      .skip(skip)
      .limit(Number(limit))
      .sort({ date: 1, time: 1 });

    const total = await Appointment.countDocuments(filter);

    res.status(200).json({
      success: true,
      count:   appointments.length,
      total,
      pages:   Math.ceil(total / limit),
      data:    appointments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/appointments/my-appointments
// ── @access  Doctor, Patient
const getMyAppointments = async (req, res) => {
  try {
    let filter = {};
    const { status, date } = req.query;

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

    if (status) filter.status = status;
    if (date)   filter.date   = date;

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name patientId age contact')
      .populate('doctor',  'name specialization consultationFee')
      .sort({ date: 1, time: 1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/appointments/:id
// ── @access  Admin, Receptionist, Doctor, Patient (own)
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name patientId age contact bloodGroup')
      .populate('doctor',  'name specialization consultationFee contact');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/appointments/:id/status
// ── @access  Admin, Receptionist, Doctor
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses     = ['pending', 'confirmed', 'cancelled', 'completed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    ).populate('patient', 'name patientId').populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.status(200).json({ success: true, message: 'Appointment status updated', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   DELETE /api/appointments/:id
// ── @access  Admin, Receptionist, Patient (own)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed appointment',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  checkAvailability,
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
};

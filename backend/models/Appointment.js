const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Patient',
      required: [true, 'Patient is required'],
    },
    doctor: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Doctor',
      required: [true, 'Doctor is required'],
    },
    date: {
      type:     String,            // "YYYY-MM-DD"
      required: [true, 'Appointment date is required'],
    },
    time: {
      type:     String,            // "HH:MM"
      required: [true, 'Appointment time is required'],
    },
    status: {
      type:    String,
      enum:    ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    reason: {
      type: String,
    },
    notes: {
      type: String,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
  },
  { timestamps: true }
);

// ── Compound index to prevent double-booking ─────────────────────────────────
appointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: 'cancelled' } } }
);

module.exports = mongoose.model('Appointment', appointmentSchema);

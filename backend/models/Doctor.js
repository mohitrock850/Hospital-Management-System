const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  startTime: { type: String }, // "09:00"
  endTime:   { type: String }, // "17:00"
  isAvailable: { type: Boolean, default: true },
});

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    name: {
      type:     String,
      required: [true, 'Doctor name is required'],
      trim:     true,
    },
    specialization: {
      type:     String,
      required: [true, 'Specialization is required'],
    },
    qualification: {
      type: String,
    },
    experience: {
      type: Number, // years
      default: 0,
    },
    contact: {
      type: String,
    },
    consultationFee: {
      type:    Number,
      default: 0,
    },
    schedule: [scheduleSchema],
    department: {
      type: String,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);

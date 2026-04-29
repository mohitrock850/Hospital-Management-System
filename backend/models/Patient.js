const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    patientId: {
      type:   String,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    name: {
      type:     String,
      required: [true, 'Patient name is required'],
      trim:     true,
    },
    age: {
      type:     Number,
      required: [true, 'Age is required'],
      min:      [0, 'Age cannot be negative'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    contact: {
      type:     String,
      required: [true, 'Contact number is required'],
    },
    email: {
      type: String,
    },
    address: {
      type: String,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
    },
    medicalHistory: [
      {
        condition:  { type: String },
        diagnosedOn: { type: String },
        notes:       { type: String },
      },
    ],
    allergies:  [{ type: String }],
    emergencyContact: {
      name:         { type: String },
      relationship: { type: String },
      phone:        { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);

const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  dosage:       { type: String },  // "500mg"
  frequency:    { type: String },  // "Twice a day"
  duration:     { type: String },  // "7 days"
  instructions: { type: String },  // "After meals"
});

const prescriptionSchema = new mongoose.Schema(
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
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Appointment',
    },
    diagnosis: {
      type:     String,
      required: [true, 'Diagnosis is required'],
    },
    symptoms: [{ type: String }],
    medicines: [medicineSchema],
    labTests:  [{ type: String }],
    notes:     { type: String },
    followUpDate: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);

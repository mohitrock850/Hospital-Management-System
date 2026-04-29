const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount:      { type: Number, required: true },
});

const billSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type:   String,
      unique: true,
    },
    patient: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Patient',
      required: [true, 'Patient is required'],
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Appointment',
    },
    services:    [serviceSchema],
    totalAmount: {
      type:     Number,
      required: [true, 'Total amount is required'],
      min:      [0, 'Amount cannot be negative'],
    },
    paidAmount: {
      type:    Number,
      default: 0,
    },
    discount: {
      type:    Number,
      default: 0,
    },
    status: {
      type:    String,
      enum:    ['unpaid', 'partial', 'paid'],
      default: 'unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'online', 'insurance', ''],
    },
    paymentDate: {
      type: Date,
    },
    notes: {
      type: String,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
  },
  { timestamps: true }
);

// ── Auto-set payment status based on amounts ─────────────────────────────────
billSchema.pre('save', function (next) {
  const net = this.totalAmount - this.discount;
  if (this.paidAmount <= 0)       this.status = 'unpaid';
  else if (this.paidAmount < net) this.status = 'partial';
  else                            this.status = 'paid';
  next();
});

module.exports = mongoose.model('Bill', billSchema);

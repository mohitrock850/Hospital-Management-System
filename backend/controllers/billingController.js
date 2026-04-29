const Bill    = require('../models/Bill');
const Patient = require('../models/Patient');
const { generateInvoiceNumber } = require('../utils/generateId');

// ── @route   POST /api/bills
// ── @access  Admin, Receptionist
const createBill = async (req, res) => {
  try {
    const { patientId, appointmentId, services, discount, notes, paymentMethod } = req.body;

    if (!patientId || !services || services.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'patientId and at least one service are required',
      });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Calculate total
    const totalAmount = services.reduce((sum, s) => sum + s.amount, 0);

    const bill = await Bill.create({
      invoiceNumber: generateInvoiceNumber(),
      patient:       patientId,
      appointment:   appointmentId || null,
      services,
      totalAmount,
      discount:      discount || 0,
      notes,
      paymentMethod: paymentMethod || '',
      generatedBy:   req.user.id,
    });

    await bill.populate('patient', 'name patientId contact');

    res.status(201).json({
      success: true,
      message: 'Bill generated successfully',
      data:    bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/bills
// ── @access  Admin, Receptionist
const getAllBills = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (status) filter.status = status;

    const skip  = (page - 1) * limit;
    const bills = await Bill.find(filter)
      .populate('patient',     'name patientId contact')
      .populate('appointment', 'date time')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Bill.countDocuments(filter);

    res.status(200).json({
      success: true,
      count:   bills.length,
      total,
      pages:   Math.ceil(total / limit),
      data:    bills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/bills/:id
// ── @access  Admin, Receptionist, Patient (own)
const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('patient',     'name patientId age contact address')
      .populate('appointment', 'date time')
      .populate('generatedBy', 'name');

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    // Patient access control
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user.id });
      if (!patient || bill.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    res.status(200).json({ success: true, data: bill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/bills/:id/payment
// ── @access  Admin, Receptionist
const updatePayment = async (req, res) => {
  try {
    const { paidAmount, paymentMethod } = req.body;

    if (paidAmount === undefined) {
      return res.status(400).json({ success: false, message: 'paidAmount is required' });
    }

    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (paidAmount > bill.totalAmount - bill.discount) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount cannot exceed net bill amount',
      });
    }

    bill.paidAmount     = paidAmount;
    bill.paymentMethod  = paymentMethod || bill.paymentMethod;
    bill.paymentDate    = new Date();
    await bill.save(); // pre-save hook auto-sets status

    res.status(200).json({
      success: true,
      message: 'Payment updated successfully',
      data:    bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/bills/patient/:patientId
// ── @access  Admin, Receptionist, Patient (own)
const getPatientBills = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    if (req.user.role === 'patient') {
      const myPatient = await Patient.findOne({ user: req.user.id });
      if (!myPatient || myPatient._id.toString() !== req.params.patientId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const bills = await Bill.find({ patient: req.params.patientId })
      .populate('appointment', 'date time')
      .sort({ createdAt: -1 });

    // Summary stats
    const totalBilled = bills.reduce((s, b) => s + b.totalAmount, 0);
    const totalPaid   = bills.reduce((s, b) => s + b.paidAmount, 0);
    const totalDue    = totalBilled - totalPaid;

    res.status(200).json({
      success: true,
      count:   bills.length,
      summary: { totalBilled, totalPaid, totalDue },
      data:    bills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/bills/my-bills
// ── @access  Patient
const getMyBills = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user.id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const bills = await Bill.find({ patient: patient._id })
      .populate('appointment', 'date time')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bills.length, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   DELETE /api/bills/:id
// ── @access  Admin
const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (bill.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a paid bill',
      });
    }

    await Bill.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBill,
  getAllBills,
  getBillById,
  updatePayment,
  getPatientBills,
  getMyBills,
  deleteBill,
};

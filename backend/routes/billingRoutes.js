const express = require('express');
const router  = express.Router();

const {
  createBill,
  getAllBills,
  getBillById,
  updatePayment,
  getPatientBills,
  getMyBills,
  deleteBill,
} = require('../controllers/billingController');

const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Patient views their own bills
router.get('/my-bills', authorize('patient'), getMyBills);

// Create a bill (admin / receptionist)
router.post('/', authorize('admin', 'receptionist'), createBill);

// All bills (admin / receptionist)
router.get('/', authorize('admin', 'receptionist'), getAllBills);

// Bills for a specific patient
router.get('/patient/:patientId',
  authorize('admin', 'receptionist', 'patient'),
  getPatientBills
);

// Single bill
router.get('/:id',
  authorize('admin', 'receptionist', 'patient'),
  getBillById
);

// Update payment
router.put('/:id/payment',
  authorize('admin', 'receptionist'),
  updatePayment
);

// Delete unpaid bill
router.delete('/:id', authorize('admin'), deleteBill);

module.exports = router;

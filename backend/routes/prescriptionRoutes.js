const express = require('express');
const router  = express.Router();

const {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  getPatientPrescriptions,
  getMyPrescriptions,
  updatePrescription,
} = require('../controllers/prescriptionController');

const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Doctor & patient view their own prescriptions
router.get('/my-prescriptions', authorize('doctor', 'patient'), getMyPrescriptions);

// Doctor creates prescription
router.post('/', authorize('doctor'), createPrescription);

// Admin views all prescriptions
router.get('/', authorize('admin'), getAllPrescriptions);

// Get all prescriptions for a specific patient
router.get('/patient/:patientId',
  authorize('admin', 'doctor', 'patient'),
  getPatientPrescriptions
);

// Single prescription
router.get('/:id',
  authorize('admin', 'doctor', 'patient'),
  getPrescriptionById
);

// Doctor updates their own prescription
router.put('/:id', authorize('doctor'), updatePrescription);

module.exports = router;

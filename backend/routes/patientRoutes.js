const express = require('express');
const router  = express.Router();

const {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getMyProfile,
  addMedicalHistory,
} = require('../controllers/patientController');

const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Patient's own profile
router.get('/my-profile', authorize('patient'), getMyProfile);

// Admin & Receptionist – manage patients
router.get('/',    authorize('admin', 'receptionist', 'doctor'), getAllPatients);
router.post('/',   authorize('admin', 'receptionist'),           createPatient);

// Single patient by ID
router.get('/:id',    authorize('admin', 'receptionist', 'doctor', 'patient'), getPatientById);
router.put('/:id',    authorize('admin', 'receptionist', 'patient'),           updatePatient);
router.delete('/:id', authorize('admin'),                                       deletePatient);

// Medical history
router.post('/:id/medical-history', authorize('admin', 'doctor'), addMedicalHistory);

module.exports = router;

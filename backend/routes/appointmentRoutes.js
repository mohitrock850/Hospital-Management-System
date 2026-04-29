const express = require('express');
const router  = express.Router();

const {
  checkAvailability,
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
} = require('../controllers/appointmentController');

const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Check doctor availability (all roles)
router.post('/check-availability', checkAvailability);

// View own appointments (doctor / patient)
router.get('/my-appointments', authorize('doctor', 'patient'), getMyAppointments);

// Book appointment (receptionist or patient)
router.post('/', authorize('receptionist', 'patient', 'admin'), createAppointment);

// All appointments (admin / receptionist)
router.get('/', authorize('admin', 'receptionist'), getAllAppointments);

// Single appointment
router.get('/:id',
  authorize('admin', 'receptionist', 'doctor', 'patient'),
  getAppointmentById
);

// Update status (admin, receptionist, doctor)
router.put('/:id/status',
  authorize('admin', 'receptionist', 'doctor'),
  updateAppointmentStatus
);

// Cancel (admin, receptionist, patient)
router.delete('/:id',
  authorize('admin', 'receptionist', 'patient'),
  cancelAppointment
);

module.exports = router;

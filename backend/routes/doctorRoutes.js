const express = require('express');
const router  = express.Router();

const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  updateSchedule,
  getDoctorSchedule,
  getMyProfile,
} = require('../controllers/doctorController');

const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Doctor's own profile
router.get('/my-profile', authorize('doctor'), getMyProfile);

// All authenticated users can browse doctors & schedules
router.get('/',              getAllDoctors);
router.get('/:id',           getDoctorById);
router.get('/:id/schedule',  getDoctorSchedule);

// Admin creates doctors
router.post('/', authorize('admin'), createDoctor);

// Admin or the doctor themselves can update
router.put('/:id',          authorize('admin', 'doctor'), updateDoctor);
router.put('/:id/schedule', authorize('admin', 'doctor'), updateSchedule);

// Admin soft-deletes (deactivates) doctor
router.delete('/:id', authorize('admin'), deleteDoctor);

module.exports = router;

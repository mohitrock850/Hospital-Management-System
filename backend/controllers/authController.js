const User    = require('../models/User');
const Patient = require('../models/Patient');
const Doctor  = require('../models/Doctor');
const { generatePatientId } = require('../utils/generateId');

// ── Helper: send token response ───────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.generateToken();
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id:    user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  });
};

// ── @route   POST /api/auth/register
// ── @access  Public (Admin can also create doctor/receptionist accounts)
const register = async (req, res) => {
  try {
    const { name, email, password, role, ...profileData } = req.body;

    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create user account
    const user = await User.create({ name, email, password, role: role || 'patient' });

    // Create role-specific profile
    if (user.role === 'patient') {
      const patientId = generatePatientId();
      await Patient.create({
        patientId,
        user:    user._id,
        name:    user.name,
        email:   user.email,
        age:     profileData.age     || 0,
        gender:  profileData.gender  || '',
        contact: profileData.contact || '',
        address: profileData.address || '',
      });
    }

    if (user.role === 'doctor') {
      await Doctor.create({
        user:           user._id,
        name:           user.name,
        specialization: profileData.specialization || 'General',
        contact:        profileData.contact        || '',
      });
    }

    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   POST /api/auth/login
// ── @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   GET /api/auth/me
// ── @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route   PUT /api/auth/change-password
// ── @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, getMe, changePassword };

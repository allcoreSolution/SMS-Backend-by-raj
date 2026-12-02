const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  createRole,
  getRoles,
  forgotPassword,
  verifyOtp,
  resetPassword,
  refreshToken,
  logout,
  getActiveDriversList
} = require('../controllers/authController');
const { verifyQR } = require('../controllers/driverController');
const { protect, optionalProtect, checkPermission } = require('../middleware/authMiddleware');

// Public / Auth routes
router.post('/register', optionalProtect, register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/drivers', getActiveDriversList);
router.get('/verify-qr', verifyQR);
router.post('/verify-qr', verifyQR);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

// Roles management
router.post('/roles', protect, checkPermission('settings.roles.manage', 'roles.manage', 'manage_roles', 'hr.staff.manage', 'hr'), createRole);
router.get('/roles', protect, getRoles);

module.exports = router;

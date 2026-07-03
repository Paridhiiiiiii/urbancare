const express = require('express');
const router = express.Router();
const {
  register,
  login,
  refresh,
  logout,
  savePushSubscription,
  getMe,
  getResidents
} = require('../controllers/auth.controller');
const { protect, requireRole } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);
router.post('/push-subscribe', protect, savePushSubscription);
router.get('/me', protect, getMe);
router.get('/residents', protect, requireRole('admin'), getResidents);

module.exports = router;
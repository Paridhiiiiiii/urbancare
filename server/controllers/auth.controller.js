const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

// ─── Token Helpers ──────────────────────────────────────────────────

const generateAccessToken = (id) =>
  jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });

const generateRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });

// ─── Register ───────────────────────────────────────────────────────

const register = async (req, res, next) => {
  try {
    console.log('📝 Register called with:', req.body);
    const { name, email, password, flatNumber, phone, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const userRole = role === 'admin' ? 'admin' : 'resident';
    const user = await User.create({ name, email, password, flatNumber, phone, role: userRole });

    console.log('✅ User created:', user._id);

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    console.log('✅ Tokens generated');

    return res.status(201).json({
      message: 'Registration successful',
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    console.error('❌ Register error:', err.message);
    console.error(err.stack);
    return res.status(500).json({ message: err.message });
  }
};

// ─── Login ──────────────────────────────────────────────────────────

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: err.message, stack: err.stack });
  }
};

// ─── Refresh Token ──────────────────────────────────────────────────

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    res.status(403).json({ message: 'Invalid or expired refresh token' });
  }
};

// ─── Logout ─────────────────────────────────────────────────────────

const logout = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Save Push Subscription ─────────────────────────────────────────

const savePushSubscription = async (req, res) => {
  try {
    const { subscription } = req.body;
    await User.findByIdAndUpdate(req.user._id, { pushSubscription: subscription });
    res.json({ message: 'Push subscription saved' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get Me ─────────────────────────────────────────────────────────

const getMe = async (req, res) => {
  res.json({ user: req.user });
};

const getResidents = async (req, res) => {
  try {
    const residents = await User.find({ role: 'resident' })
      .select('-password -refreshToken')
      .sort({ createdAt: -1 });
    res.json({ residents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, refresh, logout, savePushSubscription, getMe, getResidents };
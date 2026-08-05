const { ApiError, asyncHandler } = require('../middleware/error');
const { generateToken } = require('../middleware/auth');
const User = require('../models/User');
const { logger } = require('../utils/logger');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  logger.info(`Registering user: ${email}`);

  if (password !== confirmPassword) {
    logger.error('Registration failed: Passwords do not match');
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    logger.error(`Registration failed: Email already exists - ${email}`);
    throw new ApiError(400, 'User with this email already exists');
  }

  const newUser = await User.create({ name, email, password, role: 'user' });

  const token = generateToken(newUser._id, newUser.role);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: newUser.toPublicJSON(),
      token
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  logger.info(`Login attempt for: ${email}`);

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    logger.error(`Login failed: User not found - ${email}`);
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    logger.error(`Login failed: Invalid password for - ${email}`);
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id, user.role);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: user.toPublicJSON(),
      token
    }
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  logger.info(`Getting profile for user: ${req.user.id}`);
  res.json({
    success: true,
    data: {
      user: req.user
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/me
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  logger.info(`Updating profile for user: ${req.user.id}`);

  const user = await User.findById(req.user.id);
  if (!user) {
    logger.error(`Profile update failed: User not found - ${req.user.id}`);
    throw new ApiError(404, 'User not found');
  }

  if (name) user.name = name;
  if (email) user.email = email;
  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.toPublicJSON()
    }
  });
});

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  logger.info(`Changing password for user: ${req.user.id}`);

  if (newPassword !== confirmNewPassword) {
    logger.error('Password change failed: New passwords do not match');
    throw new ApiError(400, 'New passwords do not match');
  }

  const user = await User.findById(req.user.id).select('+password');
  if (!user) {
    logger.error(`Password change failed: User not found - ${req.user.id}`);
    throw new ApiError(404, 'User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    logger.error(`Password change failed: Current password incorrect - ${req.user.id}`);
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

// @desc    Register admin (only existing admins can create)
// @route   POST /api/auth/register-admin
// @access  Private/Admin
const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  logger.info(`Registering admin: ${email}`);

  if (password !== confirmPassword) {
    logger.error('Admin registration failed: Passwords do not match');
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    logger.error(`Admin registration failed: Email already exists - ${email}`);
    throw new ApiError(400, 'User with this email already exists');
  }

  const newAdmin = await User.create({ name, email, password, role: 'admin' });

  const token = generateToken(newAdmin._id, newAdmin.role);

  res.status(201).json({
    success: true,
    message: 'Admin registered successfully',
    data: {
      user: newAdmin.toPublicJSON(),
      token
    }
  });
});

module.exports = {
  register,
  registerAdmin,
  login,
  getMe,
  updateProfile,
  changePassword
};

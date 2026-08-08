const { ApiError, asyncHandler } = require('../middleware/error');
const { generateToken } = require('../middleware/auth');
const userService = require('../services/userService');
const { logger } = require('../utils/logger');

const register = asyncHandler(async (req, res) => {
  logger.info('Register: Starting user registration', { email: req.body.email });
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    logger.error('Register: Passwords do not match', { email });
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await userService.getUserByEmail(email);
  if (existingUser) {
    logger.error('Register: User already exists', { email });
    throw new ApiError(400, 'User with this email already exists');
  }

  const newUser = await userService.createUser({
    name,
    email,
    password,
    role: 'user'
  });

  const token = generateToken(newUser.id, newUser.role);

  logger.info('Register: User registered successfully', { userId: newUser.id, email });
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      token
    }
  });
});

const login = asyncHandler(async (req, res) => {
  logger.info('Login: Starting user login', { email: req.body.email });
  const { email, password } = req.body;

  const user = await userService.getUserByEmail(email);
  if (!user) {
    logger.error('Login: User not found', { email });
    throw new ApiError(401, 'Invalid email or password');
  }

  const userWithPassword = await userService.getUserById(user.id);
  const isPasswordValid = await userService.verifyPassword(password, userWithPassword.password);
  if (!isPasswordValid) {
    logger.error('Login: Invalid password', { email, userId: user.id });
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user.id, user.role);

  logger.info('Login: User logged in successfully', { userId: user.id, email });
  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    }
  });
});

const getMe = asyncHandler(async (req, res) => {
  logger.info('GetMe: Fetching user profile', { userId: req.user.id });
  res.json({
    success: true,
    data: {
      user: req.user
    }
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  logger.info('UpdateProfile: Updating user profile', { userId: req.user.id });
  const { name, email } = req.body;

  const updatedUser = await userService.updateUser(req.user.id, {
    name,
    email
  });

  if (!updatedUser) {
    logger.error('UpdateProfile: User not found', { userId: req.user.id });
    throw new ApiError(404, 'User not found');
  }

  logger.info('UpdateProfile: Profile updated successfully', { userId: req.user.id });
  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    }
  });
});

const changePassword = asyncHandler(async (req, res) => {
  logger.info('ChangePassword: Changing user password', { userId: req.user.id });
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (newPassword !== confirmNewPassword) {
    logger.error('ChangePassword: New passwords do not match', { userId: req.user.id });
    throw new ApiError(400, 'New passwords do not match');
  }

  const user = await userService.getUserById(req.user.id);
  if (!user) {
    logger.error('ChangePassword: User not found', { userId: req.user.id });
    throw new ApiError(404, 'User not found');
  }

  const userWithPassword = await userService.getUserById(req.user.id);
  const isPasswordValid = await userService.verifyPassword(currentPassword, userWithPassword.password);
  if (!isPasswordValid) {
    logger.error('ChangePassword: Invalid current password', { userId: req.user.id });
    throw new ApiError(401, 'Current password is incorrect');
  }

  await userService.updateUser(req.user.id, {
    password: newPassword
  });

  logger.info('ChangePassword: Password changed successfully', { userId: req.user.id });
  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

const registerAdmin = asyncHandler(async (req, res) => {
  logger.info('RegisterAdmin: Starting admin registration', { email: req.body.email });
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    logger.error('RegisterAdmin: Passwords do not match', { email });
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await userService.getUserByEmail(email);
  if (existingUser) {
    logger.error('RegisterAdmin: User already exists', { email });
    throw new ApiError(400, 'User with this email already exists');
  }

  const newAdmin = await userService.createUser({
    name,
    email,
    password,
    role: 'admin'
  });

  const token = generateToken(newAdmin.id, newAdmin.role);

  logger.info('RegisterAdmin: Admin registered successfully', { userId: newAdmin.id, email });
  res.status(201).json({
    success: true,
    message: 'Admin registered successfully',
    data: {
      user: {
        id: newAdmin.id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role
      },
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

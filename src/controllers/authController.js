const { ApiError, asyncHandler } = require('../middleware/error');
const { generateToken } = require('../middleware/auth');
const userService = require('../services/userService');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await userService.getUserByEmail(email);
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  const newUser = await userService.createUser({
    name,
    email,
    password,
    role: 'user'
  });

  const token = generateToken(newUser.id, newUser.role);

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
  const { email, password } = req.body;

  const user = await userService.getUserByEmail(email);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const userWithPassword = await userService.getUserById(user.id);
  const isPasswordValid = await userService.verifyPassword(password, userWithPassword.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user.id, user.role);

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
  res.json({
    success: true,
    data: {
      user: req.user
    }
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  const updatedUser = await userService.updateUser(req.user.id, {
    name,
    email
  });

  if (!updatedUser) {
    throw new ApiError(404, 'User not found');
  }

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
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (newPassword !== confirmNewPassword) {
    throw new ApiError(400, 'New passwords do not match');
  }

  const user = await userService.getUserById(req.user.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const userWithPassword = await userService.getUserById(req.user.id);
  const isPasswordValid = await userService.verifyPassword(currentPassword, userWithPassword.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  await userService.updateUser(req.user.id, {
    password: newPassword
  });

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  const existingUser = await userService.getUserByEmail(email);
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  const newAdmin = await userService.createUser({
    name,
    email,
    password,
    role: 'admin'
  });

  const token = generateToken(newAdmin.id, newAdmin.role);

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

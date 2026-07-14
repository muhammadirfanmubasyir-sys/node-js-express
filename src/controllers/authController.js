const { ApiError, asyncHandler } = require('../middleware/error');
const { generateToken, users } = require('../middleware/auth');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  // Check if passwords match
  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  // Create new user (in production, hash password and save to database)
  const newUser = {
    id: users.length + 1,
    name,
    email,
    password, // In production, this would be hashed
    role: 'user',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);

  // Generate token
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

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email
  const user = users.find(u => u.email === email);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Check password (in production, use bcrypt.compare)
  if (user.password !== password) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Generate token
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

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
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

  // Find user index
  const userIndex = users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) {
    throw new ApiError(404, 'User not found');
  }

  // Update user
  users[userIndex] = {
    ...users[userIndex],
    name: name || users[userIndex].name,
    email: email || users[userIndex].email,
    updatedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: users[userIndex].id,
        name: users[userIndex].name,
        email: users[userIndex].email,
        role: users[userIndex].role
      }
    }
  });
});

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  // Check if new passwords match
  if (newPassword !== confirmNewPassword) {
    throw new ApiError(400, 'New passwords do not match');
  }

  // Find user
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Check current password (in production, use bcrypt.compare)
  if (user.password !== currentPassword) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  // Update password (in production, hash the new password)
  const userIndex = users.findIndex(u => u.id === req.user.id);
  users[userIndex].password = newPassword;
  users[userIndex].updatedAt = new Date().toISOString();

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

  // Check if passwords match
  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  // Create new admin user (in production, hash password and save to database)
  const newAdmin = {
    id: users.length + 1,
    name,
    email,
    password, // In production, this would be hashed
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  users.push(newAdmin);

  // Generate token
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

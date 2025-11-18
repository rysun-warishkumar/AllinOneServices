const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { name, email, password, user_type, mobile, date_of_birth } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return sendResponse(res, 409, false, 'User with this email already exists.');
    }

    // Validate user_type
    const validUserTypes = ['customer', 'provider', 'admin'];
    if (!validUserTypes.includes(user_type)) {
      return sendResponse(res, 400, false, 'Invalid user type. Must be customer, provider, or admin.');
    }

    // Create user
    const userId = await User.create({ name, email, password, user_type, mobile, date_of_birth });

    // Auto-create wallet for customers
    if (user_type === 'customer') {
      try {
        const Wallet = require('../models/Wallet');
        await Wallet.create(userId);
      } catch (walletError) {
        // Log error but don't fail registration if wallet creation fails
        console.error('Error creating wallet for customer:', walletError);
      }
    }

    // Generate token
    const token = generateToken({
      id: userId,
      email,
      user_type
    });

    sendResponse(res, 201, true, 'User registered successfully', {
      token,
      user: {
        id: userId,
        name,
        email,
        user_type
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return sendResponse(res, 401, false, 'Invalid email or password.');
    }

    // Verify password
    const isPasswordValid = await User.verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return sendResponse(res, 401, false, 'Invalid email or password.');
    }

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      user_type: user.user_type
    });

    sendResponse(res, 200, true, 'Login successful', {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type
      }
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendResponse(res, 404, false, 'User not found.');
    }

    sendResponse(res, 200, true, 'Profile retrieved successfully', { user });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { name, email } = req.body;
    const userId = req.user.id;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    const updated = await User.update(userId, updateData);
    if (!updated) {
      return sendResponse(res, 400, false, 'Failed to update profile.');
    }

    const user = await User.findById(userId);
    sendResponse(res, 200, true, 'Profile updated successfully', { user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};


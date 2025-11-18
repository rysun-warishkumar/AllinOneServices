const Coupon = require('../models/Coupon');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

// Validate and apply coupon (Customer)
const validateCoupon = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { coupon_code, service_id, amount } = req.body;
    const user_id = req.user.id;

    if (!service_id || !amount) {
      return sendResponse(res, 400, false, 'Service ID and amount are required');
    }

    const validation = await Coupon.validateCoupon(coupon_code, user_id, service_id, parseFloat(amount));

    if (!validation.valid) {
      return sendResponse(res, 400, false, validation.error);
    }

    sendResponse(res, 200, true, 'Coupon is valid', { coupon: validation.coupon });
  } catch (error) {
    next(error);
  }
};

// Get all coupons (Admin)
const getAllCoupons = async (req, res, next) => {
  try {
    const { search, is_active } = req.query;
    const filters = {};

    if (search) filters.search = search;
    if (is_active !== undefined) filters.is_active = is_active === 'true';

    const coupons = await Coupon.findAll(filters);
    sendResponse(res, 200, true, 'Coupons retrieved successfully', { coupons });
  } catch (error) {
    next(error);
  }
};

// Get coupon by ID (Admin)
const getCouponById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return sendResponse(res, 404, false, 'Coupon not found');
    }

    // Get usage stats
    const stats = await Coupon.getUsageStats(id);

    sendResponse(res, 200, true, 'Coupon retrieved successfully', {
      coupon: { ...coupon, stats }
    });
  } catch (error) {
    next(error);
  }
};

// Create coupon (Admin)
const createCoupon = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const couponData = {
      ...req.body,
      created_by: req.user.id
    };

    // Validate discount value based on type
    if (couponData.discount_type === 'percentage' && couponData.discount_value > 100) {
      return sendResponse(res, 400, false, 'Percentage discount cannot exceed 100%');
    }

    const couponId = await Coupon.create(couponData);
    const coupon = await Coupon.findById(couponId);

    sendResponse(res, 201, true, 'Coupon created successfully', { coupon });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendResponse(res, 409, false, 'Coupon code already exists');
    }
    next(error);
  }
};

// Update coupon (Admin)
const updateCoupon = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return sendResponse(res, 404, false, 'Coupon not found');
    }

    const updateData = req.body;

    // Validate discount value
    if (updateData.discount_type === 'percentage' && updateData.discount_value > 100) {
      return sendResponse(res, 400, false, 'Percentage discount cannot exceed 100%');
    }

    await Coupon.update(id, updateData);
    const updatedCoupon = await Coupon.findById(id);

    sendResponse(res, 200, true, 'Coupon updated successfully', { coupon: updatedCoupon });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendResponse(res, 409, false, 'Coupon code already exists');
    }
    next(error);
  }
};

// Delete coupon (Admin)
const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return sendResponse(res, 404, false, 'Coupon not found');
    }

    await Coupon.delete(id);
    sendResponse(res, 200, true, 'Coupon deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Get coupon usage history (Admin)
const getCouponUsage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = require('../config/database');

    const [usage] = await pool.execute(
      `SELECT cu.*, u.name as user_name, u.email as user_email, b.service_name
       FROM coupon_usage cu
       JOIN users u ON cu.user_id = u.id
       LEFT JOIN bookings b ON cu.booking_id = b.id
       WHERE cu.coupon_id = ?
       ORDER BY cu.used_at DESC`,
      [id]
    );

    sendResponse(res, 200, true, 'Coupon usage retrieved successfully', { usage });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateCoupon,
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponUsage
};


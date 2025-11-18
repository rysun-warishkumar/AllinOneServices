const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  validateCoupon,
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponUsage
} = require('../controllers/couponController');
const { authenticate, authorize } = require('../middlewares/auth');

// Customer route - validate coupon
const validateCouponValidation = [
  body('coupon_code').trim().notEmpty().withMessage('Coupon code is required'),
  body('service_id').isInt().withMessage('Service ID must be a valid integer'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number')
];

router.post('/validate', authenticate, authorize('customer'), validateCouponValidation, validateCoupon);

// Admin routes
const couponValidation = [
  body('coupon_code').trim().notEmpty().withMessage('Coupon code is required').isLength({ min: 3, max: 50 }).withMessage('Coupon code must be between 3 and 50 characters'),
  body('discount_type').isIn(['fixed', 'percentage']).withMessage('Discount type must be fixed or percentage'),
  body('discount_value').isFloat({ min: 0.01 }).withMessage('Discount value must be greater than 0'),
  body('minimum_amount').optional().isFloat({ min: 0 }).withMessage('Minimum amount must be 0 or greater'),
  body('maximum_discount').optional().isFloat({ min: 0 }).withMessage('Maximum discount must be 0 or greater'),
  body('usage_limit').optional().isInt({ min: 1 }).withMessage('Usage limit must be a positive integer'),
  body('per_user_limit').optional().isInt({ min: 1 }).withMessage('Per user limit must be a positive integer'),
  body('start_date').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').isISO8601().withMessage('End date must be a valid date'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
  body('applicable_to').optional().isIn(['all', 'service', 'category']).withMessage('Applicable to must be all, service, or category'),
  body('applicable_service_id').optional().isInt().withMessage('Applicable service ID must be a valid integer'),
  body('applicable_category_id').optional().isInt().withMessage('Applicable category ID must be a valid integer')
];

/**
 * @swagger
 * /api/coupons/validate:
 *   post:
 *     summary: Validate coupon code (Customer)
 *     tags: [Coupons]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - coupon_code
 *               - service_id
 *               - amount
 *             properties:
 *               coupon_code:
 *                 type: string
 *               service_id:
 *                 type: integer
 *               amount:
 *                 type: number
 *     responses:
 *       200:
 *         description: Coupon is valid
 *       400:
 *         description: Invalid coupon or validation failed
 */
router.post('/validate', authenticate, authorize('customer'), validateCouponValidation, validateCoupon);

/**
 * @swagger
 * /api/admin/coupons:
 *   get:
 *     summary: Get all coupons (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupons retrieved successfully
 *   post:
 *     summary: Create a new coupon (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - coupon_code
 *               - discount_type
 *               - discount_value
 *               - start_date
 *               - end_date
 *             properties:
 *               coupon_code:
 *                 type: string
 *               description:
 *                 type: string
 *               discount_type:
 *                 type: string
 *                 enum: [fixed, percentage]
 *               discount_value:
 *                 type: number
 *               minimum_amount:
 *                 type: number
 *               maximum_discount:
 *                 type: number
 *               usage_limit:
 *                 type: integer
 *               per_user_limit:
 *                 type: integer
 *               start_date:
 *                 type: string
 *                 format: date-time
 *               end_date:
 *                 type: string
 *                 format: date-time
 *               is_active:
 *                 type: boolean
 *               applicable_to:
 *                 type: string
 *                 enum: [all, service, category]
 *               applicable_service_id:
 *                 type: integer
 *               applicable_category_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Coupon created successfully
 */
router.get('/', authenticate, authorize('admin'), getAllCoupons);
router.post('/', authenticate, authorize('admin'), couponValidation, createCoupon);

/**
 * @swagger
 * /api/admin/coupons/{id}:
 *   get:
 *     summary: Get coupon by ID (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Coupon retrieved successfully
 *   put:
 *     summary: Update coupon (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Coupon updated successfully
 *   delete:
 *     summary: Delete coupon (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Coupon deleted successfully
 */
router.get('/:id', authenticate, authorize('admin'), getCouponById);
router.put('/:id', authenticate, authorize('admin'), couponValidation, updateCoupon);
router.delete('/:id', authenticate, authorize('admin'), deleteCoupon);

/**
 * @swagger
 * /api/admin/coupons/{id}/usage:
 *   get:
 *     summary: Get coupon usage history (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usage history retrieved successfully
 */
router.get('/:id/usage', authenticate, authorize('admin'), getCouponUsage);

module.exports = router;


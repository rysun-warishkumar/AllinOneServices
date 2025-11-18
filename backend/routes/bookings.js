const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  getAllBookings,
  assignProvider,
  updateBookingStatus,
  verifyOTP,
  completeService,
  addExtraCharge,
  getExtraCharges,
  deleteExtraCharge,
  generateBill,
  markPaymentReceived
} = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middlewares/auth');

const bookingValidation = [
  body('service_id').optional().isInt().withMessage('Valid service ID is required'),
  body('items').optional().isArray().withMessage('Items must be an array'),
  body('items.*.service_id').optional().isInt().withMessage('Each item must have a valid service ID'),
  body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('booking_time').isISO8601().withMessage('Valid booking time is required'),
  body().custom((value) => {
    // Either service_id or items array must be provided
    if (!value.service_id && (!value.items || !Array.isArray(value.items) || value.items.length === 0)) {
      throw new Error('Either service_id or items array with at least one item is required');
    }
    return true;
  })
];

const assignProviderValidation = [
  body('assigned_provider_id').isInt().withMessage('Valid provider ID is required')
];

const statusValidation = [
  body('status').isIn(['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled']).withMessage('Invalid status')
];

const otpValidation = [
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
];

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Create a new booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - service_id
 *               - booking_time
 *             properties:
 *               service_id:
 *                 type: integer
 *               booking_time:
 *                 type: string
 *                 format: date-time
 *               address:
 *                 type: string
 *               special_requirements:
 *                 type: string
 *               payment_method:
 *                 type: string
 *                 enum: [cash, dummy, online]
 *     responses:
 *       201:
 *         description: Booking created successfully
 */
router.post('/', authenticate, authorize('customer'), bookingValidation, createBooking);

/**
 * @swagger
 * /api/bookings/my-bookings:
 *   get:
 *     summary: Get customer's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of customer bookings
 */
router.get('/my-bookings', authenticate, authorize('customer'), getMyBookings);

/**
 * @swagger
 * /api/bookings/provider-bookings:
 *   get:
 *     summary: Get provider's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of provider bookings
 */
router.get('/provider-bookings', authenticate, authorize('provider'), getProviderBookings);

/**
 * @swagger
 * /api/bookings/all:
 *   get:
 *     summary: Get all bookings (Admin only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all bookings
 */
router.get('/all', authenticate, authorize('admin'), getAllBookings);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get booking by ID
 *     tags: [Bookings]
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
 *         description: Booking details
 */
router.get('/:id', authenticate, getBookingById);

/**
 * @swagger
 * /api/bookings/{id}/assign-provider:
 *   patch:
 *     summary: Assign provider to booking (Admin only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assigned_provider_id
 *             properties:
 *               assigned_provider_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Provider assigned successfully
 */
router.patch('/:id/assign-provider', authenticate, authorize('admin'), assignProviderValidation, assignProvider);

/**
 * @swagger
 * /api/bookings/{id}/status:
 *   patch:
 *     summary: Update booking status
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, assigned, in_progress, completed, cancelled]
 *     responses:
 *       200:
 *         description: Status updated successfully
 */
router.patch('/:id/status', authenticate, statusValidation, updateBookingStatus);

/**
 * @swagger
 * /api/bookings/{id}/verify-otp:
 *   post:
 *     summary: Verify OTP and start service (Provider only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - otp
 *             properties:
 *               otp:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *     responses:
 *       200:
 *         description: OTP verified, service started
 */
router.post('/:id/verify-otp', authenticate, authorize('provider'), otpValidation, verifyOTP);

/**
 * @swagger
 * /api/bookings/{id}/complete:
 *   patch:
 *     summary: Mark service as completed (Provider only)
 *     tags: [Bookings]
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
 *         description: Service marked as completed
 */
router.patch('/:id/complete', authenticate, authorize('provider'), completeService);

/**
 * @swagger
 * /api/bookings/{id}/extra-charges:
 *   post:
 *     summary: Add extra charge to booking (Provider only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item_name
 *               - price
 *             properties:
 *               item_name:
 *                 type: string
 *               price:
 *                 type: number
 *     responses:
 *       200:
 *         description: Extra charge added successfully
 */
router.post('/:id/extra-charges', authenticate, authorize('provider'), [
  body('item_name').notEmpty().withMessage('Item name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required')
], addExtraCharge);

/**
 * @swagger
 * /api/bookings/{id}/extra-charges:
 *   get:
 *     summary: Get extra charges for booking
 *     tags: [Bookings]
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
 *         description: Extra charges retrieved successfully
 */
router.get('/:id/extra-charges', authenticate, getExtraCharges);

/**
 * @swagger
 * /api/bookings/{id}/extra-charges/{chargeId}:
 *   delete:
 *     summary: Delete extra charge (Provider only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: chargeId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Extra charge deleted successfully
 */
router.delete('/:id/extra-charges/:chargeId', authenticate, authorize('provider'), deleteExtraCharge);

/**
 * @swagger
 * /api/bookings/{id}/generate-bill:
 *   post:
 *     summary: Generate bill for booking (Provider only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - payment_option
 *             properties:
 *               payment_option:
 *                 type: string
 *                 enum: [qr_code, payment_link, cash]
 *     responses:
 *       200:
 *         description: Bill generated successfully
 */
router.post('/:id/generate-bill', authenticate, authorize('provider'), [
  body('payment_option').isIn(['qr_code', 'payment_link', 'cash']).withMessage('Valid payment option is required')
], generateBill);

/**
 * @swagger
 * /api/bookings/{id}/mark-payment-received:
 *   patch:
 *     summary: Mark payment as received (Provider only)
 *     tags: [Bookings]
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
 *         description: Payment marked as received successfully
 */
router.patch('/:id/mark-payment-received', authenticate, authorize('provider'), markPaymentReceived);

module.exports = router;


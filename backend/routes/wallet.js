const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getWallet,
  getTransactions,
  topUpWallet,
  payWithWallet,
  refundToWallet
} = require('../controllers/walletController');
const { authenticate, authorize } = require('../middlewares/auth');

// All wallet routes require authentication and customer role
router.use(authenticate);
router.use(authorize('customer'));

const topUpValidation = [
  body('amount').isFloat({ min: 1, max: 50000 }).withMessage('Amount must be between ₹1 and ₹50,000'),
  body('payment_method').optional().isIn(['dummy', 'online']).withMessage('Invalid payment method')
];

const payValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('booking_id').optional().isInt().withMessage('Booking ID must be a valid integer'),
  body('description').optional().trim()
];

const refundValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('booking_id').optional().isInt().withMessage('Booking ID must be a valid integer'),
  body('description').optional().trim()
];

/**
 * @swagger
 * /api/wallet:
 *   get:
 *     summary: Get customer wallet balance
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wallet retrieved successfully
 */
router.get('/', getWallet);

/**
 * @swagger
 * /api/wallet/transactions:
 *   get:
 *     summary: Get wallet transactions
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: transaction_type
 *         schema:
 *           type: string
 *           enum: [credit, debit]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 */
router.get('/transactions', getTransactions);

/**
 * @swagger
 * /api/wallet/topup:
 *   post:
 *     summary: Top-up wallet
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *               payment_method:
 *                 type: string
 *     responses:
 *       200:
 *         description: Wallet topped up successfully
 */
router.post('/topup', topUpValidation, topUpWallet);

/**
 * @swagger
 * /api/wallet/pay:
 *   post:
 *     summary: Pay using wallet
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *               booking_id:
 *                 type: integer
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment successful
 */
router.post('/pay', payValidation, payWithWallet);

/**
 * @swagger
 * /api/wallet/refund:
 *   post:
 *     summary: Refund to wallet
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *               booking_id:
 *                 type: integer
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Refund processed successfully
 */
router.post('/refund', refundValidation, refundToWallet);

module.exports = router;

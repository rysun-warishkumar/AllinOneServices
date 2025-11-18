const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { createReview, getReviewsByService } = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middlewares/auth');

const reviewValidation = [
  body('booking_id').isInt().withMessage('Valid booking ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().optional()
];

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a review for a completed booking
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - booking_id
 *               - rating
 *             properties:
 *               booking_id:
 *                 type: integer
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Review created successfully
 */
router.post('/', authenticate, authorize('customer'), reviewValidation, createReview);

/**
 * @swagger
 * /api/reviews/service/{service_id}:
 *   get:
 *     summary: Get reviews for a service
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: service_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 */
router.get('/service/:service_id', getReviewsByService);

module.exports = router;


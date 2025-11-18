const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createProfile,
  getProfile,
  updateProfile,
  getAllProviders
} = require('../controllers/serviceProviderController');
const { authenticate, authorize } = require('../middlewares/auth');

const profileValidation = [
  body('service_category').trim().notEmpty().withMessage('Service category is required'),
  body('years_of_experience').optional().isInt({ min: 0, max: 50 }).withMessage('Years of experience must be between 0 and 50'),
  body('residential_address').optional().isObject().withMessage('Residential address must be an object'),
  body('current_address').optional().isObject().withMessage('Current address must be an object'),
  body('additional_details').optional().isString().withMessage('Additional details must be a string'),
  body('profile_details').optional().isObject().withMessage('Profile details must be an object')
];

/**
 * @swagger
 * /api/service-providers/profile:
 *   post:
 *     summary: Create service provider profile
 *     tags: [Service Providers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - categories
 *             properties:
 *               categories:
 *                 type: array
 *                 items:
 *                   type: string
 *               years_of_experience:
 *                 type: integer
 *               residential_address:
 *                 type: object
 *               current_address:
 *                 type: object
 *     responses:
 *       201:
 *         description: Profile created successfully
 *   get:
 *     summary: Get own provider profile
 *     tags: [Service Providers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *   put:
 *     summary: Update provider profile
 *     tags: [Service Providers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               categories:
 *                 type: array
 *                 items:
 *                   type: string
 *               years_of_experience:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.post('/profile', authenticate, authorize('provider'), profileValidation, createProfile);
router.get('/profile', authenticate, authorize('provider'), getProfile);
router.put('/profile', authenticate, authorize('provider'), profileValidation, updateProfile);

/**
 * @swagger
 * /api/service-providers:
 *   get:
 *     summary: Get all service providers (Admin only)
 *     tags: [Service Providers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, active, inactive]
 *     responses:
 *       200:
 *         description: List of service providers
 */
router.get('/', authenticate, authorize('admin'), getAllProviders);

module.exports = router;


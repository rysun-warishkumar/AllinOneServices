const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService
} = require('../controllers/serviceController');
const { authenticate, authorize } = require('../middlewares/auth');

const serviceValidation = [
  body('service_name').trim().notEmpty().withMessage('Service name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number')
];

// Providers cannot create, update, or delete services - only admin can manage services
// router.post('/', authenticate, authorize('provider'), serviceValidation, createService);

/**
 * @swagger
 * /api/services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     parameters:
 *       - in: query
 *         name: service_category
 *         schema:
 *           type: string
 *         description: Filter by service category
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search services by name or description
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: Filter by state
 *     responses:
 *       200:
 *         description: List of services
 */
router.get('/', getAllServices);

/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     summary: Get service by ID
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service details
 *       404:
 *         description: Service not found
 */
router.get('/:id', getServiceById);
// Providers cannot update or delete services - only admin can
// router.put('/:id', authenticate, authorize('provider'), serviceValidation, updateService);
// router.delete('/:id', authenticate, authorize('provider'), deleteService);

module.exports = router;


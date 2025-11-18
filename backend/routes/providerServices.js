const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createService,
  getServiceById,
  updateService,
  deleteService
} = require('../controllers/serviceController');
const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { authenticate, authorize } = require('../middlewares/auth');
const { sendResponse } = require('../utils/response');

const serviceValidation = [
  body('service_name').trim().notEmpty().withMessage('Service name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category_id').optional().isInt().withMessage('Category ID must be a valid integer'),
  body('image_url').optional().custom((value) => {
    if (!value) return true; // Optional field
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }).withMessage('Image URL must be a valid URL')
];

// All provider service routes require authentication and provider role
router.use(authenticate);
router.use(authorize('provider'));

// Get all services for the logged-in provider
router.get('/', async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found.');
    }

    const services = await Service.findAll({ provider_id: provider.id });
    sendResponse(res, 200, true, 'Services retrieved successfully', { services });
  } catch (error) {
    next(error);
  }
});

// Create new service (will be pending approval)
router.post('/', serviceValidation, createService);

// Get service by ID (only if it belongs to the provider)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);
    
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || service.provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You do not have permission to view this service.');
    }

    sendResponse(res, 200, true, 'Service retrieved successfully', { service });
  } catch (error) {
    next(error);
  }
});

// Update service
router.put('/:id', serviceValidation, updateService);

// Delete service
router.delete('/:id', deleteService);

module.exports = router;


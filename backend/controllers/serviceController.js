const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const createService = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { service_name, description, price, category_id, service_category, image_url } = req.body;

    // Get provider profile
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found. Please create your profile first.');
    }

    if (provider.status !== 'active') {
      return sendResponse(res, 403, false, 'Your provider profile is not active. Please contact admin.');
    }

    // Provider-created services are set to 'pending' status and require admin approval
    const serviceId = await Service.create({
      provider_id: provider.id,
      service_name,
      description,
      price,
      category_id: category_id || null,
      service_category: service_category || null,
      image_url: image_url || null,
      created_by: 'provider',
      status: 'pending'
    });

    const service = await Service.findById(serviceId);

    sendResponse(res, 201, true, 'Service created successfully', { service });
  } catch (error) {
    next(error);
  }
};

const getAllServices = async (req, res, next) => {
  try {
    const { service_category, search, provider_id, city, state, country } = req.query;
    const filters = { customer_view: true }; // Only show available services to customers

    if (service_category) filters.service_category = service_category;
    if (search) filters.search = search;
    if (provider_id) filters.provider_id = provider_id;
    
    // Location-based filters
    if (city) filters.city = city;
    if (state) filters.state = state;
    // Note: country filter removed as it's not needed - all providers are in India

    // Debug: Log the filters being used
    console.log('Service filters:', filters);

    const services = await Service.findAll(filters);

    // Debug: Log the results
    console.log(`Found ${services.length} services with filters:`, filters);

    sendResponse(res, 200, true, 'Services retrieved successfully', { services });
  } catch (error) {
    console.error('Error in getAllServices:', error);
    next(error);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);

    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    sendResponse(res, 200, true, 'Service retrieved successfully', { service });
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;

    // Check if service exists and belongs to user
    const service = await Service.findById(id);
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || service.provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You do not have permission to update this service.');
    }

    const { service_name, description, price, category_id, service_category, image_url } = req.body;
    const updateData = {};

    if (service_name) updateData.service_name = service_name;
    if (description) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (category_id !== undefined) updateData.category_id = category_id || null;
    if (service_category !== undefined) updateData.service_category = service_category || null;
    if (image_url !== undefined) updateData.image_url = image_url || null;
    
    // If provider updates a rejected service, set it back to pending for re-review
    if (service.status === 'rejected') {
      updateData.status = 'pending';
      updateData.rejection_reason = null;
    }

    await Service.update(id, updateData);

    const updatedService = await Service.findById(id);

    sendResponse(res, 200, true, 'Service updated successfully', { service: updatedService });
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || service.provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You do not have permission to delete this service.');
    }

    await Service.delete(id);

    sendResponse(res, 200, true, 'Service deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService
};


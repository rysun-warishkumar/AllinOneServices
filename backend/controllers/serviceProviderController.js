const ServiceProvider = require('../models/ServiceProvider');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const createProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { 
      service_category, 
      years_of_experience,
      residential_address,
      current_address,
      additional_details,
      profile_details 
    } = req.body;
    const user_id = req.user.id;

    // Check if profile already exists
    const existingProfile = await ServiceProvider.findByUserId(user_id);
    if (existingProfile) {
      return sendResponse(res, 409, false, 'Service provider profile already exists. Use update endpoint to modify.');
    }

    const providerId = await ServiceProvider.create({
      user_id,
      service_category,
      years_of_experience,
      residential_address,
      current_address,
      additional_details,
      profile_details: profile_details || {}
    });

    const provider = await ServiceProvider.findById(providerId);

    sendResponse(res, 201, true, 'Service provider profile created successfully', {
      provider: {
        ...provider,
        profile_details: typeof provider.profile_details === 'string' 
          ? JSON.parse(provider.profile_details) 
          : provider.profile_details
      }
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found.');
    }

    sendResponse(res, 200, true, 'Profile retrieved successfully', {
      provider: {
        ...provider,
        profile_details: typeof provider.profile_details === 'string' 
          ? JSON.parse(provider.profile_details) 
          : provider.profile_details
      }
    });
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

    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found.');
    }

    const { service_category, profile_details, status } = req.body;
    const updateData = {};

    if (service_category) updateData.service_category = service_category;
    if (profile_details) updateData.profile_details = profile_details;
    if (status && req.user.user_type === 'admin') updateData.status = status;

    await ServiceProvider.update(provider.id, updateData);

    const updatedProvider = await ServiceProvider.findById(provider.id);

    sendResponse(res, 200, true, 'Profile updated successfully', {
      provider: {
        ...updatedProvider,
        profile_details: typeof updatedProvider.profile_details === 'string' 
          ? JSON.parse(updatedProvider.profile_details) 
          : updatedProvider.profile_details
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllProviders = async (req, res, next) => {
  try {
    const { status, service_category } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (service_category) filters.service_category = service_category;

    const providers = await ServiceProvider.findAll(filters);

    sendResponse(res, 200, true, 'Providers retrieved successfully', { providers });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProfile,
  getProfile,
  updateProfile,
  getAllProviders
};


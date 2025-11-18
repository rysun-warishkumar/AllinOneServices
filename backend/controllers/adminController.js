const Service = require('../models/Service');
const Booking = require('../models/Booking');
const User = require('../models/User');
const ServiceProvider = require('../models/ServiceProvider');
const Category = require('../models/Category');
const HomeGallery = require('../models/HomeGallery');
const pool = require('../config/database');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

// Track customer visits (exclude admin/internal visits)
const trackVisit = async (req, res, next) => {
  try {
    // In a real implementation, you would store this in a visits table
    // For now, we'll just return success
    // This endpoint can be called from frontend when customer pages are accessed
    sendResponse(res, 200, true, 'Visit tracked');
  } catch (error) {
    next(error);
  }
};

// Get dashboard statistics
const getDashboardData = async (req, res, next) => {
  try {
    // Get total bookings
    const [bookingsResult] = await pool.execute('SELECT COUNT(*) as count FROM bookings');
    const totalBookings = bookingsResult[0].count;

    // Get pending bookings
    const [pendingResult] = await pool.execute(
      "SELECT COUNT(*) as count FROM bookings WHERE status = 'pending'"
    );
    const pendingBookings = pendingResult[0].count;

    // Get active services (including services without providers)
    const [servicesResult] = await pool.execute(
      `SELECT COUNT(*) as count FROM services s
       LEFT JOIN service_providers sp ON s.provider_id = sp.id
       WHERE s.provider_id IS NULL OR sp.status = 'active'`
    );
    const activeServices = servicesResult[0].count;

    // Get customer visits (mock data for now - in production, track from visits table)
    const customerVisits = Math.floor(Math.random() * 1000) + 500; // Placeholder

    // Get booking history (last 7 days)
    const [historyResult] = await pool.execute(`
      SELECT DATE(created_at) as date, COUNT(*) as bookings
      FROM bookings
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    // Get status distribution
    const [statusResult] = await pool.execute(`
      SELECT status, COUNT(*) as count
      FROM bookings
      GROUP BY status
    `);

    // Get recent bookings
    const recentBookings = await Booking.findAll({});
    const recent = recentBookings.slice(0, 10);

    sendResponse(res, 200, true, 'Dashboard data retrieved successfully', {
      stats: {
        totalBookings,
        pendingBookings,
        activeServices,
        customerVisits,
        bookingsChange: 0, // Calculate from previous period
        servicesChange: 0,
        visitsChange: 0,
        pendingChange: 0,
      },
      bookingHistory: historyResult.map(row => ({
        date: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        bookings: parseInt(row.bookings)
      })),
      statusDistribution: statusResult.map(row => ({
        status: row.status,
        count: parseInt(row.count)
      })),
      recentBookings: recent
    });
  } catch (error) {
    next(error);
  }
};

// Get all services (admin can see all, including services without providers)
const getAllServices = async (req, res, next) => {
  try {
    const { search, status, created_by } = req.query;
    const filters = {}; // Admin sees all services, no customer_view filter
    if (search) filters.search = search;
    if (status) filters.status = status;
    if (created_by) filters.created_by = created_by;

    const services = await Service.findAll(filters);
    sendResponse(res, 200, true, 'Services retrieved successfully', { services });
  } catch (error) {
    next(error);
  }
};

// Create service (admin can create services without provider)
const createService = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { service_name, description, price, service_category, category_id, provider_id, image_url } = req.body;

    // Admin can create services without provider_id
    // Provider can be assigned later when booking is made
    const serviceId = await Service.create({
      provider_id: provider_id || null,
      category_id: category_id || null,
      service_category: service_category || null,
      service_name,
      description,
      image_url: image_url || null,
      price,
      created_by: 'admin',
      status: 'approved'
    });

    const service = await Service.findById(serviceId);
    sendResponse(res, 201, true, 'Service created successfully', { service });
  } catch (error) {
    next(error);
  }
};

// Update service
const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { service_name, description, price, service_category, category_id, provider_id, image_url } = req.body;

    const updateData = {};
    if (service_name) updateData.service_name = service_name;
    if (description) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (service_category !== undefined) updateData.service_category = service_category;
    if (category_id !== undefined) updateData.category_id = category_id || null;
    if (image_url !== undefined) updateData.image_url = image_url || null;
    if (provider_id !== undefined) updateData.provider_id = provider_id || null;

    await Service.update(id, updateData);
    const service = await Service.findById(id);

    sendResponse(res, 200, true, 'Service updated successfully', { service });
  } catch (error) {
    next(error);
  }
};

// Delete service
const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Service.delete(id);
    sendResponse(res, 200, true, 'Service deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Get all users
const getAllUsers = async (req, res, next) => {
  try {
    const { user_type, search } = req.query;
    let query = 'SELECT id, name, email, mobile, date_of_birth, user_type, created_at FROM users WHERE 1=1';
    const params = [];

    if (user_type) {
      query += ' AND user_type = ?';
      params.push(user_type);
    }

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.execute(query, params);
    sendResponse(res, 200, true, 'Users retrieved successfully', { users: rows });
  } catch (error) {
    next(error);
  }
};

// Get user details (including provider info if applicable)
const getUserDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const User = require('../models/User');
    const ServiceProvider = require('../models/ServiceProvider');
    const ProviderCategory = require('../models/ProviderCategory');

    const user = await User.findById(id);
    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    let providerData = null;
    if (user.user_type === 'provider') {
      const provider = await ServiceProvider.findByUserId(id);
      if (provider) {
        const categories = await ProviderCategory.getByProviderId(provider.id);
        providerData = {
          ...provider,
          categories: categories.length > 0 ? categories : (provider.service_category ? [provider.service_category] : [])
        };
      }
    }

    sendResponse(res, 200, true, 'User details retrieved successfully', {
      user,
      provider: providerData
    });
  } catch (error) {
    next(error);
  }
};

// Update user
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, mobile, date_of_birth, user_type, categories, years_of_experience, status } = req.body;

    const User = require('../models/User');
    const ServiceProvider = require('../models/ServiceProvider');
    const ProviderCategory = require('../models/ProviderCategory');

    // Prevent updating admin users
    const user = await User.findById(id);
    if (user.user_type === 'admin' && user_type && user_type !== 'admin') {
      return sendResponse(res, 403, false, 'Cannot change admin user type');
    }

    // Update user basic info
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (date_of_birth !== undefined) updateData.date_of_birth = date_of_birth;

    if (Object.keys(updateData).length > 0) {
      await User.update(id, updateData);
    }

    // Update provider-specific data if user is a provider
    if (user.user_type === 'provider') {
      const provider = await ServiceProvider.findByUserId(id);
      if (provider) {
        const providerUpdateData = {};
        if (years_of_experience !== undefined) providerUpdateData.years_of_experience = years_of_experience;
        if (status) providerUpdateData.status = status;

        if (Object.keys(providerUpdateData).length > 0) {
          await ServiceProvider.update(provider.id, providerUpdateData);
        }

        // Update categories if provided
        if (categories && Array.isArray(categories)) {
          await ProviderCategory.setCategories(provider.id, categories);
        }
      }
    }

    // Get updated user data
    const updatedUser = await User.findById(id);
    let providerData = null;
    if (updatedUser.user_type === 'provider') {
      const provider = await ServiceProvider.findByUserId(id);
      if (provider) {
        const providerCategories = await ProviderCategory.getByProviderId(provider.id);
        providerData = {
          ...provider,
          categories: providerCategories.length > 0 ? providerCategories : (provider.service_category ? [provider.service_category] : [])
        };
      }
    }

    sendResponse(res, 200, true, 'User updated successfully', {
      user: updatedUser,
      provider: providerData
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Prevent deleting admin users
    const user = await User.findById(id);
    if (user.user_type === 'admin') {
      return sendResponse(res, 403, false, 'Cannot delete admin users');
    }

    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return sendResponse(res, 404, false, 'User not found');
    }

    sendResponse(res, 200, true, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Get reports
const getReports = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    
    // Total revenue
    const [revenueResult] = await pool.execute(`
      SELECT COALESCE(SUM(s.price), 0) as totalRevenue
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      WHERE b.status = 'completed'
      AND b.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `, [days]);

    // Completed bookings
    const [completedResult] = await pool.execute(`
      SELECT COUNT(*) as count
      FROM bookings
      WHERE status = 'completed'
      AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `, [days]);

    // Active providers
    const [providersResult] = await pool.execute(`
      SELECT COUNT(*) as count
      FROM service_providers
      WHERE status = 'active'
    `);

    // Total customers
    const [customersResult] = await pool.execute(`
      SELECT COUNT(*) as count
      FROM users
      WHERE user_type = 'customer'
    `);

    // Revenue chart data
    const [revenueChart] = await pool.execute(`
      SELECT DATE(b.created_at) as date, SUM(s.price) as revenue
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      WHERE b.status = 'completed'
      AND b.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(b.created_at)
      ORDER BY date ASC
    `, [days]);

    // Category distribution
    const [categoryDist] = await pool.execute(`
      SELECT sp.service_category, COUNT(*) as count
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN service_providers sp ON s.provider_id = sp.id
      WHERE b.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY sp.service_category
    `, [days]);

    // Top providers
    const [topProviders] = await pool.execute(`
      SELECT u.name, COUNT(b.id) as bookings
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN service_providers sp ON s.provider_id = sp.id
      JOIN users u ON sp.user_id = u.id
      WHERE b.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY u.id, u.name
      ORDER BY bookings DESC
      LIMIT 5
    `, [days]);

    // Status distribution
    const [statusDist] = await pool.execute(`
      SELECT status, COUNT(*) as count
      FROM bookings
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY status
    `, [days]);

    sendResponse(res, 200, true, 'Reports retrieved successfully', {
      summary: {
        totalRevenue: parseFloat(revenueResult[0].totalRevenue) || 0,
        completedBookings: parseInt(completedResult[0].count) || 0,
        activeProviders: parseInt(providersResult[0].count) || 0,
        totalCustomers: parseInt(customersResult[0].count) || 0,
      },
      revenueChart: revenueChart.map(row => ({
        date: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: parseFloat(row.revenue) || 0
      })),
      categoryDistribution: categoryDist.map(row => ({
        name: row.service_category,
        count: parseInt(row.count)
      })),
      topProviders: topProviders.map(row => ({
        name: row.name,
        bookings: parseInt(row.bookings)
      })),
      statusDistribution: statusDist.map(row => ({
        status: row.status,
        count: parseInt(row.count)
      }))
    });
  } catch (error) {
    next(error);
  }
};

// Approve provider
const approveProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    const provider = await ServiceProvider.findById(id);
    
    if (!provider) {
      return sendResponse(res, 404, false, 'Provider not found.');
    }

    await ServiceProvider.update(id, {
      status: 'active',
      reviewed_by: req.user.id,
      rejection_reason: null
    });

    const updatedProvider = await ServiceProvider.findById(id);
    sendResponse(res, 200, true, 'Provider approved successfully', { provider: updatedProvider });
  } catch (error) {
    next(error);
  }
};

// Reject provider
const rejectProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const provider = await ServiceProvider.findById(id);
    
    if (!provider) {
      return sendResponse(res, 404, false, 'Provider not found.');
    }

    await ServiceProvider.update(id, {
      status: 'inactive',
      reviewed_by: req.user.id,
      rejection_reason: rejection_reason || 'Application rejected by admin'
    });

    const updatedProvider = await ServiceProvider.findById(id);
    sendResponse(res, 200, true, 'Provider rejected successfully', { provider: updatedProvider });
  } catch (error) {
    next(error);
  }
};

// Assign service to provider in location
const assignServiceToProvider = async (req, res, next) => {
  try {
    const ServiceProviderService = require('../models/ServiceProviderService');
    const { service_id, provider_id, city, state } = req.body;

    if (!service_id || !provider_id || !city || !state) {
      return sendResponse(res, 400, false, 'Service ID, Provider ID, City, and State are required.');
    }

    await ServiceProviderService.assign(service_id, provider_id, city, state);
    
    sendResponse(res, 200, true, 'Service assigned to provider successfully');
  } catch (error) {
    next(error);
  }
};

// Set service location availability
const setServiceLocation = async (req, res, next) => {
  try {
    const ServiceLocation = require('../models/ServiceLocation');
    const { service_id, city, state, country, is_enabled } = req.body;

    if (!service_id || !city || !state) {
      return sendResponse(res, 400, false, 'Service ID, City, and State are required.');
    }

    await ServiceLocation.setAvailability(service_id, city, state, country || 'India', is_enabled !== false);
    
    sendResponse(res, 200, true, 'Service location updated successfully');
  } catch (error) {
    next(error);
  }
};

// Category Management
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ is_active: true });
    sendResponse(res, 200, true, 'Categories retrieved successfully', { categories });
  } catch (error) {
    next(error);
  }
};

const getAllCategoriesAdmin = async (req, res, next) => {
  try {
    const categories = await Category.findAll({});
    sendResponse(res, 200, true, 'Categories retrieved successfully', { categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { category_name, description, icon, display_order, is_active } = req.body;

    // Check if category already exists
    const existing = await Category.findByName(category_name);
    if (existing) {
      return sendResponse(res, 409, false, 'Category with this name already exists.');
    }

    const categoryId = await Category.create({
      category_name,
      description,
      icon,
      display_order: display_order || 0,
      is_active: is_active !== undefined ? is_active : true
    });

    const category = await Category.findById(categoryId);
    sendResponse(res, 201, true, 'Category created successfully', { category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { category_name, description, icon, display_order, is_active } = req.body;

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      return sendResponse(res, 404, false, 'Category not found.');
    }

    // If category name is being changed, check for duplicates
    if (category_name && category_name !== category.category_name) {
      const existing = await Category.findByName(category_name);
      if (existing) {
        return sendResponse(res, 409, false, 'Category with this name already exists.');
      }
    }

    const updated = await Category.update(id, {
      category_name,
      description,
      icon,
      display_order,
      is_active
    });

    if (!updated) {
      return sendResponse(res, 400, false, 'Failed to update category.');
    }

    const updatedCategory = await Category.findById(id);
    sendResponse(res, 200, true, 'Category updated successfully', { category: updatedCategory });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return sendResponse(res, 404, false, 'Category not found.');
    }

    await Category.delete(id);
    sendResponse(res, 200, true, 'Category deleted successfully');
  } catch (error) {
    if (error.message.includes('Cannot delete')) {
      return sendResponse(res, 400, false, error.message);
    }
    next(error);
  }
};

module.exports = {
  getDashboardData,
  trackVisit,
  getAllServices,
  createService,
  updateService,
  deleteService,
  getAllUsers,
  getUserDetails,
  updateUser,
  deleteUser,
  getReports,
  approveProvider,
  rejectProvider,
  assignServiceToProvider,
  setServiceLocation,
  getAllCategories,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory
};

// Approve provider-created service
const approveService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    if (service.status === 'approved') {
      return sendResponse(res, 400, false, 'Service is already approved.');
    }

    await Service.approve(id, req.user.id);
    const updatedService = await Service.findById(id);

    sendResponse(res, 200, true, 'Service approved successfully', { service: updatedService });
  } catch (error) {
    next(error);
  }
};

// Reject provider-created service
const rejectService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    const service = await Service.findById(id);
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    if (service.status === 'rejected') {
      return sendResponse(res, 400, false, 'Service is already rejected.');
    }

    await Service.reject(id, req.user.id, rejection_reason);
    const updatedService = await Service.findById(id);

    sendResponse(res, 200, true, 'Service rejected successfully', { service: updatedService });
  } catch (error) {
    next(error);
  }
};

// Home Gallery Management
const getHomeGalleryImages = async (req, res, next) => {
  try {
    const images = await HomeGallery.findAll({ is_active: true });
    sendResponse(res, 200, true, 'Gallery images retrieved successfully', { images });
  } catch (error) {
    next(error);
  }
};

const getAllHomeGalleryImages = async (req, res, next) => {
  try {
    const images = await HomeGallery.findAll();
    sendResponse(res, 200, true, 'All gallery images retrieved successfully', { images });
  } catch (error) {
    next(error);
  }
};

const createHomeGalleryImage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { image_url, custom_text, display_order, is_active } = req.body;
    const imageId = await HomeGallery.create({ image_url, custom_text, display_order, is_active });
    const image = await HomeGallery.findById(imageId);
    sendResponse(res, 201, true, 'Gallery image created successfully', { image });
  } catch (error) {
    next(error);
  }
};

const updateHomeGalleryImage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { image_url, custom_text, display_order, is_active } = req.body;
    
    const image = await HomeGallery.findById(id);
    if (!image) {
      return sendResponse(res, 404, false, 'Gallery image not found.');
    }

    const updated = await HomeGallery.update(id, { image_url, custom_text, display_order, is_active });
    if (!updated) {
      return sendResponse(res, 400, false, 'Failed to update gallery image.');
    }

    const updatedImage = await HomeGallery.findById(id);
    sendResponse(res, 200, true, 'Gallery image updated successfully', { image: updatedImage });
  } catch (error) {
    next(error);
  }
};

const deleteHomeGalleryImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const image = await HomeGallery.findById(id);
    if (!image) {
      return sendResponse(res, 404, false, 'Gallery image not found.');
    }

    const deleted = await HomeGallery.delete(id);
    if (!deleted) {
      return sendResponse(res, 400, false, 'Failed to delete gallery image.');
    }

    sendResponse(res, 200, true, 'Gallery image deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData,
  trackVisit,
  getAllServices,
  createService,
  updateService,
  deleteService,
  getAllUsers,
  getUserDetails,
  updateUser,
  deleteUser,
  getReports,
  approveProvider,
  rejectProvider,
  assignServiceToProvider,
  setServiceLocation,
  getAllCategories,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  approveService,
  rejectService,
  getHomeGalleryImages,
  getAllHomeGalleryImages,
  createHomeGalleryImage,
  updateHomeGalleryImage,
  deleteHomeGalleryImage
};


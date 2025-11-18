const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth');
const adminController = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Validation rules for services
const serviceValidation = [
  body('service_name').trim().notEmpty().withMessage('Service name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('service_category').optional().trim(),
  body('category_id').optional().isInt().withMessage('Category ID must be a valid integer'),
  body('image_url').optional().isURL().withMessage('Image URL must be a valid URL'),
  body('provider_id').optional().isInt().withMessage('Provider ID must be a valid integer')
];

/**
 * @swagger
 * /api/admin/dashboard-data:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
router.get('/dashboard-data', adminController.getDashboardData);

/**
 * @swagger
 * /api/admin/track-visit:
 *   post:
 *     summary: Track customer visit
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Visit tracked
 */
router.post('/track-visit', adminController.trackVisit);

/**
 * @swagger
 * /api/admin/services:
 *   get:
 *     summary: Get all services (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search services
 *     responses:
 *       200:
 *         description: List of all services
 *   post:
 *     summary: Create a new service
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
 *               - service_name
 *               - description
 *               - price
 *             properties:
 *               service_name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category_id:
 *                 type: integer
 *               image_url:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service created successfully
 */
router.get('/services', adminController.getAllServices);
router.post('/services', serviceValidation, adminController.createService);

/**
 * @swagger
 * /api/admin/services/{id}:
 *   put:
 *     summary: Update a service
 *     tags: [Admin]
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
 *             properties:
 *               service_name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category_id:
 *                 type: integer
 *               image_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Service updated successfully
 *   delete:
 *     summary: Delete a service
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
 *         description: Service deleted successfully
 */
router.put('/services/:id', serviceValidation, adminController.updateService);
router.delete('/services/:id', adminController.deleteService);
router.post('/services/:id/approve', adminController.approveService);
router.post('/services/:id/reject', adminController.rejectService);


// Users management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserDetails);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Reports
router.get('/reports', adminController.getReports);

// Provider management
router.patch('/providers/:id/approve', adminController.approveProvider);
router.patch('/providers/:id/reject', adminController.rejectProvider);

// Service assignment
router.post('/services/assign-provider', adminController.assignServiceToProvider);
router.post('/services/set-location', adminController.setServiceLocation);

// Category management
const categoryValidation = [
  body('category_name').trim().notEmpty().withMessage('Category name is required'),
  body('description').optional().trim(),
  body('icon').optional().trim(),
  body('display_order').optional().isInt({ min: 0 }).withMessage('Display order must be a non-negative integer'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean')
];

/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     summary: Get all categories (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all categories
 *   post:
 *     summary: Create a new category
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
 *               - category_name
 *             properties:
 *               category_name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *               display_order:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Category created successfully
 */
router.get('/categories', adminController.getAllCategoriesAdmin);
router.post('/categories', categoryValidation, adminController.createCategory);

/**
 * @swagger
 * /api/admin/categories/{id}:
 *   put:
 *     summary: Update a category
 *     tags: [Admin]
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
 *             properties:
 *               category_name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *               display_order:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Category updated successfully
 *   delete:
 *     summary: Delete a category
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
 *         description: Category deleted successfully
 */
router.put('/categories/:id', categoryValidation, adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// Wallet management routes
const adminWalletController = require('../controllers/adminWalletController');

const walletAdjustValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('transaction_type').isIn(['credit', 'debit']).withMessage('Transaction type must be credit or debit'),
  body('description').optional().trim()
];

/**
 * @swagger
 * /api/admin/wallets:
 *   get:
 *     summary: Get all customer wallets
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wallets retrieved successfully
 */
router.get('/wallets', adminWalletController.getAllWallets);

/**
 * @swagger
 * /api/admin/wallets/{userId}:
 *   get:
 *     summary: Get customer wallet details
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Wallet retrieved successfully
 */
router.get('/wallets/:userId', adminWalletController.getCustomerWallet);

/**
 * @swagger
 * /api/admin/wallets/{userId}/transactions:
 *   get:
 *     summary: Get customer wallet transactions
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 */
router.get('/wallets/:userId/transactions', adminWalletController.getCustomerTransactions);

/**
 * @swagger
 * /api/admin/wallet-transactions:
 *   get:
 *     summary: Get all wallet transactions
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 */
router.get('/wallet-transactions', adminWalletController.getAllTransactions);

/**
 * @swagger
 * /api/admin/wallets/{userId}/adjust:
 *   post:
 *     summary: Adjust customer wallet balance
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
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
 *               - amount
 *               - transaction_type
 *             properties:
 *               amount:
 *                 type: number
 *               transaction_type:
 *                 type: string
 *                 enum: [credit, debit]
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Wallet adjusted successfully
 */
router.post('/wallets/:userId/adjust', walletAdjustValidation, adminWalletController.adjustWallet);

module.exports = router;


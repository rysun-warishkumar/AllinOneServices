const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth');
const adminController = require('../controllers/adminController');

// Public route for home gallery images (must be before auth middleware)
router.get('/home-gallery/public', adminController.getHomeGalleryImages);

// All other admin routes require authentication and admin role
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

// Coupon management routes
const couponController = require('../controllers/couponController');

/**
 * @swagger
 * /api/admin/coupons:
 *   get:
 *     summary: Get all coupons
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupons retrieved successfully
 *   post:
 *     summary: Create a new coupon
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Coupon created successfully
 */
router.get('/coupons', couponController.getAllCoupons);
router.post('/coupons', [
  body('coupon_code').trim().notEmpty().withMessage('Coupon code is required').isLength({ min: 3, max: 50 }).withMessage('Coupon code must be between 3 and 50 characters'),
  body('discount_type').isIn(['fixed', 'percentage']).withMessage('Discount type must be fixed or percentage'),
  body('discount_value').isFloat({ min: 0.01 }).withMessage('Discount value must be greater than 0'),
  body('minimum_amount').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0 }).withMessage('Minimum amount must be 0 or greater'),
  body('maximum_discount').optional({ nullable: true, checkFalsy: true }).custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return parseFloat(value) >= 0;
  }).withMessage('Maximum discount must be 0 or greater'),
  body('usage_limit').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Usage limit must be a positive integer'),
  body('per_user_limit').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Per user limit must be a positive integer'),
  body('start_date').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').isISO8601().withMessage('End date must be a valid date'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
  body('applicable_to').optional().isIn(['all', 'service', 'category']).withMessage('Applicable to must be all, service, or category'),
  body('applicable_service_id').optional({ nullable: true, checkFalsy: true }).custom((value, { req }) => {
    if (req.body.applicable_to === 'service') {
      if (!value) return false;
      return Number.isInteger(parseInt(value));
    }
    return true;
  }).withMessage('Applicable service ID must be a valid integer when applicable_to is service'),
  body('applicable_category_id').optional({ nullable: true, checkFalsy: true }).custom((value, { req }) => {
    if (req.body.applicable_to === 'category') {
      if (!value) return false;
      return Number.isInteger(parseInt(value));
    }
    return true;
  }).withMessage('Applicable category ID must be a valid integer when applicable_to is category')
], couponController.createCoupon);

/**
 * @swagger
 * /api/admin/coupons/{id}:
 *   get:
 *     summary: Get coupon by ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon retrieved successfully
 *   put:
 *     summary: Update coupon
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon updated successfully
 *   delete:
 *     summary: Delete coupon
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon deleted successfully
 */
router.get('/coupons/:id', couponController.getCouponById);
router.put('/coupons/:id', [
  body('coupon_code').optional().trim().isLength({ min: 3, max: 50 }).withMessage('Coupon code must be between 3 and 50 characters'),
  body('discount_type').optional().isIn(['fixed', 'percentage']).withMessage('Discount type must be fixed or percentage'),
  body('discount_value').optional().isFloat({ min: 0.01 }).withMessage('Discount value must be greater than 0'),
  body('minimum_amount').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0 }).withMessage('Minimum amount must be 0 or greater'),
  body('maximum_discount').optional({ nullable: true, checkFalsy: true }).custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return parseFloat(value) >= 0;
  }).withMessage('Maximum discount must be 0 or greater'),
  body('usage_limit').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Usage limit must be a positive integer'),
  body('per_user_limit').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Per user limit must be a positive integer'),
  body('start_date').optional().isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().isISO8601().withMessage('End date must be a valid date'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
  body('applicable_to').optional().isIn(['all', 'service', 'category']).withMessage('Applicable to must be all, service, or category'),
  body('applicable_service_id').optional({ nullable: true, checkFalsy: true }).custom((value, { req }) => {
    if (req.body.applicable_to === 'service') {
      if (!value) return false;
      return Number.isInteger(parseInt(value));
    }
    return true;
  }).withMessage('Applicable service ID must be a valid integer when applicable_to is service'),
  body('applicable_category_id').optional({ nullable: true, checkFalsy: true }).custom((value, { req }) => {
    if (req.body.applicable_to === 'category') {
      if (!value) return false;
      return Number.isInteger(parseInt(value));
    }
    return true;
  }).withMessage('Applicable category ID must be a valid integer when applicable_to is category')
], couponController.updateCoupon);
router.delete('/coupons/:id', couponController.deleteCoupon);

/**
 * @swagger
 * /api/admin/coupons/{id}/usage:
 *   get:
 *     summary: Get coupon usage history
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Usage history retrieved successfully
 */
router.get('/coupons/:id/usage', couponController.getCouponUsage);

// Home Gallery Management Routes
const galleryValidation = [
  body('image_url').trim().notEmpty().withMessage('Image URL is required'),
  body('custom_text').optional().trim().isLength({ max: 255 }).withMessage('Custom text must be less than 255 characters'),
  body('display_order').optional().isInt({ min: 0 }).withMessage('Display order must be a non-negative integer'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean')
];

/**
 * @swagger
 * /api/admin/home-gallery:
 *   get:
 *     summary: Get all home gallery images (admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gallery images retrieved successfully
 */
router.get('/home-gallery', authenticate, authorize('admin'), adminController.getAllHomeGalleryImages);

/**
 * @swagger
 * /api/admin/home-gallery/public:
 *   get:
 *     summary: Get active home gallery images (public)
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Gallery images retrieved successfully
 */
// Public route moved to top of file (before auth middleware)

/**
 * @swagger
 * /api/admin/home-gallery:
 *   post:
 *     summary: Create a new home gallery image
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
 *               - image_url
 *             properties:
 *               image_url:
 *                 type: string
 *               custom_text:
 *                 type: string
 *                 description: Optional custom text to display on hover (max 255 characters)
 *                 maxLength: 255
 *               display_order:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Gallery image created successfully
 */
router.post('/home-gallery', authenticate, authorize('admin'), galleryValidation, adminController.createHomeGalleryImage);

/**
 * @swagger
 * /api/admin/home-gallery/:id:
 *   put:
 *     summary: Update a home gallery image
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
 *               image_url:
 *                 type: string
 *               custom_text:
 *                 type: string
 *                 description: Optional custom text to display on hover (max 255 characters, leave empty to remove)
 *                 maxLength: 255
 *               display_order:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Gallery image updated successfully
 */
router.put('/home-gallery/:id', authenticate, authorize('admin'), galleryValidation, adminController.updateHomeGalleryImage);

/**
 * @swagger
 * /api/admin/home-gallery/:id:
 *   delete:
 *     summary: Delete a home gallery image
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
 *         description: Gallery image deleted successfully
 */
router.delete('/home-gallery/:id', authenticate, authorize('admin'), adminController.deleteHomeGalleryImage);

module.exports = router;


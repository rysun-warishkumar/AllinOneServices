const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const uploadController = require('../controllers/uploadController');

/**
 * @swagger
 * /api/upload/service-image:
 *   post:
 *     summary: Upload service image (Admin and Provider)
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *       400:
 *         description: Invalid file or file too large
 */
// Upload route - accessible to admins and providers
router.post('/service-image', authenticate, (req, res, next) => {
  // Allow both admin and provider roles
  if (req.user.user_type === 'admin' || req.user.user_type === 'provider') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Insufficient permissions.'
    });
  }
}, uploadController.uploadServiceImage);

module.exports = router;


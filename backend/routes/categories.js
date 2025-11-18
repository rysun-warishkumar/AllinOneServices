const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { sendResponse } = require('../utils/response');

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Get all active categories
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: List of active categories
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     categories:
 *                       type: array
 *                       items:
 *                         type: object
 */
// Public route to get all active categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.findAll({ is_active: true });
    sendResponse(res, 200, true, 'Categories retrieved successfully', { categories });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


const Review = require('../models/Review');
const Booking = require('../models/Booking');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const createReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { booking_id, rating, comment } = req.body;

    // Check if booking exists and belongs to user
    const booking = await Booking.findById(booking_id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    if (booking.user_id !== req.user.id) {
      return sendResponse(res, 403, false, 'You can only review your own bookings.');
    }

    if (booking.status !== 'completed') {
      return sendResponse(res, 400, false, 'You can only review completed bookings.');
    }

    // Check if review already exists
    const existingReview = await Review.findByBookingId(booking_id);
    if (existingReview) {
      return sendResponse(res, 409, false, 'Review already exists for this booking.');
    }

    const reviewId = await Review.create({
      booking_id,
      rating,
      comment
    });

    const review = await Review.findByBookingId(booking_id);

    sendResponse(res, 201, true, 'Review created successfully', { review });
  } catch (error) {
    next(error);
  }
};

const getReviewsByService = async (req, res, next) => {
  try {
    const { service_id } = req.params;

    const reviews = await Review.findByServiceId(service_id);
    const ratingStats = await Review.getAverageRating(service_id);

    sendResponse(res, 200, true, 'Reviews retrieved successfully', {
      reviews,
      rating_stats: ratingStats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getReviewsByService
};


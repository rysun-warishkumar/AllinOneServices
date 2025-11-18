const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const User = require('../models/User');
const ServiceProvider = require('../models/ServiceProvider');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const createBooking = async (req, res, next) => {
  const connection = await require('../config/database').getConnection();
  
  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { service_id, booking_time, address, special_requirements, payment_method, coupon_id, items } = req.body;
    const user_id = req.user.id;

    // Check if it's multi-service booking
    const isMultiService = items && Array.isArray(items) && items.length > 0;
    
    if (isMultiService) {
      // Multi-service booking flow
      if (items.length === 0) {
        await connection.rollback();
        return sendResponse(res, 400, false, 'At least one service is required for booking.');
      }

      // Validate all services exist and are available
      const services = [];
      let totalAmount = 0;
      const BookingItem = require('../models/BookingItem');

      for (const item of items) {
        if (!item.service_id) {
          await connection.rollback();
          return sendResponse(res, 400, false, 'Service ID is required for all items.');
        }

        const service = await Service.findById(item.service_id);
        if (!service) {
          await connection.rollback();
          return sendResponse(res, 404, false, `Service with ID ${item.service_id} not found.`);
        }

        services.push(service);
        totalAmount += parseFloat(service.price) * (item.quantity || 1);
      }

      // Validate and apply overall coupon if provided
      let overallCouponDiscount = 0;
      let finalCouponId = null;

      if (coupon_id) {
        const coupon = await Coupon.findById(coupon_id);
        if (coupon) {
          // For multi-service, validate coupon against total amount
          // Check if coupon applies to 'all' or specific services
          const validation = await Coupon.validateCoupon(
            coupon.coupon_code,
            user_id,
            items[0].service_id, // Use first service for validation
            totalAmount
          );

          if (validation.valid) {
            overallCouponDiscount = validation.coupon.discount_amount;
            finalCouponId = coupon_id;

            // Record coupon usage
            await Coupon.recordUsage(
              coupon_id,
              user_id,
              null,
              overallCouponDiscount,
              totalAmount,
              totalAmount - overallCouponDiscount,
              connection
            );
          } else {
            await connection.rollback();
            return sendResponse(res, 400, false, validation.error);
          }
        }
      }

      // Prepare booking items
      const bookingItems = items.map((item, index) => ({
        service_id: item.service_id,
        service_price: parseFloat(services[index].price),
        quantity: item.quantity || 1,
        special_requirements: item.special_requirements || null,
        coupon_id: null, // Individual item coupons not supported yet
        coupon_discount_amount: 0
      }));

      const finalTotal = Math.max(0, totalAmount - overallCouponDiscount);

      // Create booking with items
      const bookingId = await Booking.create({
        service_id: items[0].service_id, // First service for backward compatibility
        user_id,
        booking_time,
        address,
        special_requirements,
        payment_method: payment_method || 'cash',
        coupon_id: finalCouponId,
        coupon_discount_amount: overallCouponDiscount,
        total_amount: finalTotal,
        items: bookingItems
      }, connection);

      // Update coupon usage with booking_id
      if (finalCouponId) {
        await connection.execute(
          'UPDATE coupon_usage SET booking_id = ? WHERE coupon_id = ? AND user_id = ? AND booking_id IS NULL ORDER BY id DESC LIMIT 1',
          [bookingId, finalCouponId, user_id]
        );
      }

      await connection.commit();
      const booking = await Booking.findById(bookingId);
      connection.release();

      // Create notification for admin about new booking
      try {
        const adminUsers = await User.findAll({ user_type: 'admin' });
        const serviceNames = booking.items?.map(item => item.service_name).join(', ') || 'Multiple services';
        
        for (const admin of adminUsers) {
          await Notification.create({
            user_id: admin.id,
            type: 'booking_created',
            title: 'New Booking Request',
            message: `A new booking has been created for ${serviceNames}. Booking ID: #${bookingId}`,
            reference_type: 'booking',
            reference_id: bookingId
          });
        }
      } catch (notifError) {
        console.error('Failed to create notification:', notifError);
        // Don't fail the booking creation if notification fails
      }

      return sendResponse(res, 201, true, 'Multi-service booking created successfully. Your booking is pending and awaiting admin approval and provider assignment.', {
        booking
      });
    } else {
      // Single service booking flow (existing logic)
      if (!service_id) {
        await connection.rollback();
        return sendResponse(res, 400, false, 'Service ID is required.');
      }

      const service = await Service.findById(service_id);
      if (!service) {
        await connection.rollback();
        return sendResponse(res, 404, false, 'Service not found.');
      }

      let couponDiscountAmount = 0;
      let finalCouponId = null;

      // Validate and apply coupon if provided
      if (coupon_id) {
        const coupon = await Coupon.findById(coupon_id);
        if (coupon) {
          const validation = await Coupon.validateCoupon(
            coupon.coupon_code,
            user_id,
            service_id,
            parseFloat(service.price)
          );

          if (validation.valid) {
            couponDiscountAmount = validation.coupon.discount_amount;
            finalCouponId = coupon_id;

            // Record coupon usage
            await Coupon.recordUsage(
              coupon_id,
              user_id,
              null,
              couponDiscountAmount,
              parseFloat(service.price),
              parseFloat(service.price) - couponDiscountAmount,
              connection
            );
          } else {
            await connection.rollback();
            return sendResponse(res, 400, false, validation.error);
          }
        }
      }

      const finalAmount = parseFloat(service.price) - couponDiscountAmount;

      const bookingId = await Booking.create({
        service_id,
        user_id,
        booking_time,
        address,
        special_requirements,
        payment_method: payment_method || 'cash',
        coupon_id: finalCouponId,
        coupon_discount_amount: couponDiscountAmount,
        total_amount: finalAmount
      }, connection);

      // Update coupon usage with booking_id
      if (finalCouponId) {
        await connection.execute(
          'UPDATE coupon_usage SET booking_id = ? WHERE coupon_id = ? AND user_id = ? AND booking_id IS NULL ORDER BY id DESC LIMIT 1',
          [bookingId, finalCouponId, user_id]
        );
      }

      await connection.commit();
      const booking = await Booking.findById(bookingId);
      connection.release();

      // Create notification for admin about new booking
      try {
        const adminUsers = await User.findAll({ user_type: 'admin' });
        const service = await Service.findById(service_id);
        const serviceName = service?.service_name || 'Service';
        
        for (const admin of adminUsers) {
          await Notification.create({
            user_id: admin.id,
            type: 'booking_created',
            title: 'New Booking Request',
            message: `A new booking has been created for ${serviceName}. Booking ID: #${bookingId}`,
            reference_type: 'booking',
            reference_id: bookingId
          });
        }
      } catch (notifError) {
        console.error('Failed to create notification:', notifError);
        // Don't fail the booking creation if notification fails
      }

      return sendResponse(res, 201, true, 'Booking created successfully. Your booking is pending and awaiting admin approval and provider assignment.', {
        booking
      });
    }
  } catch (error) {
    await connection.rollback();
    connection.release();
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filters = { user_id: req.user.id };

    if (status) filters.status = status;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const getProviderBookings = async (req, res, next) => {
  try {
    const ServiceProvider = require('../models/ServiceProvider');
    const { status } = req.query;

    // Get provider profile
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found.');
    }

    const filters = { assigned_provider_id: provider.id };
    if (status) filters.status = status;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);

    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if user has access to this booking
    if (req.user.user_type !== 'admin' && booking.user_id !== req.user.id) {
      return sendResponse(res, 403, false, 'Access denied.');
    }

    sendResponse(res, 200, true, 'Booking retrieved successfully', { booking });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, user_id, assigned_provider_id } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (user_id) filters.user_id = user_id;
    if (assigned_provider_id) filters.assigned_provider_id = assigned_provider_id;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const assignProvider = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { assigned_provider_id } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    if (booking.status !== 'pending') {
      return sendResponse(res, 400, false, 'Booking must be in pending status to assign a provider.');
    }

    await Booking.update(id, {
      assigned_provider_id,
      status: 'assigned'
    });

    const updatedBooking = await Booking.findById(id);

    // Create notification for the assigned provider
    try {
      const provider = await ServiceProvider.findById(assigned_provider_id);
      if (provider && provider.user_id) {
        const service = await Service.findById(booking.service_id);
        const serviceName = service?.service_name || 'Service';
        
        await Notification.create({
          user_id: provider.user_id,
          type: 'booking_assigned',
          title: 'New Service Assignment',
          message: `You have been assigned a new booking for ${serviceName}. Booking ID: #${id}`,
          reference_type: 'booking',
          reference_id: id
        });
      }
    } catch (notifError) {
      console.error('Failed to create notification:', notifError);
      // Don't fail the assignment if notification fails
    }

    sendResponse(res, 200, true, 'Provider assigned successfully', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return sendResponse(res, 400, false, 'Invalid status.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check permissions
    if (req.user.user_type === 'provider') {
      // Get provider ID from user_id
      const ServiceProvider = require('../models/ServiceProvider');
      const provider = await ServiceProvider.findByUserId(req.user.id);
      if (!provider || booking.assigned_provider_id !== provider.id) {
        return sendResponse(res, 403, false, 'You can only update bookings assigned to you.');
      }
    } else if (req.user.user_type === 'customer') {
      if (booking.user_id !== req.user.id && status !== 'cancelled') {
        return sendResponse(res, 403, false, 'You can only cancel your own bookings.');
      }
    }

    // If booking is being cancelled and payment was via wallet, process refund
    if (status === 'cancelled' && booking.payment_method === 'wallet' && booking.status !== 'cancelled') {
      try {
        const Wallet = require('../models/Wallet');
        const WalletTransaction = require('../models/WalletTransaction');
        const pool = require('../config/database');
        const connection = await pool.getConnection();
        
        try {
          await connection.beginTransaction();

          // Get customer wallet
          const wallet = await Wallet.findByUserId(booking.user_id);
          if (wallet) {
            // Calculate refund amount (service price + extra charges if any)
            const refundAmount = parseFloat(booking.price || 0) + parseFloat(booking.extra_charges_total || 0);
            
            if (refundAmount > 0) {
              // Add refund to wallet
              await Wallet.addBalance(wallet.id, refundAmount);

              // Create refund transaction
              await WalletTransaction.create({
                wallet_id: wallet.id,
                transaction_type: 'credit',
                amount: refundAmount,
                description: `Refund for cancelled booking #${id}`,
                reference_type: 'refund',
                reference_id: id,
                status: 'completed'
              });
            }
          }

          await connection.commit();
        } catch (refundError) {
          await connection.rollback();
          console.error('Error processing wallet refund:', refundError);
          // Continue with cancellation even if refund fails
        } finally {
          connection.release();
        }
      } catch (error) {
        console.error('Error in refund process:', error);
        // Continue with cancellation even if refund fails
      }
    }

    await Booking.update(id, { status });

    const updatedBooking = await Booking.findById(id);

    sendResponse(res, 200, true, 'Booking status updated successfully', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const verifyOTP = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { otp } = req.body;

    if (!otp) {
      return sendResponse(res, 400, false, 'OTP is required.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    const verified = await Booking.verifyOTP(id, otp);
    if (!verified) {
      return sendResponse(res, 400, false, 'Invalid OTP.');
    }

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'OTP verified. Service started.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const completeService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to complete.');
    }

    // Check if payment is required and received (only if there are extra charges and bill is generated)
    if (booking.extra_charges_total > 0 && booking.bill_generated && !booking.payment_received) {
      return sendResponse(res, 400, false, 'Please mark payment as received before completing the service.');
    }

    await Booking.update(id, { completed_at: true });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Service completed successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const addExtraCharge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_name, price } = req.body;

    if (!item_name || !price) {
      return sendResponse(res, 400, false, 'Item name and price are required.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to add extra charges.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    await ExtraCharge.create(id, item_name, parseFloat(price));

    // Update total extra charges
    const total = await ExtraCharge.calculateTotal(id);
    await Booking.update(id, { extra_charges_total: total });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Extra charge added successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const getExtraCharges = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    const extraCharges = await ExtraCharge.findByBookingId(id);

    sendResponse(res, 200, true, 'Extra charges retrieved successfully.', {
      extra_charges: extraCharges,
      total: booking.extra_charges_total || 0
    });
  } catch (error) {
    next(error);
  }
};

const deleteExtraCharge = async (req, res, next) => {
  try {
    const { id, chargeId } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    await ExtraCharge.delete(chargeId);

    // Update total extra charges
    const total = await ExtraCharge.calculateTotal(id);
    await Booking.update(id, { extra_charges_total: total });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Extra charge deleted successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const generateBill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { payment_option } = req.body;

    if (!payment_option || !['qr_code', 'payment_link', 'cash'].includes(payment_option)) {
      return sendResponse(res, 400, false, 'Valid payment option is required (qr_code, payment_link, or cash).');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to generate bill.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    const extraCharges = await ExtraCharge.findByBookingId(id);
    const extraChargesTotal = await ExtraCharge.calculateTotal(id);

    if (extraChargesTotal === 0) {
      return sendResponse(res, 400, false, 'No extra charges to generate bill for.');
    }

    // Determine bill amount based on payment method
    // USE CASE 1: Payment already made (online/dummy) - generate separate bill for extra charges only
    // USE CASE 2: Payment mode is cash - generate combined bill (service + extra charges)
    const isPaymentAlreadyMade = booking.payment_method === 'online' || booking.payment_method === 'dummy';
    const billAmount = isPaymentAlreadyMade ? extraChargesTotal : (parseFloat(booking.price) + extraChargesTotal);

    // Generate payment details based on option
    let paymentQrCode = null;
    let paymentLink = null;

    if (payment_option === 'qr_code') {
      // Generate dummy QR code data (in production, use actual QR code generation)
      paymentQrCode = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="white"/><text x="50%" y="50%" text-anchor="middle" dy=".3em">QR Code for Booking #${id}</text><text x="50%" y="60%" text-anchor="middle" dy=".3em" font-size="12">Amount: ₹${billAmount}</text></svg>`).toString('base64')}`;
    } else if (payment_option === 'payment_link') {
      // Generate dummy payment link (in production, use actual payment gateway)
      paymentLink = `${req.protocol}://${req.get('host')}/payment/booking/${id}?amount=${billAmount}`;
    }

    await Booking.update(id, {
      bill_generated: true,
      payment_option: payment_option,
      payment_qr_code: paymentQrCode,
      payment_link: paymentLink
    });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Bill generated successfully.', {
      booking: updatedBooking,
      bill: {
        service_price: parseFloat(booking.price),
        extra_charges: extraCharges,
        extra_charges_total: extraChargesTotal,
        bill_amount: billAmount,
        total_amount: parseFloat(booking.price) + extraChargesTotal,
        is_combined_bill: !isPaymentAlreadyMade,
        payment_option: payment_option,
        payment_qr_code: paymentQrCode,
        payment_link: paymentLink
      }
    });
  } catch (error) {
    next(error);
  }
};

const markPaymentReceived = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (!booking.bill_generated) {
      return sendResponse(res, 400, false, 'Bill must be generated before marking payment as received.');
    }

    if (booking.payment_received) {
      return sendResponse(res, 400, false, 'Payment already marked as received.');
    }

    await Booking.update(id, { payment_received: true });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Payment marked as received successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  getAllBookings,
  assignProvider,
  updateBookingStatus,
  verifyOTP,
  completeService,
  addExtraCharge,
  getExtraCharges,
  deleteExtraCharge,
  generateBill,
  markPaymentReceived
};


import api from './api';

export const couponService = {
  // Validate coupon code (Customer)
  validateCoupon: (data) => api.post('/coupons/validate', data),
};


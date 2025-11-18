import api from './api';

export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getProviderBookings: (params) => api.get('/bookings/provider-bookings', { params }),
  getAll: (params) => api.get('/bookings/all', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  assignProvider: (id, providerId) => api.patch(`/bookings/${id}/assign-provider`, { assigned_provider_id: providerId }),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
  verifyOTP: (id, otp) => api.post(`/bookings/${id}/verify-otp`, { otp }),
  completeService: (id) => api.patch(`/bookings/${id}/complete`),
  addExtraCharge: (id, itemName, price) => api.post(`/bookings/${id}/extra-charges`, { item_name: itemName, price }),
  getExtraCharges: (id) => api.get(`/bookings/${id}/extra-charges`),
  deleteExtraCharge: (id, chargeId) => api.delete(`/bookings/${id}/extra-charges/${chargeId}`),
  generateBill: (id, paymentOption) => api.post(`/bookings/${id}/generate-bill`, { payment_option: paymentOption }),
  markPaymentReceived: (id) => api.patch(`/bookings/${id}/mark-payment-received`)
};


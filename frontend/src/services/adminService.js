import api from './api';

export const adminService = {
  getDashboardData: () => api.get('/admin/dashboard-data'),
  trackVisit: (data) => api.post('/admin/track-visit', data),
  
  // Services
  getAllServices: (params) => api.get('/admin/services', { params }),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),
  approveService: (id) => api.post(`/admin/services/${id}/approve`),
  rejectService: (id, rejectionReason) => api.post(`/admin/services/${id}/reject`, { rejection_reason: rejectionReason }),
  
  // Users
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getUserDetails: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  // Reports
  getReports: (params) => api.get('/admin/reports', { params }),
  
  // Categories
  getAllCategories: () => api.get('/admin/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  
  // Providers
  getAllProviders: (params) => api.get('/service-providers', { params }),
  
  // Wallets
  getAllWallets: (params) => api.get('/admin/wallets', { params }),
  getCustomerWallet: (userId) => api.get(`/admin/wallets/${userId}`),
  getCustomerTransactions: (userId, params) => api.get(`/admin/wallets/${userId}/transactions`, { params }),
  getAllTransactions: (params) => api.get('/admin/wallet-transactions', { params }),
  adjustWallet: (userId, data) => api.post(`/admin/wallets/${userId}/adjust`, data),
  
  // Coupons
  getAllCoupons: (params) => api.get('/admin/coupons', { params }),
  getCouponById: (id) => api.get(`/admin/coupons/${id}`),
  createCoupon: (data) => api.post('/admin/coupons', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  getCouponUsage: (id) => api.get(`/admin/coupons/${id}/usage`),
  // Home Gallery Management
  getHomeGalleryImages: () => api.get('/admin/home-gallery/public'),
  getAllHomeGalleryImages: () => api.get('/admin/home-gallery'),
  createHomeGalleryImage: (data) => api.post('/admin/home-gallery', data),
  updateHomeGalleryImage: (id, data) => api.put(`/admin/home-gallery/${id}`, data),
  deleteHomeGalleryImage: (id) => api.delete(`/admin/home-gallery/${id}`),
};

export const uploadService = {
  uploadServiceImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/service-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};


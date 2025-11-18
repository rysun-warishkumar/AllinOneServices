import api from './api';

export const providerService = {
  // Get provider profile
  getProfile: () => api.get('/service-providers/profile'),
  
  // Get all services for the logged-in provider
  getMyServices: () => api.get('/provider/services'),
  
  // Create a new service (will be pending approval)
  createService: (data) => api.post('/provider/services', data),
  
  // Get service by ID
  getServiceById: (id) => api.get(`/provider/services/${id}`),
  
  // Update service
  updateService: (id, data) => api.put(`/provider/services/${id}`, data),
  
  // Delete service
  deleteService: (id) => api.delete(`/provider/services/${id}`),
};

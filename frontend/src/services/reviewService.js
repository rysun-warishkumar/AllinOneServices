import api from './api';

export const reviewService = {
  create: (data) => api.post('/reviews', data),
  getByService: (serviceId) => api.get(`/reviews/service/${serviceId}`)
};


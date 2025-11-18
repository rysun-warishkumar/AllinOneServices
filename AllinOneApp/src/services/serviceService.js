import api from '../config/api';

export const serviceService = {
  getAll: async (params = {}) => {
    const response = await api.get('/services', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },
};


import api from '../config/api';

export const providerService = {
  getProfile: async () => {
    const response = await api.get('/service-providers/profile');
    return response.data;
  },

  createProfile: async (profileData) => {
    const response = await api.post('/service-providers/profile', profileData);
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/service-providers/profile', profileData);
    return response.data;
  },

  getBookings: async () => {
    const response = await api.get('/bookings/provider-bookings');
    return response.data;
  },
};


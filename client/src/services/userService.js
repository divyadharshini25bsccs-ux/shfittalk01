import api from './api.js';

export const userService = {
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
  changePassword: async (payload) => {
    const { data } = await api.put('/users/change-password', payload);
    return data;
  },
  deleteAccount: async (password) => {
    const { data } = await api.delete('/users/account', { data: { password } });
    return data;
  },
};

export default userService;

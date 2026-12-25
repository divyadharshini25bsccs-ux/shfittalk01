import api from './api.js';

export const thoughtService = {
  create: async (payload) => {
    const { data } = await api.post('/thoughts', payload);
    return data;
  },
  list: async (params = {}) => {
    const { data } = await api.get('/thoughts', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/thoughts/${id}`);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/thoughts/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/thoughts/${id}`);
    return data;
  },
  exportAll: async () => {
    const { data } = await api.get('/thoughts/export', { responseType: 'blob' });
    return data;
  },
};

export default thoughtService;

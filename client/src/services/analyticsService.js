import api from './api.js';

export const analyticsService = {
  dashboard: async () => {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },
  thinkingTraps: async () => {
    const { data } = await api.get('/analytics/thinking-traps');
    return data;
  },
  emotions: async () => {
    const { data } = await api.get('/analytics/emotions');
    return data;
  },
  activity: async (range = 'weekly') => {
    const { data } = await api.get('/analytics/activity', { params: { range } });
    return data;
  },
};

export default analyticsService;

import api from './api.js';

export const cbtService = {
  getDistortions: async () => {
    const { data } = await api.get('/cbt/distortions');
    return data;
  },
  analyseThought: async ({ thought, situation }) => {
    const { data } = await api.post('/cbt/analyse-thought', { thought, situation });
    return data;
  },
  generateQuestions: async (payload) => {
    const { data } = await api.post('/cbt/generate-questions', payload);
    return data;
  },
  generateBalancedThought: async (payload) => {
    const { data } = await api.post('/cbt/generate-balanced-thought', payload);
    return data;
  },
};

export default cbtService;

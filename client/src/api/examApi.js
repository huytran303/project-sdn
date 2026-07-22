import axiosClient from './axiosClient.js';

const examApi = {
  create: () => axiosClient.post('/exams'),
  getActive: () => axiosClient.get('/exams/active'),
  submit: (id, answers) => axiosClient.post(`/exams/${id}/submit`, { answers }),
  getHistory: () => axiosClient.get('/exams/history'),
  getLeaderboard: () => axiosClient.get('/exams/leaderboard'),
  getById: (id) => axiosClient.get(`/exams/${id}`),
};

export default examApi;

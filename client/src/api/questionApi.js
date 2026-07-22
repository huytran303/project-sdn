import axiosClient from './axiosClient.js';

const questionApi = {
  getCategories: () => axiosClient.get('/questions/categories'),
  getAll: (params) => axiosClient.get('/questions', { params }),
  getById: (id) => axiosClient.get(`/questions/${id}`),
  create: (data) => axiosClient.post('/questions', data),
  update: (id, data) => axiosClient.put(`/questions/${id}`, data),
  remove: (id) => axiosClient.delete(`/questions/${id}`),
};

export default questionApi;

import apiClient from './client.js';

export const authAPI = {
  register: async (name, email, password) => {
    const response = await apiClient.post('/auth/register', { name, email, password });
    return response.data;
  },

  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },
};

export const tasksAPI = {
  create: async (title, description, status) => {
    const response = await apiClient.post('/tasks', { title, description, status });
    return response.data;
  },

  getAll: async () => {
    const response = await apiClient.get('/tasks');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  update: async (id, updates) => {
    const response = await apiClient.put(`/tasks/${id}`, updates);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  },
};

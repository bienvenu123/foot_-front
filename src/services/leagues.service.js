// src/services/leagues.service.js
import api from './api';

export const leaguesService = {
  getAll: async (params = {}) => {
    const response = await api.get('/leagues', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/leagues/${id}`);
    return response.data;
  },

  create: async (leagueData) => {
    const response = await api.post('/leagues', leagueData);
    return response.data;
  },

  update: async (id, leagueData) => {
    const response = await api.put(`/leagues/${id}`, leagueData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/leagues/${id}`);
    return response.data;
  },

  search: async (searchTerm) => {
    const response = await api.get('/leagues', {
      params: { search: searchTerm }
    });
    return response.data;
  }
};
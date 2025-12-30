import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

export const playersService = {
  // Get all players
  async getAll() {
    try {
      const response = await axios.get(`${API_URL}/players`);
      return response.data;
    } catch (error) {
      console.error('Error fetching players:', error);
      throw error;
    }
  },

  // Get player by ID
  async getById(id) {
    try {
      const response = await axios.get(`${API_URL}/players/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching player:', error);
      throw error;
    }
  },

  // Create new player
  async create(playerData) {
    try {
      const response = await axios.post(`${API_URL}/players`, playerData);
      return response.data;
    } catch (error) {
      console.error('Error creating player:', error);
      throw error;
    }
  },

  // Update player
  async update(id, playerData) {
    try {
      const response = await axios.put(`${API_URL}/players/${id}`, playerData);
      return response.data;
    } catch (error) {
      console.error('Error updating player:', error);
      throw error;
    }
  },

  // Delete player
  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/players/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting player:', error);
      throw error;
    }
  },

  // Search players
  async search(query) {
    try {
      // If your backend supports search endpoint
      if (query.trim() === '') {
        return this.getAll();
      }
      const response = await axios.get(`${API_URL}/players/search?q=${query}`);
      return response.data;
    } catch (error) {
      console.error('Error searching players:', error);
      // Fallback to client-side search
      const allPlayers = await this.getAll();
      return allPlayers.filter(player => 
        player.full_name?.toLowerCase().includes(query.toLowerCase()) ||
        player.position?.toLowerCase().includes(query.toLowerCase()) ||
        player.nationality?.toLowerCase().includes(query.toLowerCase()) ||
        player.email?.toLowerCase().includes(query.toLowerCase())
      );
    }
  },

  // Get player statistics
  async getStatistics(playerId) {
    try {
      const response = await axios.get(`${API_URL}/players/${playerId}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching player statistics:', error);
      throw error;
    }
  }
};
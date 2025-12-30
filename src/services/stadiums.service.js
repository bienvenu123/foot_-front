// src/services/stadiums.service.js - COMPLETE VERSION
const API_URL = 'http://localhost:4000/api/stadiums';

export const stadiumsService = {
  /**
   * Get all stadiums
   */
  async getAll() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching stadiums:', error);
      throw error;
    }
  },

  /**
   * Get stadium by ID
   */
  async getById(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching stadium ${id}:`, error);
      throw error;
    }
  },

  /**
   * Create new stadium
   */
  async create(stadiumData) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stadiumData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create stadium');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating stadium:', error);
      throw error;
    }
  },

  /**
   * Update stadium
   */
  async update(id, stadiumData) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stadiumData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update stadium');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error updating stadium ${id}:`, error);
      throw error;
    }
  },

  /**
   * Delete stadium
   */
  async delete(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete stadium');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error deleting stadium ${id}:`, error);
      throw error;
    }
  },

  /**
   * Search stadiums
   */
  async search(searchTerm) {
    try {
      const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(searchTerm)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error searching stadiums:', error);
      throw error;
    }
  },

  /**
   * Get stadiums by country
   */
  async getByCountry(country) {
    try {
      const response = await fetch(`${API_URL}/country/${encodeURIComponent(country)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching stadiums for country ${country}:`, error);
      throw error;
    }
  },

  /**
   * Get stadiums by city
   */
  async getByCity(city) {
    try {
      const response = await fetch(`${API_URL}/city/${encodeURIComponent(city)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching stadiums for city ${city}:`, error);
      throw error;
    }
  },

  /**
   * Get stadiums by surface type
   */
  async getBySurfaceType(surfaceType) {
    try {
      const response = await fetch(`${API_URL}/surface/${surfaceType}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching stadiums with surface ${surfaceType}:`, error);
      throw error;
    }
  },

  /**
   * Get stadiums by minimum capacity
   */
  async getByMinCapacity(minCapacity) {
    try {
      const response = await fetch(`${API_URL}/capacity/${minCapacity}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching stadiums with capacity >= ${minCapacity}:`, error);
      throw error;
    }
  },

  /**
   * Get stadium statistics
   */
  async getStatistics() {
    try {
      const response = await fetch(`${API_URL}/statistics`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching stadium statistics:', error);
      throw error;
    }
  }
};
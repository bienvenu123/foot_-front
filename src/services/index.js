// src/services/index.js
import api from './api';

// Mock data generator
const generateMockPlayers = () => [
  {
    id: 1,
    full_name: 'Lionel Messi',
    position: 'Forward',
    date_of_birth: '1987-06-24',
    team_name: 'Inter Miami',
    email: 'messi@example.com',
    phone: '+1234567890',
    nationality: 'Argentina',
    bio: 'Professional footballer'
  },
  {
    id: 2,
    full_name: 'Cristiano Ronaldo',
    position: 'Forward',
    date_of_birth: '1985-02-05',
    team_name: 'Al Nassr',
    email: 'ronaldo@example.com',
    phone: '+1234567891',
    nationality: 'Portugal',
    bio: 'Professional footballer'
  },
  {
    id: 3,
    full_name: 'Kylian Mbappé',
    position: 'Forward',
    date_of_birth: '1998-12-20',
    team_name: 'Real Madrid',
    email: 'mbappe@example.com',
    phone: '+1234567892',
    nationality: 'France',
    bio: 'Professional footballer'
  }
];

const generateMockTeams = () => [
  { id: 1, name: 'Inter Miami', founded_year: 2018, stadium: 'DRV PNK Stadium' },
  { id: 2, name: 'Al Nassr', founded_year: 1955, stadium: 'Mrsool Park' },
  { id: 3, name: 'Real Madrid', founded_year: 1902, stadium: 'Santiago Bernabéu' }
];

const generateMockMatches = () => [
  {
    id: 1,
    home_team_name: 'Inter Miami',
    away_team_name: 'Al Nassr',
    match_date: '2025-12-20T19:00:00',
    home_score: 2,
    away_score: 1,
    status: 'finished'
  },
  {
    id: 2,
    home_team_name: 'Real Madrid',
    away_team_name: 'Inter Miami',
    match_date: '2025-12-25T20:00:00',
    home_score: null,
    away_score: null,
    status: 'scheduled'
  }
];

const generateMockInjuries = () => [
  {
    id: 1,
    player_name: 'Lionel Messi',
    injury_type: 'Ankle Sprain',
    status: 'active',
    injury_date: '2025-12-01',
    expected_recovery_date: '2025-12-20'
  }
];

// Players Service
export const playersService = {
  getAll: async () => {
    try {
      // Try API call first, fallback to mock data
      const response = await api.get('/players');
      return response.data;
    } catch (error) {
      console.warn('Using mock data for players');
      return generateMockPlayers();
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/players/${id}`);
      return response.data;
    } catch (error) {
      const players = generateMockPlayers();
      return players.find(p => p.id === parseInt(id));
    }
  },

  create: async (data) => {
    try {
      const response = await api.post('/players', data);
      return response.data;
    } catch (error) {
      // Simulate creation
      return { ...data, id: Date.now() };
    }
  },

  update: async (id, data) => {
    try {
      const response = await api.put(`/players/${id}`, data);
      return response.data;
    } catch (error) {
      // Simulate update
      return { ...data, id };
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/players/${id}`);
      return response.data;
    } catch (error) {
      // Simulate deletion
      return { success: true };
    }
  },

  search: async (query) => {
    try {
      const response = await api.get('/players/search', { params: { q: query } });
      return response.data;
    } catch (error) {
      const players = generateMockPlayers();
      return players.filter(p => 
        p.full_name.toLowerCase().includes(query.toLowerCase())
      );
    }
  }
};

// Teams Service
export const teamsService = {
  getAll: async () => {
    try {
      const response = await api.get('/teams');
      return response.data;
    } catch (error) {
      return generateMockTeams();
    }
  }
};

// Matches Service
export const matchesService = {
  getAll: async () => {
    try {
      const response = await api.get('/matches');
      return response.data;
    } catch (error) {
      return generateMockMatches();
    }
  }
};

// Injuries Service
export const injuriesService = {
  getAll: async () => {
    try {
      const response = await api.get('/injuries');
      return response.data;
    } catch (error) {
      return generateMockInjuries();
    }
  }
};
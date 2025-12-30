export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  PLAYERS: '/players',
  TEAMS: '/teams',
  MATCHES: '/matches',
  LEAGUES: '/leagues',
  STANDINGS: '/standings',
  TRAINING: '/training',
  INJURIES: '/injuries',
  MEDICAL: '/medical-records',
  CONTRACTS: '/player-contracts',
  TRANSFERS: '/transfers',
  SCOUTING: '/scouting-reports',
  AWARDS: '/awards',
  NEWS: '/news',
  MESSAGES: '/messages',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
};

export const USER_ROLES = {
  ADMIN: 'admin',
  COACH: 'coach',
  PLAYER: 'player',
  MEDICAL: 'medical_staff',
  SCOUT: 'scout',
};

export const MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  FINISHED: 'finished',
  POSTPONED: 'postponed',
  CANCELLED: 'cancelled',
};

export const INJURY_STATUS = {
  ACTIVE: 'active',
  RECOVERING: 'recovering',
  RECOVERED: 'recovered',
};

export const PLAYER_POSITIONS = [
  'Goalkeeper',
  'Defender',
  'Midfielder',
  'Forward',
  'Striker',
];

export const TRAINING_TYPES = [
  'Technical',
  'Tactical',
  'Physical',
  'Recovery',
  'Match Preparation',
];
// IMPORTANT: Ne PAS inclure /api ici car déjà dans baseURL
export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  
  // Players
  PLAYERS: '/players',
  PLAYER_BY_ID: (id) => `/players/${id}`,
  PLAYER_STATS: (id) => `/players/${id}/stats`,
  
  // Teams
  TEAMS: '/teams',
  TEAM_BY_ID: (id) => `/teams/${id}`,
  TEAM_PLAYERS: (id) => `/teams/${id}/players`,
  TEAM_FORMATIONS: '/team_formations',
  TEAM_MATCH_STATS: '/team_match_stats',
  
  // Matches
  MATCHES: '/matches',
  MATCH_BY_ID: (id) => `/matches/${id}`,
  MATCH_STATS: '/match_stats',
  MATCH_STAT_BY_ID: (id) => `/match_stats/${id}`,
  MATCH_LINEUPS: '/match_lineups',
  MATCH_LINEUP_BY_ID: (id) => `/match_lineups/${id}`,
  MATCH_EVENTS: '/match_events',
  MATCH_EVENT_BY_ID: (id) => `/match_events/${id}`,
  
  // Injuries
  INJURIES: '/injuries',
  INJURY_BY_ID: (id) => `/injuries/${id}`,
  
  // Training
  TRAINING_SESSIONS: '/training_sessions',
  TRAINING_SESSION_BY_ID: (id) => `/training_sessions/${id}`,
  TRAINING_BY_ID: (id) => `/training_sessions/${id}`,
  TRAINING_ATTENDANCE: '/training_attendance',
  TRAINING_DRILLS: '/training_drills',
  
  // Analytics
  DASHBOARD_STATS: '/dashboard/stats',
  PERFORMANCE_METRICS: '/analytics/performance',
  
  // Stadiums
  STADIUMS: '/stadiums',
  STADIUM_BY_ID: (id) => `/stadiums/${id}`,
  
  // Leagues & Seasons
  LEAGUES: '/leagues',
  LEAGUE_BY_ID: (id) => `/leagues/${id}`,
  SEASONS: '/seasons',
  STANDINGS: '/standings',
  
  // Media
  MEDIA: '/media_gallery',
  MEDIA_GALLERY: '/media_gallery',
  MEDIA_BY_ID: (id) => `/media_gallery/${id}`,
  
  // Administrative
  ACTIVITY_LOGS: '/activity_logs',
  AWARDS: '/awards',
  FITNESS_RECORDS: '/fitness_records',
  MEDICAL_RECORDS: '/medical_records',
  MESSAGES: '/messages',
  MILESTONES: '/milestones',
  NEWS_ARTICLES: '/news_articles',
  NOTIFICATIONS: '/notifications',
  ORGANIZATIONS: '/organizations',
  SEASONS: '/seasons',
  SAVED_REPORTS: '/saved_reports',
  SCOUTING_REPORTS: '/scouting_reports',
  SPONSORSHIPS: '/sponsorships',
  TRANSACTIONS: '/transactions',
  TRANSFERS: '/transfers',
  USER_PREFERENCES: '/user_preferences',
  USERS: '/users',
};
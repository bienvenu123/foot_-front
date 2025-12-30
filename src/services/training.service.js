// src/services/training.service.js
import api from './api';

export const trainingService = {
  // Get all training sessions
  getAll: async (params = {}) => {
    const response = await api.get('/training_sessions', { params });
    return response.data;
  },

  // Get training session by ID
  getById: async (id) => {
    const response = await api.get(`/training_sessions/${id}`);
    return response.data;
  },

  // Create new training session
  create: async (sessionData) => {
    const response = await api.post('/training_sessions', sessionData);
    return response.data;
  },

  // Update training session
  update: async (id, sessionData) => {
    const response = await api.put(`/training_sessions/${id}`, sessionData);
    return response.data;
  },

  // Delete training session
  delete: async (id) => {
    const response = await api.delete(`/training_sessions/${id}`);
    return response.data;
  },

  // Search training sessions
  search: async (searchTerm) => {
    const response = await api.get('/training_sessions', {
      params: { search: searchTerm }
    });
    return response.data;
  },

  // Get training statistics
  getStats: async () => {
    const response = await api.get('/training_sessions');
    const sessions = response.data;
    
    const now = new Date();
    const upcoming = sessions.filter(s => new Date(s.session_date) > now).length;
    const completed = sessions.filter(s => new Date(s.session_date) <= now).length;
    const avgAttendance = sessions.length > 0 
      ? Math.round(sessions.reduce((acc, s) => acc + (s.attendance_count || 0), 0) / sessions.length)
      : 0;

    return {
      totalSessions: sessions.length,
      upcomingSessions: upcoming,
      completedSessions: completed,
      averageAttendance: avgAttendance
    };
  },

  // Filter sessions by type
  filterByType: async (sessionType) => {
    const response = await api.get('/training_sessions', {
      params: { session_type: sessionType }
    });
    return response.data;
  },

  // Filter sessions by date range
  filterByDateRange: async (startDate, endDate) => {
    const response = await api.get('/training_sessions', {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data;
  },

  // Get upcoming sessions
  getUpcoming: async () => {
    const response = await api.get('/training_sessions');
    const sessions = response.data;
    const now = new Date();
    return sessions.filter(s => new Date(s.session_date) > now);
  },

  // Get completed sessions
  getCompleted: async () => {
    const response = await api.get('/training_sessions');
    const sessions = response.data;
    const now = new Date();
    return sessions.filter(s => new Date(s.session_date) <= now);
  },

  // Export sessions to Excel (client-side)
  exportToExcel: async (sessions) => {
    // This would be called from the component with XLSX
    return sessions.map(session => ({
      'ID': session.id,
      'Date': new Date(session.session_date).toLocaleDateString(),
      'Start Time': session.start_time,
      'End Time': session.end_time,
      'Type': session.session_type || 'N/A',
      'Intensity': session.intensity || 'N/A',
      'Location': session.location || 'N/A',
      'Focus Area': session.focus_area || 'N/A',
      'Notes': session.notes || 'N/A'
    }));
  }
};

// Training Attendance Service
export const trainingAttendanceService = {
  getAll: async () => {
    const response = await api.get('/training_attendance');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/training_attendance/${id}`);
    return response.data;
  },

  create: async (attendanceData) => {
    const response = await api.post('/training_attendance', attendanceData);
    return response.data;
  },

  update: async (id, attendanceData) => {
    const response = await api.put(`/training_attendance/${id}`, attendanceData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/training_attendance/${id}`);
    return response.data;
  },

  getBySession: async (sessionId) => {
    const response = await api.get('/training_attendance', {
      params: { session_id: sessionId }
    });
    return response.data;
  }
};

// Training Drills Service
export const trainingDrillsService = {
  getAll: async () => {
    const response = await api.get('/training_drills');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/training_drills/${id}`);
    return response.data;
  },

  create: async (drillData) => {
    const response = await api.post('/training_drills', drillData);
    return response.data;
  },

  update: async (id, drillData) => {
    const response = await api.put(`/training_drills/${id}`, drillData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/training_drills/${id}`);
    return response.data;
  },

  getBySession: async (sessionId) => {
    const response = await api.get('/training_drills', {
      params: { session_id: sessionId }
    });
    return response.data;
  }
};
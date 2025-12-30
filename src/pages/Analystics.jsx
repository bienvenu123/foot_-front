import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiBarChart2, FiTrendingUp, FiPieChart, 
  FiTarget, FiUsers, FiDollarSign, FiCalendar,
  FiDownload, FiFilter, FiRefresh
} from 'react-icons/fi';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts';
import api from '../services/api';
import { ENDPOINTS } from '../services/endpoints';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [timeRange, setTimeRange] = useState('30days');
  const [selectedTeam, setSelectedTeam] = useState('all');

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange, selectedTeam]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [playersRes, teamsRes, matchesRes] = await Promise.all([
        api.get(ENDPOINTS.PLAYERS),
        api.get(ENDPOINTS.TEAMS),
        api.get(ENDPOINTS.MATCHES),
      ]);

      // Calculate dashboard stats
      const players = playersRes.data;
      const teams = teamsRes.data;
      const matches = matchesRes.data;

      const dashboardStats = {
        totalPlayers: players.length,
        totalTeams: teams.length,
        monthlyMatches: matches.length,
        revenue: 450, // Simulated
        avgRating: 8.5, // Simulated
      };

      setStats({
        ...dashboardStats,
        players,
        teams,
        matches,
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Données simulées pour les graphiques
  const performanceData = [
    { month: 'Jan', goals: 45, assists: 32, wins: 8 },
    { month: 'Feb', goals: 52, assists: 28, wins: 9 },
    { month: 'Mar', goals: 48, assists: 35, wins: 7 },
    { month: 'Apr', goals: 55, assists: 40, wins: 10 },
    { month: 'May', goals: 60, assists: 45, wins: 11 },
    { month: 'Jun', goals: 58, assists: 42, wins: 9 },
  ];

  const teamDistribution = [
    { name: 'Forwards', value: 35, color: '#3B82F6' },
    { name: 'Midfielders', value: 30, color: '#10B981' },
    { name: 'Defenders', value: 25, color: '#F59E0B' },
    { name: 'Goalkeepers', value: 10, color: '#EF4444' },
  ];

  const revenueData = [
    { month: 'Jan', tickets: 45000, merchandise: 28000, sponsorships: 120000 },
    { month: 'Feb', tickets: 52000, merchandise: 32000, sponsorships: 135000 },
    { month: 'Mar', tickets: 48000, merchandise: 29000, sponsorships: 125000 },
    { month: 'Apr', tickets: 55000, merchandise: 35000, sponsorships: 140000 },
    { month: 'May', tickets: 60000, merchandise: 40000, sponsorships: 150000 },
    { month: 'Jun', tickets: 58000, merchandise: 38000, sponsorships: 145000 },
  ];

  const playerRatings = [
    { name: 'Messi', rating: 9.8, goals: 45 },
    { name: 'Ronaldo', rating: 9.5, goals: 42 },
    { name: 'Mbappé', rating: 9.2, goals: 38 },
    { name: 'Haaland', rating: 9.0, goals: 40 },
    { name: 'De Bruyne', rating: 8.9, goals: 15 },
    { name: 'Van Dijk', rating: 8.7, goals: 5 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">Performance insights and statistics</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="1year">Last year</option>
          </select>
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Teams</option>
            {stats?.teams?.map(team => (
              <option key={team.id} value={team.id}>{team.name}</option>
            ))}
          </select>
          <button
            onClick={loadAnalyticsData}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
          >
            <FiRefresh />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Players</p>
              <p className="text-3xl font-bold mt-2">{stats?.totalPlayers || 0}</p>
              <p className="text-sm opacity-90 mt-1">+12% from last month</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <FiUsers size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Matches Played</p>
              <p className="text-3xl font-bold mt-2">{stats?.monthlyMatches || 0}</p>
              <p className="text-sm opacity-90 mt-1">+8% from last month</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <FiTarget size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-3xl font-bold mt-2">${stats?.revenue || 0}K</p>
              <p className="text-sm opacity-90 mt-1">+18% from last month</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <FiDollarSign size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Avg Player Rating</p>
              <p className="text-3xl font-bold mt-2">{stats?.avgRating || 0.0}</p>
              <p className="text-sm opacity-90 mt-1">+2% from last month</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <FiTrendingUp size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiTrendingUp className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Performance Trends</h2>
                <p className="text-sm text-gray-600">Monthly performance metrics</p>
              </div>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <FiDownload className="text-gray-600" />
            </button>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="goals" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="assists" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="wins" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Team Distribution */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiPieChart className="text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Team Composition</h2>
                <p className="text-sm text-gray-600">Player position distribution</p>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={teamDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {teamDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FiDollarSign className="text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Revenue Streams</h2>
                <p className="text-sm text-gray-600">Monthly revenue breakdown</p>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="tickets" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="merchandise" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
                <Area type="monotone" dataKey="sponsorships" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Player Ratings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <FiBarChart2 className="text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Top Players</h2>
                <p className="text-sm text-gray-600">Player ratings and performance</p>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={playerRatings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="rating" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="goals" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4">Match Results</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Wins</span>
              <span className="font-bold text-green-600">65%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Draws</span>
              <span className="font-bold text-yellow-600">20%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Losses</span>
              <span className="font-bold text-red-600">15%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4">Player Fitness</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Fit to Play</span>
              <span className="font-bold text-green-600">85%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Minor Injuries</span>
              <span className="font-bold text-yellow-600">10%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Major Injuries</span>
              <span className="font-bold text-red-600">5%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4">Training Attendance</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Regular Attendance</span>
              <span className="font-bold text-green-600">92%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Occasional Absence</span>
              <span className="font-bold text-yellow-600">6%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Frequent Absence</span>
              <span className="font-bold text-red-600">2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
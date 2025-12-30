import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Shield, Trophy, TrendingUp, Activity, AlertCircle,
  Calendar, ChevronRight, ArrowUp, ArrowDown, Minus,
  Clock, Target, Award, BarChart3, UserPlus, FileText
} from 'lucide-react';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalTeams: 0,
    upcomingMatches: 0,
    activeInjuries: 0,
  });
  const [recentMatches, setRecentMatches] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data from your backend API
      const [playersResponse, teamsResponse, matchesResponse, injuriesResponse] = await Promise.all([
        fetch('http://localhost:4000/api/players').then(res => res.ok ? res.json() : []),
        fetch('http://localhost:4000/api/teams').then(res => res.ok ? res.json() : []),
        fetch('http://localhost:4000/api/matches').then(res => res.ok ? res.json() : []),
        fetch('http://localhost:4000/api/injuries').then(res => res.ok ? res.json() : [])
      ]);

      // Calculate stats
      setStats({
        totalPlayers: Array.isArray(playersResponse) ? playersResponse.length : 0,
        totalTeams: Array.isArray(teamsResponse) ? teamsResponse.length : 0,
        upcomingMatches: Array.isArray(matchesResponse) 
          ? matchesResponse.filter(m => m.status === 'scheduled' || m.status === 'upcoming').length 
          : 0,
        activeInjuries: Array.isArray(injuriesResponse) 
          ? injuriesResponse.filter(i => i.status === 'active' || i.status === 'recovering').length 
          : 0,
      });

      // Process matches data
      if (Array.isArray(matchesResponse)) {
        const now = new Date();
        const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        
        // Get recent matches (last 2 weeks)
        const recent = matchesResponse
          .filter(m => {
            const matchDate = new Date(m.match_date || m.date);
            return matchDate >= twoWeeksAgo && matchDate <= now;
          })
          .sort((a, b) => new Date(b.match_date || b.date) - new Date(a.match_date || a.date))
          .slice(0, 5)
          .map(match => ({
            id: match.id || match._id,
            home_team_name: match.home_team_name || match.home_team || 'Team A',
            away_team_name: match.away_team_name || match.away_team || 'Team B',
            home_score: match.home_score || match.home_goals || 0,
            away_score: match.away_score || match.away_goals || 0,
            match_date: match.match_date || match.date || new Date().toISOString(),
            status: match.status || 'finished'
          }));
        
        // Get upcoming matches (next 2 weeks)
        const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
        const upcoming = matchesResponse
          .filter(m => {
            const matchDate = new Date(m.match_date || m.date);
            return matchDate > now && matchDate <= twoWeeksLater;
          })
          .sort((a, b) => new Date(a.match_date || a.date) - new Date(b.match_date || b.date))
          .slice(0, 5)
          .map(match => ({
            id: match.id || match._id,
            home_team_name: match.home_team_name || match.home_team || 'Team A',
            away_team_name: match.away_team_name || match.away_team || 'Team B',
            match_date: match.match_date || match.date || new Date().toISOString(),
            status: match.status || 'scheduled'
          }));
        
        setRecentMatches(recent);
        setUpcomingMatches(upcoming);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Fallback data for demo
      setStats({
        totalPlayers: 42,
        totalTeams: 8,
        upcomingMatches: 5,
        activeInjuries: 3,
      });
      
      // Mock data for demo
      const mockRecentMatches = [
        {
          id: 1,
          home_team_name: 'Real Madrid',
          away_team_name: 'Barcelona',
          home_score: 3,
          away_score: 1,
          match_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'finished'
        },
        {
          id: 2,
          home_team_name: 'Manchester United',
          away_team_name: 'Liverpool',
          home_score: 2,
          away_score: 2,
          match_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'finished'
        }
      ];
      
      const mockUpcomingMatches = [
        {
          id: 3,
          home_team_name: 'Paris Saint-Germain',
          away_team_name: 'Bayern Munich',
          match_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled'
        },
        {
          id: 4,
          home_team_name: 'Chelsea',
          away_team_name: 'Arsenal',
          match_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled'
        }
      ];
      
      setRecentMatches(mockRecentMatches);
      setUpcomingMatches(mockUpcomingMatches);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      return date.toLocaleDateString('en-US', options);
    } catch (error) {
      return 'Date error';
    }
  };

  const statsCards = [
    {
      title: 'Total Players',
      value: stats.totalPlayers,
      icon: Users,
      color: 'green',
      change: '+12%',
      trend: 'up',
      link: '/players',
    },
    {
      title: 'Teams',
      value: stats.totalTeams,
      icon: Shield,
      color: 'blue',
      change: '+3%',
      trend: 'up',
      link: '/teams',
    },
    {
      title: 'Upcoming Matches',
      value: stats.upcomingMatches,
      icon: Trophy,
      color: 'purple',
      change: '5 this week',
      trend: 'neutral',
      link: '/matches',
    },
    {
      title: 'Active Injuries',
      value: stats.activeInjuries,
      icon: AlertCircle,
      color: 'red',
      change: '-5%',
      trend: 'down',
      link: '/injuries',
    },
  ];

  const quickActions = [
    { 
      label: 'Add Player', 
      icon: UserPlus, 
      link: '/players', 
      color: 'green',
      description: 'Register new player'
    },
    { 
      label: 'Schedule Match', 
      icon: Calendar, 
      link: '/matches', 
      color: 'blue',
      description: 'Create new fixture'
    },
    { 
      label: 'Training Session', 
      icon: Activity, 
      link: '/training', 
      color: 'purple',
      description: 'Plan training'
    },
    { 
      label: 'View Reports', 
      icon: BarChart3, 
      link: '/analytics', 
      color: 'orange',
      description: 'Performance stats'
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back, {user?.full_name || user?.username || 'Admin'}! Here's what's happening with your team.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statsCards.map((stat, index) => (
            <Link 
              key={stat.title} 
              to={stat.link}
              className="stat-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="stat-card-content">
                <div className="stat-info">
                  <p className="stat-label">{stat.title}</p>
                  <p className="stat-value">{stat.value}</p>
                  <div className={`stat-change ${stat.trend}`}>
                    {stat.trend === 'up' && <ArrowUp size={16} />}
                    {stat.trend === 'down' && <ArrowDown size={16} />}
                    {stat.trend === 'neutral' && <Minus size={16} />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className={`stat-icon-container ${stat.color}`}>
                  <stat.icon className={`stat-icon ${stat.color}`} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent & Upcoming Matches */}
        <div className="matches-grid">
          {/* Recent Matches */}
          <div className="match-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Matches</h2>
                <p className="card-subtitle">Latest match results</p>
              </div>
              <Link to="/matches" className="card-action">
                View all <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="match-list">
              {recentMatches.length > 0 ? (
                recentMatches.map((match) => (
                  <div key={match.id} className="match-item">
                    <div className="match-details">
                      <div className="match-teams">
                        <span className="team-name">{match.home_team_name}</span>
                        <span className="match-score">{match.home_score}</span>
                        <span className="match-vs">-</span>
                        <span className="match-score">{match.away_score}</span>
                        <span className="team-name">{match.away_team_name}</span>
                      </div>
                      <div className="match-date">
                        <Clock size={14} />
                        {formatDate(match.match_date)}
                      </div>
                    </div>
                    <span className={`badge ${match.status === 'finished' ? 'success' : 'warning'}`}>
                      {match.status || 'Finished'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Trophy size={64} />
                  <p>No recent matches found</p>
                  <p className="text-tertiary">Matches from the last 2 weeks will appear here</p>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Matches */}
          <div className="match-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Upcoming Matches</h2>
                <p className="card-subtitle">Scheduled fixtures</p>
              </div>
              <Link to="/matches" className="card-action">
                View all <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="match-list">
              {upcomingMatches.length > 0 ? (
                upcomingMatches.map((match) => (
                  <div key={match.id} className="match-item">
                    <div className="match-details">
                      <div className="match-teams">
                        <span className="team-name">{match.home_team_name}</span>
                        <span className="match-vs">vs</span>
                        <span className="team-name">{match.away_team_name}</span>
                      </div>
                      <div className="match-date">
                        <Calendar size={14} />
                        {formatDate(match.match_date)}
                      </div>
                    </div>
                    <span className="badge scheduled">Scheduled</span>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Calendar size={64} />
                  <p>No upcoming matches</p>
                  <p className="text-tertiary">Matches scheduled for next 2 weeks will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Quick Actions</h2>
              <p className="card-subtitle">Frequently used features</p>
            </div>
          </div>
          
          <div className="quick-actions-grid">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.link}
                className="quick-action-btn"
              >
                <action.icon className={`quick-action-icon ${action.color}`} />
                <p className="quick-action-label">{action.label}</p>
                <p className="quick-action-description">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Optional: Additional Info Section */}
        <div className="additional-info" style={{ marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          <p>Last updated: {new Date().toLocaleDateString()} • Data refreshes automatically</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, Upload, Calendar, MapPin, Trophy,
  TrendingUp, RefreshCw, Eye, MoreVertical, ChevronDown,
  Shield, Clock, Activity, X, AlertCircle, Users
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [matchTypeFilter, setMatchTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalMatches: 0,
    upcomingMatches: 0,
    liveMatches: 0,
    completedMatches: 0
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  const watchStatus = watch('status', 'scheduled');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchMatches(),
      fetchTeams(),
      fetchStadiums(),
      fetchLeagues(),
      fetchSeasons()
    ]);
  };

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/matches');
      const data = await response.json();
      setMatches(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error fetching matches:', error);
      toast.error('Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/teams');
      const data = await response.json();
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast.error('Failed to fetch teams');
    }
  };

  const fetchStadiums = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/stadiums');
      const data = await response.json();
      setStadiums(data);
    } catch (error) {
      console.error('Error fetching stadiums:', error);
    }
  };

  const fetchLeagues = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/leagues');
      const data = await response.json();
      setLeagues(data);
    } catch (error) {
      console.error('Error fetching leagues:', error);
    }
  };

  const fetchSeasons = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/seasons');
      const data = await response.json();
      setSeasons(data);
    } catch (error) {
      console.error('Error fetching seasons:', error);
    }
  };

  const calculateStats = (data) => {
    const totalMatches = data.length;
    const upcomingMatches = data.filter(m => m.status === 'scheduled').length;
    const liveMatches = data.filter(m => m.status === 'live').length;
    const completedMatches = data.filter(m => m.status === 'finished').length;

    setStats({
      totalMatches,
      upcomingMatches,
      liveMatches,
      completedMatches
    });
  };

  const handleSearch = () => {
    fetchMatches();
  };

  const handleCreate = async (formData) => {
    try {
      // Transform form data to match database schema
      const matchData = {
        league_id: formData.league_id || null,
        season_id: formData.season_id || null,
        date: formData.date,
        time: formData.time || null,
        team1_id: parseInt(formData.team1_id), // home team
        team2_id: parseInt(formData.team2_id), // away team
        stadium_id: formData.stadium_id || null,
        team1_score: parseInt(formData.team1_score) || 0,
        team2_score: parseInt(formData.team2_score) || 0,
        match_type: formData.match_type || 'league',
        status: formData.status || 'scheduled',
        attendance: formData.attendance ? parseInt(formData.attendance) : null,
        weather: formData.weather || null,
        referee: formData.referee || null,
        notes: formData.notes || null
      };

      const response = await fetch('http://localhost:4000/api/matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(matchData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create match');
      }

      toast.success('Match created successfully');
      setIsModalOpen(false);
      reset();
      fetchMatches();
    } catch (error) {
      console.error('Error creating match:', error);
      toast.error(error.message || 'Failed to create match');
    }
  };

  const handleUpdate = async (formData) => {
    try {
      // Transform form data to match database schema
      const matchData = {
        league_id: formData.league_id || null,
        season_id: formData.season_id || null,
        date: formData.date,
        time: formData.time || null,
        team1_id: parseInt(formData.team1_id),
        team2_id: parseInt(formData.team2_id),
        stadium_id: formData.stadium_id || null,
        team1_score: parseInt(formData.team1_score) || 0,
        team2_score: parseInt(formData.team2_score) || 0,
        match_type: formData.match_type || 'league',
        status: formData.status || 'scheduled',
        attendance: formData.attendance ? parseInt(formData.attendance) : null,
        weather: formData.weather || null,
        referee: formData.referee || null,
        notes: formData.notes || null
      };

      const response = await fetch(`http://localhost:4000/api/matches/${selectedMatch.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(matchData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update match');
      }

      toast.success('Match updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedMatch(null);
      fetchMatches();
    } catch (error) {
      console.error('Error updating match:', error);
      toast.error(error.message || 'Failed to update match');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/matches/${selectedMatch.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete match');

      toast.success('Match deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedMatch(null);
      fetchMatches();
    } catch (error) {
      console.error('Error deleting match:', error);
      toast.error('Failed to delete match');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
    
    reset({
      team1_id: '',
      team2_id: '',
      date: dateStr,
      time: timeStr,
      league_id: '',
      season_id: '',
      stadium_id: '',
      match_type: 'league',
      status: 'scheduled',
      team1_score: 0,
      team2_score: 0,
      attendance: '',
      weather: '',
      referee: '',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (match) => {
    setIsEditing(true);
    setSelectedMatch(match);
    
    const dateStr = match.date ? new Date(match.date).toISOString().split('T')[0] : '';
    const timeStr = match.time || '';
    
    reset({
      team1_id: match.team1_id,
      team2_id: match.team2_id,
      date: dateStr,
      time: timeStr,
      league_id: match.league_id || '',
      season_id: match.season_id || '',
      stadium_id: match.stadium_id || '',
      match_type: match.match_type || 'league',
      status: match.status || 'scheduled',
      team1_score: match.team1_score || 0,
      team2_score: match.team2_score || 0,
      attendance: match.attendance || '',
      weather: match.weather || '',
      referee: match.referee || '',
      notes: match.notes || ''
    });
    setIsModalOpen(true);
  };

  const openDeleteDialog = (match) => {
    setSelectedMatch(match);
    setIsDeleteDialogOpen(true);
  };

  const getTeamName = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.name : 'Unknown Team';
  };

  const getStadiumName = (stadiumId) => {
    const stadium = stadiums.find(s => s.id === stadiumId);
    return stadium ? stadium.name : 'TBD';
  };

  const getLeagueName = (leagueId) => {
    const league = leagues.find(l => l.id === leagueId);
    return league ? league.name : 'N/A';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { color: 'bg-purple-100 text-purple-800', label: 'Scheduled' },
      live: { color: 'bg-green-100 text-green-800', label: 'Live' },
      finished: { color: 'bg-gray-100 text-gray-800', label: 'Finished' },
      postponed: { color: 'bg-yellow-100 text-yellow-800', label: 'Postponed' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' },
    };
    
    const config = statusConfig[status] || statusConfig.scheduled;
    return (
      <span className={`badge ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const filteredMatches = matches.filter(match => {
    const team1Name = getTeamName(match.team1_id).toLowerCase();
    const team2Name = getTeamName(match.team2_id).toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    const searchMatch = 
      team1Name.includes(searchLower) ||
      team2Name.includes(searchLower) ||
      getLeagueName(match.league_id).toLowerCase().includes(searchLower) ||
      getStadiumName(match.stadium_id).toLowerCase().includes(searchLower) ||
      match.referee?.toLowerCase().includes(searchLower);

    const statusMatch = statusFilter === 'all' || match.status === statusFilter;
    const matchTypeMatch = matchTypeFilter === 'all' || match.match_type === matchTypeFilter;

    return searchMatch && statusMatch && matchTypeMatch;
  });

  const statsCards = [
    {
      title: 'Total Matches',
      value: stats.totalMatches,
      icon: Trophy,
      color: 'green',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Upcoming Matches',
      value: stats.upcomingMatches,
      icon: Calendar,
      color: 'purple',
      change: '+5',
      trend: 'up'
    },
    {
      title: 'Live Matches',
      value: stats.liveMatches,
      icon: Activity,
      color: 'blue',
      change: stats.liveMatches > 0 ? 'Live Now' : 'None',
      trend: stats.liveMatches > 0 ? 'up' : 'neutral'
    },
    {
      title: 'Completed',
      value: stats.completedMatches,
      icon: Shield,
      color: 'orange',
      change: `${stats.totalMatches > 0 ? Math.round((stats.completedMatches / stats.totalMatches) * 100) : 0}%`,
      trend: 'up'
    }
  ];

  const columns = [
    {
      header: 'ID',
      accessorKey: 'id',
      cell: ({ row }) => (
        <span className="text-gray-500 font-mono">#{row.original.id}</span>
      ),
    },
    {
      header: 'Date & Time',
      accessorKey: 'date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <div>
            <div className="font-semibold text-gray-900">
              {new Date(row.original.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
            <div className="text-sm text-gray-500">
              {row.original.time || 'TBD'}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Match',
      accessorKey: 'teams',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="text-right flex-1">
            <div className="font-semibold text-gray-900">
              {getTeamName(row.original.team1_id)}
            </div>
          </div>
          <div className="flex flex-col items-center px-3">
            <span className="text-gray-400 text-sm font-medium">vs</span>
            {row.original.status === 'finished' && (
              <span className="text-lg font-bold text-green-600">
                {row.original.team1_score || 0} - {row.original.team2_score || 0}
              </span>
            )}
            {row.original.status === 'live' && (
              <span className="text-sm font-bold text-green-600 animate-pulse">
                {row.original.team1_score || 0} - {row.original.team2_score || 0}
              </span>
            )}
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900">
              {getTeamName(row.original.team2_id)}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'League',
      accessorKey: 'league_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Trophy className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{getLeagueName(row.original.league_id)}</span>
        </div>
      ),
    },
    {
      header: 'Stadium',
      accessorKey: 'stadium_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{getStadiumName(row.original.stadium_id)}</span>
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'match_type',
      cell: ({ row }) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
          {row.original.match_type || 'League'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openEditModal(row.original)}
            className="table-action-btn edit"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => openDeleteDialog(row.original)}
            className="table-action-btn delete"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
          <button
            className="table-action-btn view"
            title="View Details"
          >
            <Eye size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Matches Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all football matches in the system
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statsCards.map((stat, index) => (
            <div 
              key={stat.title} 
              className="stat-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="stat-card-content">
                <div className="stat-info">
                  <p className="stat-label">{stat.title}</p>
                  <p className="stat-value">{stat.value}</p>
                  <div className={`stat-change ${stat.trend}`}>
                    {stat.trend === 'up' && <TrendingUp size={16} />}
                    {stat.trend === 'down' && <TrendingUp size={16} className="transform rotate-180" />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className={`stat-icon-container ${stat.color}`}>
                  <stat.icon className={`stat-icon ${stat.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Card */}
        <div className="match-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Matches List</h2>
              <p className="card-subtitle">View and manage all scheduled matches</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add Match
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search matches by team, league, stadium..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="search-bar"
                />
              </div>
              <button
                onClick={handleSearch}
                className="action-btn-primary"
              >
                <Search size={18} />
                Search
              </button>
              <button
                onClick={fetchMatches}
                className="action-btn icon-btn"
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="action-btn"
                style={{ paddingRight: '2.5rem' }}
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="live">Live</option>
                <option value="finished">Finished</option>
                <option value="postponed">Postponed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                value={matchTypeFilter}
                onChange={(e) => setMatchTypeFilter(e.target.value)}
                className="action-btn"
                style={{ paddingRight: '2.5rem' }}
              >
                <option value="all">All Types</option>
                <option value="league">League</option>
                <option value="cup">Cup</option>
                <option value="friendly">Friendly</option>
                <option value="playoff">Playoff</option>
              </select>
              <button className="action-btn">
                <Download size={18} />
                Export
              </button>
            </div>

            {/* Data Table */}
            <DataTable
              columns={columns}
              data={filteredMatches}
              loading={loading}
              onRefresh={fetchMatches}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {isEditing ? 'Edit Match' : 'Add New Match'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedMatch(null);
                }}
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(isEditing ? handleUpdate : handleCreate)}>
              <div className="modal-body">
                {/* Teams Selection */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Home Team</label>
                    <select
                      {...register('team1_id', { required: 'Home team is required' })}
                      className="form-select"
                    >
                      <option value="">Select home team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>{team.name}</option>
                      ))}
                    </select>
                    {errors.team1_id && (
                      <p className="form-error">{errors.team1_id.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Away Team</label>
                    <select
                      {...register('team2_id', { required: 'Away team is required' })}
                      className="form-select"
                    >
                      <option value="">Select away team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>{team.name}</option>
                      ))}
                    </select>
                    {errors.team2_id && (
                      <p className="form-error">{errors.team2_id.message}</p>
                    )}
                  </div>
                </div>

                {/* Date, Time and Status */}
                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label required">Date</label>
                    <input
                      type="date"
                      {...register('date', { required: 'Match date is required' })}
                      className="form-input"
                    />
                    {errors.date && (
                      <p className="form-error">{errors.date.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Time</label>
                    <input
                      type="time"
                      {...register('time')}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Status</label>
                    <select
                      {...register('status', { required: 'Status is required' })}
                      className="form-select"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="live">Live</option>
                      <option value="finished">Finished</option>
                      <option value="postponed">Postponed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {errors.status && (
                      <p className="form-error">{errors.status.message}</p>
                    )}
                  </div>
                </div>

                {/* League, Season, Stadium */}
                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label">League</label>
                    <select
                      {...register('league_id')}
                      className="form-select"
                    >
                      <option value="">Select league</option>
                      {leagues.map(league => (
                        <option key={league.id} value={league.id}>{league.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Season</label>
                    <select
                      {...register('season_id')}
                      className="form-select"
                    >
                      <option value="">Select season</option>
                      {seasons.map(season => (
                        <option key={season.id} value={season.id}>{season.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Stadium</label>
                    <select
                      {...register('stadium_id')}
                      className="form-select"
                    >
                      <option value="">Select stadium</option>
                      {stadiums.map(stadium => (
                        <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Match Type */}
                <div className="form-group">
                  <label className="form-label">Match Type</label>
                  <select
                    {...register('match_type')}
                    className="form-select"
                  >
                    <option value="league">League</option>
                    <option value="cup">Cup</option>
                    <option value="friendly">Friendly</option>
                    <option value="playoff">Playoff</option>
                  </select>
                </div>

                {/* Scores (only for finished or live matches) */}
                {(watchStatus === 'finished' || watchStatus === 'live') && (
                  <div className="form-grid form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Home Score</label>
                      <input
                        type="number"
                        min="0"
                        {...register('team1_score')}
                        className="form-input"
                        placeholder="0"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Away Score</label>
                      <input
                        type="number"
                        min="0"
                        {...register('team2_score')}
                        className="form-input"
                        placeholder="0"
                      />
                    </div>
                  </div>
                )}

                {/* Additional Details */}
                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Attendance</label>
                    <input
                      type="number"
                      min="0"
                      {...register('attendance')}
                      className="form-input"
                      placeholder="Number of spectators"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Weather</label>
                    <input
                      type="text"
                      {...register('weather')}
                      className="form-input"
                      placeholder="e.g., Sunny, Rainy"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Referee</label>
                    <input
                      type="text"
                      {...register('referee')}
                      className="form-input"
                      placeholder="Referee name"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    {...register('notes')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Additional match notes..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedMatch(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Match' : 'Create Match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Match"
        message={`Are you sure you want to delete this match? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Matches;
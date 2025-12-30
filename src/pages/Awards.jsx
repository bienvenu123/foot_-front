import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, Award, Trophy,
  Calendar, User, Building, Star, Medal,
  X, AlertCircle, Crown, Target
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Awards = () => {
  const [awards, setAwards] = useState([]);
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAward, setSelectedAward] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalAwards: 0,
    playerAwards: 0,
    teamAwards: 0,
    coachAwards: 0
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  const awardType = watch('award_type');

  useEffect(() => {
    fetchAwards();
    fetchPlayers();
    fetchTeams();
    fetchSeasons();
    fetchStats();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/players');
      if (!response.ok) throw new Error('Failed to fetch players');
      const data = await response.json();
      setPlayers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching players:', error);
      toast.error('Failed to fetch players');
      setPlayers([]);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/teams');
      if (!response.ok) throw new Error('Failed to fetch teams');
      const data = await response.json();
      setTeams(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast.error('Failed to fetch teams');
      setTeams([]);
    }
  };

  const fetchSeasons = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/seasons');
      if (!response.ok) throw new Error('Failed to fetch seasons');
      const data = await response.json();
      setSeasons(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching seasons:', error);
      toast.error('Failed to fetch seasons');
      setSeasons([]);
    }
  };

  const fetchAwards = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/awards');
      if (!response.ok) throw new Error('Failed to fetch awards');
      const data = await response.json();
      setAwards(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching awards:', error);
      toast.error('Failed to fetch awards');
      setAwards([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/awards');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const awardsArray = Array.isArray(data) ? data : [];
      
      const playerAwards = awardsArray.filter(a => a.award_type === 'player').length;
      const teamAwards = awardsArray.filter(a => a.award_type === 'team').length;
      const coachAwards = awardsArray.filter(a => a.award_type === 'coach').length;

      setStats({
        totalAwards: awardsArray.length,
        playerAwards: playerAwards,
        teamAwards: teamAwards,
        coachAwards: coachAwards
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/awards?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setAwards(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setAwards([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        award_name: data.award_name,
        award_type: data.award_type,
        season_id: data.season_id ? parseInt(data.season_id) : null,
        player_id: data.award_type === 'player' && data.player_id ? parseInt(data.player_id) : null,
        team_id: data.award_type === 'team' && data.team_id ? parseInt(data.team_id) : null,
        award_date: data.award_date || null,
        description: data.description || null
      };

      const response = await fetch('http://localhost:4000/api/awards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create award');
      }
      
      toast.success('Award created successfully');
      setIsModalOpen(false);
      reset();
      fetchAwards();
      fetchStats();
    } catch (error) {
      console.error('Error creating award:', error);
      toast.error(error.message || 'Failed to create award');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        award_name: data.award_name,
        award_type: data.award_type,
        season_id: data.season_id ? parseInt(data.season_id) : null,
        player_id: data.award_type === 'player' && data.player_id ? parseInt(data.player_id) : null,
        team_id: data.award_type === 'team' && data.team_id ? parseInt(data.team_id) : null,
        award_date: data.award_date || null,
        description: data.description || null
      };

      const response = await fetch(`http://localhost:4000/api/awards/${selectedAward.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update award');
      }
      
      toast.success('Award updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedAward(null);
      fetchAwards();
      fetchStats();
    } catch (error) {
      console.error('Error updating award:', error);
      toast.error(error.message || 'Failed to update award');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/awards/${selectedAward.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete award');
      
      toast.success('Award deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedAward(null);
      fetchAwards();
      fetchStats();
    } catch (error) {
      console.error('Error deleting award:', error);
      toast.error('Failed to delete award');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = awards.map(award => {
        const player = players.find(p => p.id === award.player_id);
        const team = teams.find(t => t.id === award.team_id);
        const season = seasons.find(s => s.id === award.season_id);
        
        return {
          'ID': award.id,
          'Award Name': award.award_name || 'N/A',
          'Award Type': award.award_type ? award.award_type.toUpperCase() : 'N/A',
          'Season': season ? season.name : 'N/A',
          'Player': player ? player.name : 'N/A',
          'Team': team ? team.name : 'N/A',
          'Award Date': formatDate(award.award_date),
          'Description': award.description || 'N/A',
          'Created At': formatDate(award.created_at)
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Awards');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `awards_${date}.xlsx`);
      
      toast.success('Awards exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export awards');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      award_name: '',
      award_type: '',
      season_id: '',
      player_id: '',
      team_id: '',
      award_date: '',
      description: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (award) => {
    setIsEditing(true);
    setSelectedAward(award);
    reset({
      award_name: award.award_name || '',
      award_type: award.award_type || '',
      season_id: award.season_id || '',
      player_id: award.player_id || '',
      team_id: award.team_id || '',
      award_date: award.award_date ? new Date(award.award_date).toISOString().split('T')[0] : '',
      description: award.description || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (award) => {
    setSelectedAward(award);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (award) => {
    setSelectedAward(award);
    setIsDeleteDialogOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPlayerName = (playerId) => {
    const player = players.find(p => p.id === playerId);
    return player ? player.name : 'N/A';
  };

  const getTeamName = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.name : 'N/A';
  };

  const getSeasonName = (seasonId) => {
    const season = seasons.find(s => s.id === seasonId);
    return season ? season.name : 'N/A';
  };

  const getAwardTypeIcon = (type) => {
    const typeLower = (type || '').toLowerCase();
    if (typeLower === 'player') return User;
    if (typeLower === 'team') return Building;
    if (typeLower === 'coach') return Target;
    return Award;
  };

  const getAwardTypeColor = (type) => {
    const typeLower = (type || '').toLowerCase();
    if (typeLower === 'player') return 'blue';
    if (typeLower === 'team') return 'green';
    if (typeLower === 'coach') return 'purple';
    return 'gray';
  };

  const statsCards = [
    {
      title: 'Total Awards',
      value: stats.totalAwards,
      icon: Trophy,
      color: 'blue',
      change: `${stats.totalAwards} awards given`,
      trend: 'neutral'
    },
    {
      title: 'Player Awards',
      value: stats.playerAwards,
      icon: User,
      color: 'green',
      change: `${stats.playerAwards} individual`,
      trend: 'up'
    },
    {
      title: 'Team Awards',
      value: stats.teamAwards,
      icon: Building,
      color: 'purple',
      change: `${stats.teamAwards} team honors`,
      trend: 'neutral'
    },
    {
      title: 'Coach Awards',
      value: stats.coachAwards,
      icon: Target,
      color: 'orange',
      change: `${stats.coachAwards} coaching`,
      trend: 'neutral'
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
      header: 'Award Details',
      accessorKey: 'award_name',
      cell: ({ row }) => {
        const TypeIcon = getAwardTypeIcon(row.original.award_type);
        const color = getAwardTypeColor(row.original.award_type);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${color}-500 to-${color}-600 flex items-center justify-center`}>
                <TypeIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{row.original.award_name}</div>
              <div className="text-sm text-gray-500">
                {row.original.award_type ? row.original.award_type.charAt(0).toUpperCase() + row.original.award_type.slice(1) : 'N/A'}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Recipient',
      accessorKey: 'recipient',
      cell: ({ row }) => {
        if (row.original.award_type === 'player' && row.original.player_id) {
          return (
            <div className="flex items-center">
              <User className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-gray-700">{getPlayerName(row.original.player_id)}</span>
            </div>
          );
        } else if (row.original.award_type === 'team' && row.original.team_id) {
          return (
            <div className="flex items-center">
              <Building className="h-4 w-4 text-green-400 mr-2" />
              <span className="text-gray-700">{getTeamName(row.original.team_id)}</span>
            </div>
          );
        } else if (row.original.award_type === 'coach') {
          return (
            <div className="flex items-center">
              <Target className="h-4 w-4 text-purple-400 mr-2" />
              <span className="text-gray-700">Coach Award</span>
            </div>
          );
        }
        return <span className="text-gray-500">N/A</span>;
      },
    },
    {
      header: 'Season',
      accessorKey: 'season_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Star className="h-4 w-4 text-yellow-400 mr-2" />
          <span className="text-gray-700">{getSeasonName(row.original.season_id)}</span>
        </div>
      ),
    },
    {
      header: 'Award Type',
      accessorKey: 'award_type',
      cell: ({ row }) => {
        const color = getAwardTypeColor(row.original.award_type);
        const displayText = row.original.award_type 
          ? row.original.award_type.charAt(0).toUpperCase() + row.original.award_type.slice(1)
          : 'N/A';
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
            {displayText}
          </span>
        );
      },
    },
    {
      header: 'Award Date',
      accessorKey: 'award_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.award_date)}</span>
        </div>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openViewModal(row.original)}
            className="p-1 text-purple-600 hover:text-purple-900 hover:bg-purple-50 rounded transition-colors"
            title="View Details"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => openEditModal(row.original)}
            className="p-1 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded transition-colors"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => openDeleteDialog(row.original)}
            className="p-1 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Awards & Achievements</h1>
          <p className="dashboard-subtitle">
            Track and manage player, team, and coach awards
          </p>
        </div>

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
                    {stat.trend === 'neutral' && <Activity size={16} />}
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

        <div className="match-card mb-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">Awards List</h2>
              <p className="card-subtitle">All awards and achievements</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Award
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Search by award name, recipient, type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button onClick={handleSearch} className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  <Search size={18} className="inline mr-2" />
                  Search
                </button>
                <button onClick={fetchAwards} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
                  <RefreshCw size={18} />
                </button>
                <button className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter size={18} className="mr-2" />
                  Filter
                  <ChevronDown size={16} className="ml-2" />
                </button>
                <button onClick={handleExportToExcel} className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download size={18} className="mr-2" />
                  Export
                </button>
              </div>
            </div>

            <DataTable
              columns={columns}
              data={awards}
              loading={loading}
              onRefresh={fetchAwards}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedAward(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Award' : 'Add New Award'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedAward(null);
                }} 
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(isEditing ? handleUpdate : handleCreate)}>
              <div className="modal-body">
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Award Name</label>
                    <input
                      type="text"
                      {...register('award_name', { required: 'Award name is required' })}
                      className="form-input"
                      placeholder="Enter award name"
                    />
                    {errors.award_name && (
                      <div className="form-error">{errors.award_name.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Award Type</label>
                    <select
                      {...register('award_type', { required: 'Award type is required' })}
                      className="form-select"
                    >
                      <option value="">Select type</option>
                      <option value="player">Player</option>
                      <option value="team">Team</option>
                      <option value="coach">Coach</option>
                    </select>
                    {errors.award_type && (
                      <div className="form-error">{errors.award_type.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Season</label>
                    <select
                      {...register('season_id')}
                      className="form-select"
                    >
                      <option value="">Select season</option>
                      {seasons.map(season => (
                        <option key={season.id} value={season.id}>
                          {season.name} ({new Date(season.start_date).getFullYear()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Award Date</label>
                    <input
                      type="date"
                      {...register('award_date')}
                      className="form-input"
                    />
                  </div>
                </div>

                {awardType === 'player' && (
                  <div className="form-group">
                    <label className="form-label required">Player</label>
                    <select
                      {...register('player_id', { 
                        required: awardType === 'player' ? 'Player is required for player awards' : false 
                      })}
                      className="form-select"
                    >
                      <option value="">Select player</option>
                      {players.map(player => (
                        <option key={player.id} value={player.id}>
                          {player.name} - {player.position} {player.number ? `(#${player.number})` : ''}
                        </option>
                      ))}
                    </select>
                    {errors.player_id && (
                      <div className="form-error">{errors.player_id.message}</div>
                    )}
                  </div>
                )}

                {awardType === 'team' && (
                  <div className="form-group">
                    <label className="form-label required">Team</label>
                    <select
                      {...register('team_id', { 
                        required: awardType === 'team' ? 'Team is required for team awards' : false 
                      })}
                      className="form-select"
                    >
                      <option value="">Select team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>
                          {team.name} - {team.city}
                        </option>
                      ))}
                    </select>
                    {errors.team_id && (
                      <div className="form-error">{errors.team_id.message}</div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    {...register('description')}
                    rows="4"
                    className="form-textarea"
                    placeholder="Enter award description and details"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedAward(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Award' : 'Create Award'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedAward && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Award Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <Trophy className="view-section-icon" />
                  <h3 className="view-section-title">Award Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Award ID</span>
                    <span className="view-value">#{selectedAward.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Award Name</span>
                    <span className="view-value">{selectedAward.award_name}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Award Type</span>
                    <span className={`view-badge badge-${getAwardTypeColor(selectedAward.award_type)}`}>
                      {selectedAward.award_type ? selectedAward.award_type.toUpperCase() : 'N/A'}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Season</span>
                    <span className="view-value">{getSeasonName(selectedAward.season_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Award Date</span>
                    <span className="view-value">{formatDate(selectedAward.award_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Created At</span>
                    <span className="view-value">{formatDate(selectedAward.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Medal className="view-section-icon" />
                  <h3 className="view-section-title">Recipient Details</h3>
                </div>
                <div className="view-grid">
                  {selectedAward.award_type === 'player' && selectedAward.player_id && (
                    <>
                      <div className="view-item view-item-full">
                        <span className="view-label">Player</span>
                        <span className="view-value">{getPlayerName(selectedAward.player_id)}</span>
                      </div>
                      <div className="view-item">
                        <span className="view-label">Player ID</span>
                        <span className="view-value">#{selectedAward.player_id}</span>
                      </div>
                    </>
                  )}
                  {selectedAward.award_type === 'team' && selectedAward.team_id && (
                    <>
                      <div className="view-item view-item-full">
                        <span className="view-label">Team</span>
                        <span className="view-value">{getTeamName(selectedAward.team_id)}</span>
                      </div>
                      <div className="view-item">
                        <span className="view-label">Team ID</span>
                        <span className="view-value">#{selectedAward.team_id}</span>
                      </div>
                    </>
                  )}
                  {selectedAward.award_type === 'coach' && (
                    <div className="view-item view-item-full">
                      <span className="view-label">Recipient Type</span>
                      <span className="view-value">Coach Award</span>
                    </div>
                  )}
                  {!selectedAward.player_id && !selectedAward.team_id && selectedAward.award_type !== 'coach' && (
                    <div className="view-item view-item-full">
                      <span className="view-label">Recipient</span>
                      <span className="view-value text-gray-500">No recipient specified</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedAward.description && (
                <div className="view-section">
                  <div className="view-section-header">
                    <AlertCircle className="view-section-icon" />
                    <h3 className="view-section-title">Award Description</h3>
                  </div>
                  <p className="view-notes">{selectedAward.description}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedAward);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Award
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedAward && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Award</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete the award "{selectedAward?.award_name}" (ID: #{selectedAward?.id})? This action cannot be undone and will permanently remove all associated data.
              </p>
            </div>
            
            <div className="confirm-dialog-footer">
              <button
                onClick={() => setIsDeleteDialogOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
              >
                <Trash2 size={18} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Awards;
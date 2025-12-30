import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Shield, MapPin, Calendar, User, TrendingUp,
  Trophy, Home, X, Building2
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { teamsService } from '../services/teams.service';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalTeams: 0,
    activeTeams: 0,
    avgFoundedYear: 0,
    totalStadiums: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchTeams();
    fetchStadiums();
    fetchLeagues();
    fetchStats();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const data = await teamsService.getAll();
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast.error('Failed to fetch teams');
    } finally {
      setLoading(false);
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

  const fetchStats = async () => {
    try {
      const data = await teamsService.getAll();
      const totalTeams = data.length;
      const activeTeams = data.filter(t => t.is_active !== false).length;
      const avgYear = data.length > 0 
        ? Math.round(data.reduce((acc, t) => acc + (t.founded_year || 0), 0) / data.length)
        : 0;
      const uniqueStadiums = new Set(data.filter(t => t.stadium_id).map(t => t.stadium_id)).size;

      setStats({
        totalTeams,
        activeTeams,
        avgFoundedYear: avgYear,
        totalStadiums: uniqueStadiums
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchTeams();
      return;
    }
    
    try {
      setLoading(true);
      const data = await teamsService.getAll();
      const filtered = data.filter(team =>
        team.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.short_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.abbreviation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setTeams(filtered);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      // Convert empty strings to null for optional fields
      const cleanData = {
        ...data,
        league_id: data.league_id || null,
        stadium_id: data.stadium_id || null,
        founded_year: data.founded_year || null,
        budget: data.budget || null,
        is_active: data.is_active !== undefined ? data.is_active : true
      };

      await teamsService.create(cleanData);
      toast.success('Team created successfully');
      setIsModalOpen(false);
      reset();
      fetchTeams();
      fetchStats();
    } catch (error) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const cleanData = {
        ...data,
        league_id: data.league_id || null,
        stadium_id: data.stadium_id || null,
        founded_year: data.founded_year || null,
        budget: data.budget || null
      };

      await teamsService.update(selectedTeam.id, cleanData);
      toast.success('Team updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedTeam(null);
      fetchTeams();
      fetchStats();
    } catch (error) {
      console.error('Error updating team:', error);
      toast.error('Failed to update team');
    }
  };

  const handleDelete = async () => {
    try {
      await teamsService.delete(selectedTeam.id);
      toast.success('Team deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedTeam(null);
      fetchTeams();
      fetchStats();
    } catch (error) {
      console.error('Error deleting team:', error);
      toast.error('Failed to delete team');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      name: '',
      short_name: '',
      abbreviation: '',
      city: '',
      country: '',
      founded_year: '',
      league_id: '',
      stadium_id: '',
      manager_name: '',
      primary_color: '#3b82f6',
      secondary_color: '#22c55e',
      website: '',
      budget: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (team) => {
    setIsEditing(true);
    setSelectedTeam(team);
    reset({
      ...team,
      league_id: team.league_id || '',
      stadium_id: team.stadium_id || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (team) => {
    setSelectedTeam(team);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (team) => {
    setSelectedTeam(team);
    setIsDeleteDialogOpen(true);
  };

  const getStadiumName = (stadiumId) => {
    const stadium = stadiums.find(s => s.id === stadiumId);
    return stadium ? stadium.name : 'N/A';
  };

  const getLeagueName = (leagueId) => {
    const league = leagues.find(l => l.id === leagueId);
    return league ? league.name : 'N/A';
  };

  const statsCards = [
    {
      title: 'Total Teams',
      value: stats.totalTeams,
      icon: Shield,
      color: 'green',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Active Teams',
      value: stats.activeTeams,
      icon: Trophy,
      color: 'blue',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Avg. Founded Year',
      value: stats.avgFoundedYear || 'N/A',
      icon: Calendar,
      color: 'purple',
      change: 'Stable',
      trend: 'neutral'
    },
    {
      title: 'Total Stadiums',
      value: stats.totalStadiums,
      icon: Home,
      color: 'orange',
      change: '+5%',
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
      header: 'Team',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            {row.original.logo_url ? (
              <img 
                src={row.original.logo_url} 
                alt={row.original.name}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {row.original.abbreviation || row.original.short_name || row.original.name?.substring(0, 3).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="font-semibold text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">{row.original.short_name || row.original.abbreviation || 'N/A'}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Location',
      accessorKey: 'city',
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
          <div>
            <div className="text-gray-900">{row.original.city || 'N/A'}</div>
            <div className="text-sm text-gray-500">{row.original.country || 'N/A'}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Stadium',
      accessorKey: 'stadium_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Home className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{getStadiumName(row.original.stadium_id)}</span>
        </div>
      ),
    },
    {
      header: 'Manager',
      accessorKey: 'manager_name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <User className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.manager_name || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Founded',
      accessorKey: 'founded_year',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.founded_year || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'is_active',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.is_active !== false 
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {row.original.is_active !== false ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openViewModal(row.original)}
            className="table-action-btn view"
            title="View Details"
          >
            <Eye size={18} />
          </button>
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
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Teams Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all football teams in the system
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

        {/* Search and Actions Bar */}
        <div className="match-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Teams List</h2>
              <p className="card-subtitle">Manage all registered teams</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add Team
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search teams by name, city, country..."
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
                onClick={fetchTeams}
                className="action-btn icon-btn"
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
              <button className="action-btn">
                <Filter size={18} />
                Filter
                <ChevronDown size={16} />
              </button>
              <button className="action-btn">
                <Download size={18} />
                Export
              </button>
            </div>

            {/* Data Table */}
            <DataTable
              columns={columns}
              data={teams}
              loading={loading}
              onRefresh={fetchTeams}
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
                {isEditing ? 'Edit Team' : 'Add New Team'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedTeam(null);
                }}
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(isEditing ? handleUpdate : handleCreate)}>
              <div className="modal-body">
                {/* Basic Information */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Team Name</label>
                    <input
                      {...register('name', { required: 'Team name is required' })}
                      className="form-input"
                      placeholder="Enter team name"
                    />
                    {errors.name && (
                      <p className="form-error">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Short Name</label>
                    <input
                      {...register('short_name')}
                      className="form-input"
                      placeholder="e.g., Manchester United"
                      maxLength="50"
                    />
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Abbreviation</label>
                    <input
                      {...register('abbreviation')}
                      className="form-input"
                      placeholder="e.g., MUN, FCB"
                      maxLength="10"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Founded Year</label>
                    <input
                      type="number"
                      {...register('founded_year')}
                      className="form-input"
                      placeholder="e.g., 1900"
                      min="1800"
                      max="2024"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      {...register('city')}
                      className="form-input"
                      placeholder="Enter city"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      {...register('country')}
                      className="form-input"
                      placeholder="Enter country"
                    />
                  </div>
                </div>

                {/* League & Stadium */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">League</label>
                    <select
                      {...register('league_id')}
                      className="form-select"
                    >
                      <option value="">Select League</option>
                      {leagues.map(league => (
                        <option key={league.id} value={league.id}>
                          {league.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Stadium</label>
                    <select
                      {...register('stadium_id')}
                      className="form-select"
                    >
                      <option value="">Select Stadium</option>
                      {stadiums.map(stadium => (
                        <option key={stadium.id} value={stadium.id}>
                          {stadium.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Manager & Website */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Manager Name</label>
                    <input
                      {...register('manager_name')}
                      className="form-input"
                      placeholder="Enter manager name"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input
                      type="url"
                      {...register('website')}
                      className="form-input"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>

                {/* Colors & Budget */}
                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Primary Color</label>
                    <input
                      type="color"
                      {...register('primary_color')}
                      className="form-input"
                      style={{ height: '45px' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Secondary Color</label>
                    <input
                      type="color"
                      {...register('secondary_color')}
                      className="form-input"
                      style={{ height: '45px' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Budget</label>
                    <input
                      type="number"
                      step="0.01"
                      {...register('budget')}
                      className="form-input"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Logo URL */}
                <div className="form-group">
                  <label className="form-label">Logo URL</label>
                  <input
                    type="url"
                    {...register('logo_url')}
                    className="form-input"
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                {/* Active Status */}
                <div className="form-checkbox-wrapper">
                  <input
                    type="checkbox"
                    {...register('is_active')}
                    defaultChecked
                    className="form-checkbox"
                    id="is_active"
                  />
                  <label htmlFor="is_active" className="form-checkbox-label">
                    Active Team
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedTeam(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Team' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && selectedTeam && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Team Details</h2>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedTeam(null);
                }}
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Team Header */}
              <div className="flex items-center mb-6 pb-6 border-b-2 border-gray-200">
                <div className="h-20 w-20 rounded-xl flex items-center justify-center mr-6" style={{
                  background: selectedTeam.primary_color 
                    ? `linear-gradient(135deg, ${selectedTeam.primary_color}, ${selectedTeam.secondary_color || selectedTeam.primary_color})`
                    : 'linear-gradient(135deg, #3b82f6, #1e40af)'
                }}>
                  {selectedTeam.logo_url ? (
                    <img 
                      src={selectedTeam.logo_url} 
                      alt={selectedTeam.name}
                      className="h-16 w-16 object-contain"
                    />
                  ) : (
                    <span className="text-white font-bold text-2xl">
                      {selectedTeam.abbreviation || selectedTeam.short_name || selectedTeam.name?.substring(0, 3).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedTeam.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedTeam.is_active !== false 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedTeam.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                    {selectedTeam.abbreviation && (
                      <span className="text-sm text-gray-500">{selectedTeam.abbreviation}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Team Information Grid */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <MapPin className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Location</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{selectedTeam.city || 'N/A'}</p>
                  <p className="text-sm text-gray-600">{selectedTeam.country || 'N/A'}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Founded</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedTeam.founded_year || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedTeam.founded_year ? `${new Date().getFullYear() - selectedTeam.founded_year} years ago` : 'Unknown'}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Home className="h-5 w-5 text-orange-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Stadium</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {getStadiumName(selectedTeam.stadium_id)}
                  </p>
                  <p className="text-sm text-gray-600">Home venue</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <User className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Manager</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedTeam.manager_name || 'No manager'}
                  </p>
                  <p className="text-sm text-gray-600">Head Coach</p>
                </div>
              </div>

              {/* Additional Information */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-blue-600" />
                  Additional Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Team ID</p>
                    <p className="font-mono text-sm font-semibold text-gray-900">#{selectedTeam.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Short Name</p>
                    <p className="font-semibold text-gray-900">{selectedTeam.short_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">League</p>
                    <p className="text-sm text-gray-900">{getLeagueName(selectedTeam.league_id)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Website</p>
                    {selectedTeam.website ? (
                      <a href={selectedTeam.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                        Visit Website
                      </a>
                    ) : (
                      <p className="text-sm text-gray-900">N/A</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Budget</p>
                    <p className="text-sm text-gray-900">
                      {selectedTeam.budget ? `${parseFloat(selectedTeam.budget).toLocaleString()}` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Colors</p>
                    <div className="flex gap-2">
                      {selectedTeam.primary_color && (
                        <div 
                          className="w-8 h-8 rounded border-2 border-gray-300"
                          style={{ backgroundColor: selectedTeam.primary_color }}
                          title="Primary Color"
                        />
                      )}
                      {selectedTeam.secondary_color && (
                        <div 
                          className="w-8 h-8 rounded border-2 border-gray-300"
                          style={{ backgroundColor: selectedTeam.secondary_color }}
                          title="Secondary Color"
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Created At</p>
                    <p className="text-sm text-gray-900">
                      {selectedTeam.created_at ? new Date(selectedTeam.created_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Updated At</p>
                    <p className="text-sm text-gray-900">
                      {selectedTeam.updated_at ? new Date(selectedTeam.updated_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats (Mock Data) */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
                  <div className="text-3xl font-bold text-green-600 mb-1">25</div>
                  <div className="text-sm text-gray-600">Players</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="text-3xl font-bold text-blue-600 mb-1">15</div>
                  <div className="text-sm text-gray-600">Wins</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-200">
                  <div className="text-3xl font-bold text-purple-600 mb-1">78%</div>
                  <div className="text-sm text-gray-600">Win Rate</div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  openEditModal(selectedTeam);
                }}
                className="btn btn-primary"
              >
                <Edit size={18} />
                Edit Team
              </button>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedTeam(null);
                }}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Team"
        message={`Are you sure you want to delete ${selectedTeam?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Teams;
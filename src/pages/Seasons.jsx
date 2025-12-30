import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, Calendar, Trophy,
  X, AlertCircle, Clock, CheckCircle,
  PlayCircle, Pause
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Seasons = () => {
  const [seasons, setSeasons] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalSeasons: 0,
    activeSeasons: 0,
    completedSeasons: 0,
    upcomingSeasons: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchSeasons();
    fetchLeagues();
    fetchStats();
  }, []);

  const fetchLeagues = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/leagues');
      if (!response.ok) throw new Error('Failed to fetch leagues');
      const data = await response.json();
      setLeagues(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching leagues:', error);
      toast.error('Failed to fetch leagues');
      setLeagues([]);
    }
  };

  const fetchSeasons = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/seasons');
      if (!response.ok) throw new Error('Failed to fetch seasons');
      const data = await response.json();
      setSeasons(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching seasons:', error);
      toast.error('Failed to fetch seasons');
      setSeasons([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/seasons');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const seasonsArray = Array.isArray(data) ? data : [];
      
      const now = new Date();
      const activeSeasons = seasonsArray.filter(s => {
        const start = new Date(s.start_date);
        const end = new Date(s.end_date);
        return start <= now && end >= now;
      }).length;

      const completedSeasons = seasonsArray.filter(s => {
        const end = new Date(s.end_date);
        return end < now;
      }).length;

      const upcomingSeasons = seasonsArray.filter(s => {
        const start = new Date(s.start_date);
        return start > now;
      }).length;

      setStats({
        totalSeasons: seasonsArray.length,
        activeSeasons: activeSeasons,
        completedSeasons: completedSeasons,
        upcomingSeasons: upcomingSeasons
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/seasons?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setSeasons(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setSeasons([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        league_id: parseInt(data.league_id),
        name: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        is_current: data.is_current || false
      };

      const response = await fetch('http://localhost:4000/api/seasons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create season');
      }
      
      toast.success('Season created successfully');
      setIsModalOpen(false);
      reset();
      fetchSeasons();
      fetchStats();
    } catch (error) {
      console.error('Error creating season:', error);
      toast.error(error.message || 'Failed to create season');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        league_id: parseInt(data.league_id),
        name: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        is_current: data.is_current || false
      };

      const response = await fetch(`http://localhost:4000/api/seasons/${selectedSeason.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update season');
      }
      
      toast.success('Season updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedSeason(null);
      fetchSeasons();
      fetchStats();
    } catch (error) {
      console.error('Error updating season:', error);
      toast.error(error.message || 'Failed to update season');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/seasons/${selectedSeason.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete season');
      
      toast.success('Season deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedSeason(null);
      fetchSeasons();
      fetchStats();
    } catch (error) {
      console.error('Error deleting season:', error);
      toast.error('Failed to delete season');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = seasons.map(season => {
        const league = leagues.find(l => l.id === season.league_id);
        
        return {
          'ID': season.id,
          'Season Name': season.name || 'N/A',
          'League': league ? league.name : 'N/A',
          'Start Date': formatDate(season.start_date),
          'End Date': formatDate(season.end_date),
          'Status': getSeasonStatus(season),
          'Is Current': season.is_current ? 'Yes' : 'No',
          'Created At': formatDate(season.created_at)
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Seasons');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `seasons_${date}.xlsx`);
      
      toast.success('Seasons exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export seasons');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      league_id: '',
      name: '',
      start_date: '',
      end_date: '',
      is_current: false
    });
    setIsModalOpen(true);
  };

  const openEditModal = (season) => {
    setIsEditing(true);
    setSelectedSeason(season);
    reset({
      league_id: season.league_id || '',
      name: season.name || '',
      start_date: season.start_date ? new Date(season.start_date).toISOString().split('T')[0] : '',
      end_date: season.end_date ? new Date(season.end_date).toISOString().split('T')[0] : '',
      is_current: season.is_current || false
    });
    setIsModalOpen(true);
  };

  const openViewModal = (season) => {
    setSelectedSeason(season);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (season) => {
    setSelectedSeason(season);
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

  const getLeagueName = (leagueId) => {
    const league = leagues.find(l => l.id === leagueId);
    return league ? league.name : 'N/A';
  };

  const getSeasonStatus = (season) => {
    const now = new Date();
    const start = new Date(season.start_date);
    const end = new Date(season.end_date);

    if (start <= now && end >= now) return 'Active';
    if (end < now) return 'Completed';
    if (start > now) return 'Upcoming';
    return 'Unknown';
  };

  const getStatusColor = (status) => {
    if (status === 'Active') return 'green';
    if (status === 'Completed') return 'gray';
    if (status === 'Upcoming') return 'blue';
    return 'gray';
  };

  const getStatusIcon = (status) => {
    if (status === 'Active') return PlayCircle;
    if (status === 'Completed') return CheckCircle;
    if (status === 'Upcoming') return Clock;
    return Activity;
  };

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 'N/A';
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.abs(end - start);
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} days`;
  };

  const statsCards = [
    {
      title: 'Total Seasons',
      value: stats.totalSeasons,
      icon: Trophy,
      color: 'blue',
      change: `${stats.totalSeasons} seasons`,
      trend: 'neutral'
    },
    {
      title: 'Active Seasons',
      value: stats.activeSeasons,
      icon: PlayCircle,
      color: 'green',
      change: 'Currently running',
      trend: 'up'
    },
    {
      title: 'Completed',
      value: stats.completedSeasons,
      icon: CheckCircle,
      color: 'purple',
      change: 'Finished seasons',
      trend: 'neutral'
    },
    {
      title: 'Upcoming',
      value: stats.upcomingSeasons,
      icon: Clock,
      color: 'orange',
      change: 'Starting soon',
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
      header: 'Season Details',
      accessorKey: 'name',
      cell: ({ row }) => {
        const status = getSeasonStatus(row.original);
        const StatusIcon = getStatusIcon(status);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${getStatusColor(status)}-500 to-${getStatusColor(status)}-600 flex items-center justify-center`}>
                <StatusIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{row.original.name}</div>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(row.original.start_date)}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'League',
      accessorKey: 'league_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Trophy className="h-4 w-4 text-purple-400 mr-2" />
          <span className="text-gray-700">{getLeagueName(row.original.league_id)}</span>
        </div>
      ),
    },
    {
      header: 'Start Date',
      accessorKey: 'start_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-blue-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.start_date)}</span>
        </div>
      ),
    },
    {
      header: 'End Date',
      accessorKey: 'end_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-red-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.end_date)}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        const status = getSeasonStatus(row.original);
        const color = getStatusColor(status);
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
            {status}
          </span>
        );
      },
    },
    {
      header: 'Current',
      accessorKey: 'is_current',
      cell: ({ row }) => (
        row.original.is_current ? (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1 w-fit">
            <CheckCircle className="h-3 w-3" />
            Yes
          </span>
        ) : (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            No
          </span>
        )
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openViewModal(row.original)}
            className="p-2 text-white bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => openEditModal(row.original)}
            className="p-2 text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => openDeleteDialog(row.original)}
            className="p-2 text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Seasons Management</h1>
          <p className="dashboard-subtitle">
            Manage football seasons, schedules, and competitions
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
              <h2 className="card-title">Seasons List</h2>
              <p className="card-subtitle">All football seasons and competitions</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Season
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
                    placeholder="Search by season name, league, status..."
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
                <button onClick={fetchSeasons} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={seasons}
              loading={loading}
              onRefresh={fetchSeasons}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedSeason(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Season' : 'Add New Season'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedSeason(null);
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
                    <label className="form-label required">Season Name</label>
                    <input
                      type="text"
                      {...register('name', { required: 'Season name is required' })}
                      className="form-input"
                      placeholder="e.g., 2024/2025"
                    />
                    {errors.name && (
                      <div className="form-error">{errors.name.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">League</label>
                    <select
                      {...register('league_id', { required: 'League is required' })}
                      className="form-select"
                    >
                      <option value="">Select league</option>
                      {leagues.map(league => (
                        <option key={league.id} value={league.id}>
                          {league.name} - {league.country}
                        </option>
                      ))}
                    </select>
                    {errors.league_id && (
                      <div className="form-error">{errors.league_id.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Start Date</label>
                    <input
                      type="date"
                      {...register('start_date', { required: 'Start date is required' })}
                      className="form-input"
                    />
                    {errors.start_date && (
                      <div className="form-error">{errors.start_date.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">End Date</label>
                    <input
                      type="date"
                      {...register('end_date', { required: 'End date is required' })}
                      className="form-input"
                    />
                    {errors.end_date && (
                      <div className="form-error">{errors.end_date.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-checkbox-wrapper">
                  <input
                    type="checkbox"
                    {...register('is_current')}
                    className="form-checkbox"
                    id="is_current"
                  />
                  <label htmlFor="is_current" className="form-checkbox-label">
                    Set as current season
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedSeason(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Season' : 'Create Season'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedSeason && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Season Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <Trophy className="view-section-icon" />
                  <h3 className="view-section-title">Season Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Season ID</span>
                    <span className="view-value">#{selectedSeason.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Season Name</span>
                    <span className="view-value">{selectedSeason.name}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">League</span>
                    <span className="view-value">{getLeagueName(selectedSeason.league_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Status</span>
                    <span className={`view-badge badge-${getStatusColor(getSeasonStatus(selectedSeason))}`}>
                      {getSeasonStatus(selectedSeason)}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Current Season</span>
                    <span className="view-value">
                      {selectedSeason.is_current ? (
                        <span className="text-green-600 font-semibold flex items-center gap-2">
                          <CheckCircle size={18} /> Yes
                        </span>
                      ) : (
                        <span className="text-gray-500">No</span>
                      )}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Created At</span>
                    <span className="view-value">{formatDate(selectedSeason.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Calendar className="view-section-icon" />
                  <h3 className="view-section-title">Schedule Details</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Start Date</span>
                    <span className="view-value">{formatDate(selectedSeason.start_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">End Date</span>
                    <span className="view-value">{formatDate(selectedSeason.end_date)}</span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Duration</span>
                    <span className="view-value">
                      {calculateDuration(selectedSeason.start_date, selectedSeason.end_date)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="view-stats-row">
                <div className="view-stat-box">
                  <div className="view-stat-value">{selectedSeason.id}</div>
                  <div className="view-stat-label">Season ID</div>
                </div>
                <div className="view-stat-box">
                  <div className="view-stat-value">
                    {calculateDuration(selectedSeason.start_date, selectedSeason.end_date).split(' ')[0]}
                  </div>
                  <div className="view-stat-label">Days Duration</div>
                </div>
                <div className="view-stat-box">
                  <div className="view-stat-value">{getSeasonStatus(selectedSeason)}</div>
                  <div className="view-stat-label">Current Status</div>
                </div>
              </div>

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedSeason);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Season
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedSeason && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Season</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete the season "{selectedSeason?.name}" (ID: #{selectedSeason?.id})? This action cannot be undone and will permanently remove all associated data including matches, standings, and statistics.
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
                Delete Season
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Seasons;
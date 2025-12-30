import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, Trophy, Calendar,
  Users, TrendingUp, MapPin, Globe, X
} from 'lucide-react';
import { leaguesService } from '../services/leagues.service';

const Leagues = () => {
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalLeagues: 0,
    activeLeagues: 0,
    totalCountries: 0,
    totalSeasons: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      const data = await leaguesService.getAll();
      setLeagues(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error fetching leagues:', error);
      toast.error('Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const totalLeagues = data.length;
    const activeLeagues = data.filter(l => l.is_active).length;
    const countries = [...new Set(data.map(l => l.country))].length;
    
    setStats({
      totalLeagues,
      activeLeagues,
      totalCountries: countries,
      totalSeasons: data.reduce((acc, l) => acc + (l.season ? 1 : 0), 0)
    });
  };

  const handleSearch = () => {
    const filtered = leagues.filter(league =>
      league.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      league.country?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return filtered;
  };

  const handleCreate = async (data) => {
    try {
      await leaguesService.create(data);
      toast.success('League created successfully');
      setIsModalOpen(false);
      reset();
      fetchLeagues();
    } catch (error) {
      console.error('Error creating league:', error);
      toast.error('Failed to create league');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await leaguesService.update(selectedLeague.id, data);
      toast.success('League updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedLeague(null);
      fetchLeagues();
    } catch (error) {
      console.error('Error updating league:', error);
      toast.error('Failed to update league');
    }
  };

  const handleDelete = async () => {
    try {
      await leaguesService.delete(selectedLeague.id);
      toast.success('League deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedLeague(null);
      fetchLeagues();
    } catch (error) {
      console.error('Error deleting league:', error);
      toast.error('Failed to delete league');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      name: '',
      country: '',
      tier: 1,
      format: 'league',
      season: '',
      start_date: '',
      end_date: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (league) => {
    setIsEditing(true);
    setSelectedLeague(league);
    reset({
      ...league,
      start_date: league.start_date ? new Date(league.start_date).toISOString().split('T')[0] : '',
      end_date: league.end_date ? new Date(league.end_date).toISOString().split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const openDeleteDialog = (league) => {
    setSelectedLeague(league);
    setIsDeleteDialogOpen(true);
  };

  const statsCards = [
    {
      title: 'Total Leagues',
      value: stats.totalLeagues,
      icon: Trophy,
      color: 'green',
      change: '+5%',
      trend: 'up'
    },
    {
      title: 'Active Leagues',
      value: stats.activeLeagues,
      icon: Users,
      color: 'blue',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Countries',
      value: stats.totalCountries,
      icon: Globe,
      color: 'purple',
      change: '+3',
      trend: 'up'
    },
    {
      title: 'Total Seasons',
      value: stats.totalSeasons,
      icon: Calendar,
      color: 'orange',
      change: '+8%',
      trend: 'up'
    }
  ];

  const filteredLeagues = searchTerm ? handleSearch() : leagues;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Leagues Management</h1>
          <p className="dashboard-subtitle">
            Manage all football leagues and competitions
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
              <h2 className="card-title">Leagues List</h2>
              <p className="card-subtitle">Manage all registered leagues</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add League
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Actions Bar */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search leagues by name or country..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-bar"
                />
              </div>
              <button
                onClick={fetchLeagues}
                className="action-btn icon-btn"
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
              <button className="action-btn">
                <Filter size={18} />
                Filter
              </button>
              <button className="action-btn">
                <Download size={18} />
                Export
              </button>
            </div>

            {/* Leagues Table */}
            <div className="table-container">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>League</th>
                      <th>Country</th>
                      <th>Tier</th>
                      <th>Format</th>
                      <th>Season</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeagues.length > 0 ? (
                      filteredLeagues.map((league) => (
                        <tr key={league.id}>
                          <td>
                            <span style={{ color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>
                              #{league.id}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: '600',
                                fontSize: '0.875rem'
                              }}>
                                <Trophy size={20} />
                              </div>
                              <div>
                                <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                                  {league.name}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Globe size={16} style={{ color: 'var(--text-tertiary)' }} />
                              <span>{league.country || 'N/A'}</span>
                            </div>
                          </td>
                          <td>
                            <span className="badge info">
                              Tier {league.tier || 1}
                            </span>
                          </td>
                          <td>
                            <span style={{ 
                              textTransform: 'capitalize',
                              padding: '4px 12px',
                              borderRadius: '20px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              background: league.format === 'league' ? 'var(--light-blue)' : 
                                         league.format === 'cup' ? 'var(--light-orange)' : 'var(--light-purple)',
                              color: league.format === 'league' ? 'var(--dark-blue)' : 
                                     league.format === 'cup' ? '#b45309' : 'var(--dark-purple)'
                            }}>
                              {league.format || 'League'}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {league.season || 'N/A'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Calendar size={16} style={{ color: 'var(--text-tertiary)' }} />
                              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                {league.start_date ? new Date(league.start_date).toLocaleDateString() : 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${league.is_active ? 'success' : 'warning'}`}>
                              {league.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                onClick={() => openEditModal(league)}
                                className="table-action-btn edit"
                                title="Edit"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => openDeleteDialog(league)}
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
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="table-empty">
                          <Trophy className="table-empty-icon" size={64} />
                          <div className="table-empty-text">No leagues found</div>
                          <div className="table-empty-subtext">
                            {searchTerm ? 'Try adjusting your search' : 'Add your first league to get started'}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {isEditing ? 'Edit League' : 'Add New League'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedLeague(null);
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
                    <label className="form-label required">League Name</label>
                    <input
                      {...register('name', { required: 'League name is required' })}
                      className="form-input"
                      placeholder="Enter league name"
                    />
                    {errors.name && (
                      <p className="form-error">{errors.name.message}</p>
                    )}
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

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Tier</label>
                    <input
                      type="number"
                      {...register('tier')}
                      className="form-input"
                      placeholder="1"
                      min="1"
                      defaultValue="1"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Format</label>
                    <select
                      {...register('format')}
                      className="form-select"
                    >
                      <option value="league">League</option>
                      <option value="cup">Cup</option>
                      <option value="tournament">Tournament</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Season</label>
                  <input
                    {...register('season')}
                    className="form-input"
                    placeholder="e.g., 2024/2025"
                  />
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      {...register('start_date')}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      {...register('end_date')}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Logo URL</label>
                  <input
                    {...register('logo_url')}
                    className="form-input"
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <div className="form-checkbox-wrapper">
                  <input
                    type="checkbox"
                    {...register('is_active')}
                    defaultChecked
                    className="form-checkbox"
                    id="is_active"
                  />
                  <label htmlFor="is_active" className="form-checkbox-label">
                    Active League
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedLeague(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update League' : 'Create League'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <Trash2 size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete League</h3>
            </div>
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete <strong>{selectedLeague?.name}</strong>? 
                This action cannot be undone.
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leagues;
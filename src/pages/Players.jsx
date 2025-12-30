import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, Upload, User, Users, Mail, Phone, Calendar,
  Trophy, Flag, Scale, Activity, TrendingUp,
  RefreshCw, Eye, MoreVertical, ChevronDown,
  Shield, Target, Award, Star, X
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { playersService } from '../services/players.service';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalPlayers: 0,
    activePlayers: 0,
    averageAge: 0,
    totalValue: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchPlayers();
    fetchStats();
  }, []);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const data = await playersService.getAll();
      setPlayers(data);
    } catch (error) {
      console.error('Error fetching players:', error);
      toast.error('Failed to fetch players');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await playersService.getAll();
      const totalPlayers = data.length;
      const activePlayers = data.filter(p => p.is_active !== false).length;
      const averageAge = data.length > 0 
        ? Math.round(data.reduce((acc, p) => {
            const birthDate = new Date(p.date_of_birth);
            const age = new Date().getFullYear() - birthDate.getFullYear();
            return acc + age;
          }, 0) / data.length)
        : 0;
      const totalValue = data.reduce((acc, p) => acc + (p.market_value || 0), 0);

      setStats({
        totalPlayers,
        activePlayers,
        averageAge,
        totalValue
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await playersService.search(searchTerm);
      setPlayers(data);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      await playersService.create(data);
      toast.success('Player created successfully');
      setIsModalOpen(false);
      reset();
      fetchPlayers();
      fetchStats();
    } catch (error) {
      console.error('Error creating player:', error);
      toast.error('Failed to create player');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await playersService.update(selectedPlayer.id, data);
      toast.success('Player updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedPlayer(null);
      fetchPlayers();
      fetchStats();
    } catch (error) {
      console.error('Error updating player:', error);
      toast.error('Failed to update player');
    }
  };

  const handleDelete = async () => {
    try {
      await playersService.delete(selectedPlayer.id);
      toast.success('Player deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedPlayer(null);
      fetchPlayers();
      fetchStats();
    } catch (error) {
      console.error('Error deleting player:', error);
      toast.error('Failed to delete player');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      name: '',
      date_of_birth: '',
      nationality: '',
      position: '',
      number: '',
      height: '',
      weight: '',
      preferred_foot: 'right',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (player) => {
    setIsEditing(true);
    setSelectedPlayer(player);
    reset({
      ...player,
      date_of_birth: player.date_of_birth ? new Date(player.date_of_birth).toISOString().split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const openDeleteDialog = (player) => {
    setSelectedPlayer(player);
    setIsDeleteDialogOpen(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const statsCards = [
    {
      title: 'Total Players',
      value: stats.totalPlayers,
      icon: Users,
      color: 'green',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Active Players',
      value: stats.activePlayers,
      icon: Activity,
      color: 'blue',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Average Age',
      value: `${stats.averageAge} years`,
      icon: Calendar,
      color: 'purple',
      change: '-2%',
      trend: 'down'
    },
    {
      title: 'Total Market Value',
      value: formatCurrency(stats.totalValue),
      icon: TrendingUp,
      color: 'orange',
      change: '+15%',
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
      header: 'Player',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="ml-4">
            <div className="font-semibold text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">#{row.original.number || 'N/A'}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Position',
      accessorKey: 'position',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.position === 'Forward' ? 'bg-red-100 text-red-800' :
          row.original.position === 'Midfielder' ? 'bg-blue-100 text-blue-800' :
          row.original.position === 'Defender' ? 'bg-green-100 text-green-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {row.original.position}
        </span>
      ),
    },
    {
      header: 'Team',
      accessorKey: 'team_name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Shield className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.team_name || 'Free Agent'}</span>
        </div>
      ),
    },
    {
      header: 'Nationality',
      accessorKey: 'nationality',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Flag className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.nationality || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Age',
      accessorKey: 'date_of_birth',
      cell: ({ row }) => {
        if (!row.original.date_of_birth) return 'N/A';
        const birthDate = new Date(row.original.date_of_birth);
        const age = new Date().getFullYear() - birthDate.getFullYear();
        return (
          <div className="flex items-center">
            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{age} years</span>
          </div>
        );
      },
    },
    {
      header: 'Market Value',
      accessorKey: 'market_value',
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">
          {row.original.market_value ? formatCurrency(row.original.market_value) : 'N/A'}
        </span>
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
          <h1 className="dashboard-title">Players Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all football players in the system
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
              <h2 className="card-title">Players List</h2>
              <p className="card-subtitle">Manage all registered players</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add Player
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search players by name, position, nationality..."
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
                onClick={fetchPlayers}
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
              data={players}
              loading={loading}
              onRefresh={fetchPlayers}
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
                {isEditing ? 'Edit Player' : 'Add New Player'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedPlayer(null);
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
                    <label className="form-label required">Full Name</label>
                    <input
                      {...register('name', { required: 'Full name is required' })}
                      className="form-input"
                      placeholder="Enter full name"
                    />
                    {errors.name && (
                      <p className="form-error">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Position</label>
                    <select
                      {...register('position', { required: 'Position is required' })}
                      className="form-select"
                    >
                      <option value="">Select position</option>
                      <option value="Forward">Forward</option>
                      <option value="Midfielder">Midfielder</option>
                      <option value="Defender">Defender</option>
                      <option value="Goalkeeper">Goalkeeper</option>
                    </select>
                    {errors.position && (
                      <p className="form-error">{errors.position.message}</p>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Date of Birth</label>
                    <input
                      type="date"
                      {...register('date_of_birth', { required: 'Date of birth is required' })}
                      className="form-input"
                    />
                    {errors.date_of_birth && (
                      <p className="form-error">{errors.date_of_birth.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Jersey Number</label>
                    <input
                      type="number"
                      {...register('number')}
                      className="form-input"
                      placeholder="Enter jersey number"
                    />
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Nationality</label>
                    <input
                      {...register('nationality')}
                      className="form-input"
                      placeholder="Enter nationality"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Preferred Foot</label>
                    <select
                      {...register('preferred_foot')}
                      className="form-select"
                    >
                      <option value="right">Right</option>
                      <option value="left">Left</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Height (cm)</label>
                    <input
                      type="number"
                      {...register('height')}
                      className="form-input"
                      placeholder="Enter height"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Weight (kg)</label>
                    <input
                      type="number"
                      {...register('weight')}
                      className="form-input"
                      placeholder="Enter weight"
                    />
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Market Value ($)</label>
                    <input
                      type="number"
                      {...register('market_value')}
                      className="form-input"
                      placeholder="Enter market value"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Salary ($)</label>
                    <input
                      type="number"
                      {...register('salary')}
                      className="form-input"
                      placeholder="Enter salary"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Biography</label>
                  <textarea
                    {...register('biography')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter player biography"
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
                    Active Player
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedPlayer(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Player' : 'Create Player'}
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
        title="Delete Player"
        message={`Are you sure you want to delete ${selectedPlayer?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Players;
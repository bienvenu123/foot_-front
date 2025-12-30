import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  MapPin, Calendar, Users, TrendingUp,
  Home, X, Building2, Maximize2
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { stadiumsService } from '../services/stadiums.service';

const Stadiums = () => {
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStadium, setSelectedStadium] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalStadiums: 0,
    totalCapacity: 0,
    avgCapacity: 0,
    countries: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchStadiums();
    fetchStats();
  }, []);

  const fetchStadiums = async () => {
    try {
      setLoading(true);
      const data = await stadiumsService.getAll();
      setStadiums(data);
    } catch (error) {
      console.error('Error fetching stadiums:', error);
      toast.error('Failed to fetch stadiums');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await stadiumsService.getAll();
      const totalStadiums = data.length;
      const totalCapacity = data.reduce((acc, s) => acc + (s.capacity || 0), 0);
      const avgCapacity = totalStadiums > 0 
        ? Math.round(totalCapacity / totalStadiums)
        : 0;
      const uniqueCountries = new Set(data.filter(s => s.country).map(s => s.country)).size;

      setStats({
        totalStadiums,
        totalCapacity,
        avgCapacity,
        countries: uniqueCountries
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchStadiums();
      return;
    }
    
    try {
      setLoading(true);
      const data = await stadiumsService.getAll();
      const filtered = data.filter(stadium =>
        stadium.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stadium.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stadium.country?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setStadiums(filtered);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const cleanData = {
        ...data,
        capacity: data.capacity ? parseInt(data.capacity) : null,
        opened_year: data.opened_year ? parseInt(data.opened_year) : null,
        coordinates: null // Can be enhanced later with actual coordinates
      };

      await stadiumsService.create(cleanData);
      toast.success('Stadium created successfully');
      setIsModalOpen(false);
      reset();
      fetchStadiums();
      fetchStats();
    } catch (error) {
      console.error('Error creating stadium:', error);
      toast.error('Failed to create stadium');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const cleanData = {
        ...data,
        capacity: data.capacity ? parseInt(data.capacity) : null,
        opened_year: data.opened_year ? parseInt(data.opened_year) : null
      };

      await stadiumsService.update(selectedStadium.id, cleanData);
      toast.success('Stadium updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedStadium(null);
      fetchStadiums();
      fetchStats();
    } catch (error) {
      console.error('Error updating stadium:', error);
      toast.error('Failed to update stadium');
    }
  };

  const handleDelete = async () => {
    try {
      await stadiumsService.delete(selectedStadium.id);
      toast.success('Stadium deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedStadium(null);
      fetchStadiums();
      fetchStats();
    } catch (error) {
      console.error('Error deleting stadium:', error);
      toast.error('Failed to delete stadium');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      name: '',
      capacity: '',
      city: '',
      country: '',
      address: '',
      surface_type: 'grass',
      opened_year: '',
      photo_url: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (stadium) => {
    setIsEditing(true);
    setSelectedStadium(stadium);
    reset(stadium);
    setIsModalOpen(true);
  };

  const openViewModal = (stadium) => {
    setSelectedStadium(stadium);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (stadium) => {
    setSelectedStadium(stadium);
    setIsDeleteDialogOpen(true);
  };

  const formatCapacity = (capacity) => {
    if (!capacity) return 'N/A';
    return capacity.toLocaleString();
  };

  const statsCards = [
    {
      title: 'Total Stadiums',
      value: stats.totalStadiums,
      icon: Home,
      color: 'green',
      change: '+5%',
      trend: 'up'
    },
    {
      title: 'Total Capacity',
      value: formatCapacity(stats.totalCapacity),
      icon: Users,
      color: 'blue',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Avg. Capacity',
      value: formatCapacity(stats.avgCapacity),
      icon: TrendingUp,
      color: 'purple',
      change: 'Stable',
      trend: 'neutral'
    },
    {
      title: 'Countries',
      value: stats.countries,
      icon: MapPin,
      color: 'orange',
      change: '+3',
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
      header: 'Stadium',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            {row.original.photo_url ? (
              <img 
                src={row.original.photo_url} 
                alt={row.original.name}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
                <Home className="text-white" size={20} />
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="font-semibold text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">{row.original.city || 'N/A'}</div>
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
      header: 'Capacity',
      accessorKey: 'capacity',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Users className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700 font-semibold">
            {formatCapacity(row.original.capacity)}
          </span>
        </div>
      ),
    },
    {
      header: 'Surface',
      accessorKey: 'surface_type',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.surface_type === 'grass' 
            ? 'bg-green-100 text-green-800'
            : row.original.surface_type === 'artificial'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-purple-100 text-purple-800'
        }`}>
          {row.original.surface_type || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Opened',
      accessorKey: 'opened_year',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.opened_year || 'N/A'}</span>
        </div>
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
          <h1 className="dashboard-title">Stadiums Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all football stadiums in the system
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
              <h2 className="card-title">Stadiums List</h2>
              <p className="card-subtitle">Manage all registered stadiums</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add Stadium
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search stadiums by name, city, country..."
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
                onClick={fetchStadiums}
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
              data={stadiums}
              loading={loading}
              onRefresh={fetchStadiums}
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
                {isEditing ? 'Edit Stadium' : 'Add New Stadium'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedStadium(null);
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
                    <label className="form-label required">Stadium Name</label>
                    <input
                      {...register('name', { required: 'Stadium name is required' })}
                      className="form-input"
                      placeholder="Enter stadium name"
                    />
                    {errors.name && (
                      <p className="form-error">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Capacity</label>
                    <input
                      type="number"
                      {...register('capacity')}
                      className="form-input"
                      placeholder="e.g., 75000"
                      min="0"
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

                {/* Address */}
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    {...register('address')}
                    className="form-input"
                    placeholder="Enter full address"
                  />
                </div>

                {/* Surface Type & Opened Year */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Surface Type</label>
                    <select
                      {...register('surface_type')}
                      className="form-select"
                    >
                      <option value="grass">Grass</option>
                      <option value="artificial">Artificial</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Opened Year</label>
                    <input
                      type="number"
                      {...register('opened_year')}
                      className="form-input"
                      placeholder="e.g., 2010"
                      min="1800"
                      max="2024"
                    />
                  </div>
                </div>

                {/* Photo URL */}
                <div className="form-group">
                  <label className="form-label">Photo URL</label>
                  <input
                    type="url"
                    {...register('photo_url')}
                    className="form-input"
                    placeholder="https://example.com/stadium.jpg"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedStadium(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Stadium' : 'Create Stadium'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && selectedStadium && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Stadium Details</h2>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedStadium(null);
                }}
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Stadium Header */}
              <div className="flex items-center mb-6 pb-6 border-b-2 border-gray-200">
                <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center mr-6">
                  {selectedStadium.photo_url ? (
                    <img 
                      src={selectedStadium.photo_url} 
                      alt={selectedStadium.name}
                      className="h-20 w-20 rounded-xl object-cover"
                    />
                  ) : (
                    <Home className="text-white" size={40} />
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedStadium.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedStadium.surface_type === 'grass' 
                        ? 'bg-green-100 text-green-800'
                        : selectedStadium.surface_type === 'artificial'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {selectedStadium.surface_type || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stadium Information Grid */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <MapPin className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Location</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{selectedStadium.city || 'N/A'}</p>
                  <p className="text-sm text-gray-600">{selectedStadium.country || 'N/A'}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Users className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Capacity</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCapacity(selectedStadium.capacity)}
                  </p>
                  <p className="text-sm text-gray-600">Total seats</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-5 w-5 text-orange-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Opened</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedStadium.opened_year || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedStadium.opened_year ? `${new Date().getFullYear() - selectedStadium.opened_year} years ago` : 'Unknown'}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Maximize2 className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Surface</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedStadium.surface_type || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">Playing surface</p>
                </div>
              </div>

              {/* Address Information */}
              {selectedStadium.address && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200 mb-6">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                    Full Address
                  </h4>
                  <p className="text-gray-700">{selectedStadium.address}</p>
                </div>
              )}

              {/* Additional Information */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl border border-green-200">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                  <Building2 className="h-5 w-5 mr-2 text-green-600" />
                  Additional Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Stadium ID</p>
                    <p className="font-mono text-sm font-semibold text-gray-900">#{selectedStadium.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Created At</p>
                    <p className="text-sm text-gray-900">
                      {selectedStadium.created_at ? new Date(selectedStadium.created_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats (Mock Data - Teams using this stadium) */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
                  <div className="text-3xl font-bold text-green-600 mb-1">3</div>
                  <div className="text-sm text-gray-600">Home Teams</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="text-3xl font-bold text-blue-600 mb-1">48</div>
                  <div className="text-sm text-gray-600">Matches/Year</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-200">
                  <div className="text-3xl font-bold text-purple-600 mb-1">92%</div>
                  <div className="text-sm text-gray-600">Avg. Occupancy</div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  openEditModal(selectedStadium);
                }}
                className="btn btn-primary"
              >
                <Edit size={18} />
                Edit Stadium
              </button>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedStadium(null);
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
        title="Delete Stadium"
        message={`Are you sure you want to delete ${selectedStadium?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Stadiums;
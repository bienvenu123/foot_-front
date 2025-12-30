import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, Upload, Calendar, AlertCircle,
  TrendingUp, RefreshCw, Eye, MoreVertical, ChevronDown,
  Activity, Clock, User, X, Heart, Stethoscope
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const Injuries = () => {
  const [injuries, setInjuries] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedInjury, setSelectedInjury] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalInjuries: 0,
    activeInjuries: 0,
    recovering: 0,
    recovered: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchInjuries(),
      fetchPlayers()
    ]);
  };

  const fetchInjuries = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/injuries');
      const data = await response.json();
      setInjuries(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error fetching injuries:', error);
      toast.error('Failed to fetch injuries');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlayers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/players');
      const data = await response.json();
      setPlayers(data);
    } catch (error) {
      console.error('Error fetching players:', error);
      toast.error('Failed to fetch players');
    }
  };

  const calculateStats = (data) => {
    const totalInjuries = data.length;
    const activeInjuries = data.filter(i => i.status === 'injured').length;
    const recovering = data.filter(i => i.status === 'recovering').length;
    const recovered = data.filter(i => i.status === 'recovered').length;

    setStats({
      totalInjuries,
      activeInjuries,
      recovering,
      recovered
    });
  };

  const handleSearch = () => {
    fetchInjuries();
  };

  const handleCreate = async (formData) => {
    try {
      const injuryData = {
        player_id: parseInt(formData.player_id),
        injury_type: formData.injury_type,
        injury_date: formData.injury_date,
        expected_return_date: formData.expected_return_date || null,
        actual_return_date: formData.actual_return_date || null,
        severity: formData.severity,
        description: formData.description || null,
        treatment: formData.treatment || null,
        status: formData.status || 'injured'
      };

      const response = await fetch('http://localhost:4000/api/injuries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(injuryData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create injury record');
      }

      toast.success('Injury record created successfully');
      setIsModalOpen(false);
      reset();
      fetchInjuries();
    } catch (error) {
      console.error('Error creating injury:', error);
      toast.error(error.message || 'Failed to create injury record');
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const injuryData = {
        player_id: parseInt(formData.player_id),
        injury_type: formData.injury_type,
        injury_date: formData.injury_date,
        expected_return_date: formData.expected_return_date || null,
        actual_return_date: formData.actual_return_date || null,
        severity: formData.severity,
        description: formData.description || null,
        treatment: formData.treatment || null,
        status: formData.status || 'injured'
      };

      const response = await fetch(`http://localhost:4000/api/injuries/${selectedInjury.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(injuryData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update injury record');
      }

      toast.success('Injury record updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedInjury(null);
      fetchInjuries();
    } catch (error) {
      console.error('Error updating injury:', error);
      toast.error(error.message || 'Failed to update injury record');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/injuries/${selectedInjury.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete injury record');

      toast.success('Injury record deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedInjury(null);
      fetchInjuries();
    } catch (error) {
      console.error('Error deleting injury:', error);
      toast.error('Failed to delete injury record');
    }
  };

  const handleExportToExcel = () => {
    try {
      // Prepare data for export
      const exportData = injuries.map(injury => ({
        'ID': injury.id,
        'Player': getPlayerName(injury.player_id),
        'Injury Type': injury.injury_type,
        'Injury Date': new Date(injury.injury_date).toLocaleDateString(),
        'Expected Return': injury.expected_return_date ? new Date(injury.expected_return_date).toLocaleDateString() : 'N/A',
        'Actual Return': injury.actual_return_date ? new Date(injury.actual_return_date).toLocaleDateString() : 'N/A',
        'Severity': injury.severity,
        'Status': injury.status,
        'Days Injured': calculateDaysInjured(injury.injury_date, injury.actual_return_date),
        'Description': injury.description || 'N/A',
        'Treatment': injury.treatment || 'N/A',
        'Created At': new Date(injury.created_at).toLocaleString()
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      ws['!cols'] = [
        { wch: 5 },  // ID
        { wch: 20 }, // Player
        { wch: 20 }, // Injury Type
        { wch: 15 }, // Injury Date
        { wch: 15 }, // Expected Return
        { wch: 15 }, // Actual Return
        { wch: 10 }, // Severity
        { wch: 12 }, // Status
        { wch: 12 }, // Days Injured
        { wch: 30 }, // Description
        { wch: 30 }, // Treatment
        { wch: 20 }  // Created At
      ];

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Injuries');

      // Generate filename with current date
      const filename = `Injuries_Report_${new Date().toISOString().split('T')[0]}.xlsx`;

      // Save file
      XLSX.writeFile(wb, filename);

      toast.success(`Exported ${injuries.length} injury records to Excel`);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      toast.error('Failed to export data');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    const today = new Date().toISOString().split('T')[0];
    
    reset({
      player_id: '',
      injury_type: '',
      injury_date: today,
      expected_return_date: '',
      actual_return_date: '',
      severity: 'moderate',
      status: 'injured',
      description: '',
      treatment: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (injury) => {
    setIsEditing(true);
    setSelectedInjury(injury);
    
    reset({
      player_id: injury.player_id,
      injury_type: injury.injury_type,
      injury_date: injury.injury_date ? new Date(injury.injury_date).toISOString().split('T')[0] : '',
      expected_return_date: injury.expected_return_date ? new Date(injury.expected_return_date).toISOString().split('T')[0] : '',
      actual_return_date: injury.actual_return_date ? new Date(injury.actual_return_date).toISOString().split('T')[0] : '',
      severity: injury.severity || 'moderate',
      status: injury.status || 'injured',
      description: injury.description || '',
      treatment: injury.treatment || ''
    });
    setIsModalOpen(true);
  };

  const openDeleteDialog = (injury) => {
    setSelectedInjury(injury);
    setIsDeleteDialogOpen(true);
  };

  const getPlayerName = (playerId) => {
    const player = players.find(p => p.id === playerId);
    return player ? player.name : 'Unknown Player';
  };

  const calculateDaysInjured = (injuryDate, returnDate) => {
    const start = new Date(injuryDate);
    const end = returnDate ? new Date(returnDate) : new Date();
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      injured: { color: 'bg-red-100 text-red-800', label: 'Injured' },
      recovering: { color: 'bg-yellow-100 text-yellow-800', label: 'Recovering' },
      recovered: { color: 'bg-green-100 text-green-800', label: 'Recovered' }
    };
    
    const config = statusConfig[status] || statusConfig.injured;
    return (
      <span className={`badge ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      minor: { color: 'bg-blue-100 text-blue-800', label: 'Minor' },
      moderate: { color: 'bg-yellow-100 text-yellow-800', label: 'Moderate' },
      severe: { color: 'bg-red-100 text-red-800', label: 'Severe' }
    };
    
    const config = severityConfig[severity] || severityConfig.moderate;
    return (
      <span className={`badge ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const filteredInjuries = injuries.filter(injury => {
    const playerName = getPlayerName(injury.player_id).toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    const searchMatch = 
      playerName.includes(searchLower) ||
      injury.injury_type?.toLowerCase().includes(searchLower) ||
      injury.description?.toLowerCase().includes(searchLower);

    const statusMatch = statusFilter === 'all' || injury.status === statusFilter;
    const severityMatch = severityFilter === 'all' || injury.severity === severityFilter;

    return searchMatch && statusMatch && severityMatch;
  });

  const statsCards = [
    {
      title: 'Total Injuries',
      value: stats.totalInjuries,
      icon: AlertCircle,
      color: 'red',
      change: `${stats.totalInjuries} cases`,
      trend: 'neutral'
    },
    {
      title: 'Active Injuries',
      value: stats.activeInjuries,
      icon: Activity,
      color: 'orange',
      change: 'Currently injured',
      trend: stats.activeInjuries > 0 ? 'down' : 'neutral'
    },
    {
      title: 'Recovering',
      value: stats.recovering,
      icon: Heart,
      color: 'blue',
      change: 'In recovery',
      trend: 'up'
    },
    {
      title: 'Recovered',
      value: stats.recovered,
      icon: Stethoscope,
      color: 'green',
      change: `${stats.totalInjuries > 0 ? Math.round((stats.recovered / stats.totalInjuries) * 100) : 0}%`,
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
      accessorKey: 'player_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="ml-4">
            <div className="font-semibold text-gray-900">
              {getPlayerName(row.original.player_id)}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Injury Type',
      accessorKey: 'injury_type',
      cell: ({ row }) => (
        <div className="flex items-center">
          <AlertCircle className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-900 font-medium">{row.original.injury_type}</span>
        </div>
      ),
    },
    {
      header: 'Injury Date',
      accessorKey: 'injury_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <div>
            <div className="text-gray-900">
              {new Date(row.original.injury_date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
            <div className="text-xs text-gray-500">
              {calculateDaysInjured(row.original.injury_date, row.original.actual_return_date)} days
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Expected Return',
      accessorKey: 'expected_return_date',
      cell: ({ row }) => (
        <div className="text-gray-700">
          {row.original.expected_return_date 
            ? new Date(row.original.expected_return_date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
            : 'TBD'}
        </div>
      ),
    },
    {
      header: 'Severity',
      accessorKey: 'severity',
      cell: ({ row }) => getSeverityBadge(row.original.severity),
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
          <h1 className="dashboard-title">Injuries Management</h1>
          <p className="dashboard-subtitle">
            Track and manage player injuries and recovery status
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
              <h2 className="card-title">Injury Records</h2>
              <p className="card-subtitle">View and manage all injury records</p>
            </div>
            <button
              onClick={openCreateModal}
              className="action-btn-primary"
            >
              <Plus size={18} />
              Add Injury
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search by player, injury type..."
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
                onClick={fetchInjuries}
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
                <option value="injured">Injured</option>
                <option value="recovering">Recovering</option>
                <option value="recovered">Recovered</option>
              </select>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="action-btn"
                style={{ paddingRight: '2.5rem' }}
              >
                <option value="all">All Severity</option>
                <option value="minor">Minor</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
              <button 
                onClick={handleExportToExcel}
                className="action-btn"
              >
                <Download size={18} />
                Export to Excel
              </button>
            </div>

            {/* Data Table */}
            <DataTable
              columns={columns}
              data={filteredInjuries}
              loading={loading}
              onRefresh={fetchInjuries}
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
                {isEditing ? 'Edit Injury Record' : 'Add New Injury Record'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedInjury(null);
                }}
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(isEditing ? handleUpdate : handleCreate)}>
              <div className="modal-body">
                {/* Player Selection */}
                <div className="form-group">
                  <label className="form-label required">Player</label>
                  <select
                    {...register('player_id', { required: 'Player is required' })}
                    className="form-select"
                  >
                    <option value="">Select player</option>
                    {players.map(player => (
                      <option key={player.id} value={player.id}>{player.name}</option>
                    ))}
                  </select>
                  {errors.player_id && (
                    <p className="form-error">{errors.player_id.message}</p>
                  )}
                </div>

                {/* Injury Type */}
                <div className="form-group">
                  <label className="form-label required">Injury Type</label>
                  <input
                    type="text"
                    {...register('injury_type', { required: 'Injury type is required' })}
                    className="form-input"
                    placeholder="e.g., Hamstring strain, Ankle sprain"
                  />
                  {errors.injury_type && (
                    <p className="form-error">{errors.injury_type.message}</p>
                  )}
                </div>

                {/* Dates */}
                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label required">Injury Date</label>
                    <input
                      type="date"
                      {...register('injury_date', { required: 'Injury date is required' })}
                      className="form-input"
                    />
                    {errors.injury_date && (
                      <p className="form-error">{errors.injury_date.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Expected Return</label>
                    <input
                      type="date"
                      {...register('expected_return_date')}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Actual Return</label>
                    <input
                      type="date"
                      {...register('actual_return_date')}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Severity and Status */}
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Severity</label>
                    <select
                      {...register('severity', { required: 'Severity is required' })}
                      className="form-select"
                    >
                      <option value="minor">Minor</option>
                      <option value="moderate">Moderate</option>
                      <option value="severe">Severe</option>
                    </select>
                    {errors.severity && (
                      <p className="form-error">{errors.severity.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Status</label>
                    <select
                      {...register('status', { required: 'Status is required' })}
                      className="form-select"
                    >
                      <option value="injured">Injured</option>
                      <option value="recovering">Recovering</option>
                      <option value="recovered">Recovered</option>
                    </select>
                    {errors.status && (
                      <p className="form-error">{errors.status.message}</p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    {...register('description')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Describe the injury circumstances..."
                  />
                </div>

                {/* Treatment */}
                <div className="form-group">
                  <label className="form-label">Treatment Plan</label>
                  <textarea
                    {...register('treatment')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Describe the treatment plan..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedInjury(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Record' : 'Create Record'}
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
        title="Delete Injury Record"
        message={`Are you sure you want to delete this injury record? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Injuries;
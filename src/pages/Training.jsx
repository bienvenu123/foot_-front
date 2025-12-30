import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, Calendar, Users, TrendingUp,
  Clock, Target, Award, Dumbbell,
  CheckCircle, XCircle, AlertCircle, X,
  MapPin, Zap, BookOpen
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Training = () => {
  const [trainingSessions, setTrainingSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalSessions: 0,
    upcomingSessions: 0,
    completedSessions: 0,
    averageIntensity: 'Medium'
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchTrainingSessions();
    fetchStats();
  }, []);

  const fetchTrainingSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/training_sessions');
      if (!response.ok) throw new Error('Failed to fetch training sessions');
      const data = await response.json();
      setTrainingSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching training sessions:', error);
      toast.error('Failed to fetch training sessions');
      setTrainingSessions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/training_sessions');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const sessionsArray = Array.isArray(data) ? data : [];
      
      const now = new Date();
      const upcoming = sessionsArray.filter(s => {
        const sessionDate = new Date(s.session_date);
        return sessionDate > now;
      }).length;
      
      const completed = sessionsArray.filter(s => {
        const sessionDate = new Date(s.session_date);
        return sessionDate <= now;
      }).length;

      // Calculate most common intensity
      const intensities = sessionsArray.map(s => s.intensity).filter(Boolean);
      const intensityMode = intensities.length > 0 
        ? intensities.sort((a,b) =>
            intensities.filter(v => v===a).length - intensities.filter(v => v===b).length
          ).pop()
        : 'Medium';

      setStats({
        totalSessions: sessionsArray.length,
        upcomingSessions: upcoming,
        completedSessions: completed,
        averageIntensity: intensityMode
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/training_sessions?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setTrainingSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setTrainingSessions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      // Format data according to backend schema
      const payload = {
        team_id: 1, // You may want to make this dynamic
        session_date: data.session_date,
        start_time: data.start_time,
        end_time: data.end_time,
        session_type: data.session_type,
        location: data.location,
        description: data.description || null,
        intensity: data.intensity,
        created_by: 1 // You may want to get this from auth context
      };

      const response = await fetch('http://localhost:4000/api/training_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create training session');
      }
      
      toast.success('Training session created successfully');
      setIsModalOpen(false);
      reset();
      fetchTrainingSessions();
      fetchStats();
    } catch (error) {
      console.error('Error creating training session:', error);
      toast.error(error.message || 'Failed to create training session');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        team_id: selectedSession.team_id || 1,
        session_date: data.session_date,
        start_time: data.start_time,
        end_time: data.end_time,
        session_type: data.session_type,
        location: data.location,
        description: data.description || null,
        intensity: data.intensity
      };

      const response = await fetch(`http://localhost:4000/api/training_sessions/${selectedSession.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update training session');
      }
      
      toast.success('Training session updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedSession(null);
      fetchTrainingSessions();
      fetchStats();
    } catch (error) {
      console.error('Error updating training session:', error);
      toast.error(error.message || 'Failed to update training session');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/training_sessions/${selectedSession.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete training session');
      
      toast.success('Training session deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedSession(null);
      fetchTrainingSessions();
      fetchStats();
    } catch (error) {
      console.error('Error deleting training session:', error);
      toast.error('Failed to delete training session');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = trainingSessions.map(session => ({
        'ID': session.id,
        'Date': formatDate(session.session_date),
        'Start Time': formatTime(session.start_time),
        'End Time': formatTime(session.end_time),
        'Type': session.session_type || 'N/A',
        'Intensity': session.intensity || 'N/A',
        'Location': session.location || 'N/A',
        'Status': getSessionStatus(session.session_date).status,
        'Description': session.description || 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Training Sessions');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `training_sessions_${date}.xlsx`);
      
      toast.success('Training sessions exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export training sessions');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      session_date: '',
      start_time: '',
      end_time: '',
      location: '',
      session_type: 'tactical',
      intensity: 'medium',
      description: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (session) => {
    setIsEditing(true);
    setSelectedSession(session);
    reset({
      session_date: session.session_date ? new Date(session.session_date).toISOString().split('T')[0] : '',
      start_time: session.start_time || '',
      end_time: session.end_time || '',
      location: session.location || '',
      session_type: session.session_type || 'tactical',
      intensity: session.intensity || 'medium',
      description: session.description || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (session) => {
    setSelectedSession(session);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (session) => {
    setSelectedSession(session);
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

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  const getSessionStatus = (sessionDate) => {
    const now = new Date();
    const date = new Date(sessionDate);
    
    if (date > now) return { status: 'Upcoming', color: 'blue' };
    if (date.toDateString() === now.toDateString()) return { status: 'Today', color: 'green' };
    return { status: 'Completed', color: 'gray' };
  };

  const statsCards = [
    {
      title: 'Total Sessions',
      value: stats.totalSessions,
      icon: Activity,
      color: 'green',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Upcoming Sessions',
      value: stats.upcomingSessions,
      icon: Calendar,
      color: 'blue',
      change: `${stats.upcomingSessions} scheduled`,
      trend: 'neutral'
    },
    {
      title: 'Completed Sessions',
      value: stats.completedSessions,
      icon: CheckCircle,
      color: 'purple',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Avg Intensity',
      value: stats.averageIntensity,
      icon: Zap,
      color: 'orange',
      change: 'Most common',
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
      header: 'Session Details',
      accessorKey: 'session_date',
      cell: ({ row }) => {
        const statusInfo = getSessionStatus(row.original.session_date);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${statusInfo.color}-500 to-${statusInfo.color}-600 flex items-center justify-center`}>
                <Dumbbell className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{formatDate(row.original.session_date)}</div>
              <div className="text-sm text-gray-500">
                {formatTime(row.original.start_time)} - {formatTime(row.original.end_time)}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Type',
      accessorKey: 'session_type',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.session_type === 'technical' ? 'bg-red-100 text-red-800' :
          row.original.session_type === 'tactical' ? 'bg-blue-100 text-blue-800' :
          row.original.session_type === 'physical' ? 'bg-green-100 text-green-800' :
          'bg-purple-100 text-purple-800'
        }`}>
          {row.original.session_type ? row.original.session_type.charAt(0).toUpperCase() + row.original.session_type.slice(1) : 'Tactical'}
        </span>
      ),
    },
    {
      header: 'Intensity',
      accessorKey: 'intensity',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.intensity === 'high' ? 'bg-red-100 text-red-800' :
          row.original.intensity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {row.original.intensity ? row.original.intensity.charAt(0).toUpperCase() + row.original.intensity.slice(1) : 'Medium'}
        </span>
      ),
    },
    {
      header: 'Location',
      accessorKey: 'location',
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.location || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        const statusInfo = getSessionStatus(row.original.session_date);
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            statusInfo.color === 'blue' ? 'bg-blue-100 text-blue-800' :
            statusInfo.color === 'green' ? 'bg-green-100 text-green-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {statusInfo.status}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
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
          <button
            onClick={() => openViewModal(row.original)}
            className="p-1 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded transition-colors"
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
        <div className="dashboard-header">
          <h1 className="dashboard-title">Training Sessions Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all training sessions in the system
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
              <h2 className="card-title">Training Sessions List</h2>
              <p className="card-subtitle">Manage all training sessions</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Session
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
                    placeholder="Search training sessions by date, type, location..."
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
                <button onClick={fetchTrainingSessions} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={trainingSessions}
              loading={loading}
              onRefresh={fetchTrainingSessions}
              pageSize={10}
            />
          </div>
        </div>
      </div>

{isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedSession(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Training Session' : 'Add New Training Session'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedSession(null);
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
                    <label className="form-label required">Session Date</label>
                    <input
                      type="date"
                      {...register('session_date', { required: 'Session date is required' })}
                      className="form-input"
                    />
                    {errors.session_date && (
                      <div className="form-error">{errors.session_date.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Session Type</label>
                    <select
                      {...register('session_type', { required: 'Session type is required' })}
                      className="form-select"
                    >
                      <option value="">Select type</option>
                      <option value="tactical">Tactical</option>
                      <option value="technical">Technical</option>
                      <option value="physical">Physical</option>
                      <option value="recovery">Recovery</option>
                    </select>
                    {errors.session_type && (
                      <div className="form-error">{errors.session_type.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Start Time</label>
                    <input
                      type="time"
                      {...register('start_time', { required: 'Start time is required' })}
                      className="form-input"
                    />
                    {errors.start_time && (
                      <div className="form-error">{errors.start_time.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">End Time</label>
                    <input
                      type="time"
                      {...register('end_time', { required: 'End time is required' })}
                      className="form-input"
                    />
                    {errors.end_time && (
                      <div className="form-error">{errors.end_time.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Location</label>
                    <input
                      {...register('location', { required: 'Location is required' })}
                      className="form-input"
                      placeholder="Enter location"
                    />
                    {errors.location && (
                      <div className="form-error">{errors.location.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Intensity</label>
                    <select
                      {...register('intensity')}
                      className="form-select"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    {...register('description')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter additional details about the session"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedSession(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Session' : 'Create Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedSession && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Training Session Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <Calendar className="view-section-icon" />
                  <h3 className="view-section-title">Session Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Date</span>
                    <span className="view-value">{formatDate(selectedSession.session_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Time</span>
                    <span className="view-value">
                      {formatTime(selectedSession.start_time)} - {formatTime(selectedSession.end_time)}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Type</span>
                    <span className={`view-badge ${
                      selectedSession.session_type === 'technical' ? 'badge-red' :
                      selectedSession.session_type === 'tactical' ? 'badge-blue' :
                      selectedSession.session_type === 'physical' ? 'badge-green' :
                      'badge-purple'
                    }`}>
                      {selectedSession.session_type ? selectedSession.session_type.charAt(0).toUpperCase() + selectedSession.session_type.slice(1) : 'Tactical'}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Status</span>
                    <span className={`view-badge ${
                      getSessionStatus(selectedSession.session_date).color === 'blue' ? 'badge-blue' :
                      getSessionStatus(selectedSession.session_date).color === 'green' ? 'badge-green' :
                      'badge-gray'
                    }`}>
                      {getSessionStatus(selectedSession.session_date).status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <MapPin className="view-section-icon" />
                  <h3 className="view-section-title">Location & Details</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Location</span>
                    <span className="view-value">{selectedSession.location || 'N/A'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Intensity</span>
                    <span className={`view-badge ${
                      selectedSession.intensity === 'high' ? 'badge-red' :
                      selectedSession.intensity === 'medium' ? 'badge-yellow' :
                      'badge-green'
                    }`}>
                      {selectedSession.intensity ? selectedSession.intensity.charAt(0).toUpperCase() + selectedSession.intensity.slice(1) : 'Medium'}
                    </span>
                  </div>
                </div>
              </div>

              {selectedSession.description && (
                <div className="view-section">
                  <div className="view-section-header">
                    <BookOpen className="view-section-icon" />
                    <h3 className="view-section-title">Description</h3>
                  </div>
                  <p className="view-notes">{selectedSession.description}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedSession);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Session
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedSession && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Training Session</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete this training session on {selectedSession?.session_date ? formatDate(selectedSession.session_date) : 'N/A'}? This action cannot be undone.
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

export default Training;
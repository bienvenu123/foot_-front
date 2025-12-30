import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, Calendar, Users, TrendingUp,
  Clock, Target, Award, Heart,
  CheckCircle, XCircle, AlertCircle, X,
  FileText, Stethoscope, Pill, Thermometer
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const MedicalRecords = () => {
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalRecords: 0,
    activeRecords: 0,
    criticalCases: 0,
    completedRecords: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchMedicalRecords();
    fetchPlayers();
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

  const fetchMedicalRecords = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/medical_records');
      if (!response.ok) throw new Error('Failed to fetch medical records');
      const data = await response.json();
      setMedicalRecords(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching medical records:', error);
      toast.error('Failed to fetch medical records');
      setMedicalRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/medical_records');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const recordsArray = Array.isArray(data) ? data : [];
      
      const active = recordsArray.filter(r => r.status === 'active' || r.status === 'ongoing').length;
      const critical = recordsArray.filter(r => r.severity === 'critical' || r.priority === 'high').length;
      const completed = recordsArray.filter(r => r.status === 'completed' || r.status === 'resolved').length;

      setStats({
        totalRecords: recordsArray.length,
        activeRecords: active,
        criticalCases: critical,
        completedRecords: completed
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/medical_records?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setMedicalRecords(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setMedicalRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        player_id: parseInt(data.player_id),
        record_date: data.record_date,
        record_type: data.record_type,
        description: data.description,
        doctor_name: data.doctor_name,
        diagnosis: data.diagnosis || null,
        prescription: data.prescription || null,
        follow_up_date: data.follow_up_date || null
      };

      const response = await fetch('http://localhost:4000/api/medical_records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create medical record');
      }
      
      toast.success('Medical record created successfully');
      setIsModalOpen(false);
      reset();
      fetchMedicalRecords();
      fetchStats();
    } catch (error) {
      console.error('Error creating medical record:', error);
      toast.error(error.message || 'Failed to create medical record');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        player_id: parseInt(data.player_id),
        record_date: data.record_date,
        record_type: data.record_type,
        description: data.description,
        doctor_name: data.doctor_name,
        diagnosis: data.diagnosis || null,
        prescription: data.prescription || null,
        follow_up_date: data.follow_up_date || null
      };

      const response = await fetch(`http://localhost:4000/api/medical_records/${selectedRecord.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update medical record');
      }
      
      toast.success('Medical record updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedRecord(null);
      fetchMedicalRecords();
      fetchStats();
    } catch (error) {
      console.error('Error updating medical record:', error);
      toast.error(error.message || 'Failed to update medical record');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/medical_records/${selectedRecord.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete medical record');
      
      toast.success('Medical record deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedRecord(null);
      fetchMedicalRecords();
      fetchStats();
    } catch (error) {
      console.error('Error deleting medical record:', error);
      toast.error('Failed to delete medical record');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = medicalRecords.map(record => {
        const player = players.find(p => p.id === record.player_id);
        return {
          'ID': record.id,
          'Player Name': player ? player.name : `Player #${record.player_id}`,
          'Player ID': record.player_id,
          'Record Date': formatDate(record.record_date),
          'Type': record.record_type || 'N/A',
          'Description': record.description || 'N/A',
          'Diagnosis': record.diagnosis || 'N/A',
          'Prescription': record.prescription || 'N/A',
          'Doctor': record.doctor_name || 'N/A',
          'Follow-up Date': record.follow_up_date ? formatDate(record.follow_up_date) : 'N/A'
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Medical Records');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `medical_records_${date}.xlsx`);
      
      toast.success('Medical records exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export medical records');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      player_id: '',
      record_date: '',
      record_type: '',
      description: '',
      diagnosis: '',
      prescription: '',
      doctor_name: '',
      follow_up_date: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setIsEditing(true);
    setSelectedRecord(record);
    reset({
      player_id: record.player_id || '',
      record_date: record.record_date ? new Date(record.record_date).toISOString().split('T')[0] : '',
      record_type: record.record_type || '',
      description: record.description || '',
      diagnosis: record.diagnosis || '',
      prescription: record.prescription || '',
      doctor_name: record.doctor_name || '',
      follow_up_date: record.follow_up_date ? new Date(record.follow_up_date).toISOString().split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (record) => {
    setSelectedRecord(record);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (record) => {
    setSelectedRecord(record);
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

  const getStatusColor = (status) => {
    const statusLower = (status || '').toLowerCase();
    if (statusLower === 'active' || statusLower === 'ongoing') return 'blue';
    if (statusLower === 'completed' || statusLower === 'resolved') return 'green';
    if (statusLower === 'critical' || statusLower === 'urgent') return 'red';
    return 'gray';
  };

  const getPlayerName = (playerId) => {
    const player = players.find(p => p.id === playerId);
    return player ? player.name : `Player #${playerId}`;
  };

  const getRecordTypeIcon = (type) => {
    const typeLower = (type || '').toLowerCase();
    if (typeLower.includes('checkup') || typeLower.includes('examination')) return Stethoscope;
    if (typeLower.includes('injury') || typeLower.includes('treatment')) return Heart;
    if (typeLower.includes('prescription') || typeLower.includes('medication')) return Pill;
    return FileText;
  };

  const statsCards = [
    {
      title: 'Total Records',
      value: stats.totalRecords,
      icon: FileText,
      color: 'green',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Active Cases',
      value: stats.activeRecords,
      icon: Activity,
      color: 'blue',
      change: `${stats.activeRecords} ongoing`,
      trend: 'neutral'
    },
    {
      title: 'Critical Cases',
      value: stats.criticalCases,
      icon: AlertCircle,
      color: 'red',
      change: 'Needs attention',
      trend: 'neutral'
    },
    {
      title: 'Completed',
      value: stats.completedRecords,
      icon: CheckCircle,
      color: 'purple',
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
      header: 'Record Details',
      accessorKey: 'record_date',
      cell: ({ row }) => {
        const RecordIcon = getRecordTypeIcon(row.original.record_type);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center`}>
                <RecordIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{formatDate(row.original.record_date)}</div>
              <div className="text-sm text-gray-500">
                {getPlayerName(row.original.player_id)}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Type',
      accessorKey: 'record_type',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800`}>
          {row.original.record_type || 'General'}
        </span>
      ),
    },
    {
      header: 'Description',
      accessorKey: 'description',
      cell: ({ row }) => (
        <span className="text-gray-700">{row.original.description || 'N/A'}</span>
      ),
    },
    {
      header: 'Doctor',
      accessorKey: 'doctor_name',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Stethoscope className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.doctor_name || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        // Simple status based on follow-up date
        const hasFollowUp = row.original.follow_up_date;
        const followUpPassed = hasFollowUp && new Date(row.original.follow_up_date) < new Date();
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            hasFollowUp && !followUpPassed ? 'bg-yellow-100 text-yellow-800' :
            followUpPassed ? 'bg-green-100 text-green-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            {hasFollowUp && !followUpPassed ? 'Follow-up Pending' : followUpPassed ? 'Completed' : 'Active'}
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
          <h1 className="dashboard-title">Medical Records Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all medical records in the system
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
              <h2 className="card-title">Medical Records List</h2>
              <p className="card-subtitle">Manage all medical records</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Record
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
                    placeholder="Search medical records by diagnosis, doctor, patient..."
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
                <button onClick={fetchMedicalRecords} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={medicalRecords}
              loading={loading}
              onRefresh={fetchMedicalRecords}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedRecord(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Medical Record' : 'Add New Medical Record'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedRecord(null);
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
                    <label className="form-label required">Player</label>
                    <select
                      {...register('player_id', { required: 'Player is required' })}
                      className="form-select"
                    >
                      <option value="">Select a player</option>
                      {players.map(player => (
                        <option key={player.id} value={player.id}>
                          {player.name} {player.number ? `(#${player.number})` : ''} - {player.position || 'N/A'}
                        </option>
                      ))}
                    </select>
                    {errors.player_id && (
                      <div className="form-error">{errors.player_id.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Record Date</label>
                    <input
                      type="date"
                      {...register('record_date', { required: 'Record date is required' })}
                      className="form-input"
                    />
                    {errors.record_date && (
                      <div className="form-error">{errors.record_date.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Record Type</label>
                    <input
                      {...register('record_type')}
                      className="form-input"
                      placeholder="e.g., Checkup, Injury, Treatment"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Doctor Name</label>
                    <input
                      {...register('doctor_name', { required: 'Doctor name is required' })}
                      className="form-input"
                      placeholder="Enter doctor name"
                    />
                    {errors.doctor_name && (
                      <div className="form-error">{errors.doctor_name.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label required">Description</label>
                  <textarea
                    {...register('description', { required: 'Description is required' })}
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter medical record description"
                  />
                  {errors.description && (
                    <div className="form-error">{errors.description.message}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Diagnosis</label>
                  <textarea
                    {...register('diagnosis')}
                    rows="2"
                    className="form-textarea"
                    placeholder="Enter diagnosis if applicable"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Prescription</label>
                  <textarea
                    {...register('prescription')}
                    rows="2"
                    className="form-textarea"
                    placeholder="Enter prescription details"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Follow-up Date</label>
                  <input
                    type="date"
                    {...register('follow_up_date')}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedRecord(null);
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

      {isViewModalOpen && selectedRecord && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Medical Record Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <FileText className="view-section-icon" />
                  <h3 className="view-section-title">Record Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Record ID</span>
                    <span className="view-value">#{selectedRecord.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Player</span>
                    <span className="view-value">{getPlayerName(selectedRecord.player_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Record Date</span>
                    <span className="view-value">{formatDate(selectedRecord.record_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Type</span>
                    <span className="view-badge badge-blue">
                      {selectedRecord.record_type || 'General'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Stethoscope className="view-section-icon" />
                  <h3 className="view-section-title">Medical Details</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item view-item-full">
                    <span className="view-label">Description</span>
                    <span className="view-value">{selectedRecord.description || 'N/A'}</span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Diagnosis</span>
                    <span className="view-value">{selectedRecord.diagnosis || 'N/A'}</span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Prescription</span>
                    <span className="view-value">{selectedRecord.prescription || 'N/A'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Doctor</span>
                    <span className="view-value">{selectedRecord.doctor_name || 'N/A'}</span>
                  </div>
                  {selectedRecord.follow_up_date && (
                    <div className="view-item">
                      <span className="view-label">Follow-up Date</span>
                      <span className="view-value">{formatDate(selectedRecord.follow_up_date)}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedRecord.attachments && (
                <div className="view-section">
                  <div className="view-section-header">
                    <FileText className="view-section-icon" />
                    <h3 className="view-section-title">Attachments</h3>
                  </div>
                  <p className="view-notes">{JSON.stringify(selectedRecord.attachments)}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedRecord);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Record
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedRecord && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Medical Record</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete this medical record (ID: #{selectedRecord?.id})? This action cannot be undone and will permanently remove all associated data.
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

export default MedicalRecords;
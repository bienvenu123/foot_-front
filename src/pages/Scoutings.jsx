import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, Users, Target,
  Calendar, User, Building, Star, Award,
  X, AlertCircle, CheckCircle, Clock, Brain
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Scouting = () => {
  const [scoutingReports, setScoutingReports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalReports: 0,
    recommendedToSign: 0,
    monitoring: 0,
    averageRating: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchScoutingReports();
    fetchTeams();
    fetchUsers();
    fetchStats();
  }, []);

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

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/users');
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
      setUsers([]);
    }
  };

  const fetchScoutingReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/scouting_reports');
      if (!response.ok) throw new Error('Failed to fetch scouting reports');
      const data = await response.json();
      setScoutingReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching scouting reports:', error);
      toast.error('Failed to fetch scouting reports');
      setScoutingReports([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/scouting_reports');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const reportsArray = Array.isArray(data) ? data : [];
      
      const recommended = reportsArray.filter(r => r.recommendation === 'sign').length;
      const monitoring = reportsArray.filter(r => r.recommendation === 'monitor').length;
      const totalRatings = reportsArray.reduce((sum, r) => sum + (parseInt(r.overall_rating) || 0), 0);
      const avgRating = reportsArray.length > 0 ? (totalRatings / reportsArray.length).toFixed(1) : 0;

      setStats({
        totalReports: reportsArray.length,
        recommendedToSign: recommended,
        monitoring: monitoring,
        averageRating: avgRating
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/scouting_reports?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setScoutingReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setScoutingReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        player_name: data.player_name,
        current_team: data.current_team || null,
        position: data.position,
        age: parseInt(data.age),
        nationality: data.nationality,
        scouted_by: data.scouted_by ? parseInt(data.scouted_by) : null,
        scout_date: data.scout_date,
        overall_rating: parseInt(data.overall_rating),
        technical_rating: parseInt(data.technical_rating),
        physical_rating: parseInt(data.physical_rating),
        mental_rating: parseInt(data.mental_rating),
        potential_rating: parseInt(data.potential_rating),
        strengths: data.strengths || null,
        weaknesses: data.weaknesses || null,
        recommendation: data.recommendation,
        estimated_value: parseFloat(data.estimated_value) || null,
        notes: data.notes || null,
        video_links: data.video_links ? JSON.stringify([data.video_links]) : null
      };

      const response = await fetch('http://localhost:4000/api/scouting_reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create scouting report');
      }
      
      toast.success('Scouting report created successfully');
      setIsModalOpen(false);
      reset();
      fetchScoutingReports();
      fetchStats();
    } catch (error) {
      console.error('Error creating scouting report:', error);
      toast.error(error.message || 'Failed to create scouting report');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        player_name: data.player_name,
        current_team: data.current_team || null,
        position: data.position,
        age: parseInt(data.age),
        nationality: data.nationality,
        scouted_by: data.scouted_by ? parseInt(data.scouted_by) : null,
        scout_date: data.scout_date,
        overall_rating: parseInt(data.overall_rating),
        technical_rating: parseInt(data.technical_rating),
        physical_rating: parseInt(data.physical_rating),
        mental_rating: parseInt(data.mental_rating),
        potential_rating: parseInt(data.potential_rating),
        strengths: data.strengths || null,
        weaknesses: data.weaknesses || null,
        recommendation: data.recommendation,
        estimated_value: parseFloat(data.estimated_value) || null,
        notes: data.notes || null,
        video_links: data.video_links ? JSON.stringify([data.video_links]) : null
      };

      const response = await fetch(`http://localhost:4000/api/scouting_reports/${selectedReport.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update scouting report');
      }
      
      toast.success('Scouting report updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedReport(null);
      fetchScoutingReports();
      fetchStats();
    } catch (error) {
      console.error('Error updating scouting report:', error);
      toast.error(error.message || 'Failed to update scouting report');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/scouting_reports/${selectedReport.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete scouting report');
      
      toast.success('Scouting report deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedReport(null);
      fetchScoutingReports();
      fetchStats();
    } catch (error) {
      console.error('Error deleting scouting report:', error);
      toast.error('Failed to delete scouting report');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = scoutingReports.map(report => {
        const scout = users.find(u => u.id === report.scouted_by);
        return {
          'ID': report.id,
          'Player Name': report.player_name || 'N/A',
          'Current Team': report.current_team || 'Free Agent',
          'Position': report.position || 'N/A',
          'Age': report.age || 'N/A',
          'Nationality': report.nationality || 'N/A',
          'Scout Date': formatDate(report.scout_date),
          'Scouted By': scout ? scout.full_name || scout.username : 'N/A',
          'Overall Rating': report.overall_rating || 0,
          'Technical Rating': report.technical_rating || 0,
          'Physical Rating': report.physical_rating || 0,
          'Mental Rating': report.mental_rating || 0,
          'Potential Rating': report.potential_rating || 0,
          'Strengths': report.strengths || 'N/A',
          'Weaknesses': report.weaknesses || 'N/A',
          'Recommendation': report.recommendation ? report.recommendation.toUpperCase() : 'N/A',
          'Estimated Value': report.estimated_value ? `$${formatCurrency(report.estimated_value)}` : 'N/A',
          'Notes': report.notes || 'N/A'
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Scouting Reports');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `scouting_reports_${date}.xlsx`);
      
      toast.success('Scouting reports exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export scouting reports');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      player_name: '',
      current_team: '',
      position: '',
      age: '',
      nationality: '',
      scouted_by: '',
      scout_date: '',
      overall_rating: '',
      technical_rating: '',
      physical_rating: '',
      mental_rating: '',
      potential_rating: '',
      strengths: '',
      weaknesses: '',
      recommendation: '',
      estimated_value: '',
      notes: '',
      video_links: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (report) => {
    setIsEditing(true);
    setSelectedReport(report);
    
    let videoLink = '';
    if (report.video_links) {
      try {
        const links = JSON.parse(report.video_links);
        videoLink = Array.isArray(links) && links.length > 0 ? links[0] : '';
      } catch (e) {
        videoLink = '';
      }
    }

    reset({
      player_name: report.player_name || '',
      current_team: report.current_team || '',
      position: report.position || '',
      age: report.age || '',
      nationality: report.nationality || '',
      scouted_by: report.scouted_by || '',
      scout_date: report.scout_date ? new Date(report.scout_date).toISOString().split('T')[0] : '',
      overall_rating: report.overall_rating || '',
      technical_rating: report.technical_rating || '',
      physical_rating: report.physical_rating || '',
      mental_rating: report.mental_rating || '',
      potential_rating: report.potential_rating || '',
      strengths: report.strengths || '',
      weaknesses: report.weaknesses || '',
      recommendation: report.recommendation || '',
      estimated_value: report.estimated_value || '',
      notes: report.notes || '',
      video_links: videoLink
    });
    setIsModalOpen(true);
  };

  const openViewModal = (report) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (report) => {
    setSelectedReport(report);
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

  const formatCurrency = (amount) => {
    if (!amount) return '0';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getScoutName = (scoutId) => {
    const scout = users.find(u => u.id === scoutId);
    return scout ? (scout.full_name || scout.username) : 'N/A';
  };

  const getRecommendationIcon = (recommendation) => {
    const recLower = (recommendation || '').toLowerCase();
    if (recLower === 'sign') return CheckCircle;
    if (recLower === 'monitor') return Clock;
    if (recLower === 'reject') return X;
    return AlertCircle;
  };

  const getRecommendationColor = (recommendation) => {
    const recLower = (recommendation || '').toLowerCase();
    if (recLower === 'sign') return 'green';
    if (recLower === 'monitor') return 'orange';
    if (recLower === 'reject') return 'red';
    return 'gray';
  };

  const getRatingColor = (rating) => {
    const r = parseInt(rating) || 0;
    if (r >= 80) return 'green';
    if (r >= 60) return 'blue';
    if (r >= 40) return 'orange';
    return 'red';
  };

  const statsCards = [
    {
      title: 'Total Reports',
      value: stats.totalReports,
      icon: Activity,
      color: 'blue',
      change: `${stats.totalReports} players scouted`,
      trend: 'neutral'
    },
    {
      title: 'Recommended',
      value: stats.recommendedToSign,
      icon: CheckCircle,
      color: 'green',
      change: `${stats.recommendedToSign} to sign`,
      trend: 'up'
    },
    {
      title: 'Monitoring',
      value: stats.monitoring,
      icon: Clock,
      color: 'orange',
      change: `${stats.monitoring} under watch`,
      trend: 'neutral'
    },
    {
      title: 'Avg Rating',
      value: stats.averageRating,
      icon: Star,
      color: 'purple',
      change: 'Overall average',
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
      header: 'Player Details',
      accessorKey: 'player_name',
      cell: ({ row }) => {
        const RecommendationIcon = getRecommendationIcon(row.original.recommendation);
        const color = getRecommendationColor(row.original.recommendation);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${color}-500 to-${color}-600 flex items-center justify-center`}>
                <RecommendationIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{row.original.player_name}</div>
              <div className="text-sm text-gray-500">
                {row.original.position} • {row.original.age} years
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Current Team',
      accessorKey: 'current_team',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Building className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{row.original.current_team || 'Free Agent'}</span>
        </div>
      ),
    },
    {
      header: 'Overall Rating',
      accessorKey: 'overall_rating',
      cell: ({ row }) => {
        const rating = row.original.overall_rating || 0;
        const color = getRatingColor(rating);
        return (
          <div className="flex items-center">
            <div className={`flex items-center px-2 py-1 rounded-full bg-${color}-100`}>
              <Star className={`h-4 w-4 text-${color}-600 mr-1`} />
              <span className={`font-bold text-${color}-900`}>{rating}</span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Recommendation',
      accessorKey: 'recommendation',
      cell: ({ row }) => {
        const color = getRecommendationColor(row.original.recommendation);
        const displayText = row.original.recommendation 
          ? row.original.recommendation.charAt(0).toUpperCase() + row.original.recommendation.slice(1)
          : 'N/A';
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
            {displayText}
          </span>
        );
      },
    },
    {
      header: 'Estimated Value',
      accessorKey: 'estimated_value',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Target className="h-4 w-4 text-green-500 mr-1" />
          <span className="font-semibold text-gray-900">
            ${formatCurrency(row.original.estimated_value || 0)}
          </span>
        </div>
      ),
    },
    {
      header: 'Scout Date',
      accessorKey: 'scout_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.scout_date)}</span>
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
          <h1 className="dashboard-title">Scouting Reports</h1>
          <p className="dashboard-subtitle">
            Track and manage player scouting evaluations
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
              <h2 className="card-title">Scouting Reports List</h2>
              <p className="card-subtitle">All player evaluations and recommendations</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Report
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
                    placeholder="Search by player name, team, position..."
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
                <button onClick={fetchScoutingReports} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={scoutingReports}
              loading={loading}
              onRefresh={fetchScoutingReports}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedReport(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Scouting Report' : 'Add New Scouting Report'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedReport(null);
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
                    <label className="form-label required">Player Name</label>
                    <input
                      type="text"
                      {...register('player_name', { required: 'Player name is required' })}
                      className="form-input"
                      placeholder="Enter player name"
                    />
                    {errors.player_name && (
                      <div className="form-error">{errors.player_name.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Current Team</label>
                    <input
                      type="text"
                      {...register('current_team')}
                      className="form-input"
                      placeholder="Enter current team"
                    />
                  </div>
                </div>

                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label required">Position</label>
                    <select
                      {...register('position', { required: 'Position is required' })}
                      className="form-select"
                    >
                      <option value="">Select position</option>
                      <option value="Goalkeeper">Goalkeeper</option>
                      <option value="Defender">Defender</option>
                      <option value="Midfielder">Midfielder</option>
                      <option value="Forward">Forward</option>
                    </select>
                    {errors.position && (
                      <div className="form-error">{errors.position.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Age</label>
                    <input
                      type="number"
                      {...register('age', { required: 'Age is required', min: 15, max: 40 })}
                      className="form-input"
                      placeholder="Enter age"
                    />
                    {errors.age && (
                      <div className="form-error">{errors.age.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Nationality</label>
                    <input
                      type="text"
                      {...register('nationality', { required: 'Nationality is required' })}
                      className="form-input"
                      placeholder="Enter nationality"
                    />
                    {errors.nationality && (
                      <div className="form-error">{errors.nationality.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Scouted By</label>
                    <select
                      {...register('scouted_by')}
                      className="form-select"
                    >
                      <option value="">Select scout</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.full_name || user.username} - {user.role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Scout Date</label>
                    <input
                      type="date"
                      {...register('scout_date', { required: 'Scout date is required' })}
                      className="form-input"
                    />
                    {errors.scout_date && (
                      <div className="form-error">{errors.scout_date.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-3">
                  <div className="form-group">
                    <label className="form-label required">Overall Rating</label>
                    <input
                      type="number"
                      {...register('overall_rating', { required: 'Overall rating is required', min: 1, max: 100 })}
                      className="form-input"
                      placeholder="1-100"
                    />
                    {errors.overall_rating && (
                      <div className="form-error">{errors.overall_rating.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Technical Rating</label>
                    <input
                      type="number"
                      {...register('technical_rating', { required: 'Technical rating is required', min: 1, max: 10 })}
                      className="form-input"
                      placeholder="1-10"
                    />
                    {errors.technical_rating && (
                      <div className="form-error">{errors.technical_rating.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Physical Rating</label>
                    <input
                      type="number"
                      {...register('physical_rating', { required: 'Physical rating is required', min: 1, max: 10 })}
                      className="form-input"
                      placeholder="1-10"
                    />
                    {errors.physical_rating && (
                      <div className="form-error">{errors.physical_rating.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Mental Rating</label>
                    <input
                      type="number"
                      {...register('mental_rating', { required: 'Mental rating is required', min: 1, max: 10 })}
                      className="form-input"
                      placeholder="1-10"
                    />
                    {errors.mental_rating && (
                      <div className="form-error">{errors.mental_rating.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Potential Rating</label>
                    <input
                      type="number"
                      {...register('potential_rating', { required: 'Potential rating is required', min: 1, max: 10 })}
                      className="form-input"
                      placeholder="1-10"
                    />
                    {errors.potential_rating && (
                      <div className="form-error">{errors.potential_rating.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Strengths</label>
                    <textarea
                      {...register('strengths')}
                      rows="3"
                      className="form-textarea"
                      placeholder="List player's key strengths"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Weaknesses</label>
                    <textarea
                      {...register('weaknesses')}
                      rows="3"
                      className="form-textarea"
                      placeholder="List areas for improvement"
                    />
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Recommendation</label>
                    <select
                      {...register('recommendation', { required: 'Recommendation is required' })}
                      className="form-select"
                    >
                      <option value="">Select recommendation</option>
                      <option value="sign">Sign</option>
                      <option value="monitor">Monitor</option>
                      <option value="reject">Reject</option>
                    </select>
                    {errors.recommendation && (
                      <div className="form-error">{errors.recommendation.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Estimated Value</label>
                    <input
                      type="number"
                      step="0.01"
                      {...register('estimated_value')}
                      className="form-input"
                      placeholder="Enter estimated value"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Video Links</label>
                  <input
                    type="url"
                    {...register('video_links')}
                    className="form-input"
                    placeholder="https://..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    {...register('notes')}
                    rows="4"
                    className="form-textarea"
                    placeholder="Additional observations and notes"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedReport(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Report' : 'Create Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedReport && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Scouting Report Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <User className="view-section-icon" />
                  <h3 className="view-section-title">Player Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Report ID</span>
                    <span className="view-value">#{selectedReport.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Player Name</span>
                    <span className="view-value">{selectedReport.player_name}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Current Team</span>
                    <span className="view-value">{selectedReport.current_team || 'Free Agent'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Position</span>
                    <span className="view-value">{selectedReport.position}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Age</span>
                    <span className="view-value">{selectedReport.age} years</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Nationality</span>
                    <span className="view-value">{selectedReport.nationality}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Star className="view-section-icon" />
                  <h3 className="view-section-title">Ratings & Evaluation</h3>
                </div>
                <div className="view-stats-row">
                  <div className="view-stat-box">
                    <div className="view-stat-value">{selectedReport.overall_rating || 0}</div>
                    <div className="view-stat-label">Overall</div>
                  </div>
                  <div className="view-stat-box">
                    <div className="view-stat-value">{selectedReport.technical_rating || 0}</div>
                    <div className="view-stat-label">Technical</div>
                  </div>
                  <div className="view-stat-box">
                    <div className="view-stat-value">{selectedReport.physical_rating || 0}</div>
                    <div className="view-stat-label">Physical</div>
                  </div>
                  <div className="view-stat-box">
                    <div className="view-stat-value">{selectedReport.mental_rating || 0}</div>
                    <div className="view-stat-label">Mental</div>
                  </div>
                  <div className="view-stat-box">
                    <div className="view-stat-value">{selectedReport.potential_rating || 0}</div>
                    <div className="view-stat-label">Potential</div>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Brain className="view-section-icon" />
                  <h3 className="view-section-title">Analysis</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item view-item-full">
                    <span className="view-label">Strengths</span>
                    <span className="view-value">{selectedReport.strengths || 'No strengths listed'}</span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Weaknesses</span>
                    <span className="view-value">{selectedReport.weaknesses || 'No weaknesses listed'}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Award className="view-section-icon" />
                  <h3 className="view-section-title">Scout Details</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Scouted By</span>
                    <span className="view-value">{getScoutName(selectedReport.scouted_by)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Scout Date</span>
                    <span className="view-value">{formatDate(selectedReport.scout_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Recommendation</span>
                    <span className={`view-badge badge-${getRecommendationColor(selectedReport.recommendation)}`}>
                      {selectedReport.recommendation ? selectedReport.recommendation.toUpperCase() : 'N/A'}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Estimated Value</span>
                    <span className="view-value">${formatCurrency(selectedReport.estimated_value || 0)}</span>
                  </div>
                </div>
              </div>

              {selectedReport.notes && (
                <div className="view-section">
                  <div className="view-section-header">
                    <AlertCircle className="view-section-icon" />
                    <h3 className="view-section-title">Additional Notes</h3>
                  </div>
                  <p className="view-notes">{selectedReport.notes}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedReport);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Report
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedReport && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Scouting Report</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete the scouting report for {selectedReport?.player_name} (ID: #{selectedReport?.id})? This action cannot be undone and will permanently remove all associated data.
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

export default Scouting;
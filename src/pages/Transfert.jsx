import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, Users, DollarSign,
  ArrowUpCircle, ArrowDownCircle, AlertCircle, X,
  Calendar, User, Building
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalTransfers: 0,
    incomingTransfers: 0,
    outgoingTransfers: 0,
    totalValue: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchTransfers();
    fetchPlayers();
    fetchTeams();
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

  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/transfers');
      if (!response.ok) throw new Error('Failed to fetch transfers');
      const data = await response.json();
      setTransfers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching transfers:', error);
      toast.error('Failed to fetch transfers');
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/transfers');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const transfersArray = Array.isArray(data) ? data : [];
      
      // Calculate incoming/outgoing based on team comparison
      const allTeams = await fetch('http://localhost:4000/api/teams').then(r => r.json());
      const myTeamId = allTeams.length > 0 ? allTeams[0].id : null; // You can modify this logic
      
      const incoming = transfersArray.filter(t => t.to_team_id === myTeamId).length;
      const outgoing = transfersArray.filter(t => t.from_team_id === myTeamId).length;
      const totalValue = transfersArray.reduce((sum, t) => sum + (parseFloat(t.transfer_fee) || 0), 0);

      setStats({
        totalTransfers: transfersArray.length,
        incomingTransfers: incoming,
        outgoingTransfers: outgoing,
        totalValue: totalValue
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/transfers?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setTransfers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        player_id: parseInt(data.player_id),
        transfer_type: data.transfer_type,
        from_team_id: data.from_team_id ? parseInt(data.from_team_id) : null,
        to_team_id: data.to_team_id ? parseInt(data.to_team_id) : null,
        transfer_date: data.transfer_date,
        transfer_fee: parseFloat(data.transfer_fee) || 0,
        loan_end_date: data.loan_end_date || null,
        notes: data.notes || null
      };

      const response = await fetch('http://localhost:4000/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create transfer');
      }
      
      toast.success('Transfer created successfully');
      setIsModalOpen(false);
      reset();
      fetchTransfers();
      fetchStats();
    } catch (error) {
      console.error('Error creating transfer:', error);
      toast.error(error.message || 'Failed to create transfer');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        player_id: parseInt(data.player_id),
        transfer_type: data.transfer_type,
        from_team_id: data.from_team_id ? parseInt(data.from_team_id) : null,
        to_team_id: data.to_team_id ? parseInt(data.to_team_id) : null,
        transfer_date: data.transfer_date,
        transfer_fee: parseFloat(data.transfer_fee) || 0,
        loan_end_date: data.loan_end_date || null,
        notes: data.notes || null
      };

      const response = await fetch(`http://localhost:4000/api/transfers/${selectedTransfer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update transfer');
      }
      
      toast.success('Transfer updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedTransfer(null);
      fetchTransfers();
      fetchStats();
    } catch (error) {
      console.error('Error updating transfer:', error);
      toast.error(error.message || 'Failed to update transfer');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/transfers/${selectedTransfer.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete transfer');
      
      toast.success('Transfer deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedTransfer(null);
      fetchTransfers();
      fetchStats();
    } catch (error) {
      console.error('Error deleting transfer:', error);
      toast.error('Failed to delete transfer');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = transfers.map(transfer => {
        const player = players.find(p => p.id === transfer.player_id);
        const fromTeam = teams.find(t => t.id === transfer.from_team_id);
        const toTeam = teams.find(t => t.id === transfer.to_team_id);
        return {
          'ID': transfer.id,
          'Player Name': player ? player.name : `Player #${transfer.player_id}`,
          'Player ID': transfer.player_id,
          'Transfer Type': transfer.transfer_type || 'N/A',
          'From Team': fromTeam ? fromTeam.name : 'N/A',
          'To Team': toTeam ? toTeam.name : 'N/A',
          'Transfer Date': formatDate(transfer.transfer_date),
          'Transfer Fee': `${formatCurrency(transfer.transfer_fee || 0)}`,
          'Loan End Date': transfer.loan_end_date ? formatDate(transfer.loan_end_date) : 'N/A',
          'Notes': transfer.notes || 'N/A'
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Transfers');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `transfers_${date}.xlsx`);
      
      toast.success('Transfers exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export transfers');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      player_id: '',
      transfer_type: '',
      from_team_id: '',
      to_team_id: '',
      transfer_date: '',
      transfer_fee: '',
      loan_end_date: '',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (transfer) => {
    setIsEditing(true);
    setSelectedTransfer(transfer);
    reset({
      player_id: transfer.player_id || '',
      transfer_type: transfer.transfer_type || '',
      from_team_id: transfer.from_team_id || '',
      to_team_id: transfer.to_team_id || '',
      transfer_date: transfer.transfer_date ? new Date(transfer.transfer_date).toISOString().split('T')[0] : '',
      transfer_fee: transfer.transfer_fee || '',
      loan_end_date: transfer.loan_end_date ? new Date(transfer.loan_end_date).toISOString().split('T')[0] : '',
      notes: transfer.notes || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (transfer) => {
    setSelectedTransfer(transfer);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (transfer) => {
    setSelectedTransfer(transfer);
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

  const getTeamName = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.name : 'N/A';
  };

  const getPlayerName = (playerId) => {
    const player = players.find(p => p.id === playerId);
    return player ? player.name : `Player #${playerId}`;
  };

  const getTransferTypeIcon = (type) => {
    const typeLower = (type || '').toLowerCase();
    if (typeLower === 'permanent') return ArrowUpCircle;
    if (typeLower === 'loan') return Activity;
    if (typeLower === 'free') return ArrowDownCircle;
    return Activity;
  };

  const getTransferTypeColor = (type) => {
    const typeLower = (type || '').toLowerCase();
    if (typeLower === 'permanent') return 'blue';
    if (typeLower === 'loan') return 'orange';
    if (typeLower === 'free') return 'green';
    return 'gray';
  };

  const statsCards = [
    {
      title: 'Total Transfers',
      value: stats.totalTransfers,
      icon: Activity,
      color: 'blue',
      change: `${stats.totalTransfers} total`,
      trend: 'neutral'
    },
    {
      title: 'Incoming',
      value: stats.incomingTransfers,
      icon: ArrowDownCircle,
      color: 'green',
      change: `${stats.incomingTransfers} players in`,
      trend: 'up'
    },
    {
      title: 'Outgoing',
      value: stats.outgoingTransfers,
      icon: ArrowUpCircle,
      color: 'red',
      change: `${stats.outgoingTransfers} players out`,
      trend: 'down'
    },
    {
      title: 'Total Value',
      value: `${formatCurrency(stats.totalValue)}`,
      icon: DollarSign,
      color: 'purple',
      change: 'Transfer fees',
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
      accessorKey: 'player_id',
      cell: ({ row }) => {
        const TransferIcon = getTransferTypeIcon(row.original.transfer_type);
        const color = getTransferTypeColor(row.original.transfer_type);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${color}-500 to-${color}-600 flex items-center justify-center`}>
                <TransferIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900">{getPlayerName(row.original.player_id)}</div>
              <div className="text-sm text-gray-500">
                Player ID: {row.original.player_id}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Transfer Type',
      accessorKey: 'transfer_type',
      cell: ({ row }) => {
        const color = getTransferTypeColor(row.original.transfer_type);
        const displayText = row.original.transfer_type 
          ? row.original.transfer_type.charAt(0).toUpperCase() + row.original.transfer_type.slice(1)
          : 'N/A';
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
            {displayText}
          </span>
        );
      },
    },
    {
      header: 'From Team',
      accessorKey: 'from_team_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Building className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{getTeamName(row.original.from_team_id)}</span>
        </div>
      ),
    },
    {
      header: 'To Team',
      accessorKey: 'to_team_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Building className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{getTeamName(row.original.to_team_id)}</span>
        </div>
      ),
    },
    {
      header: 'Transfer Fee',
      accessorKey: 'transfer_fee',
      cell: ({ row }) => (
        <div className="flex items-center">
          <DollarSign className="h-4 w-4 text-green-500 mr-1" />
          <span className="font-semibold text-gray-900">
            {formatCurrency(row.original.transfer_fee || 0)}
          </span>
        </div>
      ),
    },
    {
      header: 'Transfer Date',
      accessorKey: 'transfer_date',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.transfer_date)}</span>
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
          <h1 className="dashboard-title">Transfer Management</h1>
          <p className="dashboard-subtitle">
            Manage and monitor all player transfers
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
              <h2 className="card-title">Transfers List</h2>
              <p className="card-subtitle">Manage all player transfers</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Transfer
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
                    placeholder="Search transfers by player, club, or type..."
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
                <button onClick={fetchTransfers} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={transfers}
              loading={loading}
              onRefresh={fetchTransfers}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedTransfer(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Transfer' : 'Add New Transfer'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedTransfer(null);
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
                    <label className="form-label required">Transfer Type</label>
                    <select
                      {...register('transfer_type', { required: 'Transfer type is required' })}
                      className="form-select"
                    >
                      <option value="">Select type</option>
                      <option value="permanent">Permanent</option>
                      <option value="loan">Loan</option>
                      <option value="free">Free Transfer</option>
                    </select>
                    {errors.transfer_type && (
                      <div className="form-error">{errors.transfer_type.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">From Team</label>
                    <select
                      {...register('from_team_id', { required: 'From team is required' })}
                      className="form-select"
                    >
                      <option value="">Select team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                    {errors.from_team_id && (
                      <div className="form-error">{errors.from_team_id.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">To Team</label>
                    <select
                      {...register('to_team_id', { required: 'To team is required' })}
                      className="form-select"
                    >
                      <option value="">Select team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                    {errors.to_team_id && (
                      <div className="form-error">{errors.to_team_id.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label required">Transfer Date</label>
                    <input
                      type="date"
                      {...register('transfer_date', { required: 'Transfer date is required' })}
                      className="form-input"
                    />
                    {errors.transfer_date && (
                      <div className="form-error">{errors.transfer_date.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Transfer Fee</label>
                    <input
                      type="number"
                      step="0.01"
                      {...register('transfer_fee', { required: 'Transfer fee is required' })}
                      className="form-input"
                      placeholder="Enter amount"
                    />
                    {errors.transfer_fee && (
                      <div className="form-error">{errors.transfer_fee.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Loan End Date (if applicable)</label>
                  <input
                    type="date"
                    {...register('loan_end_date')}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    {...register('notes')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter additional notes about the transfer"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedTransfer(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Transfer' : 'Create Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedTransfer && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Transfer Details</h2>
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
                    <span className="view-label">Transfer ID</span>
                    <span className="view-value">#{selectedTransfer.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Player Name</span>
                    <span className="view-value">{getPlayerName(selectedTransfer.player_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Player ID</span>
                    <span className="view-value">{selectedTransfer.player_id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Transfer Type</span>
                    <span className={`view-badge badge-${getTransferTypeColor(selectedTransfer.transfer_type)}`}>
                      {selectedTransfer.transfer_type || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <Building className="view-section-icon" />
                  <h3 className="view-section-title">Transfer Details</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">From Team</span>
                    <span className="view-value">{getTeamName(selectedTransfer.from_team_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">To Team</span>
                    <span className="view-value">{getTeamName(selectedTransfer.to_team_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Transfer Date</span>
                    <span className="view-value">{formatDate(selectedTransfer.transfer_date)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Transfer Fee</span>
                    <span className="view-value">${formatCurrency(selectedTransfer.transfer_fee || 0)}</span>
                  </div>
                  {selectedTransfer.loan_end_date && (
                    <div className="view-item">
                      <span className="view-label">Loan End Date</span>
                      <span className="view-value">{formatDate(selectedTransfer.loan_end_date)}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedTransfer.notes && (
                <div className="view-section">
                  <div className="view-section-header">
                    <AlertCircle className="view-section-icon" />
                    <h3 className="view-section-title">Additional Notes</h3>
                  </div>
                  <p className="view-notes">{selectedTransfer.notes}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedTransfer);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Transfer
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedTransfer && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Transfer</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete this transfer record (ID: #{selectedTransfer?.id})? This action cannot be undone and will permanently remove all associated data.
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

export default Transfers;
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Bell, User, Calendar, CheckCircle, XCircle,
  AlertCircle, Info, TrendingUp, Clock, X, Link
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalNotifications: 0,
    readNotifications: 0,
    unreadNotifications: 0,
    todayNotifications: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchNotifications();
    fetchUsers();
    fetchStats();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/notifications');
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/users');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/notifications');
      const data = await response.json();
      
      const totalNotifications = data.length;
      const readNotifications = data.filter(n => n.is_read).length;
      const unreadNotifications = data.filter(n => !n.is_read).length;
      
      const today = new Date().toISOString().split('T')[0];
      const todayNotifications = data.filter(n => 
        n.created_at && n.created_at.split('T')[0] === today
      ).length;

      setStats({
        totalNotifications,
        readNotifications,
        unreadNotifications,
        todayNotifications
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchNotifications();
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/notifications');
      const data = await response.json();
      
      const filtered = data.filter(notification =>
        notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.notification_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.user_id?.toString().includes(searchTerm)
      );
      setNotifications(filtered);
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
        user_id: data.user_id || null,
        title: data.title,
        message: data.message,
        notification_type: data.notification_type || null,
        link_url: data.link_url || null,
        is_read: data.is_read || false
      };

      const response = await fetch('http://localhost:4000/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create notification');
      }

      toast.success('Notification created successfully');
      setIsModalOpen(false);
      reset();
      fetchNotifications();
      fetchStats();
    } catch (error) {
      console.error('Error creating notification:', error);
      toast.error(error.message || 'Failed to create notification');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const cleanData = {
        user_id: data.user_id || null,
        title: data.title,
        message: data.message,
        notification_type: data.notification_type || null,
        link_url: data.link_url || null,
        is_read: data.is_read
      };

      const response = await fetch(`http://localhost:4000/api/notifications/${selectedNotification.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update notification');
      }

      toast.success('Notification updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedNotification(null);
      fetchNotifications();
      fetchStats();
    } catch (error) {
      console.error('Error updating notification:', error);
      toast.error(error.message || 'Failed to update notification');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/notifications/${selectedNotification.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete notification');

      toast.success('Notification deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedNotification(null);
      fetchNotifications();
      fetchStats();
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const handleExport = () => {
    try {
      const exportData = notifications.map(notification => ({
        'ID': notification.id,
        'User ID': notification.user_id || 'N/A',
        'User Name': getUserName(notification.user_id),
        'Type': notification.notification_type || 'N/A',
        'Title': notification.title || 'N/A',
        'Message': notification.message || 'N/A',
        'Link URL': notification.link_url || 'N/A',
        'Status': notification.is_read ? 'Read' : 'Unread',
        'Created At': notification.created_at ? new Date(notification.created_at).toLocaleString() : 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      
      const colWidths = [
        { wch: 10 }, { wch: 12 }, { wch: 20 }, { wch: 15 },
        { wch: 30 }, { wch: 50 }, { wch: 30 }, { wch: 12 }, { wch: 20 }
      ];
      ws['!cols'] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Notifications');

      const date = new Date().toISOString().split('T')[0];
      const filename = `notifications_${date}.xlsx`;

      XLSX.writeFile(wb, filename);
      
      toast.success('Notifications exported successfully!');
    } catch (error) {
      console.error('Error exporting notifications:', error);
      toast.error('Failed to export notifications');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      user_id: '',
      title: '',
      message: '',
      notification_type: '',
      link_url: '',
      is_read: false
    });
    setIsModalOpen(true);
  };

  const openEditModal = (notification) => {
    setIsEditing(true);
    setSelectedNotification(notification);
    reset({
      user_id: notification.user_id || '',
      title: notification.title,
      message: notification.message,
      notification_type: notification.notification_type || '',
      link_url: notification.link_url || '',
      is_read: notification.is_read
    });
    setIsModalOpen(true);
  };

  const openViewModal = (notification) => {
    setSelectedNotification(notification);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (notification) => {
    setSelectedNotification(notification);
    setIsDeleteDialogOpen(true);
  };

  const onSubmit = (data) => {
    if (isEditing) {
      handleUpdate(data);
    } else {
      handleCreate(data);
    }
  };

  const getUserName = (userId) => {
    if (!userId) return 'All Users';
    const user = users.find(u => u.id === userId);
    return user ? user.full_name || user.username : `User #${userId}`;
  };

  const getTypeIcon = (type) => {
    if (!type) return <Info className="h-4 w-4" />;
    
    const lowerType = type.toLowerCase();
    if (lowerType.includes('success') || lowerType.includes('complete')) {
      return <CheckCircle className="h-4 w-4" />;
    } else if (lowerType.includes('error') || lowerType.includes('fail')) {
      return <XCircle className="h-4 w-4" />;
    } else if (lowerType.includes('warning') || lowerType.includes('alert')) {
      return <AlertCircle className="h-4 w-4" />;
    }
    return <Info className="h-4 w-4" />;
  };

  const getTypeColor = (type) => {
    if (!type) return 'blue';
    
    const lowerType = type.toLowerCase();
    if (lowerType.includes('success') || lowerType.includes('complete')) {
      return 'green';
    } else if (lowerType.includes('error') || lowerType.includes('fail')) {
      return 'red';
    } else if (lowerType.includes('warning') || lowerType.includes('alert')) {
      return 'orange';
    }
    return 'blue';
  };

  const statsCards = [
    { title: 'Total Notifications', value: stats.totalNotifications, icon: Bell, color: 'green', change: '+12%', trend: 'up' },
    { title: 'Unread', value: stats.unreadNotifications, icon: AlertCircle, color: 'red', change: `${stats.unreadNotifications}`, trend: 'neutral' },
    { title: 'Read', value: stats.readNotifications, icon: CheckCircle, color: 'blue', change: `${stats.readNotifications}`, trend: 'neutral' },
    { title: 'Today', value: stats.todayNotifications, icon: Clock, color: 'purple', change: 'Today', trend: 'neutral' }
  ];

  const columns = [
    {
      header: 'ID',
      accessorKey: 'id',
      cell: ({ row }) => <span className="text-gray-500 font-mono">#{row.original.id}</span>
    },
    {
      header: 'Type',
      accessorKey: 'notification_type',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className={`p-2 rounded-lg bg-${getTypeColor(row.original.notification_type)}-100 mr-2`}>
            {getTypeIcon(row.original.notification_type)}
          </div>
          <span className="text-gray-700 capitalize text-sm">
            {row.original.notification_type || 'General'}
          </span>
        </div>
      )
    },
    {
      header: 'Title & Message',
      accessorKey: 'title',
      cell: ({ row }) => (
        <div>
          <div className="font-semibold text-gray-900">{row.original.title || 'N/A'}</div>
          <div className="text-sm text-gray-500 truncate max-w-xs">{row.original.message || 'No message'}</div>
        </div>
      )
    },
    {
      header: 'User',
      accessorKey: 'user_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <User className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700 text-sm">{getUserName(row.original.user_id)}</span>
        </div>
      )
    },
    {
      header: 'Status',
      accessorKey: 'is_read',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.is_read ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
        }`}>
          {row.original.is_read ? 'Read' : 'Unread'}
        </span>
      )
    },
    {
      header: 'Created',
      accessorKey: 'created_at',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700 text-sm">
            {row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : 'N/A'}
          </span>
        </div>
      )
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button onClick={() => openViewModal(row.original)} className="table-action-btn view" title="View Details">
            <Eye size={18} />
          </button>
          <button onClick={() => openEditModal(row.original)} className="table-action-btn edit" title="Edit">
            <Edit size={18} />
          </button>
          <button onClick={() => openDeleteDialog(row.original)} className="table-action-btn delete" title="Delete">
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Notifications Management</h1>
          <p className="dashboard-subtitle">Manage and monitor all system notifications</p>
        </div>

        <div className="stats-grid">
          {statsCards.map((stat, index) => (
            <div key={stat.title} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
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

        <div className="match-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Notifications List</h2>
              <p className="card-subtitle">Manage all system notifications</p>
            </div>
            <button onClick={openCreateModal} className="action-btn-primary">
              <Plus size={18} />
              Add Notification
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="actions-bar">
              <div className="search-bar-wrapper">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="search-bar"
                />
              </div>
              <button onClick={handleSearch} className="action-btn-primary">
                <Search size={18} />
                Search
              </button>
              <button onClick={fetchNotifications} className="action-btn icon-btn" title="Refresh">
                <RefreshCw size={18} />
              </button>
              <button className="action-btn">
                <Filter size={18} />
                Filter
                <ChevronDown size={16} />
              </button>
              <button onClick={handleExport} className="action-btn">
                <Download size={18} />
                Export
              </button>
            </div>

            <DataTable columns={columns} data={notifications} loading={loading} onRefresh={fetchNotifications} pageSize={10} />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Notification' : 'Add New Notification'}</h2>
              <button onClick={() => { setIsModalOpen(false); reset(); setSelectedNotification(null); }} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">User (Optional)</label>
                  <select {...register('user_id')} className="form-select">
                    <option value="">All Users</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.full_name || user.username} ({user.email})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Leave empty to notify all users</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Notification Type</label>
                  <input
                    {...register('notification_type')}
                    className="form-input"
                    placeholder="e.g., match_alert, injury_update"
                  />
                  <p className="text-xs text-gray-500 mt-1">Optional category/type</p>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label required">Title</label>
                <input
                  {...register('title', { required: 'Title is required' })}
                  className="form-input"
                  placeholder="Enter notification title"
                />
                {errors.title && <p className="form-error">{errors.title.message}</p>}
              </div>

              <div className="form-group">
                <label className="form-label required">Message</label>
                <textarea
                  {...register('message', { required: 'Message is required' })}
                  className="form-textarea"
                  placeholder="Enter notification message"
                  rows="4"
                />
                {errors.message && <p className="form-error">{errors.message.message}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Link URL (Optional)</label>
                <input
                  type="url"
                  {...register('link_url')}
                  className="form-input"
                  placeholder="https://example.com/page"
                />
                <p className="text-xs text-gray-500 mt-1">Optional link to navigate when clicked</p>
              </div>

              <div className="form-checkbox-wrapper">
                <input type="checkbox" {...register('is_read')} className="form-checkbox" id="is_read" />
                <label htmlFor="is_read" className="form-checkbox-label">Mark as Read</label>
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => { setIsModalOpen(false); reset(); setSelectedNotification(null); }} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSubmit(onSubmit)} className="btn btn-primary">
                {isEditing ? 'Update Notification' : 'Create Notification'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedNotification && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Notification Details</h2>
              <button onClick={() => { setIsViewModalOpen(false); setSelectedNotification(null); }} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="flex items-center mb-6 pb-6 border-b-2 border-gray-200">
                <div className={`h-16 w-16 rounded-xl flex items-center justify-center mr-6 bg-${getTypeColor(selectedNotification.notification_type)}-100`}>
                  <div className={`text-${getTypeColor(selectedNotification.notification_type)}-600`}>
                    {getTypeIcon(selectedNotification.notification_type)}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedNotification.title}</h3>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedNotification.is_read ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {selectedNotification.is_read ? 'Read' : 'Unread'}
                    </span>
                    {selectedNotification.notification_type && (
                      <span className="text-sm text-gray-500 capitalize">
                        {selectedNotification.notification_type}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <User className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Recipient</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{getUserName(selectedNotification.user_id)}</p>
                  <p className="text-sm text-gray-600">Target User</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Bell className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Type</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900 capitalize">
                    {selectedNotification.notification_type || 'General'}
                  </p>
                  <p className="text-sm text-gray-600">Notification Category</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Created</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedNotification.created_at ? new Date(selectedNotification.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedNotification.created_at ? new Date(selectedNotification.created_at).toLocaleTimeString() : ''}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center mb-2">
                    <Link className="h-5 w-5 text-orange-500 mr-2" />
                    <span className="text-sm font-semibold text-gray-600 uppercase">Link</span>
                  </div>
                  {selectedNotification.link_url ? (
                    <a 
                      href={selectedNotification.link_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline break-all"
                    >
                      View Link
                    </a>
                  ) : (
                    <p className="text-lg font-bold text-gray-900">No Link</p>
                  )}
                  <p className="text-sm text-gray-600">Action URL</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                  <Info className="h-5 w-5 mr-2 text-blue-600" />
                  Message
                </h4>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedNotification.message || 'No message available'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Notification ID</p>
                  <p className="font-mono text-sm font-semibold text-gray-900">#{selectedNotification.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Read Status</p>
                  <p className="font-semibold text-gray-900">
                    {selectedNotification.is_read ? 'Read' : 'Unread'}
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => { setIsViewModalOpen(false); openEditModal(selectedNotification); }} className="btn btn-primary">
                <Edit size={18} />
                Edit Notification
              </button>
              <button onClick={() => { setIsViewModalOpen(false); setSelectedNotification(null); }} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Notification"
        message={`Are you sure you want to delete this notification? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Notifications;
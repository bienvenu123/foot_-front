import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, MessageSquare, Send,
  Calendar, User, Mail, Clock, CheckCircle,
  X, AlertCircle, Inbox, MessageCircle, Reply
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalMessages: 0,
    unreadMessages: 0,
    readMessages: 0,
    todayMessages: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchMessages();
    fetchUsers();
    fetchStats();
  }, []);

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

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/messages');
      if (!response.ok) throw new Error('Failed to fetch messages');
      const data = await response.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to fetch messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/messages');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const messagesArray = Array.isArray(data) ? data : [];
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayMessages = messagesArray.filter(m => {
        const msgDate = new Date(m.created_at);
        msgDate.setHours(0, 0, 0, 0);
        return msgDate.getTime() === today.getTime();
      }).length;

      const readMessages = messagesArray.filter(m => m.is_read === true).length;
      const unreadMessages = messagesArray.filter(m => m.is_read === false || m.is_read === null).length;

      setStats({
        totalMessages: messagesArray.length,
        unreadMessages: unreadMessages,
        readMessages: readMessages,
        todayMessages: todayMessages
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/messages?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        sender_id: data.sender_id ? parseInt(data.sender_id) : null,
        recipient_id: parseInt(data.recipient_id),
        subject: data.subject || null,
        message: data.message,
        is_read: data.is_read || false,
        parent_message_id: data.parent_message_id ? parseInt(data.parent_message_id) : null
      };

      const response = await fetch('http://localhost:4000/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create message');
      }
      
      toast.success('Message sent successfully');
      setIsModalOpen(false);
      reset();
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Error creating message:', error);
      toast.error(error.message || 'Failed to send message');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        sender_id: data.sender_id ? parseInt(data.sender_id) : null,
        recipient_id: parseInt(data.recipient_id),
        subject: data.subject || null,
        message: data.message,
        is_read: data.is_read || false,
        parent_message_id: data.parent_message_id ? parseInt(data.parent_message_id) : null
      };

      const response = await fetch(`http://localhost:4000/api/messages/${selectedMessage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update message');
      }
      
      toast.success('Message updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedMessage(null);
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Error updating message:', error);
      toast.error(error.message || 'Failed to update message');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/messages/${selectedMessage.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete message');
      
      toast.success('Message deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedMessage(null);
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = messages.map(message => {
        const sender = users.find(u => u.id === message.sender_id);
        const recipient = users.find(u => u.id === message.recipient_id);
        
        return {
          'ID': message.id,
          'Sender': sender ? sender.full_name || sender.username : 'Unknown',
          'Recipient': recipient ? recipient.full_name || recipient.username : 'Unknown',
          'Subject': message.subject || 'No subject',
          'Message': message.message || 'N/A',
          'Status': message.is_read ? 'READ' : 'UNREAD',
          'Parent Message ID': message.parent_message_id || 'N/A',
          'Created At': formatDate(message.created_at)
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Messages');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `messages_${date}.xlsx`);
      
      toast.success('Messages exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export messages');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      sender_id: '',
      recipient_id: '',
      subject: '',
      message: '',
      is_read: false,
      parent_message_id: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (message) => {
    setIsEditing(true);
    setSelectedMessage(message);
    reset({
      sender_id: message.sender_id || '',
      recipient_id: message.recipient_id || '',
      subject: message.subject || '',
      message: message.message || '',
      is_read: message.is_read || false,
      parent_message_id: message.parent_message_id || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (message) => {
    setSelectedMessage(message);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (message) => {
    setSelectedMessage(message);
    setIsDeleteDialogOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? (user.full_name || user.username) : 'Unknown User';
  };

  const getUserEmail = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.email : 'No email';
  };

  const getStatusColor = (isRead) => {
    return isRead ? 'green' : 'orange';
  };

  const statsCards = [
    {
      title: 'Total Messages',
      value: stats.totalMessages,
      icon: MessageSquare,
      color: 'blue',
      change: `${stats.totalMessages} total`,
      trend: 'neutral'
    },
    {
      title: 'Unread Messages',
      value: stats.unreadMessages,
      icon: Inbox,
      color: 'orange',
      change: `${stats.unreadMessages} pending`,
      trend: 'neutral'
    },
    {
      title: 'Read Messages',
      value: stats.readMessages,
      icon: CheckCircle,
      color: 'green',
      change: `${stats.readMessages} completed`,
      trend: 'up'
    },
    {
      title: 'Today Messages',
      value: stats.todayMessages,
      icon: Send,
      color: 'purple',
      change: `${stats.todayMessages} today`,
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
      header: 'Sender',
      accessorKey: 'sender_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="ml-4">
            <div className="font-semibold text-gray-900">{getUserName(row.original.sender_id)}</div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {getUserEmail(row.original.sender_id)}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Recipient',
      accessorKey: 'recipient_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="h-8 w-8 flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
          </div>
          <div className="ml-3">
            <div className="font-medium text-gray-900 text-sm">{getUserName(row.original.recipient_id)}</div>
            <div className="text-xs text-gray-500">{getUserEmail(row.original.recipient_id)}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Subject & Message',
      accessorKey: 'subject',
      cell: ({ row }) => (
        <div className="max-w-xs">
          <div className="font-medium text-gray-900 truncate">
            {row.original.subject || 'No subject'}
          </div>
          <div className="text-sm text-gray-500 truncate">
            {row.original.message || 'No content'}
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'is_read',
      cell: ({ row }) => {
        const color = getStatusColor(row.original.is_read);
        const displayText = row.original.is_read ? 'Read' : 'Unread';
        const Icon = row.original.is_read ? CheckCircle : Clock;
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800 flex items-center gap-1 w-fit`}>
            <Icon className="h-3 w-3" />
            {displayText}
          </span>
        );
      },
    },
    {
      header: 'Reply',
      accessorKey: 'parent_message_id',
      cell: ({ row }) => (
        row.original.parent_message_id ? (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex items-center gap-1 w-fit">
            <Reply className="h-3 w-3" />
            Reply to #{row.original.parent_message_id}
          </span>
        ) : (
          <span className="text-gray-400 text-xs">Original</span>
        )
      ),
    },
    {
      header: 'Date',
      accessorKey: 'created_at',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700 text-sm">{formatDate(row.original.created_at)}</span>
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
          <h1 className="dashboard-title">Messages</h1>
          <p className="dashboard-subtitle">
            Manage user-to-user communications and messaging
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
              <h2 className="card-title">Messages List</h2>
              <p className="card-subtitle">All user messages and communications</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Send Message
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
                    placeholder="Search by sender, recipient, subject..."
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
                <button onClick={fetchMessages} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={messages}
              loading={loading}
              onRefresh={fetchMessages}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedMessage(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Message' : 'Send New Message'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedMessage(null);
                }} 
                className="modal-close"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Sender (Optional)</label>
                  <select
                    {...register('sender_id')}
                    className="form-select"
                  >
                    <option value="">Select sender</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.full_name || user.username} - {user.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label required">Recipient</label>
                  <select
                    {...register('recipient_id', { required: 'Recipient is required' })}
                    className="form-select"
                  >
                    <option value="">Select recipient</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.full_name || user.username} - {user.email}
                      </option>
                    ))}
                  </select>
                  {errors.recipient_id && (
                    <div className="form-error">{errors.recipient_id.message}</div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  {...register('subject')}
                  className="form-input"
                  placeholder="Enter message subject"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reply To (Parent Message ID)</label>
                <input
                  type="number"
                  {...register('parent_message_id')}
                  className="form-input"
                  placeholder="Enter parent message ID if this is a reply"
                />
              </div>

              <div className="form-group">
                <label className="form-label required">Message</label>
                <textarea
                  {...register('message', { required: 'Message content is required' })}
                  rows="6"
                  className="form-textarea"
                  placeholder="Enter your message here"
                />
                {errors.message && (
                  <div className="form-error">{errors.message.message}</div>
                )}
              </div>

              <div className="form-checkbox-wrapper">
                <input
                  type="checkbox"
                  {...register('is_read')}
                  className="form-checkbox"
                  id="is_read"
                />
                <label htmlFor="is_read" className="form-checkbox-label">
                  Mark as read
                </label>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedMessage(null);
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit(isEditing ? handleUpdate : handleCreate)}
                className="btn btn-primary"
              >
                <Send size={18} />
                {isEditing ? 'Update Message' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedMessage && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Message Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <MessageCircle className="view-section-icon" />
                  <h3 className="view-section-title">Message Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Message ID</span>
                    <span className="view-value">#{selectedMessage.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Subject</span>
                    <span className="view-value">{selectedMessage.subject || 'No subject'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Status</span>
                    <span className={`view-badge badge-${getStatusColor(selectedMessage.is_read)}`}>
                      {selectedMessage.is_read ? 'READ' : 'UNREAD'}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Parent Message</span>
                    <span className="view-value">
                      {selectedMessage.parent_message_id ? `#${selectedMessage.parent_message_id}` : 'Original Message'}
                    </span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Created At</span>
                    <span className="view-value">{formatDate(selectedMessage.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <User className="view-section-icon" />
                  <h3 className="view-section-title">Sender & Recipient</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Sender</span>
                    <span className="view-value">{getUserName(selectedMessage.sender_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Sender Email</span>
                    <span className="view-value">{getUserEmail(selectedMessage.sender_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Recipient</span>
                    <span className="view-value">{getUserName(selectedMessage.recipient_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Recipient Email</span>
                    <span className="view-value">{getUserEmail(selectedMessage.recipient_id)}</span>
                  </div>
                </div>
              </div>

              {selectedMessage.message && (
                <div className="view-section">
                  <div className="view-section-header">
                    <MessageSquare className="view-section-icon" />
                    <h3 className="view-section-title">Message Content</h3>
                  </div>
                  <p className="view-notes">{selectedMessage.message}</p>
                </div>
              )}

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedMessage);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Message
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedMessage && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Message</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete message ID #{selectedMessage?.id} from {getUserName(selectedMessage?.sender_id)} to {getUserName(selectedMessage?.recipient_id)}? This action cannot be undone.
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

export default Messages;
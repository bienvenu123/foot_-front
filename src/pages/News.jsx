import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, Filter, Plus, Edit, Trash2, 
  Download, RefreshCw, Eye, ChevronDown,
  Activity, TrendingUp, Newspaper, FileText,
  User, Calendar, Tag, Image as ImageIcon,
  X, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DataTable from '../components/common/DataTable';

const News = () => {
  const [news, setNews] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalArticles: 0,
    published: 0,
    drafts: 0,
    archived: 0
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchNews();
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

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/news_articles');
      if (!response.ok) throw new Error('Failed to fetch news');
      const data = await response.json();
      setNews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching news:', error);
      toast.error('Failed to fetch news articles');
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/news_articles');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      const newsArray = Array.isArray(data) ? data : [];
      
      const published = newsArray.filter(n => n.status === 'published').length;
      const drafts = newsArray.filter(n => n.status === 'draft').length;
      const archived = newsArray.filter(n => n.status === 'archived').length;

      setStats({
        totalArticles: newsArray.length,
        published: published,
        drafts: drafts,
        archived: archived
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/news_articles?search=${searchTerm}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setNews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      const payload = {
        title: data.title,
        slug: data.slug || data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        content: data.content,
        excerpt: data.excerpt || null,
        featured_image_url: data.featured_image_url || null,
        author_id: data.author_id ? parseInt(data.author_id) : null,
        category: data.category || null,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
        status: data.status || 'draft',
        published_at: data.status === 'published' ? new Date().toISOString() : null
      };

      const response = await fetch('http://localhost:4000/api/news_articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create article');
      }
      
      toast.success('Article created successfully');
      setIsModalOpen(false);
      reset();
      fetchNews();
      fetchStats();
    } catch (error) {
      console.error('Error creating article:', error);
      toast.error(error.message || 'Failed to create article');
    }
  };

  const handleUpdate = async (data) => {
    try {
      const payload = {
        title: data.title,
        slug: data.slug || data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        content: data.content,
        excerpt: data.excerpt || null,
        featured_image_url: data.featured_image_url || null,
        author_id: data.author_id ? parseInt(data.author_id) : null,
        category: data.category || null,
        tags: data.tags ? (typeof data.tags === 'string' ? data.tags.split(',').map(t => t.trim()) : data.tags) : [],
        status: data.status || 'draft',
        published_at: data.status === 'published' && !selectedNews.published_at ? new Date().toISOString() : selectedNews.published_at
      };

      const response = await fetch(`http://localhost:4000/api/news_articles/${selectedNews.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update article');
      }
      
      toast.success('Article updated successfully');
      setIsModalOpen(false);
      reset();
      setSelectedNews(null);
      fetchNews();
      fetchStats();
    } catch (error) {
      console.error('Error updating article:', error);
      toast.error(error.message || 'Failed to update article');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/news_articles/${selectedNews.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete article');
      
      toast.success('Article deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedNews(null);
      fetchNews();
      fetchStats();
    } catch (error) {
      console.error('Error deleting article:', error);
      toast.error('Failed to delete article');
    }
  };

  const handleExportToExcel = () => {
    try {
      const exportData = news.map(article => {
        const author = users.find(u => u.id === article.author_id);
        
        return {
          'ID': article.id,
          'Title': article.title || 'N/A',
          'Slug': article.slug || 'N/A',
          'Author': author ? author.full_name || author.username : 'N/A',
          'Category': article.category || 'N/A',
          'Status': article.status ? article.status.toUpperCase() : 'N/A',
          'Tags': Array.isArray(article.tags) ? article.tags.join(', ') : 'N/A',
          'Views': article.views || 0,
          'Excerpt': article.excerpt || 'N/A',
          'Published At': formatDate(article.published_at),
          'Created At': formatDate(article.created_at),
          'Updated At': formatDate(article.updated_at)
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'News Articles');
      
      const date = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `news_articles_${date}.xlsx`);
      
      toast.success('News articles exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export news articles');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    reset({
      title: '',
      slug: '',
      content: '',
      excerpt: '',
      featured_image_url: '',
      author_id: '',
      category: '',
      tags: '',
      status: 'draft'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (article) => {
    setIsEditing(true);
    setSelectedNews(article);
    reset({
      title: article.title || '',
      slug: article.slug || '',
      content: article.content || '',
      excerpt: article.excerpt || '',
      featured_image_url: article.featured_image_url || '',
      author_id: article.author_id || '',
      category: article.category || '',
      tags: Array.isArray(article.tags) ? article.tags.join(', ') : '',
      status: article.status || 'draft'
    });
    setIsModalOpen(true);
  };

  const openViewModal = (article) => {
    setSelectedNews(article);
    setIsViewModalOpen(true);
  };

  const openDeleteDialog = (article) => {
    setSelectedNews(article);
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

  const getAuthorName = (authorId) => {
    const author = users.find(u => u.id === authorId);
    return author ? (author.full_name || author.username) : 'Unknown';
  };

  const getStatusColor = (status) => {
    const statusLower = (status || '').toLowerCase();
    if (statusLower === 'published') return 'green';
    if (statusLower === 'draft') return 'blue';
    if (statusLower === 'archived') return 'gray';
    return 'gray';
  };

  const getStatusIcon = (status) => {
    const statusLower = (status || '').toLowerCase();
    if (statusLower === 'published') return CheckCircle;
    if (statusLower === 'draft') return Clock;
    if (statusLower === 'archived') return FileText;
    return Activity;
  };

  const statsCards = [
    {
      title: 'Total Articles',
      value: stats.totalArticles,
      icon: Newspaper,
      color: 'blue',
      change: `${stats.totalArticles} articles`,
      trend: 'neutral'
    },
    {
      title: 'Published',
      value: stats.published,
      icon: CheckCircle,
      color: 'green',
      change: 'Live articles',
      trend: 'up'
    },
    {
      title: 'Drafts',
      value: stats.drafts,
      icon: Clock,
      color: 'orange',
      change: 'In progress',
      trend: 'neutral'
    },
    {
      title: 'Archived',
      value: stats.archived,
      icon: FileText,
      color: 'purple',
      change: 'Archived posts',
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
      header: 'Article Details',
      accessorKey: 'title',
      cell: ({ row }) => {
        const StatusIcon = getStatusIcon(row.original.status);
        const color = getStatusColor(row.original.status);
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 flex-shrink-0">
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-${color}-500 to-${color}-600 flex items-center justify-center`}>
                <StatusIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <div className="font-semibold text-gray-900 line-clamp-1">{row.original.title}</div>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {row.original.category || 'Uncategorized'}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Author',
      accessorKey: 'author_id',
      cell: ({ row }) => (
        <div className="flex items-center">
          <User className="h-4 w-4 text-blue-400 mr-2" />
          <span className="text-gray-700">{getAuthorName(row.original.author_id)}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        const color = getStatusColor(row.original.status);
        const displayText = row.original.status 
          ? row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)
          : 'N/A';
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
            {displayText}
          </span>
        );
      },
    },
    {
      header: 'Views',
      accessorKey: 'views',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Eye className="h-4 w-4 text-purple-400 mr-2" />
          <span className="text-gray-700 font-semibold">{row.original.views || 0}</span>
        </div>
      ),
    },
    {
      header: 'Published',
      accessorKey: 'published_at',
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700">{formatDate(row.original.published_at)}</span>
        </div>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openViewModal(row.original)}
            className="p-2 text-white bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => openEditModal(row.original)}
            className="p-2 text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => openDeleteDialog(row.original)}
            className="p-2 text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">News & Articles</h1>
          <p className="dashboard-subtitle">
            Manage news articles, blog posts, and content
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
              <h2 className="card-title">Articles List</h2>
              <p className="card-subtitle">All news articles and blog posts</p>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={openCreateModal} className="card-action">
                <Plus size={16} />
                Add Article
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
                    placeholder="Search by title, author, category..."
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
                <button onClick={fetchNews} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors" title="Refresh">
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
              data={news}
              loading={loading}
              onRefresh={fetchNews}
              pageSize={10}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsModalOpen(false);
          reset();
          setSelectedNews(null);
        }}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{isEditing ? 'Edit Article' : 'Add New Article'}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  reset();
                  setSelectedNews(null);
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
                    <label className="form-label required">Title</label>
                    <input
                      type="text"
                      {...register('title', { required: 'Title is required' })}
                      className="form-input"
                      placeholder="Enter article title"
                    />
                    {errors.title && (
                      <div className="form-error">{errors.title.message}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Slug (URL)</label>
                    <input
                      type="text"
                      {...register('slug')}
                      className="form-input"
                      placeholder="article-url-slug (auto-generated if empty)"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label required">Content</label>
                  <textarea
                    {...register('content', { required: 'Content is required' })}
                    rows="8"
                    className="form-textarea"
                    placeholder="Enter article content..."
                  />
                  {errors.content && (
                    <div className="form-error">{errors.content.message}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Excerpt</label>
                  <textarea
                    {...register('excerpt')}
                    rows="3"
                    className="form-textarea"
                    placeholder="Short summary or excerpt..."
                  />
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Author</label>
                    <select
                      {...register('author_id')}
                      className="form-select"
                    >
                      <option value="">Select author</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.full_name || user.username} ({user.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      {...register('category')}
                      className="form-select"
                    >
                      <option value="">Select category</option>
                      <option value="Match Report">Match Report</option>
                      <option value="Transfer News">Transfer News</option>
                      <option value="Player Interview">Player Interview</option>
                      <option value="Team News">Team News</option>
                      <option value="Injury Update">Injury Update</option>
                      <option value="Training Update">Training Update</option>
                      <option value="General News">General News</option>
                      <option value="Opinion">Opinion</option>
                      <option value="Analysis">Analysis</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Featured Image URL</label>
                    <input
                      type="url"
                      {...register('featured_image_url')}
                      className="form-input"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label required">Status</label>
                    <select
                      {...register('status', { required: 'Status is required' })}
                      className="form-select"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                    {errors.status && (
                      <div className="form-error">{errors.status.message}</div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    {...register('tags')}
                    className="form-input"
                    placeholder="e.g., football, premier league, match report"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setSelectedNews(null);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update Article' : 'Create Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedNews && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="view-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <h2 className="view-modal-title">Article Details</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="view-modal-close">
                <X size={24} />
              </button>
            </div>
            
            <div className="view-modal-body">
              <div className="view-section">
                <div className="view-section-header">
                  <Newspaper className="view-section-icon" />
                  <h3 className="view-section-title">Article Information</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Article ID</span>
                    <span className="view-value">#{selectedNews.id}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Title</span>
                    <span className="view-value">{selectedNews.title}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Slug</span>
                    <span className="view-value">{selectedNews.slug || 'N/A'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Category</span>
                    <span className="view-value">{selectedNews.category || 'Uncategorized'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Status</span>
                    <span className={`view-badge badge-${getStatusColor(selectedNews.status)}`}>
                      {selectedNews.status ? selectedNews.status.toUpperCase() : 'N/A'}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Views</span>
                    <span className="view-value">{selectedNews.views || 0}</span>
                  </div>
                </div>
              </div>

              <div className="view-section">
                <div className="view-section-header">
                  <User className="view-section-icon" />
                  <h3 className="view-section-title">Author & Dates</h3>
                </div>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Author</span>
                    <span className="view-value">{getAuthorName(selectedNews.author_id)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Author ID</span>
                    <span className="view-value">#{selectedNews.author_id || 'N/A'}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Published At</span>
                    <span className="view-value">{formatDate(selectedNews.published_at)}</span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Created At</span>
                    <span className="view-value">{formatDate(selectedNews.created_at)}</span>
                  </div>
                  <div className="view-item view-item-full">
                    <span className="view-label">Last Updated</span>
                    <span className="view-value">{formatDate(selectedNews.updated_at)}</span>
                  </div>
                </div>
              </div>

              {selectedNews.excerpt && (
                <div className="view-section">
                  <div className="view-section-header">
                    <FileText className="view-section-icon" />
                    <h3 className="view-section-title">Excerpt</h3>
                  </div>
                  <p className="view-notes">{selectedNews.excerpt}</p>
                </div>
              )}

              <div className="view-section">
                <div className="view-section-header">
                  <FileText className="view-section-icon" />
                  <h3 className="view-section-title">Content</h3>
                </div>
                <p className="view-notes">{selectedNews.content}</p>
              </div>

              {selectedNews.tags && selectedNews.tags.length > 0 && (
                <div className="view-section">
                  <div className="view-section-header">
                    <Tag className="view-section-icon" />
                    <h3 className="view-section-title">Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Array.isArray(selectedNews.tags) && selectedNews.tags.map((tag, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedNews.featured_image_url && (
                <div className="view-section">
                  <div className="view-section-header">
                    <ImageIcon className="view-section-icon" />
                    <h3 className="view-section-title">Featured Image</h3>
                  </div>
                  <img 
                    src={selectedNews.featured_image_url} 
                    alt={selectedNews.title}
                    className="w-full rounded-lg border border-gray-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="view-stats-row">
                <div className="view-stat-box">
                  <div className="view-stat-value">{selectedNews.views || 0}</div>
                  <div className="view-stat-label">Total Views</div>
                </div>
                <div className="view-stat-box">
                  <div className="view-stat-value">
                    {selectedNews.status ? selectedNews.status.toUpperCase() : 'N/A'}
                  </div>
                  <div className="view-stat-label">Status</div>
                </div>
                <div className="view-stat-box">
                  <div className="view-stat-value">
                    {Array.isArray(selectedNews.tags) ? selectedNews.tags.length : 0}
                  </div>
                  <div className="view-stat-label">Tags</div>
                </div>
              </div>

              <div className="view-modal-footer">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedNews);
                  }}
                  className="btn btn-primary"
                >
                  <Edit size={18} />
                  Edit Article
                </button>
                <button onClick={() => setIsViewModalOpen(false)} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && selectedNews && (
        <div className="confirm-dialog-overlay" onClick={() => setIsDeleteDialogOpen(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-header">
              <div className="confirm-dialog-icon danger">
                <AlertCircle size={32} />
              </div>
              <h3 className="confirm-dialog-title">Delete Article</h3>
            </div>
            
            <div className="confirm-dialog-body">
              <p className="confirm-dialog-message">
                Are you sure you want to delete the article "{selectedNews?.title}" (ID: #{selectedNews?.id})? This action cannot be undone and will permanently remove the article and all its data.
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
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
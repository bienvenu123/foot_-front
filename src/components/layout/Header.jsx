import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, Menu, Search, LogOut, User, Settings as SettingsIcon,
  Sun, Moon, ChevronDown
} from 'lucide-react';
import '../../styles/Header.css';

const Header = ({ setSidebarOpen }) => {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);

  // Load user data and theme preference
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    
    if (newMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
      if (!event.target.closest('.notifications-container')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, title: 'New match scheduled', time: '5 min ago', unread: true },
    { id: 2, title: 'Player injury reported', time: '1 hour ago', unread: true },
    { id: 3, title: 'Training session completed', time: '2 hours ago', unread: false },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="header">
      <div className="header-container">
        {/* Left section */}
        <div className="header-left">
          <button
            onClick={() => setSidebarOpen(true)}
            className="menu-button"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>

          {/* Search */}
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="search"
              placeholder="Search players, teams, matches..."
              className="search-input"
            />
          </div>
        </div>

        {/* Right section */}
        <div className="header-right">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="theme-toggle"
            aria-label="Toggle dark mode"
          >
            <div className="theme-toggle-track">
              <div className={`theme-toggle-thumb ${darkMode ? 'theme-toggle-thumb-active' : ''}`}>
                {darkMode ? (
                  <Moon size={16} className="theme-icon" />
                ) : (
                  <Sun size={16} className="theme-icon" />
                )}
              </div>
            </div>
          </button>

          {/* Notifications */}
          <div className="notifications-container">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {showNotifications && (
              <div className="notifications-dropdown">
                <div className="dropdown-header">
                  <h3 className="dropdown-title">Notifications</h3>
                  <button className="mark-read-btn">Mark all as read</button>
                </div>
                <div className="notifications-list">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-item ${notification.unread ? 'notification-unread' : ''}`}
                    >
                      <div className="notification-content">
                        <p className="notification-title">{notification.title}</p>
                        <p className="notification-time">{notification.time}</p>
                      </div>
                      {notification.unread && (
                        <div className="notification-dot"></div>
                      )}
                    </div>
                  ))}
                </div>
                <Link to="/notifications" className="view-all-link">
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="user-menu-container">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="user-button"
            >
              <div className="user-avatar">
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-info">
                <p className="user-name">{user?.full_name || 'User'}</p>
                <p className="user-role">{user?.role || 'Admin'}</p>
              </div>
              <ChevronDown size={18} className="chevron-icon" />
            </button>

            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-dropdown-header">
                  <div className="user-avatar-large">
                    {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="user-dropdown-name">{user?.full_name || 'User'}</p>
                    <p className="user-dropdown-email">{user?.email || 'user@example.com'}</p>
                  </div>
                </div>

                <div className="dropdown-divider"></div>

                <Link to="/profile" className="dropdown-item">
                  <User size={18} />
                  <span>My Profile</span>
                </Link>
                <Link to="/settings" className="dropdown-item">
                  <SettingsIcon size={18} />
                  <span>Settings</span>
                </Link>

                <div className="dropdown-divider"></div>

                <button onClick={handleLogout} className="dropdown-item logout-item">
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
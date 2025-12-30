// src/components/layout/Sidebar.jsx - UPDATED VERSION
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Shield, Trophy, Calendar, Activity,
  Heart, FileText, TrendingUp, Award, Newspaper, MessageSquare,
  Bell, Settings, X, ChevronRight, ChevronDown, Menu, Home
} from 'lucide-react';
import '../../styles/Sidebar.css';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Players', href: '/players', icon: Users },
  { name: 'Teams', href: '/teams', icon: Shield },
  { name: 'Stadiums', href: '/stadiums', icon: Home },
  { name: 'Matches', href: '/matches', icon: Trophy },
  { name: 'Leagues', href: '/leagues', icon: Calendar },
  { name: 'Seasons', href: '/seasons', icon: Calendar },
  { name: 'Training', href: '/training', icon: Activity },
  { name: 'Injuries', href: '/injuries', icon: Heart },
  { name: 'Medical Records', href: '/medical-records', icon: FileText },
  { name: 'Contracts', href: '/player-contracts', icon: FileText },
  { name: 'Transfers', href: '/transfers', icon: TrendingUp },
  { name: 'Scouting', href: '/scouting-reports', icon: TrendingUp },
  { name: 'Awards', href: '/awards', icon: Award },

  { name: 'News', href: '/news', icon: Newspaper },
  { name: 'Messages', href: '/messages', icon: MessageSquare },
  { name: 'Notifications', href: '/notifications', icon: Bell },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-content">
          {/* Header */}
          <div className="sidebar-header">
            <div className="sidebar-logo">
              <div className="logo-icon">
                <Trophy size={28} />
              </div>
              <div className="logo-text">
                <h1 className="logo-title">Football Stats</h1>
                <p className="logo-subtitle">Management System</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="sidebar-close-btn"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="sidebar-nav">
            <div className="nav-section">
              <p className="nav-section-title">Main Menu</p>
              {navigation.slice(0, 7).map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                  >
                    <Icon className="nav-icon" size={20} />
                    <span className="nav-text">{item.name}</span>
                    {isActive && (
                      <ChevronRight className="nav-arrow" size={18} />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="nav-section">
              <p className="nav-section-title">Management</p>
              {navigation.slice(7, 13).map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                  >
                    <Icon className="nav-icon" size={20} />
                    <span className="nav-text">{item.name}</span>
                    {isActive && (
                      <ChevronRight className="nav-arrow" size={18} />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="nav-section">
              <p className="nav-section-title">Other</p>
              {navigation.slice(13).map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                  >
                    <Icon className="nav-icon" size={20} />
                    <span className="nav-text">{item.name}</span>
                    {isActive && (
                      <ChevronRight className="nav-arrow" size={18} />
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className="sidebar-footer">
            <div className="help-card">
              <p className="help-title">Need Help?</p>
              <p className="help-text">Contact support team</p>
              <button className="help-button">Get Help</button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
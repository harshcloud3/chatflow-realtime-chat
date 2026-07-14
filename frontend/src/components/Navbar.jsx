import React from 'react';
import ConnectionStatus from './ConnectionStatus';

const Navbar = ({ username, isConnected, isReconnecting, onLogout }) => {
  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  return (
    <nav className="navbar glass-panel animate-fade-in">
      <div className="nav-brand">
        <div className="nav-logo">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
          </svg>
        </div>
        <span className="nav-title">ChatFlow</span>
      </div>

      <div className="nav-meta">
        <ConnectionStatus isConnected={isConnected} isReconnecting={isReconnecting} />
        
        {username && (
          <div className="nav-user-badge">
            <div className="user-avatar-dot">
              {getInitials(username)}
            </div>
            <span className="user-name-text">{username}</span>
            <button className="logout-btn" onClick={onLogout} title="Log Out">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4h-2v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

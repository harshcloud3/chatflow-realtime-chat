import React from 'react';

const OnlineUsers = ({ users, currentUsername }) => {
  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  return (
    <div className="online-users-list">
      {users.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
          No active users
        </div>
      ) : (
        users.map((user) => {
          const isSelf = user === currentUsername;
          return (
            <div key={user} className={`user-item ${isSelf ? 'self' : ''}`}>
              <div className={`user-avatar ${isSelf ? 'avatar-self' : ''}`}>
                {getInitials(user)}
                <span className="user-status-indicator online"></span>
              </div>
              <div className="user-details">
                <span className="user-name">
                  {user} {isSelf && <span style={{ opacity: 0.7, fontWeight: 400 }}>(You)</span>}
                </span>
                <span className="user-role-label">Active now</span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default OnlineUsers;

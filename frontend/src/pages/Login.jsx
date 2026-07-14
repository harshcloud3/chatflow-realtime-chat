import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Redirect to chat if already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('username');
    if (savedUser) {
      navigate('/chat');
    }
  }, [navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setError('Username cannot be empty');
      return;
    }

    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (trimmedUsername.length > 20) {
      setError('Username must be 20 characters or less');
      return;
    }

    // Save to localStorage
    localStorage.setItem('username', trimmedUsername);
    
    // Redirect to Chat page
    navigate('/chat');
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel animate-fade-in">
        <div className="login-logo">
          {/* Logo SVG */}
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
          </svg>
        </div>
        <h1 className="login-title">ChatFlow</h1>
        <p className="login-subtitle">A production-ready real-time communication platform. Enter a username to join the global room.</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <div className="form-input-wrapper">
              <span className="form-input-icon">
                {/* User Icon */}
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </span>
              <input
                id="username"
                type="text"
                className="form-input"
                placeholder="e.g. Alice"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                maxLength={20}
                autoFocus
              />
            </div>
            {error && (
              <div style={{ color: 'var(--status-error)', fontSize: '13px', marginTop: '8px', fontWeight: 500 }}>
                {error}
              </div>
            )}
          </div>
          
          <button type="submit" className="login-button" disabled={!username.trim()}>
            <span>Join Conversation</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

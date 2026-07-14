import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import TypingIndicator from '../components/TypingIndicator';
import { useSocket } from '../hooks/useSocket';
import { messageService } from '../services/api';
import { socket } from '../services/socket';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  // Redirect to login if username is missing
  useEffect(() => {
    if (!username) {
      navigate('/');
    }
  }, [username, navigate]);

  // Socket initialization
  const {
    isConnected,
    isReconnecting,
    onlineUsers,
    typingUsers,
    socketError,
    sendMessage,
    markMessageRead,
    sendTypingStatus
  } = useSocket(username);

  // Fetch complete chat history on mount
  useEffect(() => {
    if (!username) return;

    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        const response = await messageService.getHistory();
        if (response && response.success) {
          setMessages(response.data);
        }
      } catch (err) {
        setApiError(err.message || 'Failed to load chat history');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [username]);

  // Setup Socket listeners for chat events
  useEffect(() => {
    if (!username) return;

    // Listener for new messages
    const handleNewMessage = (newMessage) => {
      setMessages((prevMessages) => {
        // Prevent duplicate messages in list
        const exists = prevMessages.some((msg) => msg._id === newMessage._id);
        if (exists) return prevMessages;
        return [...prevMessages, newMessage];
      });

      // Mark message as read if:
      // 1. It is sent by someone else
      // 2. It is not already marked as read
      if (newMessage.username !== username && newMessage.status !== 'read') {
        markMessageRead(newMessage._id);
      }
    };

    // Listener for individual status updates
    const handleStatusUpdate = ({ messageId, status }) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg._id === messageId ? { ...msg, status } : msg
        )
      );
    };

    // Listener for bulk read status updates
    const handleBulkRead = ({ reader }) => {
      // If someone else read messages, mark all our sent/delivered messages as read
      if (reader !== username) {
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.username === username ? { ...msg, status: 'read' } : msg
          )
        );
      }
    };

    socket.on('message', handleNewMessage);
    socket.on('message_status_update', handleStatusUpdate);
    socket.on('messages_marked_read', handleBulkRead);

    return () => {
      socket.off('message', handleNewMessage);
      socket.off('message_status_update', handleStatusUpdate);
      socket.off('messages_marked_read', handleBulkRead);
    };
  }, [username, markMessageRead]);

  const handleLogout = () => {
    // Clear credentials
    localStorage.removeItem('username');
    // Disconnect socket
    if (socket.connected) {
      socket.disconnect();
    }
    // Redirect to Login
    navigate('/');
  };

  const handleSendMessage = async (text) => {
    // Send message via WebSockets
    sendMessage(text);
  };

  const handleTypingStatus = (status) => {
    sendTypingStatus(status);
  };

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  if (!username) return null;

  return (
    <div className="chat-container">
      {/* Top Navigation */}
      <Navbar
        username={username}
        isConnected={isConnected}
        isReconnecting={isReconnecting}
        onLogout={handleLogout}
      />

      {/* Main Area */}
      <div className="chat-app-window">
        {/* Toggle Sidebar Button for Mobile */}
        <button
          className="mobile-sidebar-toggle-btn"
          onClick={toggleMobileSidebar}
          title="Toggle online members"
        >
          {isMobileSidebarOpen ? 'Close Members' : 'Active Members'}
        </button>

        {/* Sidebar displaying online users */}
        <Sidebar
          users={onlineUsers}
          currentUsername={username}
          isMobileOpen={isMobileSidebarOpen}
        />

        {/* Chat Conversation Pane */}
        <div className="chat-main-area glass-panel">
          {apiError || socketError ? (
            <div className="connection-error-banner">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              {socketError || apiError}
            </div>
          ) : null}

          {/* List of Messages */}
          <MessageList
            messages={messages}
            currentUsername={username}
            isLoading={isLoading}
          />

          {/* Typing indicator state */}
          <TypingIndicator typingUsers={typingUsers} />

          {/* Chat Message Input form */}
          <MessageInput
            onSendMessage={handleSendMessage}
            onTypingStatus={handleTypingStatus}
          />
        </div>
      </div>

      {/* Mobile sidebar overlay styling helper */}
      {isMobileSidebarOpen && (
        <div className="mobile-overlay" onClick={toggleMobileSidebar} />
      )}

      {/* CSS overrides for mobile layouts */}
      <style>{`
        .mobile-sidebar-toggle-btn {
          display: none;
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 12;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.4);
          color: var(--text-primary);
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          backdrop-filter: blur(8px);
        }

        .connection-error-banner {
          background: rgba(239, 68, 68, 0.15);
          color: var(--status-error);
          border-bottom: 1px solid rgba(239, 68, 68, 0.25);
          padding: 8px 16px;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
        }

        .mobile-overlay {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 9;
        }

        @media (max-width: 768px) {
          .mobile-sidebar-toggle-btn {
            display: block;
          }
          .mobile-overlay {
            display: block;
          }
        }
      `}</style>
    </div>
  );
};

export default Chat;

import React from 'react';

const MessageBubble = ({ message, isOutgoing }) => {
  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  const renderStatusTicks = () => {
    if (!isOutgoing) return null;

    const status = message.status || 'sent';

    if (status === 'sent') {
      return (
        <span className="message-status-ticks status-tick-sent" title="Sent">
          {/* Single Checkmark */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      );
    }

    if (status === 'delivered') {
      return (
        <span className="message-status-ticks status-tick-delivered" title="Delivered">
          {/* Double Checkmark (Grey) */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 6L8.5 14.5L5 11" />
            <path d="M22 6L13.5 14.5" />
          </svg>
        </span>
      );
    }

    if (status === 'read') {
      return (
        <span className="message-status-ticks status-tick-read" title="Read">
          {/* Double Checkmark (Blue) */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 6L8.5 14.5L5 11" />
            <path d="M22 6L13.5 14.5" />
          </svg>
        </span>
      );
    }

    return null;
  };

  return (
    <div className={`message-bubble-wrapper ${isOutgoing ? 'outgoing' : 'incoming'}`}>
      <div className="message-bubble">
        {!isOutgoing && <span className="message-sender">{message.username}</span>}
        <span className="message-text">{message.message}</span>
        <div className="message-meta">
          <span>{formatTime(message.timestamp || message.createdAt)}</span>
          {renderStatusTicks()}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;

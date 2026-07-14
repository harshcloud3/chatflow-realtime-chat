import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

const MessageList = ({ messages, currentUsername, isLoading }) => {
  const bottomRef = useRef(null);

  // Auto scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span className="loading-text">Loading chat history...</span>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="empty-state animate-fade-in">
        <div className="empty-state-icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM4 16V4h16v12H4zm8-7h6v2h-6V9zm4 3H8v-2h8v2zm0-6H8V4h8v2z"/>
          </svg>
        </div>
        <h3 className="empty-state-title">No messages yet</h3>
        <p className="empty-state-desc">Be the first to say hello! Type a message below and connect with other online members.</p>
      </div>
    );
  }

  return (
    <div className="message-list-container">
      {messages.map((msg, index) => {
        const isOutgoing = msg.username === currentUsername;
        return (
          <MessageBubble
            key={msg._id || msg.id || index}
            message={msg}
            isOutgoing={isOutgoing}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;

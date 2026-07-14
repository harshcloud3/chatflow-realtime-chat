import React, { useState, useEffect, useRef } from 'react';

const MessageInput = ({ onSendMessage, onTypingStatus }) => {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleTextChange = (e) => {
    const newText = e.target.value;
    setText(newText);

    // Typing status logic
    if (!isTyping && newText.trim() !== '') {
      setIsTyping(true);
      onTypingStatus(true);
    }

    // Reset typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTypingStatus(false);
    }, 1500); // 1.5s delay
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() === '') return;

    onSendMessage(text.trim());
    setText('');

    // Trigger stop typing immediately
    setIsTyping(false);
    onTypingStatus(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <div className="message-input-container">
      <form onSubmit={handleSubmit} className="message-input-form">
        <div className="input-field-wrapper">
          <input
            ref={inputRef}
            type="text"
            className="message-input-field"
            placeholder="Type a message..."
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          type="submit"
          className="message-send-btn"
          disabled={text.trim() === ''}
        >
          {/* Send Icon */}
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </form>
    </div>
  );
};

export default MessageInput;

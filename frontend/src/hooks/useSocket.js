import { useEffect, useState, useCallback } from 'react';
import { socket } from '../services/socket';

export const useSocket = (username) => {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [socketError, setSocketError] = useState(null);

  // Helper to emit events safely
  const emitEvent = useCallback((eventName, data) => {
    if (socket.connected) {
      socket.emit(eventName, data);
    }
  }, []);

  // Send message
  const sendMessage = useCallback((messageText) => {
    emitEvent('send_message', { username, message: messageText });
  }, [username, emitEvent]);

  // Read message status updates
  const markMessageRead = useCallback((messageId) => {
    emitEvent('message_read', { messageId, username });
  }, [username, emitEvent]);

  // Typing status triggers
  const sendTypingStatus = useCallback((isTyping) => {
    if (isTyping) {
      emitEvent('typing', { username });
    } else {
      emitEvent('stop_typing', { username });
    }
  }, [username, emitEvent]);

  useEffect(() => {
    if (!username) return;

    // Connect socket if not connected
    if (!socket.connected) {
      socket.connect();
    }

    // Identify user to the server
    socket.emit('join_chat', { username });

    const handleConnect = () => {
      setIsConnected(true);
      setIsReconnecting(false);
      setSocketError(null);
      // Re-identify in case of reconnect
      socket.emit('join_chat', { username });
    };

    const handleDisconnect = (reason) => {
      setIsConnected(false);
      if (reason === 'io server disconnect') {
        // server-side kick, let's manually reconnect
        socket.connect();
      }
    };

    const handleConnectError = (err) => {
      setSocketError('Unable to connect to socket server');
      setIsConnected(false);
      setIsReconnecting(false);
    };

    const handleReconnectAttempt = () => {
      setIsReconnecting(true);
    };

    const handleOnlineUsers = (users) => {
      setOnlineUsers(users);
    };

    const handleTyping = ({ username: typingUser }) => {
      if (typingUser !== username) {
        setTypingUsers((prev) => {
          if (prev.includes(typingUser)) return prev;
          return [...prev, typingUser];
        });
      }
    };

    const handleStopTyping = ({ username: typingUser }) => {
      setTypingUsers((prev) => prev.filter((user) => user !== typingUser));
    };

    // Socket listeners registration
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('reconnect_attempt', handleReconnectAttempt);
    socket.on('online_users', handleOnlineUsers);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);

    // Initial state setup
    setIsConnected(socket.connected);

    // Cleanup listeners on unmount
    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('reconnect_attempt', handleReconnectAttempt);
      socket.off('online_users', handleOnlineUsers);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
    };
  }, [username]);

  return {
    isConnected,
    isReconnecting,
    onlineUsers,
    typingUsers,
    socketError,
    sendMessage,
    markMessageRead,
    sendTypingStatus,
  };
};
export default useSocket;

const Message = require('../models/Message');
const logger = require('../utils/logger');

// Store active socket connections: socket.id -> username
const onlineUsers = {};

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    logger.info(`New client connected: ${socket.id}`);

    // Handle user joining chat
    socket.on('join_chat', async ({ username }) => {
      if (!username) return;

      // Register user
      onlineUsers[socket.id] = username;
      logger.info(`User registered: ${username} on socket ${socket.id}`);

      // Broadcast list of online users (unique usernames)
      const uniqueUsers = Array.from(new Set(Object.values(onlineUsers)));
      io.emit('online_users', uniqueUsers);

      try {
        // When a user joins, update the status of existing messages
        // from OTHER users that were 'sent' or 'delivered' to 'read' (since they are now loading the app and viewing history)
        // Wait, to keep it simple, we can update them to 'read'
        const result = await Message.updateMany(
          { username: { $ne: username }, status: { $ne: 'read' } },
          { $set: { status: 'read' } }
        );
        
        if (result.modifiedCount > 0) {
          logger.info(`Marked ${result.modifiedCount} messages as read for user ${username}`);
          io.emit('messages_marked_read', { reader: username });
        }
      } catch (error) {
        logger.error(`Error updating message status on join: ${error.message}`);
      }
    });

    // Handle sending a message
    socket.on('send_message', async ({ username, message }) => {
      try {
        if (!username || !message || message.trim() === '') {
          return;
        }

        // Determine initial status: if there are other users online, mark as 'delivered', else 'sent'
        const otherUsersOnline = Object.values(onlineUsers).some(user => user !== username);
        const initialStatus = otherUsersOnline ? 'delivered' : 'sent';

        const newMessage = await Message.create({
          username,
          message,
          status: initialStatus,
          timestamp: new Date()
        });

        logger.info(`Message saved from socket: ${newMessage._id} (${initialStatus})`);

        // Broadcast new message to all clients
        io.emit('message', newMessage);
      } catch (error) {
        logger.error(`Error saving socket message: ${error.message}`);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing status
    socket.on('typing', ({ username }) => {
      // Broadcast to everyone else
      socket.broadcast.emit('typing', { username });
    });

    // Handle stop typing status
    socket.on('stop_typing', ({ username }) => {
      // Broadcast to everyone else
      socket.broadcast.emit('stop_typing', { username });
    });

    // Handle message being read
    socket.on('message_read', async ({ messageId, username }) => {
      try {
        const updatedMessage = await Message.findByIdAndUpdate(
          messageId,
          { $set: { status: 'read' } },
          { new: true }
        );

        if (updatedMessage) {
          logger.debug(`Message marked read: ${messageId}`);
          io.emit('message_status_update', {
            messageId,
            status: 'read'
          });
        }
      } catch (error) {
        logger.error(`Error marking message read: ${error.message}`);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      const username = onlineUsers[socket.id];
      if (username) {
        logger.info(`User disconnected: ${username} (socket ${socket.id})`);
        delete onlineUsers[socket.id];

        // Broadcast updated online users list
        const uniqueUsers = Array.from(new Set(Object.values(onlineUsers)));
        io.emit('online_users', uniqueUsers);
      } else {
        logger.info(`Socket disconnected without register: ${socket.id}`);
      }
    });
  });
};

module.exports = socketHandler;

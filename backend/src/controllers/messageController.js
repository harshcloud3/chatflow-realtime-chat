const Message = require('../models/Message');
const logger = require('../utils/logger');

// @desc    Get complete chat history
// @route   GET /api/messages
// @access  Public
const getMessages = async (req, res, next) => {
  try {
    const messages = await Message.find().sort({ timestamp: 1 });
    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message via HTTP POST
// @route   POST /api/messages
// @access  Public
const createMessage = async (req, res, next) => {
  try {
    const { username, message } = req.body;

    if (!username || !message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Username and message content are required'
      });
    }

    const newMessage = await Message.create({
      username,
      message,
      status: 'sent',
      timestamp: new Date()
    });

    // Retrieve socket.io instance from Express app settings
    const io = req.app.get('socketio');
    if (io) {
      // Broadcast the message immediately to all connected sockets
      io.emit('message', newMessage);
      logger.debug(`Message from HTTP POST broadcasted: ${newMessage._id}`);
    } else {
      logger.warn('Socket.io instance not found on App, message not broadcasted.');
    }

    res.status(201).json({
      success: true,
      data: newMessage
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  createMessage
};

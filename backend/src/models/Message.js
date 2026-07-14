const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
  },
  message: {
    type: String,
    required: [true, 'Message text is required'],
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent',
  }
}, {
  timestamps: true // adds createdAt and updatedAt fields automatically
});

// Index on timestamp to speed up history fetching
MessageSchema.index({ timestamp: 1 });

module.exports = mongoose.model('Message', MessageSchema);

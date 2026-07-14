// Mock mongoose BEFORE importing server.js
const mockDb = [];

require('module').Module._cache[require.resolve('mongoose')] = {
  exports: {
    connect: async () => ({
      connection: { host: 'MOCK_IN_MEMORY_MONGODB' }
    }),
    model: () => ({
      create: async (doc) => {
        const saved = {
          _id: 'mock_id_' + Math.random().toString(36).substr(2, 9),
          ...doc,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        mockDb.push(saved);
        return saved;
      },
      find: () => ({
        sort: () => Promise.resolve([...mockDb])
      }),
      findByIdAndUpdate: async (id, update) => {
        const msg = mockDb.find(m => m._id === id);
        if (msg) {
          if (update.$set) {
            Object.assign(msg, update.$set);
          }
          return msg;
        }
        return null;
      },
      updateMany: async (filter, update) => {
        let count = 0;
        mockDb.forEach(m => {
          if (m.username !== filter.username.$ne && m.status !== filter.status.$ne) {
            if (update.$set) {
              Object.assign(m, update.$set);
              count++;
            }
          }
        });
        return { modifiedCount: count };
      },
      schema: { index: () => {} },
      index: () => {}
    }),
    Schema: class Schema {
      constructor() {}
      index() {}
    }
  }
};

// Set environment variables for verification run
process.env.PORT = '5050';
process.env.MONGO_URI = 'mongodb://localhost:27017/mock';
process.env.CLIENT_URL = '*';
process.env.NODE_ENV = 'test';

// Import and start server
const logger = require('./src/utils/logger');
logger.info('Starting backend integration verification test...');
require('./server');

// Now import Socket.io-client to run test scenarios
const { io } = require('socket.io-client');

setTimeout(() => {
  logger.info('Connecting verification client sockets to port 5050...');
  
  const socketClient1 = io('http://localhost:5050', { forceNew: true });
  const socketClient2 = io('http://localhost:5050', { forceNew: true });
  
  let step = 0;
  
  socketClient1.on('connect', () => {
    logger.info('[Test] Client 1 connected');
    socketClient1.emit('join_chat', { username: 'Alice' });
  });

  socketClient2.on('connect', () => {
    logger.info('[Test] Client 2 connected');
    socketClient2.emit('join_chat', { username: 'Bob' });
  });

  socketClient1.on('online_users', (users) => {
    logger.info(`[Test] Client 1 online_users update: ${JSON.stringify(users)}`);
    if (users.includes('Alice') && users.includes('Bob') && step === 0) {
      step = 1;
      logger.info('[Test] Both users online. Testing typing indicator...');
      socketClient1.emit('typing', { username: 'Alice' });
    }
  });

  socketClient2.on('typing', ({ username }) => {
    logger.info(`[Test] Client 2 received typing indicator from: ${username}`);
    if (username === 'Alice' && step === 1) {
      step = 2;
      logger.info('[Test] Typing indicator works! Sending chat message from Alice...');
      socketClient1.emit('send_message', { username: 'Alice', message: 'Hello Bob!' });
    }
  });

  socketClient2.on('message', (msg) => {
    logger.info(`[Test] Client 2 received message: ${JSON.stringify(msg)}`);
    if (msg.username === 'Alice' && msg.message === 'Hello Bob!' && step === 2) {
      step = 3;
      logger.info('[Test] Real-time message broadcasting works! Status tick is: ' + msg.status);
      logger.info('[Test] Simulating Client 2 reading the message...');
      socketClient2.emit('message_read', { messageId: msg._id, username: 'Bob' });
    }
  });

  socketClient1.on('message_status_update', ({ messageId, status }) => {
    logger.info(`[Test] Client 1 received status update: ${messageId} -> ${status}`);
    if (status === 'read' && step === 3) {
      step = 4;
      logger.info('[Test] Read receipt synchronization works!');
      
      // Cleanup and exit successfully
      logger.info('[Test] Integration tests passed successfully! Terminating process.');
      socketClient1.disconnect();
      socketClient2.disconnect();
      setTimeout(() => {
        process.exit(0);
      }, 1000);
    }
  });

  // Safety timeout - fail test if it takes more than 10 seconds
  setTimeout(() => {
    logger.error('[Test] Verification timeout! Step achieved: ' + step);
    process.exit(1);
  }, 10000);

}, 2000); // Wait for server port initialization

require('dotenv').config();

// Resolve Node.js DNS lookup issues on certain networks for MongoDB Atlas SRV records
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore fallback if manual DNS overrides are prevented
}

const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const connectDB = require('./src/config/db');
const messageRoutes = require('./src/routes/messageRoutes');
const errorHandler = require('./src/middleware/errorHandler');
const socketHandler = require('./src/socket/socketHandler');
const logger = require('./src/utils/logger');

// Initialize express and http server
const app = express();
const server = http.createServer(app);

// Robust CORS configuration supporting credentialed requests
const corsOrigin = (origin, callback) => {
  const clientUrl = process.env.CLIENT_URL;
  
  if (!origin) {
    return callback(null, true);
  }

  // Check if origin is a local address or ends with vercel.app
  const isLocal = origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1');
  const isVercel = origin.endsWith('.vercel.app');

  if (isLocal || isVercel || !clientUrl || clientUrl === '*' || origin === clientUrl || process.env.NODE_ENV !== 'production') {
    // Echo back the requesting origin to satisfy Access-Control-Allow-Credentials: true
    callback(null, true);
  } else {
    // Fail or fallback
    callback(null, clientUrl);
  }
};

// Setup Socket.io with CORS configuration
const io = socketio(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  connectTimeout: 20000
});

// Store socketio instance on the app to access in controllers
app.set('socketio', io);

// Connect to MongoDB Atlas
connectDB();

// Middlewares
app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check API
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// REST API routes
app.use('/api/messages', messageRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Set up Socket Handler
socketHandler(io);

// Define Server Port
const PORT = process.env.PORT || 5000;

// Start Server
server.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

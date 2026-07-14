import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// Configured with auto-reconnection and timeouts
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  transports: ['polling', 'websocket'],
});

// Logs connection events for easier debugging
socket.on('connect', () => {
  console.log('[Socket] Connected to server, ID:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('[Socket] Disconnected from server. Reason:', reason);
});

socket.on('connect_error', (error) => {
  console.error('[Socket] Connection Error:', error.message);
});

socket.on('reconnect_attempt', (attempt) => {
  console.log(`[Socket] Reconnection attempt #${attempt}`);
});

socket.on('reconnect', (attempt) => {
  console.log(`[Socket] Reconnected successfully after ${attempt} attempts`);
});

let io;

const initSocket = (server) => {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Client sends their userId and role after connecting
    socket.on('join', ({ userId, role }) => {
      if (role === 'admin') {
        socket.join('room:admin');
        console.log(`👤 Admin joined room:admin`);
      } else if (userId) {
        socket.join(`resident:${userId}`);
        console.log(`👤 Resident joined resident:${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };

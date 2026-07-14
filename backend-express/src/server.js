// src/server.js
import 'dotenv/config';
import http from 'http';
import app from './app.js';
import config from './config/index.js';
import database from './config/database.js';
import { initializeSocket } from './socket/index.js';

const PORT = config.port || 5002;
let server;

const startServer = async () => {
  try {
    console.log('=================================');
    console.log('🚀 Starting server...');
    console.log(`📡 Environment: ${config.nodeEnv || 'development'}`);
    console.log(`📡 Port: ${PORT}`);
    console.log('=================================');

    // ✅ Connexion à MongoDB avec gestion d'erreur
    try {
      console.log('🔄 Connecting to MongoDB...');
      await database.connect();
      console.log('✅ MongoDB connected successfully');
    } catch (dbError) {
      console.error('❌ MongoDB connection failed:', dbError.message);
      console.log('⚠️ Continuing without MongoDB (some features may not work)');
    }
    
    // HTTP server
    server = http.createServer(app);
    
    // ✅ FIX: Ajout des timeouts
    server.timeout = 120000; // 120 secondes
    server.keepAliveTimeout = 121000;
    server.headersTimeout = 125000;

    // ✅ INITIALISER SOCKET.IO APRÈS LA CRÉATION DU SERVEUR
    console.log('🔌 Initializing Socket.IO...');
    try {
      const io = initializeSocket(server);
      console.log('✅ Socket.IO initialized successfully');
    } catch (socketError) {
      console.error('❌ Socket.IO initialization failed:', socketError.message);
      console.log('⚠️ Continuing without Socket.IO (real-time features may not work)');
    }

    // Démarrer le serveur
    server.listen(PORT, '0.0.0.0', () => {
      console.log('=================================');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Environment: ${config.nodeEnv || 'development'}`);
      console.log(`🔗 API URL: http://localhost:${PORT}/api/v1`);
      console.log(`❤️  Health: http://localhost:${PORT}/health`);
      console.log(`🔌 Socket.IO: ws://localhost:${PORT}/socket.io`);
      console.log(`🚀 Test Fast: http://localhost:${PORT}/api/v1/auth/test-fast`);
      console.log('=================================');
      console.log('✅ Server is ready to accept requests');
      console.log('💡 Test avec curl:');
      console.log(`  curl http://localhost:${PORT}/health`);
      console.log(`  curl -X POST http://localhost:${PORT}/api/v1/auth/test-fast \\`);
      console.log('    -H "Content-Type: application/json" \\');
      console.log(`    -d '{"test":"data"}'\n`);
      console.log(`  curl -X POST http://localhost:${PORT}/api/v1/auth/login \\`);
      console.log('    -H "Content-Type: application/json" \\');
      console.log(`    -d '{"email":"test@test.com","password":"123456"}'\n`);
      console.log('=================================');
    });
  server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error(`💡 Solutions:`);
        console.error(`  1. Kill the process: kill -9 $(lsof -t -i:${PORT})`);
        console.error(`  2. Use a different port: PORT=5002 npm start`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
      }
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log('\n🛑 Shutting down gracefully...');
      try {
        await database.disconnect();
        console.log('✅ MongoDB disconnected');
      } catch (err) {
        console.warn('⚠️ Error disconnecting MongoDB:', err.message);
      }

      // Fermer Socket.IO
      try {
        const { getIO } = await import('./socket/index.js');
        const io = getIO();
        if (io) {
          await io.close();
          console.log('✅ Socket.IO closed');
        }
      } catch (err) {
        console.warn('⚠️ Error closing Socket.IO:', err.message);
      }

      if (server) {
        server.close(() => {
          console.log('✅ HTTP server closed');
          process.exit(0);
        });
      }

      setTimeout(() => {
        console.error('❌ Forced shutdown after timeout');
        process.exit(1); 
      }, 90000);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      shutdown();
    });
    process.on('unhandledRejection', (reason) => {
      console.error('❌ Unhandled Rejection:', reason);
      shutdown();
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
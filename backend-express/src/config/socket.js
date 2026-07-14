import config from './index.js';

const socketConfig = {
  // Configuration CORS
  cors: {
    origin: config.cors?.origin || ['http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  
  // Timeouts
  pingTimeout: 60000,
  pingInterval: 25000,
  
  // Transports
  transports: ['websocket', 'polling'],
  
  // Taille max des messages
  maxHttpBufferSize: 1e6,
  
  // Recovery
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
  
  // Namespaces
  namespaces: {
    main: '/',
    admin: '/admin',
    formation: '/formation',
    project: '/project'
  },
  
  // Événements par défaut
  defaultEvents: {
    connection: 'connection',
    disconnect: 'disconnect',
    error: 'error'
  }
};

export default socketConfig;
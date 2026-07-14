// src/socket/index.js
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import logger from '../api/v1/utils/logger.js';

// Import des modèles (vérifiez qu'ils existent)
import User from '../api/v1/models/User.model.js';
// import Notification from '../api/v1/models/Notification.model.js';
// import ChatMessage from '../api/v1/models/ChatMessage.model.js';
// import Formation from '../api/v1/models/Formation.model.js';
// import Project from '../api/v1/models/Project.model.js';

// Store global
let io = null;

// Gestion des utilisateurs connectés
const connectedUsers = new Map();
const userSessions = new Map();
const typingUsers = new Map();

/**
 * Initialisation principale de Socket.io
 */
const initializeSocket = (httpServer) => {
  try {
    io = new Server(httpServer, {
      cors: {
        origin: config.cors?.origin || ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
        methods: ['GET', 'POST'],
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
      transports: ['websocket', 'polling'],
      allowEIO3: true,
      maxHttpBufferSize: 1e6,
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
        skipMiddlewares: true,
      },
    });

    // 🔐 Middleware d'authentification
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token ||
                     socket.handshake.headers.authorization?.split(' ')[1] ||
                     socket.handshake.query.token;

        if (!token) {
          socket.isAuthenticated = false;
          socket.userId = null;
          socket.user = null;
          return next();
        }

        let decoded;
        try {
          decoded = jwt.verify(token, config.jwt.secret);
        } catch (jwtError) {
          console.error('❌ JWT Error:', jwtError.message);
          socket.isAuthenticated = false;
          return next(new Error('Token invalide ou expiré'));
        }

        const userId = decoded.userId || decoded.id || decoded.sub;
        if (!userId) {
          console.error('❌ Aucun ID utilisateur trouvé dans le token');
          socket.isAuthenticated = false;
          return next(new Error('Token invalide: ID manquant'));
        }

        // Vérifier que User existe avant de l'utiliser
        if (typeof User === 'undefined' || !User) {
          console.error('❌ Modèle User non chargé');
          socket.isAuthenticated = false;
          return next(new Error('Erreur serveur'));
        }

        const user = await User.findById(userId)
          .select('-passwordHash -__v -refreshTokens -loginAttempts -lockUntil')
          .lean();

        if (!user) {
          console.error(`❌ Utilisateur non trouvé pour l'ID: ${userId}`);
          socket.isAuthenticated = false;
          return next(new Error('Utilisateur non trouvé'));
        }

        if (user.isActive === false || user.status === 'blocked' || user.status === 'inactive') {
          socket.isAuthenticated = false;
          logger.warn(`❌ Tentative de connexion d'un utilisateur inactif: ${user.email}`);
          return next(new Error('Utilisateur non actif'));
        }

        if (user.status === 'pending') {
          await User.findByIdAndUpdate(user._id, {
            status: 'active',
            isActive: true,
            onlineStatus: 'online'
          });
          user.status = 'active';
          user.isActive = true;
        }

        socket.userId = user._id.toString();
        socket.user = user;
        socket.isAuthenticated = true;
        socket.userRole = user.role;

        logger.info(`✅ Socket authentifié: ${user.email} (${user.role})`);
        next();

      } catch (error) {
        logger.error('❌ Socket auth error:', error.message);
        socket.isAuthenticated = false;
        next(new Error('Token invalide'));
      }
    });

    // 📡 Namespace principal
    const mainNamespace = io.of('/');

    mainNamespace.on('connection', (socket) => {
      if (socket.isAuthenticated) {
        handleAuthenticatedConnection(mainNamespace, socket);
      } else {
        handleGuestConnection(mainNamespace, socket);
      }
    });

    // 👑 Namespace Admin
    const adminNamespace = io.of('/admin');

    adminNamespace.use((socket, next) => {
      if (!socket.isAuthenticated || socket.userRole !== 'admin') {
        return next(new Error('Accès administrateur requis'));
      }
      next();
    });

    adminNamespace.on('connection', (socket) => {
      handleAdminConnection(adminNamespace, socket);
    });

    // 🎓 Namespace Formation
    const formationNamespace = io.of('/formation');

    formationNamespace.use((socket, next) => {
      if (!socket.isAuthenticated) {
        return next(new Error('Authentification requise'));
      }
      next();
    });

    formationNamespace.on('connection', (socket) => {
      handleFormationConnection(formationNamespace, socket);
    });

    // 💻 Namespace Projet
    const projectNamespace = io.of('/project');

    projectNamespace.use((socket, next) => {
      if (!socket.isAuthenticated) {
        return next(new Error('Authentification requise'));
      }
      next();
    });

    projectNamespace.on('connection', (socket) => {
      handleProjectConnection(projectNamespace, socket);
    });

    logger.info('✅ Socket.io initialisé avec succès');
    return io;
  } catch (error) {
    logger.error('❌ Erreur initialisation Socket.io:', error);
    throw error;
  }
};

// ─── GESTION DES CONNEXIONS AUTHENTIFIÉES ──────────────────────────────────

const handleAuthenticatedConnection = (namespace, socket) => {
  const userId = socket.userId;
  const socketId = socket.id;

  logger.info(`🟢 Utilisateur connecté: ${socket.user.email} [${socketId}]`);

  registerUser(userId, socketId);

  // Mise à jour du statut (avec vérification que User existe)
  if (typeof User !== 'undefined' && User) {
    User.findByIdAndUpdate(userId, {
      onlineStatus: 'online',
      lastSeen: new Date(),
      lastActivity: new Date(),
      lastIp: socket.handshake.address,
      lastUserAgent: socket.handshake.headers['user-agent']
    }).catch(err => logger.error('Erreur update status:', err));
  }

  socket.join(`user:${userId}`);
  socket.join(`role:${socket.userRole}`);
  socket.join('global:online');

  setupUserEvents(namespace, socket);
  setupNotificationEvents(namespace, socket);
  setupChatEvents(namespace, socket);
  setupPresenceEvents(namespace, socket);

  broadcastUserStatus(userId, 'online');
  sendInitialState(socket);
};

// ─── CONNEXIONS INVITÉES ────────────────────────────────────────────────────

const handleGuestConnection = (namespace, socket) => {
  logger.debug(`🟡 Client invité connecté: ${socket.id}`);
  socket.join('guests');

  socket.on('disconnect', () => {
    logger.debug(`Client invité déconnecté: ${socket.id}`);
  });
};

// ─── CONNEXIONS ADMIN ───────────────────────────────────────────────────────

const handleAdminConnection = (namespace, socket) => {
  const userId = socket.userId;
  logger.info(`👑 Admin connecté: ${socket.user.email} [${socket.id}]`);

  socket.join('admins');
  socket.join(`admin:${userId}`);

  socket.on('admin:stats', async () => {
    await sendAdminStats(socket);
  });

  socket.on('admin:users:list', async () => {
    await sendOnlineUsersList(socket);
  });

  socket.on('admin:user:kick', async (data) => {
    const { userId: targetUserId, reason } = data;
    if (targetUserId && isUserOnline(targetUserId)) {
      kickUser(targetUserId, reason);
      socket.emit('admin:user:kicked', { userId: targetUserId, reason });
    }
  });

  socket.on('admin:broadcast', (data) => {
    const { message, target = 'all' } = data;
    if (target === 'all') {
      const ioInstance = getIO();
      ioInstance.emit('admin:broadcast', { message, from: socket.user.email });
    } else {
      emitToRoom(`user:${target}`, 'admin:broadcast', { message });
    }
  });

  socket.on('disconnect', (reason) => {
    logger.info(`Admin déconnecté: ${socket.user.email}`);
  });
};

// ─── CONNEXIONS FORMATION ──────────────────────────────────────────────────

const handleFormationConnection = (namespace, socket) => {
  const userId = socket.userId;
  logger.info(`📚 Utilisateur en formation: ${socket.user.email}`);

  socket.on('formation:join', (formationId) => {
    socket.join(`formation:${formationId}`);
    emitToRoom(`formation:${formationId}`, 'formation:participant', {
      userId,
      status: 'joined',
      user: socket.user
    });
  });

  socket.on('formation:leave', (formationId) => {
    socket.leave(`formation:${formationId}`);
    emitToRoom(`formation:${formationId}`, 'formation:participant', {
      userId,
      status: 'left'
    });
  });

  socket.on('formation:question', (data) => {
    const { formationId, question } = data;
    emitToRoom(`formation:${formationId}`, 'formation:question', {
      userId: socket.userId,
      user: socket.user,
      question,
      timestamp: new Date()
    });
  });
};

// ─── CONNEXIONS PROJET ─────────────────────────────────────────────────────

const handleProjectConnection = (namespace, socket) => {
  const userId = socket.userId;
  logger.info(`💻 Utilisateur en collaboration: ${socket.user.email}`);

  socket.on('project:join', (projectId) => {
    socket.join(`project:${projectId}`);
    socket.emit('project:joined', { projectId });
  });

  socket.on('project:leave', (projectId) => {
    socket.leave(`project:${projectId}`);
    socket.emit('project:left', { projectId });
  });

  socket.on('project:update', async (data) => {
    await handleProjectUpdate(namespace, socket, data);
  });

  socket.on('project:cursor', (data) => {
    const { projectId, cursor } = data;
    emitToRoom(`project:${projectId}`, 'project:cursor', {
      userId: socket.userId,
      cursor,
      user: socket.user
    });
  });
};

// ─── CONFIGURATION DES ÉVÉNEMENTS ──────────────────────────────────────────

const setupUserEvents = (namespace, socket) => {
  const userId = socket.userId;

  socket.on('disconnect', (reason) => {
    handleDisconnection(socket, reason);
  });

  socket.on('ping', () => {
    socket.emit('pong', { timestamp: Date.now() });
  });

  socket.on('presence:status', (status) => {
    updateUserStatus(userId, status);
  });

  socket.on('stats:request', async () => {
    await sendUserStats(socket);
  });

  socket.on('sync:request', async (data) => {
    await handleSyncRequest(socket, data);
  });
};

const setupNotificationEvents = (namespace, socket) => {
  const userId = socket.userId;

  socket.on('notification:send', async (data) => {
    const { to, title, body, type, link, priority = 'normal' } = data;

    try {
      // Vérifier si Notification existe
      if (typeof Notification === 'undefined' || !Notification) {
        console.warn('⚠️ Modèle Notification non disponible');
        // Envoyer quand même la notification sans la sauvegarder
        if (isUserOnline(to)) {
          sendToUser(to, 'notification:new', {
            ...data,
            from: socket.user,
            createdAt: new Date()
          });
        }
        socket.emit('notification:sent', { success: true, notification: data });
        return;
      }

      const notification = await Notification.create({
        to,
        from: userId,
        title,
        body,
        type,
        link,
        priority,
        read: false,
        createdAt: new Date()
      });

      if (isUserOnline(to)) {
        sendToUser(to, 'notification:new', notification);
      }

      socket.emit('notification:sent', { success: true, notification });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  socket.on('notification:read', async (notificationId) => {
    try {
      if (typeof Notification === 'undefined' || !Notification) {
        console.warn('⚠️ Modèle Notification non disponible');
        socket.emit('notification:updated', { notificationId, read: true });
        return;
      }

      const notification = await Notification.findOne({
        _id: notificationId,
        to: userId
      });

      if (notification) {
        notification.read = true;
        notification.readAt = new Date();
        await notification.save();
        socket.emit('notification:updated', { notificationId, read: true });
      }
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  socket.on('notification:readAll', async () => {
    try {
      if (typeof Notification === 'undefined' || !Notification) {
        socket.emit('notification:updated', { allRead: true });
        return;
      }

      await Notification.updateMany(
        { to: userId, read: false },
        { read: true, readAt: new Date() }
      );
      socket.emit('notification:updated', { allRead: true });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });
};

const setupChatEvents = (namespace, socket) => {
  const userId = socket.userId;

  socket.on('chat:message', async (data) => {
    const { to, message, type = 'text', file } = data;

    try {
      // Vérifier si ChatMessage existe
      if (typeof ChatMessage === 'undefined' || !ChatMessage) {
        console.warn('⚠️ Modèle ChatMessage non disponible');
        const messageData = {
          from: socket.user,
          to,
          message,
          type,
          file,
          timestamp: new Date()
        };
        socket.emit('chat:sent', messageData);
        if (isUserOnline(to)) {
          sendToUser(to, 'chat:received', messageData);
        }
        return;
      }

      const chatMessage = await ChatMessage.create({
        from: userId,
        to,
        message,
        type,
        file,
        status: 'sent',
        timestamp: new Date()
      });

      const populatedMessage = await ChatMessage.findById(chatMessage._id)
        .populate('from', 'firstName lastName email avatar onlineStatus')
        .populate('to', 'firstName lastName email avatar onlineStatus')
        .lean();

      socket.emit('chat:sent', populatedMessage);

      if (isUserOnline(to)) {
        sendToUser(to, 'chat:received', populatedMessage);
        await ChatMessage.findByIdAndUpdate(chatMessage._id, {
          status: 'delivered',
          deliveredAt: new Date()
        });
      }
    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });

  socket.on('chat:typing', (data) => {
    handleTypingIndicator(namespace, socket, data);
  });

  socket.on('chat:read', async (data) => {
    await handleReadReceipt(socket, data);
  });

  socket.on('chat:history', async (data) => {
    await handleChatHistory(socket, data);
  });
};

const setupPresenceEvents = (namespace, socket) => {
  const userId = socket.userId;

  socket.on('presence:status', (status) => {
    updateUserStatus(userId, status);
  });

  socket.on('presence:typing', (data) => {
    const { to, isTyping } = data;
    if (isUserOnline(to)) {
      sendToUser(to, 'presence:typing', {
        from: userId,
        isTyping
      });
    }
  });
};

// ─── GESTION DES MESSAGES DE CHAT ──────────────────────────────────────────

const handleTypingIndicator = (namespace, socket, data) => {
  const { to, isTyping } = data;
  const userId = socket.userId;

  if (typingUsers.has(userId)) {
    const timeout = typingUsers.get(userId);
    clearTimeout(timeout);
    typingUsers.delete(userId);
  }

  if (isTyping && isUserOnline(to)) {
    sendToUser(to, 'presence:typing', {
      from: userId,
      isTyping: true
    });

    const timeout = setTimeout(() => {
      if (isUserOnline(to)) {
        sendToUser(to, 'presence:typing', {
          from: userId,
          isTyping: false
        });
      }
      typingUsers.delete(userId);
    }, 3000);

    typingUsers.set(userId, timeout);
  } else if (isUserOnline(to)) {
    sendToUser(to, 'presence:typing', {
      from: userId,
      isTyping: false
    });
  }
};

const handleReadReceipt = async (socket, data) => {
  const { messageId } = data;

  try {
    if (typeof ChatMessage === 'undefined' || !ChatMessage) {
      console.warn('⚠️ Modèle ChatMessage non disponible');
      socket.emit('chat:read', { messageId, userId: socket.userId });
      return;
    }

    await ChatMessage.findByIdAndUpdate(messageId, {
      status: 'read',
      readAt: new Date()
    });

    const message = await ChatMessage.findById(messageId)
      .select('from')
      .lean();

    if (message && isUserOnline(message.from)) {
      sendToUser(message.from, 'chat:read', {
        messageId,
        userId: socket.userId
      });
    }
  } catch (error) {
    logger.error('Erreur read receipt:', error);
  }
};

const handleChatHistory = async (socket, data) => {
  const { to, limit = 50, before } = data;
  const userId = socket.userId;

  try {
    if (typeof ChatMessage === 'undefined' || !ChatMessage) {
      console.warn('⚠️ Modèle ChatMessage non disponible');
      socket.emit('chat:history', []);
      return;
    }

    const query = {
      $or: [{ from: userId, to }, { from: to, to: userId }],
      isDeleted: false,
      deletedFor: { $ne: userId }
    };

    if (before) {
      query.createdAt = { $lt: before };
    }

    const messages = await ChatMessage.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('from', 'firstName lastName email avatar')
      .populate('to', 'firstName lastName email avatar')
      .lean();

    socket.emit('chat:history', messages.reverse());
  } catch (error) {
    socket.emit('chat:error', { message: error.message });
  }
};

// ─── GESTION DES PROJETS ────────────────────────────────────────────────────

const handleProjectUpdate = async (namespace, socket, data) => {
  const { projectId, content, type } = data;
  const userId = socket.userId;

  try {
    if (typeof Project === 'undefined' || !Project) {
      console.warn('⚠️ Modèle Project non disponible');
      emitToRoom(`project:${projectId}`, 'project:sync', {
        userId,
        content,
        type,
        timestamp: new Date()
      });
      return;
    }

    const project = await Project.findById(projectId);
    if (project && project.collaboration?.enabled) {
      if (!project.collaboration.changes) {
        project.collaboration.changes = [];
      }

      project.collaboration.changes.push({
        user: userId,
        type,
        content,
        timestamp: new Date()
      });

      await project.save();

      emitToRoom(`project:${projectId}`, 'project:sync', {
        userId,
        content,
        type,
        timestamp: new Date()
      });
    }
  } catch (error) {
    socket.emit('project:error', { message: error.message });
  }
};

// ─── SYNCHRONISATION ────────────────────────────────────────────────────────

const handleSyncRequest = async (socket, data) => {
  const { type, lastSync } = data;
  const userId = socket.userId;

  try {
    let updates = {};

    switch (type) {
      case 'notifications':
        if (typeof Notification !== 'undefined' && Notification) {
          updates = await Notification.find({
            to: userId,
            createdAt: { $gt: lastSync }
          }).lean();
        }
        break;
      case 'messages':
        if (typeof ChatMessage !== 'undefined' && ChatMessage) {
          updates = await ChatMessage.find({
            $or: [{ from: userId }, { to: userId }],
            createdAt: { $gt: lastSync }
          }).lean();
        }
        break;
      default:
        break;
    }

    socket.emit('sync:response', {
      type,
      updates,
      timestamp: new Date()
    });
  } catch (error) {
    socket.emit('sync:error', { message: error.message });
  }
};

// ─── GESTION DE LA DÉCONNEXION ─────────────────────────────────────────────

const handleDisconnection = (socket, reason) => {
  const userId = socket.userId;

  if (!userId) {
    logger.debug(`Client non authentifié déconnecté: ${socket.id}`);
    return;
  }

  logger.info(`🔴 Utilisateur déconnecté: ${userId} [${reason}]`);

  if (connectedUsers.has(userId)) {
    connectedUsers.get(userId).delete(socket.id);

    if (connectedUsers.get(userId).size === 0) {
      connectedUsers.delete(userId);
      userSessions.delete(userId);

      if (typeof User !== 'undefined' && User) {
        User.findByIdAndUpdate(userId, {
          onlineStatus: 'offline',
          lastSeen: new Date()
        }).catch(err => logger.error('Erreur update status:', err));
      }

      broadcastUserStatus(userId, 'offline');
    }
  }

  if (typingUsers.has(userId)) {
    const timeout = typingUsers.get(userId);
    clearTimeout(timeout);
    typingUsers.delete(userId);
  }
};

// ─── MISE À JOUR DU STATUT ──────────────────────────────────────────────────

const updateUserStatus = (userId, status) => {
  const validStatuses = ['online', 'busy', 'away', 'offline'];
  if (!validStatuses.includes(status)) return;

  if (userSessions.has(userId)) {
    const session = userSessions.get(userId);
    session.status = status;
    userSessions.set(userId, session);
  }

  if (typeof User !== 'undefined' && User) {
    User.findByIdAndUpdate(userId, {
      onlineStatus: status,
      lastSeen: new Date()
    }).catch(err => logger.error('Erreur update status:', err));
  }

  broadcastUserStatus(userId, status);
};

// ─── ENVOI DES STATISTIQUES ─────────────────────────────────────────────────

const sendUserStats = async (socket) => {
  const userId = socket.userId;

  try {
    let stats = {
      notifications: 0,
      messages: 0,
      formations: 0,
      projects: 0
    };

    if (typeof Notification !== 'undefined' && Notification) {
      stats.notifications = await Notification.countDocuments({
        to: userId,
        read: false,
        isDeleted: false
      });
    }

    if (typeof ChatMessage !== 'undefined' && ChatMessage) {
      stats.messages = await ChatMessage.countDocuments({
        to: userId,
        status: { $in: ['sent', 'delivered'] },
        isDeleted: false
      });
    }

    if (typeof Formation !== 'undefined' && Formation) {
      stats.formations = await Formation.countDocuments({
        'participants.user': userId,
        status: 'published'
      });
    }

    if (typeof Project !== 'undefined' && Project) {
      stats.projects = await Project.countDocuments({
        $or: [{ author: userId }, { 'team.user': userId }],
        status: 'published'
      });
    }

    socket.emit('stats:update', stats);
  } catch (error) {
    logger.error('Erreur stats:', error);
  }
};

const sendAdminStats = async (socket) => {
  try {
    let stats = {
      totalUsers: 0,
      onlineUsers: connectedUsers.size,
      activeFormations: 0,
      totalProjects: 0,
      unreadNotifications: 0,
      systemHealth: {
        memory: process.memoryUsage(),
        uptime: process.uptime()
      }
    };

    if (typeof User !== 'undefined' && User) {
      stats.totalUsers = await User.countDocuments();
    }

    if (typeof Formation !== 'undefined' && Formation) {
      stats.activeFormations = await Formation.countDocuments({
        status: 'published',
        startDate: { $lte: new Date() },
        endDate: { $gte: new Date() }
      });
    }

    if (typeof Project !== 'undefined' && Project) {
      stats.totalProjects = await Project.countDocuments({ status: 'published' });
    }

    if (typeof Notification !== 'undefined' && Notification) {
      stats.unreadNotifications = await Notification.countDocuments({
        read: false,
        isDeleted: false
      });
    }

    socket.emit('admin:stats', stats);
  } catch (error) {
    logger.error('Erreur admin stats:', error);
  }
};

// ─── ENVOI DE L'ÉTAT INITIAL ───────────────────────────────────────────────

const sendInitialState = async (socket) => {
  const userId = socket.userId;

  try {
    let unreadNotifications = [];
    if (typeof Notification !== 'undefined' && Notification) {
      unreadNotifications = await Notification.find({
        to: userId,
        read: false,
        isDeleted: false,
        expiresAt: { $gt: new Date() }
      })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('from', 'firstName lastName email avatar')
        .lean();
    }

    socket.emit('state:notifications', unreadNotifications);

    let unreadMessages = [];
    if (typeof ChatMessage !== 'undefined' && ChatMessage) {
      unreadMessages = await ChatMessage.find({
        to: userId,
        status: { $in: ['sent', 'delivered'] },
        isDeleted: false,
        deletedFor: { $ne: userId }
      })
        .populate('from', 'firstName lastName email avatar')
        .lean();
    }

    socket.emit('state:messages', unreadMessages);

    const onlineUsers = await getOnlineUsersDetails();
    socket.emit('state:online', onlineUsers);

    await sendUserStats(socket);
  } catch (error) {
    logger.error('Erreur envoi état initial:', error);
  }
};

const sendOnlineUsersList = async (socket) => {
  const users = await getOnlineUsersDetails();
  socket.emit('admin:users', users);
};

// ─── ENREGISTREMENT UTILISATEUR ─────────────────────────────────────────────

const registerUser = (userId, socketId) => {
  if (!connectedUsers.has(userId)) {
    connectedUsers.set(userId, new Set());
  }
  connectedUsers.get(userId).add(socketId);

  userSessions.set(userId, {
    socketIds: connectedUsers.get(userId),
    rooms: new Set(['global:online', `user:${userId}`]),
    data: {
      connectedAt: new Date(),
      lastActivity: new Date()
    },
    status: 'online'
  });
};

// ─── MÉTHODES UTILITAIRES ───────────────────────────────────────────────────

const isUserOnline = (userId) => {
  return connectedUsers.has(userId) && connectedUsers.get(userId).size > 0;
};

const sendToUser = (userId, event, data) => {
  if (!isUserOnline(userId)) return false;
  const socketIds = connectedUsers.get(userId);
  const ioInstance = getIO();
  socketIds.forEach(socketId => {
    ioInstance.to(socketId).emit(event, data);
  });
  return true;
};

const emitToRoom = (room, event, data) => {
  const ioInstance = getIO();
  ioInstance.to(room).emit(event, data);
};

const broadcastUserStatus = (userId, status) => {
  const ioInstance = getIO();
  ioInstance.to('global:online').emit('presence:status', {
    userId,
    status,
    timestamp: new Date().toISOString()
  });
};

const getOnlineUsersDetails = async () => {
  const userIds = Array.from(connectedUsers.keys());
  if (userIds.length === 0) return [];

  if (typeof User === 'undefined' || !User) {
    return userIds.map(id => ({ userId: id, status: 'online' }));
  }

  const users = await User.find({
    _id: { $in: userIds },
    isActive: true,
    status: 'active'
  })
    .select('firstName lastName email avatar onlineStatus role')
    .lean();

  return users.map(user => ({
    ...user,
    status: userSessions.get(user._id.toString())?.status || 'online',
    socketCount: connectedUsers.get(user._id.toString())?.size || 0
  }));
};

const kickUser = (userId, reason = 'Déconnecté par l\'administrateur') => {
  if (!isUserOnline(userId)) return false;

  const socketIds = connectedUsers.get(userId);
  const ioInstance = getIO();
  socketIds.forEach(socketId => {
    ioInstance.to(socketId).emit('kicked', { reason });
    ioInstance.in(socketId).disconnectSockets(true);
  });

  connectedUsers.delete(userId);
  userSessions.delete(userId);

  if (typeof User !== 'undefined' && User) {
    User.findByIdAndUpdate(userId, {
      onlineStatus: 'offline',
      lastSeen: new Date(),
      status: 'inactive'
    }).catch(err => logger.error('Erreur update status:', err));
  }

  broadcastUserStatus(userId, 'offline');

  return true;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io non initialisé');
  }
  return io;
};

const getConnectedUsers = () => {
  return Array.from(connectedUsers.keys());
};

// ─── EXPORTS ──────────────────────────────────────────────────────────────────

export {
  initializeSocket,
  getIO,
  getConnectedUsers,
  isUserOnline,
  sendToUser,
  emitToRoom,
  kickUser,
  broadcastUserStatus
};

export default initializeSocket;
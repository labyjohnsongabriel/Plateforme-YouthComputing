// src/socket/events/presence.js

import logger from '../../api/v1/utils/logger.js';

// Map<userId, presence data>
const onlineUsers = new Map();

/**
 * Enregistre les événements de présence
 */
const register = (namespace, socket) => {
  const userId = socket.userId;
  const user = socket.user;

  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, {
      socketIds: new Set(),
      user: {
        id: userId,
        name: user.fullName || `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        avatar: user.avatar?.url,
      },
      lastSeen: new Date(),
      status: 'online',
    });
  }

  const entry = onlineUsers.get(userId);
  entry.socketIds.add(socket.id);
  entry.lastSeen = new Date();
  entry.status = 'online';

  // room personnelle
  socket.join(`user_${userId}`);

  // notify admins
  socket.to('admins').emit('presence:user_online', {
    userId,
    user: entry.user,
    timestamp: new Date().toISOString(),
  });

  // send online list
  socket.emit('presence:online_users', getOnlineUsersList());

  // ───────── EVENTS ─────────

  socket.on('presence:status', (status) => {
    const validStatuses = ['online', 'away', 'busy'];
    if (!validStatuses.includes(status)) return;

    const userEntry = onlineUsers.get(userId);
    if (!userEntry) return;

    userEntry.status = status;

    namespace.to('admins').emit('presence:user_status', {
      userId,
      status,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('presence:get_online', (callback) => {
    callback?.({
      success: true,
      data: getOnlineUsersList(),
    });
  });
};

/**
 * Déconnexion utilisateur
 */
const handleDisconnect = (namespace, socket) => {
  const userId = socket.userId;

  if (!onlineUsers.has(userId)) return;

  const entry = onlineUsers.get(userId);

  entry.socketIds.delete(socket.id);
  entry.lastSeen = new Date();

  if (entry.socketIds.size === 0) {
    onlineUsers.delete(userId);

    namespace.to('admins').emit('presence:user_offline', {
      userId,
      lastSeen: new Date().toISOString(),
    });

    logger.debug(`User ${userId} offline`);
  }
};

/**
 * Liste des utilisateurs en ligne
 */
const getOnlineUsersList = () => {
  return Array.from(onlineUsers.values()).map((entry) => ({
    ...entry.user,
    status: entry.status,
    lastSeen: entry.lastSeen,
  }));
};

/**
 * Check online
 */
const isOnline = (userId) => onlineUsers.has(String(userId));

/**
 * Count online users
 */
const getOnlineCount = () => onlineUsers.size;

export {
  register,
  handleDisconnect,
  getOnlineUsersList,
  isOnline,
  getOnlineCount,
};
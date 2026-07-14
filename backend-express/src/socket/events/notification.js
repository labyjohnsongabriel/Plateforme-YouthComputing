import Notification from '../../api/v1/models/Notification.model.js';
import logger from '../../api/v1/utils/logger.js';

export const handleNotificationEvents = (namespace, socket) => {
  const userId = socket.userId;

  // Envoyer une notification
  socket.on('notification:send', async (data) => {
    const { to, title, body, type, link, priority = 'normal' } = data;

    try {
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

      // Envoyer en temps réel
      if (socket.isUserOnline(to)) {
        socket.sendToUser(to, 'notification:new', notification);
      }

      // Sauvegarder pour push si priorité haute
      if (priority === 'high') {
        // Queue pour push notification
        await queuePushNotification(to, notification);
      }

      socket.emit('notification:sent', { success: true, notification });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  // Marquer comme lue
  socket.on('notification:read', async (notificationId) => {
    try {
      await Notification.findOneAndUpdate(
        { _id: notificationId, to: userId },
        { read: true, readAt: new Date() }
      );
      socket.emit('notification:updated', { notificationId, read: true });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  // Marquer toutes comme lues
  socket.on('notification:readAll', async () => {
    try {
      await Notification.updateMany(
        { to: userId, read: false },
        { read: true, readAt: new Date() }
      );
      socket.emit('notification:updated', { allRead: true });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  // Supprimer une notification
  socket.on('notification:delete', async (notificationId) => {
    try {
      await Notification.findOneAndUpdate(
        { _id: notificationId, to: userId },
        { isDeleted: true, deletedAt: new Date() }
      );
      socket.emit('notification:deleted', { notificationId });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });

  // Obtenir les notifications
  socket.on('notification:list', async (data) => {
    const { limit = 20, page = 1, type, read } = data;
    
    try {
      const notifications = await Notification.getNotifications(userId, {
        limit,
        page,
        type,
        read
      });
      
      const total = await Notification.countDocuments({
        to: userId,
        isDeleted: false
      });

      socket.emit('notification:list', {
        notifications,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      });
    } catch (error) {
      socket.emit('notification:error', { message: error.message });
    }
  });
};

// Fonction utilitaire pour queue push notification
const queuePushNotification = async (userId, notification) => {
  // Implémenter avec votre système de push
  logger.info(`Push notification en file d'attente pour ${userId}`);
};
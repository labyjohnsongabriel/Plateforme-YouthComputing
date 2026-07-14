// src/api/v1/controllers/notification.controller.js
import Notification from '../models/Notification.model.js';
import User from '../models/User.model.js';
import { getIO, sendToUser } from '../../../socket/index.js';
import logger from '../utils/logger.js';

/**
 * Obtenir toutes les notifications de l'utilisateur
 */
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, page = 1, type, read, startDate, endDate } = req.query;

    const query = {
      to: userId,
      isDeleted: false,
      expiresAt: { $gt: new Date() }
    };

    if (type) query.type = type;
    if (read !== undefined) query.read = read === 'true';
    if (startDate) {
      query.createdAt = { $gte: new Date(startDate) };
    }
    if (endDate) {
      query.createdAt = { ...query.createdAt, $lte: new Date(endDate) };
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit))
        .populate('from', 'firstName lastName email avatar')
        .lean(),
      Notification.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      notifications,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    logger.error('Erreur getNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications',
      error: error.message
    });
  }
};

/**
 * Obtenir les notifications non lues
 */
export const getUnreadNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 50 } = req.query;

    const notifications = await Notification.find({
      to: userId,
      read: false,
      isDeleted: false,
      expiresAt: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('from', 'firstName lastName email avatar')
      .lean();

    const unreadCount = await Notification.countDocuments({
      to: userId,
      read: false,
      isDeleted: false
    });

    res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    logger.error('Erreur getUnreadNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications non lues',
      error: error.message
    });
  }
};

/**
 * Créer une notification
 */
export const createNotification = async (req, res) => {
  try {
    const { to, title, body, type, link, priority = 'normal', expiresAt } = req.body;
    const from = req.user._id;

    // Vérifier si l'utilisateur existe
    const userExists = await User.findById(to);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur destinataire non trouvé'
      });
    }

    const notification = await Notification.create({
      to,
      from,
      title,
      body,
      type: type || 'info',
      link,
      priority,
      expiresAt: expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
      read: false,
      createdAt: new Date()
    });

    // Populate la notification
    const populatedNotification = await Notification.findById(notification._id)
      .populate('from', 'firstName lastName email avatar')
      .lean();

    // Envoyer en temps réel via WebSocket
    const io = getIO();
    const sent = sendToUser(to, 'notification:new', populatedNotification);
    
    if (!sent) {
      // Si l'utilisateur n'est pas en ligne, la notification est sauvegardée en base
      logger.info(`Notification sauvegardée pour l'utilisateur hors ligne: ${to}`);
    }

    res.status(201).json({
      success: true,
      notification: populatedNotification,
      delivered: sent
    });
  } catch (error) {
    logger.error('Erreur createNotification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la notification',
      error: error.message
    });
  }
};

/**
 * Marquer une notification comme lue
 */
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const notification = await Notification.findOne({
      _id: id,
      to: userId,
      isDeleted: false
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    notification.read = true;
    notification.readAt = new Date();
    await notification.save();

    // Émettre via WebSocket
    const io = getIO();
    sendToUser(userId, 'notification:updated', {
      notificationId: id,
      read: true
    });

    res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    logger.error('Erreur markAsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage de la notification',
      error: error.message
    });
  }
};

/**
 * Marquer toutes les notifications comme lues
 */
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;

    const result = await Notification.updateMany(
      {
        to: userId,
        read: false,
        isDeleted: false
      },
      {
        read: true,
        readAt: new Date()
      }
    );

    // Émettre via WebSocket
    const io = getIO();
    sendToUser(userId, 'notification:updated', {
      allRead: true
    });

    res.status(200).json({
      success: true,
      updatedCount: result.modifiedCount
    });
  } catch (error) {
    logger.error('Erreur markAllAsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage des notifications',
      error: error.message
    });
  }
};

/**
 * Supprimer une notification (soft delete)
 */
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const notification = await Notification.findOne({
      _id: id,
      to: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    notification.isDeleted = true;
    notification.deletedAt = new Date();
    await notification.save();

    // Émettre via WebSocket
    const io = getIO();
    sendToUser(userId, 'notification:deleted', {
      notificationId: id
    });

    res.status(200).json({
      success: true,
      message: 'Notification supprimée'
    });
  } catch (error) {
    logger.error('Erreur deleteNotification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la notification',
      error: error.message
    });
  }
};

/**
 * Obtenir les statistiques des notifications
 */
export const getNotificationStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [total, unread, byType] = await Promise.all([
      Notification.countDocuments({
        to: userId,
        isDeleted: false
      }),
      Notification.countDocuments({
        to: userId,
        read: false,
        isDeleted: false
      }),
      Notification.aggregate([
        {
          $match: {
            to: userId,
            isDeleted: false
          }
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: 1 },
            unread: {
              $sum: {
                $cond: [{ $eq: ['$read', false] }, 1, 0]
              }
            }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      stats: {
        total,
        unread,
        byType: byType.reduce((acc, item) => {
          acc[item._id] = {
            total: item.total,
            unread: item.unread
          };
          return acc;
        }, {})
      }
    });
  } catch (error) {
    logger.error('Erreur getNotificationStats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};
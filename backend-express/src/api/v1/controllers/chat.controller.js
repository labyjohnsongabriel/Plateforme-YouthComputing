// src/api/v1/controllers/chat.controller.js
import ChatMessage from '../models/ChatMessage.model.js';
import User from '../models/User.model.js';
import { getIO, sendToUser } from '../../../socket/index.js';
import logger from '../utils/logger.js';

/**
 * Obtenir les messages d'une conversation
 */
export const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;
    const { limit = 50, before } = req.query;

    // Vérifier que l'utilisateur existe
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const query = {
      $or: [
        { from: currentUserId, to: userId },
        { from: userId, to: currentUserId }
      ],
      isDeleted: false,
      deletedFor: { $ne: currentUserId }
    };

    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await ChatMessage.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('from', 'firstName lastName email avatar onlineStatus')
      .populate('to', 'firstName lastName email avatar onlineStatus')
      .lean();

    // Marquer les messages comme lus
    await ChatMessage.updateMany(
      {
        from: userId,
        to: currentUserId,
        status: { $in: ['sent', 'delivered'] }
      },
      {
        status: 'read',
        readAt: new Date()
      }
    );

    res.status(200).json({
      success: true,
      messages: messages.reverse(),
      total: messages.length
    });
  } catch (error) {
    logger.error('Erreur getConversation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages',
      error: error.message
    });
  }
};

/**
 * Envoyer un message
 */
export const sendMessage = async (req, res) => {
  try {
    const { to, message, type = 'text', file } = req.body;
    const from = req.user._id;

    // Vérifier que le destinataire existe
    const userExists = await User.findById(to);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur destinataire non trouvé'
      });
    }

    // Créer le message
    const chatMessage = await ChatMessage.create({
      from,
      to,
      message,
      type,
      file,
      status: 'sent',
      timestamp: new Date()
    });

    // Populate le message
    const populatedMessage = await ChatMessage.findById(chatMessage._id)
      .populate('from', 'firstName lastName email avatar onlineStatus')
      .populate('to', 'firstName lastName email avatar onlineStatus')
      .lean();

    // Envoyer en temps réel via WebSocket
    const io = getIO();
    const sent = sendToUser(to, 'chat:received', populatedMessage);
    
    if (sent) {
      // Marquer comme délivré
      await ChatMessage.findByIdAndUpdate(chatMessage._id, {
        status: 'delivered',
        deliveredAt: new Date()
      });
    }

    res.status(201).json({
      success: true,
      message: populatedMessage,
      delivered: sent
    });
  } catch (error) {
    logger.error('Erreur sendMessage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi du message',
      error: error.message
    });
  }
};

/**
 * Marquer un message comme lu
 */
export const markMessageAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await ChatMessage.findOne({
      _id: id,
      to: userId
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    message.status = 'read';
    message.readAt = new Date();
    await message.save();

    // Notifier l'expéditeur
    const io = getIO();
    sendToUser(message.from, 'chat:read', {
      messageId: id,
      userId: userId
    });

    res.status(200).json({
      success: true,
      message: 'Message marqué comme lu'
    });
  } catch (error) {
    logger.error('Erreur markMessageAsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage du message',
      error: error.message
    });
  }
};

/**
 * Supprimer un message (pour l'utilisateur)
 */
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await ChatMessage.findOne({
      _id: id,
      $or: [{ from: userId }, { to: userId }]
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    // Soft delete pour l'utilisateur
    if (!message.deletedFor) {
      message.deletedFor = [];
    }
    if (!message.deletedFor.includes(userId)) {
      message.deletedFor.push(userId);
    }
    await message.save();

    // Si les deux ont supprimé, supprimer définitivement
    if (message.deletedFor.length >= 2) {
      await ChatMessage.findByIdAndUpdate(id, { isDeleted: true });
    }

    // Notifier l'autre utilisateur
    const otherUserId = message.from.toString() === userId.toString() 
      ? message.to 
      : message.from;
    
    const io = getIO();
    sendToUser(otherUserId, 'chat:deleted', {
      messageId: id,
      userId: userId
    });

    res.status(200).json({
      success: true,
      message: 'Message supprimé'
    });
  } catch (error) {
    logger.error('Erreur deleteMessage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du message',
      error: error.message
    });
  }
};

/**
 * Obtenir les conversations récentes
 */
export const getRecentConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20 } = req.query;

    const conversations = await ChatMessage.getRecentConversations(
      userId,
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    logger.error('Erreur getRecentConversations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des conversations',
      error: error.message
    });
  }
};

/**
 * Obtenir les messages non lus
 */
export const getUnreadMessages = async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await ChatMessage.find({
      to: userId,
      status: { $in: ['sent', 'delivered'] },
      isDeleted: false,
      deletedFor: { $ne: userId }
    })
      .populate('from', 'firstName lastName email avatar onlineStatus')
      .lean();

    const unreadCount = messages.length;

    res.status(200).json({
      success: true,
      messages,
      unreadCount
    });
  } catch (error) {
    logger.error('Erreur getUnreadMessages:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages non lus',
      error: error.message
    });
  }
};

/**
 * Marquer tous les messages d'un utilisateur comme lus
 */
export const markAllMessagesAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const result = await ChatMessage.updateMany(
      {
        from: userId,
        to: currentUserId,
        status: { $in: ['sent', 'delivered'] }
      },
      {
        status: 'read',
        readAt: new Date()
      }
    );

    // Notifier l'expéditeur
    const io = getIO();
    sendToUser(userId, 'chat:readAll', {
      userId: currentUserId
    });

    res.status(200).json({
      success: true,
      updatedCount: result.modifiedCount
    });
  } catch (error) {
    logger.error('Erreur markAllMessagesAsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage des messages',
      error: error.message
    });
  }
};
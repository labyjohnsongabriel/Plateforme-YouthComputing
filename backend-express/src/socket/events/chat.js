import ChatMessage from '../../api/v1/models/ChatMessage.model.js';
import logger from '../../api/v1/utils/logger.js';

export const handleChatEvents = (namespace, socket) => {
  const userId = socket.userId;

  // Envoyer un message
  socket.on('chat:message', async (data) => {
    const { to, message, type = 'text', file } = data;

    try {
      const chatMessage = await ChatMessage.create({
        from: userId,
        to,
        message,
        type,
        file,
        status: 'sent',
        timestamp: new Date()
      });

      const populated = await ChatMessage.findById(chatMessage._id)
        .populate('from', 'firstName lastName email avatar onlineStatus')
        .populate('to', 'firstName lastName email avatar onlineStatus')
        .lean();

      // À l'expéditeur
      socket.emit('chat:sent', populated);

      // Au destinataire si en ligne
      if (socket.isUserOnline(to)) {
        socket.sendToUser(to, 'chat:received', populated);
        await ChatMessage.findByIdAndUpdate(chatMessage._id, {
          status: 'delivered',
          deliveredAt: new Date()
        });
      }

    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });

  // Message de groupe
  socket.on('chat:group', async (data) => {
    const { room, message, type = 'text' } = data;

    if (socket.rooms.has(room)) {
      const chatMessage = {
        from: userId,
        message,
        type,
        timestamp: new Date(),
        room
      };

      socket.emitToRoom(room, 'chat:group', chatMessage);

      // Sauvegarder en base
      await ChatMessage.create({
        from: userId,
        to: room,
        message,
        type,
        room: true,
        timestamp: new Date()
      });
    }
  });

  // Indicateur de frappe
  socket.on('chat:typing', (data) => {
    const { to, isTyping } = data;

    if (socket.isUserOnline(to)) {
      socket.sendToUser(to, 'presence:typing', {
        from: userId,
        isTyping
      });
    }
  });

  // Accusé de lecture
  socket.on('chat:read', async (data) => {
    const { messageId } = data;

    try {
      const message = await ChatMessage.findByIdAndUpdate(
        messageId,
        { status: 'read', readAt: new Date() },
        { new: true }
      ).select('from').lean();

      if (message && socket.isUserOnline(message.from)) {
        socket.sendToUser(message.from, 'chat:read', {
          messageId,
          userId: socket.userId
        });
      }
    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });

  // Historique des messages
  socket.on('chat:history', async (data) => {
    const { to, limit = 50, before } = data;

    try {
      const messages = await ChatMessage.getConversation(userId, to, limit, before);
      socket.emit('chat:history', messages);
    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });

  // Supprimer un message
  socket.on('chat:delete', async (data) => {
    const { messageId } = data;

    try {
      const message = await ChatMessage.findOne({
        _id: messageId,
        from: userId
      });

      if (message) {
        await ChatMessage.findByIdAndUpdate(messageId, { isDeleted: true });
        socket.emit('chat:deleted', { messageId });
        
        if (socket.isUserOnline(message.to)) {
          socket.sendToUser(message.to, 'chat:deleted', { messageId });
        }
      }
    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });

  // Obtenir les conversations récentes
  socket.on('chat:conversations', async () => {
    try {
      const conversations = await ChatMessage.getRecentConversations(userId);
      socket.emit('chat:conversations', conversations);
    } catch (error) {
      socket.emit('chat:error', { message: error.message });
    }
  });
};
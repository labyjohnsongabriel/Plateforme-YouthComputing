import Formation from '../../api/v1/models/Formation.model.js';
import FormationSession from '../../api/v1/models/FormationSession.model.js';
import logger from '../../api/v1/utils/logger.js';

export const handleFormationEvents = (namespace, socket) => {
  const userId = socket.userId;

  // Rejoindre une formation
  socket.on('formation:join', async (formationId) => {
    try {
      socket.join(`formation:${formationId}`);
      
      // Ajouter le participant
      await Formation.findByIdAndUpdate(formationId, {
        $addToSet: {
          'participants': {
            user: userId,
            joinedAt: new Date(),
            lastActive: new Date(),
            isActive: true
          }
        }
      });

      // Mettre à jour la session live
      const session = await FormationSession.findOne({
        formationId,
        status: 'live'
      });

      if (session) {
        await FormationSession.findByIdAndUpdate(session._id, {
          $addToSet: {
            'participants': {
              user: userId,
              joinedAt: new Date(),
              lastActive: new Date(),
              isPresent: true
            }
          }
        });
      }

      socket.emit('formation:joined', { formationId });
      socket.emitToRoom(`formation:${formationId}`, 'formation:participant', {
        userId,
        status: 'joined',
        user: socket.user
      });
    } catch (error) {
      socket.emit('formation:error', { message: error.message });
    }
  });

  // Quitter une formation
  socket.on('formation:leave', async (formationId) => {
    try {
      socket.leave(`formation:${formationId}`);

      await Formation.findByIdAndUpdate(formationId, {
        $pull: {
          'participants': { user: userId }
        }
      });

      socket.emit('formation:left', { formationId });
      socket.emitToRoom(`formation:${formationId}`, 'formation:participant', {
        userId,
        status: 'left'
      });
    } catch (error) {
      socket.emit('formation:error', { message: error.message });
    }
  });

  // Progression
  socket.on('formation:progress', async (data) => {
    const { formationId, progress, chapter } = data;

    try {
      await Formation.findOneAndUpdate(
        { _id: formationId, 'participants.user': userId },
        {
          $set: {
            'participants.$.progress': progress,
            'participants.$.lastActive': new Date()
          }
        }
      );

      socket.emitToRoom(`formation:${formationId}`, 'formation:progress', {
        userId,
        progress,
        chapter,
        timestamp: new Date()
      });
    } catch (error) {
      socket.emit('formation:error', { message: error.message });
    }
  });

  // Poser une question
  socket.on('formation:question', (data) => {
    const { formationId, question } = data;

    socket.emitToRoom(`formation:${formationId}`, 'formation:question', {
      userId,
      user: socket.user,
      question,
      timestamp: new Date()
    });
  });

  // Répondre à une question
  socket.on('formation:answer', (data) => {
    const { formationId, questionId, answer } = data;

    socket.emitToRoom(`formation:${formationId}`, 'formation:answer', {
      userId,
      questionId,
      answer,
      timestamp: new Date()
    });
  });
};
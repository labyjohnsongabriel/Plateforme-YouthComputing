import Project from '../../api/v1/models/Project.model.js';
import logger from '../../api/v1/utils/logger.js';

export const handleProjectEvents = (namespace, socket) => {
  const userId = socket.userId;

  // Rejoindre un projet
  socket.on('project:join', async (projectId) => {
    try {
      socket.join(`project:${projectId}`);

      await Project.findByIdAndUpdate(projectId, {
        $addToSet: {
          'collaboration.activeUsers': {
            user: userId,
            connectedAt: new Date(),
            lastActive: new Date()
          }
        }
      });

      socket.emit('project:joined', { projectId });
      socket.emitToRoom(`project:${projectId}`, 'project:collaborator', {
        userId,
        status: 'joined',
        user: socket.user
      });
    } catch (error) {
      socket.emit('project:error', { message: error.message });
    }
  });

  // Quitter un projet
  socket.on('project:leave', async (projectId) => {
    try {
      socket.leave(`project:${projectId}`);

      await Project.findByIdAndUpdate(projectId, {
        $pull: {
          'collaboration.activeUsers': { user: userId }
        }
      });

      socket.emit('project:left', { projectId });
      socket.emitToRoom(`project:${projectId}`, 'project:collaborator', {
        userId,
        status: 'left'
      });
    } catch (error) {
      socket.emit('project:error', { message: error.message });
    }
  });

  // Mise à jour du contenu
  socket.on('project:update', async (data) => {
    const { projectId, content, type } = data;

    try {
      await Project.findByIdAndUpdate(projectId, {
        $push: {
          'collaboration.changes': {
            user: userId,
            type,
            content,
            timestamp: new Date()
          }
        }
      });

      socket.emitToRoom(`project:${projectId}`, 'project:sync', {
        userId,
        content,
        type,
        timestamp: new Date()
      });
    } catch (error) {
      socket.emit('project:error', { message: error.message });
    }
  });

  // Curseur de collaboration
  socket.on('project:cursor', (data) => {
    const { projectId, cursor } = data;

    socket.emitToRoom(`project:${projectId}`, 'project:cursor', {
      userId,
      cursor,
      user: socket.user
    });
  });

  // Ajouter un commentaire
  socket.on('project:comment', async (data) => {
    const { projectId, content, parentId } = data;

    try {
      const project = await Project.findById(projectId);
      
      if (parentId) {
        // Réponse à un commentaire
        const comment = project.comments.id(parentId);
        if (comment) {
          comment.replies.push({
            user: userId,
            content,
            createdAt: new Date()
          });
        }
      } else {
        // Nouveau commentaire
        project.comments.push({
          user: userId,
          content,
          createdAt: new Date()
        });
      }

      await project.save();
      socket.emitToRoom(`project:${projectId}`, 'project:comment', {
        userId,
        content,
        parentId,
        timestamp: new Date()
      });
    } catch (error) {
      socket.emit('project:error', { message: error.message });
    }
  });

  // Like un projet
  socket.on('project:like', async (projectId) => {
    try {
      const project = await Project.findById(projectId);
      await project.like(userId);
      
      socket.emitToRoom(`project:${projectId}`, 'project:liked', {
        userId,
        likes: project.stats.likes
      });
    } catch (error) {
      socket.emit('project:error', { message: error.message });
    }
  });
};
// services/chat.service.ts
import api from './http/api';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  onlineStatus?: 'online' | 'offline' | 'busy' | 'away';
}

export interface ChatMessage {
  _id: string;
  from: User;
  to: User;
  message: string;
  type: 'text' | 'image' | 'file' | 'video' | 'audio';
  file?: {
    url: string;
    name: string;
    size: number;
    mimeType: string;
  };
  status: 'sent' | 'delivered' | 'read' | 'failed';
  readAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  user: User;
  lastMessage: ChatMessage;
  lastMessageAt: string;
  unreadCount: number;
}

class ChatService {
  // Obtenir les conversations récentes
  async getConversations(limit = 20): Promise<Conversation[]> {
    const response = await api.get('/chat/conversations', { params: { limit } });
    return response.data.conversations;
  }

  // Obtenir les messages d'une conversation
  async getConversation(
    userId: string,
    page = 1,
    before?: string,
    limit = 50
  ): Promise<ChatMessage[]> {
    const params: any = { limit, page };
    if (before) params.before = before;
    
    const response = await api.get(`/chat/${userId}`, { params });
    return response.data.messages;
  }

  // Envoyer un message
  async sendMessage(to: string, message: string, type = 'text'): Promise<ChatMessage> {
    const response = await api.post('/chat', { to, message, type });
    return response.data.message;
  }

  // Marquer un message comme lu
  async markAsRead(messageId: string): Promise<void> {
    await api.patch(`/chat/${messageId}/read`);
  }

  // Marquer tous les messages d'un utilisateur comme lus
  async markAllAsRead(userId: string): Promise<void> {
    await api.patch(`/chat/${userId}/read-all`);
  }

  // Supprimer un message
  async deleteMessage(messageId: string): Promise<void> {
    await api.delete(`/chat/${messageId}`);
  }

  // Obtenir les messages non lus
  async getUnreadMessages(): Promise<ChatMessage[]> {
    const response = await api.get('/chat/unread');
    return response.data.messages;
  }
}

export const chatService = new ChatService();
export default chatService;
// src/services/notification.service.ts
import api from './http/api';

export interface Notification {
  id: string;
  to: string;
  from: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
  title: string;
  body: string;
  type: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  link?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
  expiresAt?: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<string, { total: number; unread: number }>;
}

class NotificationService {
  // Récupérer les notifications avec pagination
  async getNotifications(params?: {
    limit?: number;
    page?: number;
    type?: string;
    read?: boolean;
  }): Promise<{ notifications: Notification[]; total: number; totalPages: number }> {
    const response = await api.get('/notifications', { params });
    return response.data;
  }

  // Récupérer les notifications non lues
  async getUnreadNotifications(limit = 50): Promise<{ notifications: Notification[]; unreadCount: number }> {
    const response = await api.get('/notifications/unread', { params: { limit } });
    return response.data;
  }

  // Marquer une notification comme lue
  async markAsRead(notificationId: string): Promise<void> {
    await api.patch(`/notifications/${notificationId}/read`);
  }

  // Marquer toutes les notifications comme lues
  async markAllAsRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  }

  // Supprimer une notification
  async deleteNotification(notificationId: string): Promise<void> {
    await api.delete(`/notifications/${notificationId}`);
  }

  // Créer une notification
  async sendNotification(data: {
    to: string;
    title: string;
    body: string;
    type?: string;
    link?: string;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
  }): Promise<Notification> {
    const response = await api.post('/notifications', data);
    return response.data;
  }

  // Obtenir les statistiques
  async getStats(): Promise<NotificationStats> {
    const response = await api.get('/notifications/stats');
    return response.data;
  }
}

export const notificationService = new NotificationService();
export default notificationService;
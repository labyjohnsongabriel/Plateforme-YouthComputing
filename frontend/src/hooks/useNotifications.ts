// src/hooks/useNotifications.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { notificationService, Notification } from '@/services/notification.service';
import { useSocket } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  hasMore: boolean;
  total: number;
}

export const useNotifications = (limit = 20): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const { user, isAuthenticated } = useAuth();
  const { 
    socket, 
    isConnected, 
    markNotificationRead, 
    markAllNotificationsRead,
    deleteNotification: deleteSocketNotification 
  } = useSocket();

  // Charger les notifications
  const loadNotifications = useCallback(async (reset = false) => {
    if (!isAuthenticated || !user) return;
    
    try {
      setIsLoading(true);
      const currentPage = reset ? 1 : page;
      
      const result = await notificationService.getNotifications({
        limit,
        page: currentPage,
      });

      if (reset) {
        setNotifications(result.notifications);
        setPage(1);
      } else {
        setNotifications(prev => [...prev, ...result.notifications]);
        setPage(currentPage + 1);
      }

      setTotal(result.total);
      setHasMore(result.totalPages > currentPage);
      
      // Compter les non lues
      const unread = result.notifications.filter((n: Notification) => !n.read).length;
      setUnreadCount(unread);
      
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des notifications');
      console.error('loadNotifications error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user, limit, page]);

  // Marquer comme lue
  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      markNotificationRead(id);
      
      setNotifications(prev =>
        prev.map(n =>
          n.id === id ? { ...n, read: true, readAt: new Date().toISOString() } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      
    } catch (err: any) {
      setError(err.message || 'Erreur lors du marquage de la notification');
      toast.error('Erreur lors du marquage de la notification');
    }
  }, [markNotificationRead]);

  // Marquer toutes comme lues
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      markAllNotificationsRead();
      
      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
      
      toast.success('✅ Toutes les notifications ont été marquées comme lues');
      
    } catch (err: any) {
      setError(err.message || 'Erreur lors du marquage des notifications');
      toast.error('Erreur lors du marquage des notifications');
    }
  }, [markAllNotificationsRead]);

  // Supprimer une notification
  const deleteNotification = useCallback(async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      deleteSocketNotification(id);
      
      const deleted = notifications.find(n => n.id === id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (deleted && !deleted.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      toast.success('Notification supprimée');
      
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la suppression de la notification');
      toast.error('Erreur lors de la suppression');
    }
  }, [notifications, deleteSocketNotification]);

  // Écouter les événements WebSocket
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Nouvelle notification
    const handleNewNotification = (event: CustomEvent) => {
      const notification = event.detail;
      setNotifications(prev => [notification, ...prev]);
      setTotal(prev => prev + 1);
      if (!notification.read) {
        setUnreadCount(prev => prev + 1);
      }
    };

    // Notification mise à jour
    const handleNotificationUpdated = (event: CustomEvent) => {
      const { notificationId, read } = event.detail;
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId
            ? { ...n, read, readAt: read ? new Date().toISOString() : undefined }
            : n
        )
      );
      if (read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    };

    // Notification supprimée
    const handleNotificationDeleted = (event: CustomEvent) => {
      const { notificationId } = event.detail;
      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      setTotal(prev => Math.max(0, prev - 1));
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    };

    // État initial des notifications
    const handleStateNotifications = (event: CustomEvent) => {
      const data = event.detail;
      if (Array.isArray(data)) {
        setNotifications(data);
        setUnreadCount(data.filter((n: Notification) => !n.read).length);
      }
    };

    // Ajouter les écouteurs
    window.addEventListener('new-notification', handleNewNotification as EventListener);
    window.addEventListener('notification-updated', handleNotificationUpdated as EventListener);
    window.addEventListener('notification-deleted', handleNotificationDeleted as EventListener);
    window.addEventListener('state-notifications', handleStateNotifications as EventListener);

    return () => {
      window.removeEventListener('new-notification', handleNewNotification as EventListener);
      window.removeEventListener('notification-updated', handleNotificationUpdated as EventListener);
      window.removeEventListener('notification-deleted', handleNotificationDeleted as EventListener);
      window.removeEventListener('state-notifications', handleStateNotifications as EventListener);
    };
  }, [socket, isConnected, notifications]);

  // Charger initialement
  useEffect(() => {
    if (isAuthenticated && user) {
      loadNotifications(true);
    }
  }, [isAuthenticated, user]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: () => loadNotifications(true),
    loadMore: () => loadNotifications(false),
    hasMore,
    total,
  };
};
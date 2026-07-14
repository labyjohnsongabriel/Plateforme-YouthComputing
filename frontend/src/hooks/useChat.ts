// hooks/useChat.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContext';
import { chatService, ChatMessage, Conversation } from '@/services/chat.service';
import toast from 'react-hot-toast';

interface UseChatReturn {
  messages: ChatMessage[];
  conversations: Conversation[];
  unreadCount: number;
  isLoading: boolean;
  isTyping: boolean;
  sendMessage: (to: string, message: string, type?: string) => Promise<void>;
  markAsRead: (messageId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  loadMore: () => Promise<void>;
  setTyping: (to: string, isTyping: boolean) => void;
  loadConversation: (userId: string) => Promise<void>;
  refreshConversations: () => Promise<void>;
  hasMore: boolean;
}

export const useChat = (otherUserId?: string): UseChatReturn => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const { user, isAuthenticated } = useAuth();
  const { socket, isConnected, sendChatMessage } = useSocket();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Charger les conversations
  const loadConversations = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const data = await chatService.getConversations();
      setConversations(data);
      
      // Compter les messages non lus
      const unread = data.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);
      setUnreadCount(unread);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des conversations');
    }
  }, [isAuthenticated]);

  // Charger une conversation spécifique
  const loadConversation = useCallback(async (userId: string) => {
    if (!isAuthenticated) return;

    try {
      setIsLoading(true);
      const data = await chatService.getConversation(userId);
      setMessages(data);
      setHasMore(data.length >= 20);
      setPage(2);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des messages');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Charger plus de messages
  const loadMore = useCallback(async () => {
    if (!isAuthenticated || !otherUserId || !hasMore) return;

    try {
      const before = messages.length > 0 ? messages[0].createdAt : undefined;
      const data = await chatService.getConversation(otherUserId, page, before);
      
      if (data.length === 0) {
        setHasMore(false);
      } else {
        setMessages(prev => [...data, ...prev]);
        setPage(prev => prev + 1);
      }
    } catch (error: any) {
      toast.error('Erreur lors du chargement des messages');
    }
  }, [isAuthenticated, otherUserId, messages, page, hasMore]);

  // Envoyer un message
  const sendMessage = useCallback(async (to: string, message: string, type = 'text') => {
    if (!isAuthenticated || !message.trim()) return;

    try {
      const newMessage = await chatService.sendMessage(to, message, type);
      
      // Ajouter le message localement
      setMessages(prev => [...prev, newMessage]);
      
      // Mettre à jour les conversations
      setConversations(prev => {
        const existing = prev.find(c => c.user._id === to);
        if (existing) {
          existing.lastMessage = newMessage;
          existing.lastMessageAt = newMessage.createdAt;
          return [...prev];
        }
        return prev;
      });

    } catch (error: any) {
      toast.error('Erreur lors de l\'envoi du message');
    }
  }, [isAuthenticated]);

  // Marquer un message comme lu
  const markAsRead = useCallback(async (messageId: string) => {
    if (!isAuthenticated) return;

    try {
      await chatService.markAsRead(messageId);
      
      // Mettre à jour localement
      setMessages(prev =>
        prev.map(m =>
          m._id === messageId ? { ...m, status: 'read', readAt: new Date().toISOString() } : m
        )
      );
      
    } catch (error: any) {
      console.error('Erreur markAsRead:', error);
    }
  }, [isAuthenticated]);

  // Marquer tous les messages d'un utilisateur comme lus
  const markAllAsRead = useCallback(async (userId: string) => {
    if (!isAuthenticated) return;

    try {
      await chatService.markAllAsRead(userId);
      
      // Mettre à jour localement
      setMessages(prev =>
        prev.map(m =>
          m.from._id === userId || m.to._id === userId
            ? { ...m, status: 'read', readAt: new Date().toISOString() }
            : m
        )
      );
      
      // Mettre à jour les conversations
      setConversations(prev =>
        prev.map(c =>
          c.user._id === userId ? { ...c, unreadCount: 0 } : c
        )
      );
      
    } catch (error: any) {
      console.error('Erreur markAllAsRead:', error);
    }
  }, [isAuthenticated]);

  // Supprimer un message
  const deleteMessage = useCallback(async (messageId: string) => {
    if (!isAuthenticated) return;

    try {
      await chatService.deleteMessage(messageId);
      
      // Supprimer localement
      setMessages(prev => prev.filter(m => m._id !== messageId));
      
    } catch (error: any) {
      toast.error('Erreur lors de la suppression du message');
    }
  }, [isAuthenticated]);

  // Indicateur de frappe
  const setTyping = useCallback((to: string, typing: boolean) => {
    if (!isConnected || !socket) return;
    
    socket.emit('chat:typing', { to, isTyping: typing });
    
    if (typing) {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('chat:typing', { to, isTyping: false });
      }, 3000);
    }
  }, [isConnected, socket]);

  // Écouter les événements WebSocket
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Nouveau message reçu
    const handleNewMessage = (event: CustomEvent) => {
      const message = event.detail;
      
      // Ajouter le message
      setMessages(prev => [...prev, message]);
      
      // Mettre à jour les conversations
      setConversations(prev => {
        const existing = prev.find(c => c.user._id === message.from._id);
        if (existing) {
          existing.lastMessage = message;
          existing.lastMessageAt = message.createdAt;
          if (message.to._id === user?._id && message.status !== 'read') {
            existing.unreadCount = (existing.unreadCount || 0) + 1;
          }
          return [...prev];
        }
        return prev;
      });
      
      // Marquer comme lu automatiquement si dans la conversation
      if (otherUserId && message.from._id === otherUserId) {
        markAsRead(message._id);
      }
    };

    // Indicateur de frappe
    const handleTyping = (event: CustomEvent) => {
      const { from, isTyping: typing } = event.detail;
      if (from === otherUserId) {
        setIsTyping(typing);
      }
    };

    // Message lu
    const handleMessageRead = (event: CustomEvent) => {
      const { messageId } = event.detail;
      setMessages(prev =>
        prev.map(m =>
          m._id === messageId ? { ...m, status: 'read', readAt: new Date().toISOString() } : m
        )
      );
    };

    // Message supprimé
    const handleMessageDeleted = (event: CustomEvent) => {
      const { messageId } = event.detail;
      setMessages(prev => prev.filter(m => m._id !== messageId));
    };

    // Ajouter les écouteurs
    window.addEventListener('new-message', handleNewMessage as EventListener);
    window.addEventListener('presence-typing', handleTyping as EventListener);
    window.addEventListener('chat:read', handleMessageRead as EventListener);
    window.addEventListener('chat:deleted', handleMessageDeleted as EventListener);

    return () => {
      window.removeEventListener('new-message', handleNewMessage as EventListener);
      window.removeEventListener('presence-typing', handleTyping as EventListener);
      window.removeEventListener('chat:read', handleMessageRead as EventListener);
      window.removeEventListener('chat:deleted', handleMessageDeleted as EventListener);
    };
  }, [socket, isConnected, otherUserId, user, markAsRead]);

  // Charger les conversations au montage
  useEffect(() => {
    if (isAuthenticated) {
      loadConversations();
    }
  }, [isAuthenticated]);

  // Charger la conversation si un utilisateur est spécifié
  useEffect(() => {
    if (isAuthenticated && otherUserId) {
      loadConversation(otherUserId);
    }
  }, [isAuthenticated, otherUserId]);

  return {
    messages,
    conversations,
    unreadCount,
    isLoading,
    isTyping,
    sendMessage,
    markAsRead,
    markAllAsRead,
    deleteMessage,
    loadMore,
    setTyping,
    loadConversation,
    refreshConversations: loadConversations,
    hasMore,
  };
};
// src/contexts/SocketContext.tsx
'use client';

import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
    sendNotification: (data: NotificationData) => void;
    markNotificationRead: (notificationId: string) => void;
    markAllNotificationsRead: () => void;
    deleteNotification: (notificationId: string) => void;
    sendChatMessage: (data: ChatMessageData) => void;
    joinFormation: (formationId: string) => void;
    leaveFormation: (formationId: string) => void;
    joinProject: (projectId: string) => void;
    leaveProject: (projectId: string) => void;
    updatePresence: (status: 'online' | 'busy' | 'away' | 'offline') => void;
    syncRequest: (data: SyncData) => void;
}

interface NotificationData {
    to: string;
    title: string;
    body: string;
    type?: string;
    link?: string;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
}

interface ChatMessageData {
    to: string;
    message: string;
    type?: 'text' | 'image' | 'file';
    file?: any;
}

interface SyncData {
    type: string;
    lastSync: string;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

// ✅ CORRECTION : Utiliser le port 5002 au lieu de 5001
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 
                   process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 
                   'http://localhost:5002';

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user, isAuthenticated } = useAuth();
    const socketRef = useRef<Socket | null>(null);
    const reconnectAttempts = useRef(0);
    const maxReconnectAttempts = 10;

    const connectSocket = useCallback(() => {
        if (!isAuthenticated || !user) {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        if (socketRef.current?.connected) {
            return;
        }

        const token = localStorage.getItem('accessToken');
        if (!token) {
            console.warn('⚠️ Pas de token disponible pour la connexion Socket');
            return;
        }

        console.log('🔄 Connexion Socket à:', SOCKET_URL);

        const newSocket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: maxReconnectAttempts,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            timeout: 10000,
            autoConnect: true,
            path: '/socket.io',
            // ✅ Ajout pour mieux gérer les erreurs
            forceNew: true,
            multiplex: false,
        });

        socketRef.current = newSocket;
        setSocket(newSocket);

        newSocket.on('connect', () => {
            console.log('🔌 Socket connecté');
            setIsConnected(true);
            reconnectAttempts.current = 0;
            
            if (user) {
                newSocket.emit('presence:status', 'online');
            }
            
            toast.success('🔌 Connecté au serveur en temps réel', {
                icon: '🟢',
                duration: 2000,
            });
        });

        newSocket.on('disconnect', (reason) => {
            console.log(`🔌 Socket déconnecté: ${reason}`);
            setIsConnected(false);
            
            if (reason !== 'io client disconnect') {
                toast.error('⚠️ Connexion au serveur perdue, reconnexion...', {
                    duration: 3000,
                });
            }
        });

        newSocket.on('connect_error', (error) => {
            console.error('❌ Erreur de connexion Socket:', error);
            setIsConnected(false);
            reconnectAttempts.current += 1;

            if (reconnectAttempts.current >= maxReconnectAttempts) {
                toast.error('❌ Impossible de se connecter au serveur en temps réel', {
                    duration: 5000,
                });
            }
        });

        newSocket.on('reconnect', (attemptNumber) => {
            console.log(`🔄 Socket reconnecté après ${attemptNumber} tentatives`);
            setIsConnected(true);
            reconnectAttempts.current = 0;
            
            if (user) {
                newSocket.emit('presence:status', 'online');
            }
            
            toast.success('🔄 Reconnecté au serveur en temps réel', {
                icon: '🟢',
                duration: 2000,
            });
        });

        // Événements de notification
        newSocket.on('notification:new', (data) => {
            console.log('🔔 Nouvelle notification reçue:', data);
            toast.success(`🔔 ${data.title}: ${data.body}`, { duration: 5000 });
            window.dispatchEvent(new CustomEvent('new-notification', { detail: data }));
        });

        newSocket.on('notification:updated', (data) => {
            console.log('📬 Notification mise à jour:', data);
            window.dispatchEvent(new CustomEvent('notification-updated', { detail: data }));
        });

        newSocket.on('notification:deleted', (data) => {
            console.log('🗑️ Notification supprimée:', data);
            window.dispatchEvent(new CustomEvent('notification-deleted', { detail: data }));
        });

        // Événements de chat
        newSocket.on('chat:received', (data) => {
            console.log('💬 Nouveau message reçu:', data);
            if (data.from?.firstName) {
                toast.success(`💬 ${data.from.firstName}: ${data.message}`, { duration: 4000 });
            }
            window.dispatchEvent(new CustomEvent('new-message', { detail: data }));
        });

        newSocket.on('chat:sent', (data) => {
            console.log('💬 Message envoyé:', data);
            window.dispatchEvent(new CustomEvent('message-sent', { detail: data }));
        });

        // Événements de présence
        newSocket.on('presence:status', (data) => {
            console.log('👤 Changement de statut:', data);
            window.dispatchEvent(new CustomEvent('presence-update', { detail: data }));
        });

        newSocket.on('presence:online', (data) => {
            console.log('👥 Utilisateurs en ligne:', data);
            window.dispatchEvent(new CustomEvent('presence-online', { detail: data }));
        });

        // Événements de formation
        newSocket.on('formation:participant', (data) => {
            console.log('📚 Participant de formation:', data);
            if (data.status === 'joined') {
                toast.success(`${data.user?.firstName || 'Un utilisateur'} a rejoint la formation`, { duration: 3000 });
            }
            window.dispatchEvent(new CustomEvent('formation-participant', { detail: data }));
        });

        // Événements de projet
        newSocket.on('project:sync', (data) => {
            console.log('🔄 Synchronisation projet:', data);
            window.dispatchEvent(new CustomEvent('project-sync', { detail: data }));
        });

        // Événements admin
        newSocket.on('admin:broadcast', (data) => {
            console.log('📢 Broadcast admin:', data);
            toast.info(`📢 ${data.message}`, { duration: 10000 });
            window.dispatchEvent(new CustomEvent('admin-broadcast', { detail: data }));
        });

        // Événements système
        newSocket.on('kicked', (data) => {
            console.log('👢 Utilisateur expulsé:', data);
            toast.error(`⛔ ${data.reason || 'Vous avez été déconnecté'}`, { duration: 5000 });
            window.dispatchEvent(new CustomEvent('kicked', { detail: data }));
        });

        newSocket.on('stats:update', (data) => {
            console.log('📊 Mise à jour des stats:', data);
            window.dispatchEvent(new CustomEvent('stats-update', { detail: data }));
        });

        return () => {
            newSocket.disconnect();
            socketRef.current = null;
            setSocket(null);
            setIsConnected(false);
        };
    }, [user, isAuthenticated]);

    useEffect(() => {
        const cleanup = connectSocket();
        return () => {
            if (cleanup) cleanup();
        };
    }, [connectSocket]);

    // Méthodes d'émission
    const sendNotification = useCallback((data: NotificationData) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('notification:send', data);
        } else {
            console.warn('⚠️ Socket non connecté, impossible d\'envoyer la notification');
        }
    }, [isConnected]);

    const markNotificationRead = useCallback((notificationId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('notification:read', notificationId);
        }
    }, [isConnected]);

    const markAllNotificationsRead = useCallback(() => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('notification:readAll');
        }
    }, [isConnected]);

    const deleteNotification = useCallback((notificationId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('notification:delete', notificationId);
        }
    }, [isConnected]);

    const sendChatMessage = useCallback((data: ChatMessageData) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('chat:message', data);
        } else {
            console.warn('⚠️ Socket non connecté, impossible d\'envoyer le message');
        }
    }, [isConnected]);

    const joinFormation = useCallback((formationId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('formation:join', formationId);
        }
    }, [isConnected]);

    const leaveFormation = useCallback((formationId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('formation:leave', formationId);
        }
    }, [isConnected]);

    const joinProject = useCallback((projectId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('project:join', projectId);
        }
    }, [isConnected]);

    const leaveProject = useCallback((projectId: string) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('project:leave', projectId);
        }
    }, [isConnected]);

    const updatePresence = useCallback((status: 'online' | 'busy' | 'away' | 'offline') => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('presence:status', status);
        }
    }, [isConnected]);

    const syncRequest = useCallback((data: SyncData) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('sync:request', data);
        }
    }, [isConnected]);

    const value: SocketContextType = {
        socket,
        isConnected,
        sendNotification,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        sendChatMessage,
        joinFormation,
        leaveFormation,
        joinProject,
        leaveProject,
        updatePresence,
        syncRequest,
    };

    return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};
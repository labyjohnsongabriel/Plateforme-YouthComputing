// src/components/layout/Navbar/NotificationPanel.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Users,
  AlertCircle,
  TrendingUp,
  CheckCircle,
  Award,
  MessageSquare,
  Info,
  Clock,
  FileText,
  Shield,
  X,
  Check,
  Trash2
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useNotifications } from '../../../hooks/useNotifications';
import { useAuth } from '../../../contexts/AuthContext';

interface NotificationPanelProps {
  onClose: () => void;
}

const iconMap: Record<string, any> = {
  users: Users,
  alert: AlertCircle,
  trending: TrendingUp,
  check: CheckCircle,
  award: Award,
  message: MessageSquare,
  info: Info,
  clock: Clock,
  file: FileText,
  shield: Shield,
  admin: Shield,
  formation: BookOpen,
  project: TrendingUp,
  payment: CheckCircle,
  system: Info,
};

// Import manquant
import { BookOpen } from 'lucide-react';

export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loadMore,
    hasMore,
  } = useNotifications();

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await markAsRead(id);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteNotification(id);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const getIcon = (type: string) => {
    const Icon = iconMap[type] || Bell;
    return Icon;
  };

  const getColor = (type: string, priority: string = 'normal') => {
    if (priority === 'high' || priority === 'urgent') {
      return 'text-red-400 bg-red-500/10';
    }
    
    const colors: Record<string, string> = {
      admin: 'text-purple-400 bg-purple-500/10',
      formation: 'text-blue-400 bg-blue-500/10',
      project: 'text-emerald-400 bg-emerald-500/10',
      payment: 'text-green-400 bg-green-500/10',
      system: 'text-yellow-400 bg-yellow-500/10',
      message: 'text-indigo-400 bg-indigo-500/10',
      badge: 'text-amber-400 bg-amber-500/10',
    };
    
    return colors[type] || 'text-white/60 bg-white/5';
  };

  const formatTime = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours} h`;
    if (days < 7) return `Il y a ${days} j`;
    return new Date(date).toLocaleDateString('fr-FR');
  };

  if (isLoading) {
    return (
      <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-[#010B40] shadow-2xl shadow-black/40 overflow-hidden">
        <div className="px-4 py-8 text-center text-white/40">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#F13544] border-t-transparent" />
          <p className="mt-2 text-sm">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute right-0 mt-2 w-80 max-h-[500px] rounded-2xl border border-white/10 bg-[#010B40] shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0 px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#F13544]" />
          <span className="text-sm font-bold text-white">Notifications</span>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F13544] px-1.5 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-2 py-1 text-xs font-medium transition-colors rounded-lg text-white/40 hover:text-white hover:bg-white/5"
            >
              Tout lire
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 transition-colors rounded-lg text-white/40 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Liste des notifications */}
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <Bell className="w-8 h-8 mx-auto text-white/20" />
            <p className="mt-2 text-sm text-white/40">Aucune notification</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              const colorClass = getColor(notif.type, notif.priority);
              const isExpanded = expandedId === notif.id;

              return (
                <div
                  key={notif.id}
                  className={cn(
                    'group relative px-4 py-3 transition-all hover:bg-white/5 cursor-pointer',
                    !notif.read && 'bg-white/[0.03]'
                  )}
                  onClick={() => setExpandedId(isExpanded ? null : notif.id)}
                >
                  <div className="flex gap-3">
                    {/* Icône */}
                    <div className={cn('mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl', colorClass)}>
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Contenu */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn(
                          'text-xs font-semibold leading-snug',
                          !notif.read ? 'text-white' : 'text-white/60'
                        )}>
                          {notif.title}
                        </p>
                        {!notif.read && (
                          <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#F13544]" />
                        )}
                      </div>
                      
                      <p className={cn(
                        'mt-0.5 text-[11px] leading-snug',
                        isExpanded ? 'text-white/70' : 'text-white/40 line-clamp-2'
                      )}>
                        {notif.body}
                      </p>
                      
                      <div className="mt-1.5 flex items-center justify-between">
                        <p className="text-[10px] text-white/25">
                          {formatTime(notif.createdAt)}
                        </p>
                        <div className="flex items-center gap-1">
                          {!notif.read && (
                            <button
                              onClick={(e) => handleMarkAsRead(notif.id, e)}
                              className="p-1 transition-colors rounded-lg text-white/25 hover:text-white hover:bg-white/5"
                              title="Marquer comme lu"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDelete(notif.id, e)}
                            className="p-1 transition-colors rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Lien si présent */}
                      {notif.link && (
                        <Link
                          href={notif.link}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1.5 inline-block text-xs font-medium text-[#F13544] hover:text-[#F13544]/80 transition-colors"
                        >
                          Voir plus →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {hasMore && notifications.length > 0 && (
        <div className="border-t border-white/10 px-4 py-2.5 flex-shrink-0">
          <button
            onClick={loadMore}
            className="block w-full text-xs font-semibold text-center transition-colors text-white/40 hover:text-white/60"
          >
            Charger plus...
          </button>
        </div>
      )}

      <div className="border-t border-white/10 px-4 py-2.5 flex-shrink-0">
        <Link
          href={user?.role === 'admin' ? '/admin/notifications' : '/dashboard/notifications'}
          onClick={onClose}
          className="block text-center text-xs font-semibold text-[#F13544] hover:text-[#F13544]/80 transition-colors"
        >
          Voir toutes les notifications →
        </Link>
      </div>
    </div>
  );
}
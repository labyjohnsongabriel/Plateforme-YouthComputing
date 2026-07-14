// components/chat/ConversationList.tsx
'use client';

import { useChat } from '@/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { Search, MessageSquare, MoreVertical } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState } from 'react';

interface ConversationListProps {
  onSelectUser: (userId: string) => void;
  selectedUserId?: string;
}

export function ConversationList({ onSelectUser, selectedUserId }: ConversationListProps) {
  const { user } = useAuth();
  const { conversations, unreadCount, isLoading } = useChat();
  const [search, setSearch] = useState('');

  const filteredConversations = conversations.filter(conv =>
    conv.user.firstName.toLowerCase().includes(search.toLowerCase()) ||
    conv.user.lastName.toLowerCase().includes(search.toLowerCase()) ||
    conv.user.email.toLowerCase().includes(search.toLowerCase())
  );

  const formatTime = (date: string) => {
    const now = new Date();
    const msgDate = new Date(date);
    
    if (now.toDateString() === msgDate.toDateString()) {
      return format(msgDate, 'HH:mm');
    }
    
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (yesterday.toDateString() === msgDate.toDateString()) {
      return 'Hier';
    }
    
    return format(msgDate, 'dd/MM/yyyy');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#F13544] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#010B40] rounded-2xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">Messages</h2>
          {unreadCount > 0 && (
            <span className="text-xs bg-[#F13544] text-white px-2 py-0.5 rounded-full">
              {unreadCount} non lus
            </span>
          )}
        </div>
        
        <div className="relative">
          <Search className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une conversation..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-[#F13544] text-sm"
          />
        </div>
      </div>

      {/* Liste */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-4 text-white/40">
            <MessageSquare className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">Aucune conversation</p>
            <p className="text-xs">Commencez à discuter avec d'autres membres</p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isSelected = selectedUserId === conv.user._id;
            const lastMessage = conv.lastMessage;
            
            return (
              <button
                key={conv.user._id}
                onClick={() => onSelectUser(conv.user._id)}
                className={`w-full flex items-start gap-3 px-4 py-3 transition-colors ${
                  isSelected
                    ? 'bg-[#F13544]/10'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="relative flex-shrink-0">
                  {conv.user.avatar ? (
                    <Image
                      src={conv.user.avatar}
                      alt={`${conv.user.firstName} ${conv.user.lastName}`}
                      width={48}
                      height={48}
                      className="object-cover rounded-full"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#F13544] to-[#c01a28] flex items-center justify-center text-white font-bold text-sm">
                      {conv.user.firstName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  {conv.user.onlineStatus === 'online' && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#010B40] bg-emerald-400" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white truncate">
                      {conv.user.firstName} {conv.user.lastName}
                    </p>
                    {lastMessage && (
                      <span className="text-[10px] text-white/30 flex-shrink-0">
                        {formatTime(lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  
                  {lastMessage && (
                    <p className={`text-xs truncate ${
                      conv.unreadCount > 0 ? 'text-white' : 'text-white/40'
                    }`}>
                      {lastMessage.from._id === user?._id && 'Vous: '}
                      {lastMessage.message}
                    </p>
                  )}
                  
                  {conv.unreadCount > 0 && (
                    <span className="inline-block mt-1 text-[10px] bg-[#F13544] text-white px-2 py-0.5 rounded-full">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
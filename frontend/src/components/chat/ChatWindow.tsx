// components/chat/ChatWindow.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Send, Paperclip, Image, Smile, MoreVertical,
  Phone, Video, Info, Check, CheckCheck, Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import NextImage from 'next/image';

interface ChatWindowProps {
  userId: string;
  userName: string;
  userAvatar?: string;
  userOnline?: boolean;
  onClose?: () => void;
}

export function ChatWindow({ 
  userId, 
  userName, 
  userAvatar, 
  userOnline = false,
  onClose 
}: ChatWindowProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();
  
  const {
    messages,
    isLoading,
    isTyping,
    sendMessage,
    markAsRead,
    deleteMessage,
    loadMore,
    hasMore,
    setTyping
  } = useChat(userId);

  // Scroll vers le bas
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Marquer les messages comme lus quand la fenêtre s'ouvre
  useEffect(() => {
    if (messages.length > 0) {
      const unreadMessages = messages.filter(
        m => m.from._id === userId && m.status !== 'read'
      );
      unreadMessages.forEach(m => markAsRead(m._id));
    }
  }, [messages, userId]);

  const handleSend = async () => {
    if (!message.trim() || isSending) return;

    try {
      setIsSending(true);
      await sendMessage(userId, message.trim());
      setMessage('');
      
      // Réinitialiser l'indicateur de frappe
      setTyping(userId, false);
      
    } catch (error) {
      console.error('Erreur envoi:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTyping = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    setTyping(userId, true);
  };

  const formatTime = (date: string) => {
    return format(new Date(date), 'HH:mm');
  };

  const formatDate = (date: string) => {
    const now = new Date();
    const msgDate = new Date(date);
    
    if (now.toDateString() === msgDate.toDateString()) {
      return 'Aujourd\'hui';
    }
    
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (yesterday.toDateString() === msgDate.toDateString()) {
      return 'Hier';
    }
    
    return format(msgDate, 'dd MMMM yyyy', { locale: fr });
  };

  const getMessageStatus = (message: ChatMessage) => {
    if (message.from._id === user?._id) {
      switch (message.status) {
        case 'sent':
          return <Clock className="w-3 h-3 text-white/40" />;
        case 'delivered':
          return <Check className="w-3 h-3 text-white/60" />;
        case 'read':
          return <CheckCheck className="w-3 h-3 text-blue-400" />;
        default:
          return null;
      }
    }
    return null;
  };

  return (
    <div className="flex flex-col h-full bg-[#010B40] rounded-2xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-3">
          <div className="relative">
            {userAvatar ? (
              <Image
                src={userAvatar}
                alt={userName}
                width={40}
                height={40}
                className="object-cover rounded-full"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#F13544] to-[#c01a28] flex items-center justify-center text-white font-bold">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            {userOnline && (
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#010B40] bg-emerald-400" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{userName}</h3>
            <p className="text-xs text-white/40">
              {userOnline ? 'En ligne' : 'Hors ligne'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
            <Phone className="w-4 h-4" />
          </button>
          <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
            <Video className="w-4 h-4" />
          </button>
          <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
            <Info className="w-4 h-4" />
          </button>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#F13544] border-t-transparent" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/40">
            <MessageSquare className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">Aucun message</p>
            <p className="text-xs">Commencez la conversation !</p>
          </div>
        ) : (
          <>
            {hasMore && (
              <button
                onClick={loadMore}
                className="w-full py-2 text-xs transition-colors text-white/40 hover:text-white/60"
              >
                Charger plus...
              </button>
            )}
            
            {messages.map((msg, index) => {
              const showDate = index === 0 || 
                new Date(msg.createdAt).toDateString() !== 
                new Date(messages[index - 1]?.createdAt).toDateString();
              
              const isOwn = msg.from._id === user?._id;

              return (
                <div key={msg._id}>
                  {showDate && (
                    <div className="flex items-center justify-center my-4">
                      <span className="px-3 py-1 text-xs rounded-full text-white/20 bg-white/5">
                        {formatDate(msg.createdAt)}
                      </span>
                    </div>
                  )}
                  
                  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                      <div className={`relative p-3 rounded-2xl ${
                        isOwn
                          ? 'bg-[#F13544] text-white'
                          : 'bg-white/10 text-white'
                      }`}>
                        {msg.type === 'image' && msg.file?.url && (
                          <Image
                            src={msg.file.url}
                            alt="Image"
                            width={300}
                            height={200}
                            className="max-w-full rounded-lg"
                          />
                        )}
                        
                        {msg.type === 'text' && (
                          <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                        )}
                        
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <span className="text-[10px] opacity-60">
                            {formatTime(msg.createdAt)}
                          </span>
                          {getMessageStatus(msg)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {isTyping && (
              <div className="flex items-center gap-2 text-white/40">
                <div className="flex gap-1">
                  <span className="animate-bounce delay-0">●</span>
                  <span className="delay-150 animate-bounce">●</span>
                  <span className="delay-300 animate-bounce">●</span>
                </div>
                <span className="text-xs">{userName} écrit...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10 bg-white/5">
        <div className="flex items-end gap-2">
          <div className="flex items-center gap-1">
            <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
              <Image className="w-4 h-4" />
            </button>
            <button className="p-2 transition-colors rounded-lg hover:bg-white/5 text-white/40 hover:text-white">
              <Smile className="w-4 h-4" />
            </button>
          </div>
          
          <textarea
            ref={inputRef}
            value={message}
            onChange={handleTyping}
            onKeyDown={handleKeyDown}
            placeholder="Écrivez un message..."
            className="flex-1 min-h-[40px] max-h-[120px] px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 resize-none focus:outline-none focus:border-[#F13544] text-sm"
            rows={1}
          />
          
          <button
            onClick={handleSend}
            disabled={!message.trim() || isSending}
            className={`p-2.5 rounded-xl bg-[#F13544] text-white transition-all ${
              !message.trim() || isSending
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-[#F13544]/90 hover:shadow-lg hover:shadow-[#F13544]/25'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
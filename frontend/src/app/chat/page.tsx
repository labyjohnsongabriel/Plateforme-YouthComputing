// app/chat/page.tsx
'use client';

import { useState } from 'react';
import { ConversationList } from '@/components/chat/ConversationList';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { useAuth } from '@/contexts/AuthContext';
import { useChat } from '@/hooks/useChat';

export default function ChatPage() {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { conversations } = useChat();

  const selectedUser = selectedUserId
    ? conversations.find(c => c.user._id === selectedUserId)?.user
    : null;

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Connectez-vous pour accéder au chat</h2>
          <p className="mt-2 text-white/40">Vous devez être connecté pour discuter avec les autres membres</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen px-4 pt-20 pb-4">
      <div className="h-full mx-auto max-w-7xl">
        <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-3">
          {/* Liste des conversations */}
          <div className="h-full md:col-span-1">
            <ConversationList
              onSelectUser={setSelectedUserId}
              selectedUserId={selectedUserId || undefined}
            />
          </div>

          {/* Fenêtre de chat */}
          <div className="h-full md:col-span-2">
            {selectedUser ? (
              <ChatWindow
                userId={selectedUser._id}
                userName={`${selectedUser.firstName} ${selectedUser.lastName}`}
                userAvatar={selectedUser.avatar}
                userOnline={selectedUser.onlineStatus === 'online'}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full bg-[#010B40] rounded-2xl border border-white/10">
                <div className="p-8 text-center">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-white/20" />
                  <h3 className="text-lg font-semibold text-white">Sélectionnez une conversation</h3>
                  <p className="mt-2 text-sm text-white/40">
                    Choisissez un contact pour commencer à discuter
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
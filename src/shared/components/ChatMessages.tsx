import React from 'react';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { ChatMessage } from './ChatInterface';

interface ChatMessagesProps {
  messages: ChatMessage[];
  currentUserId?: string;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  currentUserId,
  messagesEndRef
}) => {
  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    if (messageDate.getTime() === today.getTime()) {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }
  };

  const getInitials = (email: string) => {
    return email?.split('@')[0]?.slice(0, 2)?.toUpperCase() || 'U';
  };

  const getUserDisplayName = (message: ChatMessage) => {
    return message.user_email?.split('@')[0] || message.user_id.slice(0, 8);
  };

  return (
    <ScrollArea className="flex-1 pr-3">
      <div className="space-y-4">
        {messages.map((message, index) => {
          const prevMessage = index > 0 ? messages[index - 1] : null;
          const isConsecutive = prevMessage?.user_id === message.user_id;
          const isOwn = message.user_id === currentUserId;
          
          return (
            <div key={message.id} className={`flex gap-3 ${isOwn ? 'justify-end' : ''}`}>
              {!isOwn && !isConsecutive && (
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className="text-xs">
                    {getInitials(message.user_email || message.user_id)}
                  </AvatarFallback>
                </Avatar>
              )}
              {!isOwn && isConsecutive && (
                <div className="w-8 flex-shrink-0" />
              )}
              
              <div className={`flex-1 min-w-0 max-w-xs ${isOwn ? 'text-right' : ''}`}>
                {!isConsecutive && (
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {getUserDisplayName(message)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatMessageTime(message.created_at)}
                    </span>
                  </div>
                )}
                
                <div className={`
                  inline-block px-3 py-2 rounded-lg text-sm
                  ${isOwn 
                    ? 'bg-primary text-primary-foreground ml-auto' 
                    : 'bg-muted'
                  }
                `}>
                  <p className="break-words whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
              
              {isOwn && !isConsecutive && (
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className="text-xs">
                    {getInitials(message.user_email || message.user_id)}
                  </AvatarFallback>
                </Avatar>
              )}
              {isOwn && isConsecutive && (
                <div className="w-8 flex-shrink-0" />
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
};

export default ChatMessages;
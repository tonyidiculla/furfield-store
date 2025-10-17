import React from 'react';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Hash, User, Lock } from 'lucide-react';
import { ChatChannel } from './ChatInterface';

interface ChatChannelListProps {
  channels: ChatChannel[];
  selectedChannel: string;
  onChannelSelect: (channelId: string) => void;
  currentUserId?: string;
}

const ChatChannelList: React.FC<ChatChannelListProps> = ({
  channels,
  selectedChannel,
  onChannelSelect,
  currentUserId
}) => {
  return (
    <ScrollArea className="h-full">
      <div className="space-y-1">
        {channels.map((channel) => {
          const isSelected = selectedChannel === channel.id;
          const isOwner = channel.created_by === currentUserId;
          
          return (
            <Button
              key={channel.id}
              variant={isSelected ? "default" : "ghost"}
              size="sm"
              onClick={() => onChannelSelect(channel.id)}
              className="w-full justify-start h-auto py-2 px-3"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {channel.is_private ? (
                  <Lock className="h-3 w-3 flex-shrink-0" />
                ) : (
                  <Hash className="h-3 w-3 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-xs font-medium truncate">
                    {channel.name}
                  </div>
                  {channel.description && (
                    <div className="text-xs text-muted-foreground truncate">
                      {channel.description}
                    </div>
                  )}
                </div>
                {isOwner && (
                  <User className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
                )}
              </div>
            </Button>
          );
        })}
      </div>
    </ScrollArea>
  );
};

export default ChatChannelList;
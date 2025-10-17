import React from 'react';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Circle } from 'lucide-react';

interface OnlineUsersProps {
  onlineUsers: string[];
  currentUserId?: string;
}

const OnlineUsers: React.FC<OnlineUsersProps> = ({
  onlineUsers,
  currentUserId
}) => {
  const getInitials = (userId: string) => {
    return userId.slice(0, 2).toUpperCase();
  };

  const formatUserId = (userId: string) => {
    return userId.slice(0, 8);
  };

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2">
        {onlineUsers.map((userId) => {
          const isCurrentUser = userId === currentUserId;
          
          return (
            <div key={userId} className="flex items-center gap-2 p-2 rounded hover:bg-muted/50">
              <div className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {getInitials(userId)}
                  </AvatarFallback>
                </Avatar>
                <Circle className="absolute -bottom-0.5 -right-0.5 h-3 w-3 fill-green-500 text-green-500" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate">
                  {formatUserId(userId)}
                  {isCurrentUser && ' (You)'}
                </div>
                <Badge variant="secondary" className="text-xs h-4 px-1">
                  Online
                </Badge>
              </div>
            </div>
          );
        })}
        
        {onlineUsers.length === 0 && (
          <div className="text-center text-xs text-muted-foreground py-4">
            No users online
          </div>
        )}
      </div>
    </ScrollArea>
  );
};

export default OnlineUsers;
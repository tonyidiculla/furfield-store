import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { MessageCircle, Send, Users, Hash, User, Plus, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import ChatChannelList from './ChatChannelList';
import ChatMessages from './ChatMessages';
import CreateChannelModal from './CreateChannelModal';
import OnlineUsers from './OnlineUsers';

export interface ChatChannel {
  id: string;
  name: string;
  description: string;
  is_private: boolean;
  created_by: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  user_id: string;
  channel_id: string;
  created_at: string;
  message_type: string;
  user_email?: string;
}

const ChatInterface = () => {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [newMessage, setNewMessage] = useState('');
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user, profile, loading: authLoading, isAuthenticated } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch channels
  const fetchChannels = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_channels')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;

      setChannels(data || []);
      
      // Auto-select the first channel (General)
      if (data && data.length > 0 && !selectedChannel) {
        setSelectedChannel(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching channels:', error);
      toast({
        title: "Error",
        description: "Failed to load chat channels",
        variant: "destructive",
      });
    }
  };

  // Fetch messages for selected channel
  const fetchMessages = async (channelId: string) => {
    if (!channelId) return;

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          *
        `)
        .eq('channel_id', channelId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChannel || !user) return;

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          content: newMessage,
          channel_id: selectedChannel,
          user_id: user.id,
          message_type: 'text'
        });

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Set up real-time subscriptions and presence
  useEffect(() => {
    if (!user || !isAuthenticated) return;

    fetchChannels();

    // Subscribe to new messages
    const messagesSubscription = supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages'
        },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new.channel_id === selectedChannel) {
            setMessages(prev => [...prev, payload.new as ChatMessage]);
          }
        }
      )
      .subscribe();

    // Subscribe to channel changes
    const channelsSubscription = supabase
      .channel('chat-channels')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_channels'
        },
        () => {
          fetchChannels();
        }
      )
      .subscribe();

    // Set up user presence
    const presenceChannel = supabase
      .channel('chat-presence')
      .on('presence', { event: 'sync' }, () => {
        const newState = presenceChannel.presenceState();
        const users = Object.keys(newState).flatMap(key => 
          newState[key].map((presence: any) => presence?.user_id)
        ).filter(Boolean);
        setOnlineUsers(users);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
      });

    // Track current user presence
    presenceChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({
          user_id: user.id,
          email: user.email,
          online_at: new Date().toISOString(),
        });
      }
    });

    return () => {
      supabase.removeChannel(messagesSubscription);
      supabase.removeChannel(channelsSubscription);
      supabase.removeChannel(presenceChannel);
    };
  }, [user, isAuthenticated]);

  // Fetch messages when channel changes
  useEffect(() => {
    if (selectedChannel) {
      fetchMessages(selectedChannel);
    }
  }, [selectedChannel]);

  const selectedChannelData = channels.find(c => c.id === selectedChannel);

  if (authLoading) {
    return (
      <Card className="h-[600px]">
        <CardContent className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card className="h-[600px]">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Please log in to use chat</p>
            <Button onClick={() => window.location.href = '/auth'}>
              Sign In
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-4 h-[600px]">
      {/* Channels Sidebar */}
      <div className="col-span-3">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-4 w-4" />
                Channels
              </CardTitle>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setIsCreateChannelOpen(true)}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-2">
            <ChatChannelList
              channels={channels}
              selectedChannel={selectedChannel}
              onChannelSelect={setSelectedChannel}
              currentUserId={user?.id}
            />
          </CardContent>
        </Card>
      </div>

      {/* Main Chat Area */}
      <div className="col-span-6">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">
                  {selectedChannelData?.name || 'Select a channel'}
                </CardTitle>
                {selectedChannelData?.description && (
                  <p className="text-sm text-muted-foreground">
                    {selectedChannelData.description}
                  </p>
                )}
              </div>
              <Button size="sm" variant="outline">
                <Settings className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-2 min-h-0">
            <ChatMessages
              messages={messages}
              currentUserId={user?.id}
              messagesEndRef={messagesEndRef}
            />
            
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-sm"
                disabled={!user}
              />
              <Button 
                size="sm" 
                onClick={sendMessage} 
                disabled={!newMessage.trim() || !user}
                className="px-3"
              >
                <Send className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Online Users Sidebar */}
      <div className="col-span-3">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" />
              Online ({onlineUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <OnlineUsers onlineUsers={onlineUsers} currentUserId={user?.id} />
          </CardContent>
        </Card>
      </div>

      <CreateChannelModal
        open={isCreateChannelOpen}
        onOpenChange={setIsCreateChannelOpen}
        onChannelCreated={fetchChannels}
        currentUserId={user?.id}
      />
    </div>
  );
};

export default ChatInterface;
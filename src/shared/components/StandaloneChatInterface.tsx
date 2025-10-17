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

const StandaloneChatInterface = () => {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authError, setAuthError] = useState<string>('');
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    initializeChat();
  }, []);

  const initializeChat = async () => {
    try {
      setIsLoading(true);
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setAuthError('Please log in to use chat');
        setIsLoading(false);
        return;
      }
      
      setCurrentUser(user);
      setAuthError('');
      
      // Load channels and messages
      await Promise.all([
        loadChannels(),
        setupRealtimeSubscriptions()
      ]);
      
    } catch (error) {
      console.error('Failed to initialize chat:', error);
      toast({
        title: "Error",
        description: "Failed to initialize chat",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadChannels = async () => {
    try {
      const { data: channelsData, error: channelsError } = await supabase
        .from('chat_channels')
        .select(`
          *,
          chat_channel_members(count)
        `)
        .order('created_at', { ascending: false });

      if (channelsError) throw channelsError;

      const mappedChannels: ChatChannel[] = (channelsData || []).map(channel => ({
        id: channel.id,
        name: channel.name,
        description: channel.description || '',
        is_private: channel.is_private || false,
        created_by: channel.created_by,
        created_at: channel.created_at,
      }));

      setChannels(mappedChannels);

      // Auto-select first channel if none selected
      if (mappedChannels.length > 0 && !selectedChannel) {
        setSelectedChannel(mappedChannels[0].id);
        await loadMessages(mappedChannels[0].id);
      }
    } catch (error) {
      console.error('Failed to load channels:', error);
      toast({
        title: "Error",
        description: "Failed to load chat channels",
        variant: "destructive",
      });
    }
  };

  const loadMessages = async (channelId: string) => {
    try {
      const { data: messagesData, error: messagesError } = await supabase
        .from('chat_messages')
        .select(`
          *,
          profiles(email)
        `)
        .eq('channel_id', channelId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (messagesError) throw messagesError;

      const mappedMessages: ChatMessage[] = (messagesData || []).map(msg => ({
        id: msg.id,
        content: msg.content,
        user_id: msg.user_id,
        channel_id: msg.channel_id,
        created_at: msg.created_at,
        message_type: msg.message_type || 'text',
        user_email: (msg.profiles as any)?.email || 'Unknown User'
      }));

      setMessages(mappedMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const setupRealtimeSubscriptions = async () => {
    // Subscribe to new messages
    const messagesChannel = supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        },
        (payload) => {
          if (payload.new.channel_id === selectedChannel) {
            setMessages(prev => [...prev, payload.new as ChatMessage]);
          }
        }
      )
      .subscribe();

    // Subscribe to new channels
    const channelsChannel = supabase
      .channel('chat-channels')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_channels'
        },
        () => {
          loadChannels();
        }
      )
      .subscribe();

    // Subscribe to user presence
    const presenceChannel = supabase
      .channel('chat-presence')
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const users = Object.keys(state);
        setOnlineUsers(users);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        setOnlineUsers(prev => [...prev, key]);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        setOnlineUsers(prev => prev.filter(user => user !== key));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && currentUser) {
          await presenceChannel.track({
            user_id: currentUser.id,
            email: currentUser.email,
            online_at: new Date().toISOString()
          });
        }
      });

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(channelsChannel);
      supabase.removeChannel(presenceChannel);
    };
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChannel || !currentUser) return;

    try {
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        content: newMessage.trim(),
        user_id: currentUser.id,
        channel_id: selectedChannel,
        created_at: new Date().toISOString(),
        message_type: 'text',
        user_email: currentUser.email
      };

      // Optimistically add message
      setMessages(prev => [...prev, message]);
      setNewMessage('');

      // Send to database
      const { error } = await supabase
        .from('chat_messages')
        .insert([{
          content: message.content,
          user_id: message.user_id,
          channel_id: message.channel_id,
          message_type: message.message_type
        }]);

      if (error) {
        // Remove optimistic message on error
        setMessages(prev => prev.filter(msg => msg.id !== message.id));
        throw error;
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleChannelSelect = async (channelId: string) => {
    setSelectedChannel(channelId);
    await loadMessages(channelId);
  };

  const handleChannelCreated = () => {
    loadChannels();
    setIsCreateChannelOpen(false);
  };

  if (authError) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Authentication Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{authError}</p>
            <Button onClick={() => window.location.href = '/auth'} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading chat...</span>
      </div>
    );
  }

  const selectedChannelData = channels.find(c => c.id === selectedChannel);

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-80 border-r flex flex-col">
        {/* Channels Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Channels</h3>
            <Button
              onClick={() => setIsCreateChannelOpen(true)}
              size="sm"
              variant="outline"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          <ChatChannelList
            channels={channels}
            selectedChannel={selectedChannel}
            onChannelSelect={handleChannelSelect}
          />
        </div>

        {/* Online Users */}
        <div className="flex-1 p-4">
          <OnlineUsers onlineUsers={onlineUsers} />
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedChannelData ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b">
              <div className="flex items-center gap-2">
                <Hash className="h-5 w-5 text-muted-foreground" />
                <h2 className="font-semibold">{selectedChannelData.name}</h2>
                {selectedChannelData.is_private && (
                  <Badge variant="secondary">Private</Badge>
                )}
              </div>
              {selectedChannelData.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedChannelData.description}
                </p>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-hidden">
              <ChatMessages
                messages={messages}
                currentUserId={currentUser?.id}
                messagesEndRef={messagesEndRef}
              />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Message #${selectedChannelData.name}`}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  className="flex-1"
                />
                <Button 
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Select a channel</h3>
              <p className="text-muted-foreground">Choose a channel to start chatting</p>
            </div>
          </div>
        )}
      </div>

      {/* Create Channel Modal */}
      <CreateChannelModal
        open={isCreateChannelOpen}
        onOpenChange={setIsCreateChannelOpen}
        onChannelCreated={handleChannelCreated}
      />
    </div>
  );
};

export default StandaloneChatInterface;
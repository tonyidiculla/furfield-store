import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Send, MessageCircle, Users, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ChatMessage {
  id: string;
  message: string;
  sender_name: string;
  sender_avatar?: string;
  created_at: string;
  channel_id: string;
}

interface ChatChannel {
  id: string;
  name: string;
  description?: string;
  is_private: boolean;
  member_count: number;
}

const InHouseChat = () => {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<ChatChannel | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    initializeChat();
  }, []);

  const initializeChat = async () => {
    try {
      // Fetch chat channels
      const { data: channelsData, error: channelsError } = await (supabase as any)
        .from('chat_channels')
        .select(`
          id,
          name,
          description,
          is_private,
          chat_channel_members(count)
        `)
        .order('name');

      if (channelsError) throw channelsError;

      const mappedChannels: ChatChannel[] = (channelsData || []).map(channel => ({
        id: channel.id,
        name: channel.name,
        description: channel.description,
        is_private: channel.is_private,
        member_count: (channel.chat_channel_members as any)?.length || 0
      }));

      // Fetch recent messages for all channels
      const { data: messagesData, error: messagesError } = await (supabase as any)
        .from('chat_messages')
        .select(`
          id,
          content,
          created_at,
          channel_id,
          user_id
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (messagesError) throw messagesError;

      const mappedMessages: ChatMessage[] = (messagesData || []).map(msg => ({
        id: msg.id,
        message: msg.content,
        sender_name: 'User', // Would need to join with profiles to get actual names
        created_at: msg.created_at,
        channel_id: msg.channel_id
      }));

      setChannels(mappedChannels);
      setMessages(mappedMessages);
      if (mappedChannels.length > 0) {
        setSelectedChannel(mappedChannels[0]);
      }
    } catch (error: any) {
      console.error('Failed to load chat data:', error);
      // Fallback to empty state
      setChannels([]);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChannel || !profile) return;

    try {
      const { data, error } = await (supabase as any)
        .from('chat_messages')
        .insert({
          content: newMessage,
          channel_id: selectedChannel.id,
          user_id: profile.user_id
        })
        .select()
        .single();

      if (error) throw error;

      const message: ChatMessage = {
        id: data.id,
        message: data.content,
        sender_name: profile.full_name || profile.email || 'User',
        created_at: data.created_at,
        channel_id: data.channel_id
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
    } catch (error: any) {
      console.error('Failed to send message:', error);
      // Fallback to local message for now
      const message: ChatMessage = {
        id: Date.now().toString(),
        message: newMessage,
        sender_name: profile.full_name || profile.email || 'User',
        created_at: new Date().toISOString(),
        channel_id: selectedChannel.id
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  const getChannelMessages = () => {
    return messages.filter(msg => msg.channel_id === selectedChannel?.id);
  };

  if (isLoading) {
    return (
      <div className="h-96 bg-muted animate-pulse rounded-lg" />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">In-House Chat</h2>
          <p className="text-muted-foreground">Communicate with your team members</p>
        </div>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
        {/* Channels Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              <div className="p-4 space-y-2">
                {channels.map((channel) => (
                  <div
                    key={channel.id}
                    onClick={() => setSelectedChannel(channel)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedChannel?.id === channel.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageCircle className="h-4 w-4" />
                        <span className="font-medium">{channel.name}</span>
                      </div>
                      {channel.is_private && (
                        <Badge variant="secondary" className="text-xs">
                          Private
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs opacity-70 mt-1">{channel.description}</p>
                    <p className="text-xs opacity-50 mt-1">{channel.member_count} members</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              {selectedChannel?.name}
            </CardTitle>
            <CardDescription>{selectedChannel?.description}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col h-[500px]">
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {getChannelMessages().map((message) => (
                    <div key={message.id} className="flex items-start gap-3">
                      <Avatar>
                        <AvatarImage src={message.sender_avatar} />
                        <AvatarFallback>
                          {message.sender_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{message.sender_name}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm">{message.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder={`Message #${selectedChannel?.name}...`}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InHouseChat;
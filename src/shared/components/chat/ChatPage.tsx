import React from 'react';
import Layout from '@/shared/components/Layout';
import ChatInterface from '@/shared/components/chat/ChatInterface';

const ChatPage = () => {
  return (
    <Layout>
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Team Chat</h1>
          <p className="text-muted-foreground">
            Communicate with your team members in real-time
          </p>
        </div>
        
        <ChatInterface />
      </div>
    </Layout>
  );
};

export default ChatPage;
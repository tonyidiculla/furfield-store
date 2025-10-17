import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Link } from 'react-router-dom';
import ChatInterface from '@/shared/components/chat/ChatInterface';

const StandaloneChat = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-6 w-6 text-primary" />
                <div>
                  <h1 className="text-2xl font-bold">Team Chat</h1>
                  <p className="text-sm text-muted-foreground">
                    Communicate with your team in real-time
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Content */}
      <div className="container mx-auto px-4 py-6">
        <Card className="h-[calc(100vh-200px)]">
          <CardContent className="p-0 h-full">
            <ChatInterface />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StandaloneChat;
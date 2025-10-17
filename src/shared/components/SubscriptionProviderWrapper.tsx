import React, { ReactNode } from 'react';
import { SubscriptionProvider } from '@/contexts/SubscriptionContext';

interface SubscriptionProviderWrapperProps {
  children: ReactNode;
}

export const SubscriptionProviderWrapper: React.FC<SubscriptionProviderWrapperProps> = ({ children }) => {
  return (
    <SubscriptionProvider>
      {children}
    </SubscriptionProvider>
  );
};
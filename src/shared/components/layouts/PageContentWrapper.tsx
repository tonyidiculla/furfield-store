import React from 'react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';

interface PageContentWrapperProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  padding?: 'default' | 'compact' | 'wide' | 'none';
}

/**
 * Universal page content wrapper that ensures all content is contained within a card.
 * This enforces consistent design across all pages while providing flexibility.
 */
export const PageContentWrapper: React.FC<PageContentWrapperProps> = ({
  children,
  className,
  contentClassName,
  padding = 'default'
}) => {
  const paddingClasses = {
    default: 'p-6',
    compact: 'p-4',
    wide: 'p-8',
    none: 'p-0'
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardContent className={cn(paddingClasses[padding], contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
};

export default PageContentWrapper;
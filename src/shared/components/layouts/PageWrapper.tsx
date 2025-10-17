import React from 'react';
import { cn } from '@/shared/lib/utils';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  contentClassName?: string;
  fullWidth?: boolean;
  noPadding?: boolean;
  background?: 'default' | 'muted' | 'transparent';
}

/**
 * Universal page wrapper component that provides consistent layout and alignment
 * with the main header across all pages. Ensures proper container width,
 * spacing, and responsive behavior.
 */
const PageWrapper: React.FC<PageWrapperProps> = ({
  children,
  className,
  containerClassName,
  contentClassName,
  fullWidth = false,
  noPadding = false,
  background = 'default'
}) => {
  const backgroundClasses = {
    default: 'bg-background',
    muted: 'bg-muted/50',
    transparent: 'bg-transparent'
  };

  const defaultContainer = fullWidth 
    ? 'w-full' 
    : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

  const defaultPadding = noPadding ? '' : 'py-6';

  return (
    <div className={cn(
      'min-h-[calc(100vh-theme(spacing.14))]', // Account for header height
      backgroundClasses[background],
      className
    )}>
      <div className={cn(
        defaultContainer,
        defaultPadding,
        containerClassName
      )}>
        <div className={cn(
          'space-y-6',
          contentClassName
        )}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default PageWrapper;
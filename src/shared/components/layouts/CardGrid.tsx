import React from 'react';
import { cn } from '@/shared/lib/utils';
import { LAYOUT_CLASSES } from '@/lib/layout-constants';

interface CardGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'default' | 'lg';
}

/**
 * Standardized card grid layout with consistent spacing
 */
export const CardGrid: React.FC<CardGridProps> = ({
  children,
  className,
  cols = 3,
  gap = 'default'
}) => {
  const colClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 lg:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  };

  const gapClasses = {
    sm: 'gap-4',
    default: 'gap-6',
    lg: 'gap-8'
  };

  return (
    <div className={cn(
      'grid',
      colClasses[cols],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
};

export default CardGrid;
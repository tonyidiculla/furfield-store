import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import HMSMetricsGrid, { MetricCard } from './HMSMetricsGrid';

export interface QuickStat {
  id?: string;
  label: string;
  value: string | number;
  change?: string;
  icon?: LucideIcon;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface ContentSection {
  id: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  content: React.ReactNode;
  className?: string;
}

interface PrimaryAction {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
}

interface SimpleDashboardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  quickStats?: QuickStat[];
  sections?: ContentSection[];
  children?: React.ReactNode;
  className?: string;
  primaryAction?: PrimaryAction;
}

export const SimpleDashboard: React.FC<SimpleDashboardProps> = ({
  title,
  description,
  icon: IconComponent,
  quickStats = [],
  sections = [],
  children,
  className = "",
  primaryAction
}) => {
  // Convert QuickStat to MetricCard format
  const metrics: MetricCard[] = quickStats.map(stat => ({
    label: stat.label,
    value: stat.value,
    change: stat.change,
    icon: stat.icon,
    description: stat.description,
    trend: stat.trend === 'neutral' ? 'neutral' : stat.trend
  }));

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4 ${className}`}>
      {/* Page Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {IconComponent && <IconComponent className="h-4 w-4 text-primary" />}
            <div>
              <h1 className="text-xl font-bold text-foreground">{title}</h1>
              {description && <p className="text-muted-foreground">Manage FURFIELD App modules configuration</p>}
            </div>
          </div>
          {primaryAction && (
            <Button 
              onClick={primaryAction.onClick}
              variant={primaryAction.variant || 'default'}
              className="flex items-center gap-2"
            >
              {primaryAction.icon && <primaryAction.icon className="h-4 w-4" />}
              {primaryAction.label}
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      {metrics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <HMSMetricsGrid metrics={metrics} columns={4} />
          </CardContent>
        </Card>
      )}

      {/* Content Sections */}
      {sections.map((section) => {
        const SectionIcon = section.icon;
        return (
          <Card key={section.id} className={section.className}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {SectionIcon && <SectionIcon className="h-4 w-4" />}
                {section.title}
              </CardTitle>
              {section.description && (
                <CardDescription>{section.description}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {section.content}
            </CardContent>
          </Card>
        );
      })}

      {/* Additional children content */}
      {children}
    </div>
  );
};

export default SimpleDashboard;
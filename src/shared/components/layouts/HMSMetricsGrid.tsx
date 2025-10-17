import React from 'react';
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";

export interface MetricCard {
  label: string;
  value: string | number;
  change?: string;
  icon?: LucideIcon;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
}

interface HMSMetricsGridProps {
  metrics: MetricCard[];
  loading?: boolean;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

const HMSMetricsGrid = ({ 
  metrics, 
  loading = false, 
  columns = 4,
  className = ""
}: HMSMetricsGridProps) => {
  const gridCols = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5'
  };

  if (loading) {
    return (
      <div className={`grid ${gridCols[columns]} gap-2 ${className}`}>
        {Array.from({ length: columns }).map((_, i) => (
          <Card key={i} className="bg-background shadow-lg h-full flex flex-col">
            <CardContent className="p-2 flex-1 flex flex-col justify-center">
              <div className="animate-pulse">
                <div className="h-3 bg-muted rounded w-20 mb-1"></div>
                <div className="h-6 bg-muted rounded w-12"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid ${gridCols[columns]} gap-2 ${className}`}>
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        
        return (
          <Card key={index} className="bg-background shadow-lg hover:shadow-xl transition-shadow h-full flex flex-col">
            <CardContent className="p-2 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xl font-bold text-foreground">{metric.value}</p>
                    {metric.change && metric.change !== "-" && (
                      <Badge 
                        variant={
                          metric.trend === 'up' || metric.change.startsWith('+') 
                            ? 'default' 
                            : metric.trend === 'down' 
                            ? 'destructive' 
                            : 'secondary'
                        }
                        className="text-xs"
                      >
                        {metric.change}
                      </Badge>
                    )}
                  </div>
                  {metric.description && (
                    <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
                  )}
                </div>
                {Icon && (
                  <div className="text-muted-foreground ml-2">
                    <Icon className="h-4 w-4" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default HMSMetricsGrid;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { TrendingUp, TrendingDown, Minus, Calendar, DollarSign, Users, Activity } from 'lucide-react';

// Performance metric interface
interface PerformanceMetric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ComponentType<any>;
}

// Component props interface
interface EntityPerformanceMetricsProps {
  entityType: 'hospital' | 'store';
  entityId: string;
  entityName: string;
}

const EntityPerformanceMetrics: React.FC<EntityPerformanceMetricsProps> = ({
  entityType,
  entityId,
  entityName
}) => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  // Fetch metrics when component mounts or dependencies change
  useEffect(() => {
    fetchMetrics();
  }, [entityId, entityType, selectedPeriod]);

  const fetchMetrics = async () => {
    if (entityType === 'hospital') {
      await fetchHospitalMetrics();
    } else if (entityType === 'store') {
      await fetchStoreMetrics();
    }
  };

  const fetchHospitalMetrics = async () => {
    setLoading(true);
    
    try {
      // Mock data for hospitals since global tables are being set up
      setMetrics([
        {
          label: 'Total Appointments',
          value: '45',
          change: 12.5,
          trend: 'up',
          icon: Calendar
        },
        {
          label: 'Completed Appointments',
          value: '38',
          change: 8.3,
          trend: 'up',
          icon: Activity
        },
        {
          label: 'Total Revenue',
          value: '$2,350.00',
          change: 15.2,
          trend: 'up',
          icon: DollarSign
        },
        {
          label: 'Avg Revenue/Appointment',
          value: '$61.84',
          change: 2.1,
          trend: 'up',
          icon: TrendingUp
        }
      ]);
    } catch (error) {
      console.error('Error fetching hospital metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreMetrics = async () => {
    setLoading(true);
    
    try {
      // Mock data for stores since global tables are being set up
      setMetrics([
        {
          label: 'Sales Volume',
          value: '$5,420.00',
          change: 18.7,
          trend: 'up',
          icon: DollarSign
        },
        {
          label: 'Total Orders',
          value: '127',
          change: 23.4,
          trend: 'up',
          icon: Users
        },
        {
          label: 'Active Products',
          value: '89',
          change: 5.2,
          trend: 'up',
          icon: Activity
        },
        {
          label: 'Avg Order Value',
          value: '$42.68',
          change: -3.1,
          trend: 'down',
          icon: TrendingUp
        }
      ]);
    } catch (error) {
      console.error('Error fetching store metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get the appropriate trend icon
  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return TrendingUp;
      case 'down':
        return TrendingDown;
      case 'neutral':
      default:
        return Minus;
    }
  };

  // Helper function to get trend color class
  const getTrendColor = (trend: 'up' | 'down' | 'neutral', change: number) => {
    if (trend === 'up' && change > 0) return 'text-green-600';
    if (trend === 'down' && change < 0) return 'text-red-600';
    return 'text-gray-500';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500">Loading metrics...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{entityName} - Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedPeriod} onValueChange={setSelectedPeriod} className="mb-6">
          <TabsList>
            <TabsTrigger value="7d">7 Days</TabsTrigger>
            <TabsTrigger value="30d">30 Days</TabsTrigger>
            <TabsTrigger value="90d">90 Days</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => {
            const IconComponent = metric.icon;
            const TrendIcon = getTrendIcon(metric.trend);
            
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                      <p className="text-2xl font-bold">{metric.value}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <TrendIcon className={`h-4 w-4 ${getTrendColor(metric.trend, metric.change)}`} />
                        <span className={`text-sm ${getTrendColor(metric.trend, metric.change)}`}>
                          {metric.change > 0 ? '+' : ''}{metric.change.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <IconComponent className="h-8 w-8 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default EntityPerformanceMetrics;
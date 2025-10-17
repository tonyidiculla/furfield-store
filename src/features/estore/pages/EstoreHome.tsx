import React, { useEffect } from 'react';
import { 
  Store, ShoppingCart, Package, BarChart3, DollarSign, Users, Activity, Settings,
  Globe, Smartphone, TrendingUp, Eye
} from 'lucide-react';
import { EntityModulesDisplay } from '@/components/EntityModulesDisplay';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEntity } from '@/contexts/EntityContext';

const EstoreHome = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { entityName, selectedEntityId, selectedEntityType, setSelectedEntity } = useEntity();

  // Handle entity selection from navigation state
  useEffect(() => {
    const state = location.state as { selectedEntityId?: string; selectedEntityType?: 'estore' } | null;
    if (state?.selectedEntityId && state?.selectedEntityType && !selectedEntityId) {
      console.log('🛒 Estore Home: Setting entity from navigation state:', state);
      setSelectedEntity(state.selectedEntityId, state.selectedEntityType);
    }
  }, [location.state, selectedEntityId, setSelectedEntity]);

  const quickActions = [
    {
      title: 'Store Configuration',
      description: 'E-store settings and configuration',
      icon: Settings,
      route: '/estore-management',
      color: 'bg-blue-600'
    },
    {
      title: 'Analytics Dashboard',
      description: 'View store performance metrics',
      icon: BarChart3,
      route: '/analytics-standalone',
      color: 'bg-green-600'
    },
  ];

  const metrics = [
    { label: 'Total Orders', value: '2,847', icon: ShoppingCart, trend: 'up' as const },
    { label: 'Active Products', value: '156', icon: Package, trend: 'up' as const },
    { label: 'Monthly Revenue', value: '$24,580', icon: DollarSign, trend: 'up' as const },
    { label: 'Website Visitors', value: '12,340', icon: Eye, trend: 'up' as const },
  ];

  // Generate dynamic title and description based on selected entity
  const dashboardTitle = selectedEntityId && entityName 
    ? `${entityName} E-Store Dashboard` 
    : 'E-Store Dashboard';
    
  const dashboardDescription = selectedEntityId && entityName
    ? `Welcome to ${entityName} - E-Commerce Management System`
    : selectedEntityId 
      ? 'Welcome to the E-Commerce Management System'
      : 'Please select an e-store to continue';

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Dashboard Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-6 w-6" />
              {dashboardTitle}
            </CardTitle>
            <CardDescription>{dashboardDescription}</CardDescription>
          </CardHeader>
        </Card>

        {/* Overview Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Store Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {metrics.map((metric) => (
                <Card key={metric.label}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                        <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                      </div>
                      {metric.icon && <metric.icon className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Entity Modules Section */}
        {selectedEntityId && selectedEntityType && (
          <EntityModulesDisplay 
            entityId={selectedEntityId}
            entityType={selectedEntityType}
          />
        )}

        {/* Store Management Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Store Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {quickActions.map((action) => (
                <Card 
                  key={action.route} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(action.route)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg ${action.color} text-white`}>
                        <action.icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-lg font-semibold">{action.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{action.description}</CardDescription>
                    <Button variant="outline" size="sm" className="mt-4 w-full">
                      Access Feature
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EstoreHome;
import React, { useEffect } from 'react';
import { 
  Store, ShoppingCart, Package, BarChart3, DollarSign, Users, Activity, Settings,
  CreditCard, Truck, ClipboardList
} from 'lucide-react';
import { EntityModulesDisplay } from '@/components/EntityModulesDisplay';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEntity } from '@/contexts/EntityContext';

const StoreHome = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { entityName, selectedEntityId, selectedEntityType, setSelectedEntity } = useEntity();

  // Handle entity selection from navigation state
  useEffect(() => {
    const state = location.state as { selectedEntityId?: string; selectedEntityType?: 'store' } | null;
    if (state?.selectedEntityId && state?.selectedEntityType && !selectedEntityId) {
      console.log('🏪 Store Home: Setting entity from navigation state:', state);
      setSelectedEntity(state.selectedEntityId, state.selectedEntityType);
    }
  }, [location.state, selectedEntityId, setSelectedEntity]);

  const quickActions = [
    {
      title: 'Point of Sale',
      description: 'Process sales and transactions',
      icon: CreditCard,
      route: '/retail',
      color: 'bg-green-600'
    },
    {
      title: 'Inventory Management',
      description: 'Manage store inventory and stock',
      icon: Package,
      route: '/retail-management',
      color: 'bg-blue-600'
    },
    {
      title: 'Sales Reports',
      description: 'View sales analytics and reports',
      icon: BarChart3,
      route: '/reports-standalone',
      color: 'bg-purple-600'
    },
    {
      title: 'Staff Management',
      description: 'Manage store staff and schedules',
      icon: Users,
      route: '/hr-home',
      color: 'bg-orange-600'
    },
  ];

  const metrics = [
    { label: 'Daily Sales', value: '$3,247', icon: DollarSign, trend: 'up' as const },
    { label: 'Transactions', value: '156', icon: ShoppingCart, trend: 'up' as const },
    { label: 'Items in Stock', value: '1,240', icon: Package, trend: 'up' as const },
    { label: 'Staff on Duty', value: '8', icon: Users, trend: 'up' as const },
  ];

  // Generate dynamic title and description based on selected entity
  const dashboardTitle = selectedEntityId && entityName 
    ? `${entityName} Store Dashboard` 
    : 'Store Dashboard';
    
  const dashboardDescription = selectedEntityId && entityName
    ? `Welcome to ${entityName} - Retail Store Management System`
    : selectedEntityId 
      ? 'Welcome to the Retail Store Management System'
      : 'Please select a store to continue';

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

        {/* Store Operations Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Store Operations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                      Access Module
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

export default StoreHome;
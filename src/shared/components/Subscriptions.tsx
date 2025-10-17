import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { 
  CreditCard, 
  Calendar, 
  Users, 
  Building2, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Crown,
  Store,
  ShoppingCart
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface UserSubscription {
  id: string;
  status: string;
  billing_cycle: string;
  amount: number;
  currency: string;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  razorpay_subscription_id: string;
  entity_type?: string;
  entity_name?: string;
  store_type?: string;
  package: {
    display_name: string;
    description: string;
    included_items: string[];
    solution_type?: string[];
  };
}

const Subscriptions = () => {
  const [activeTab, setActiveTab] = useState("current");
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkSubscriptionStatus();
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      setRefreshing(true);
      const { data, error } = await supabase.functions.invoke('check-subscription-status');

      if (error) throw error;

      setSubscriptions(data.subscriptions || []);
      
      if (data.subscribed) {
        toast({
          title: "Subscription Active",
          description: "Your subscription is active and up to date.",
        });
      }
    } catch (error) {
      console.error('Error checking subscription status:', error);
      toast({
        title: "Error",
        description: "Failed to check subscription status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
      case 'expired':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'created':
      case 'halted':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Active', variant: 'default' as const },
      cancelled: { label: 'Cancelled', variant: 'destructive' as const },
      expired: { label: 'Expired', variant: 'destructive' as const },
      created: { label: 'Pending', variant: 'secondary' as const },
      halted: { label: 'Paused', variant: 'outline' as const },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, variant: 'outline' as const };

    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const hasActiveSubscription = subscriptions.some(sub => sub.status === 'active');

  // Helper functions to categorize subscriptions
  const getHospitalSubscriptions = () => {
    return subscriptions.filter(sub => 
      sub.entity_type === 'hospital' || 
      sub.package.solution_type?.includes('hospital') ||
      (!sub.entity_type && !sub.store_type) // Default to hospital if not specified
    );
  };

  const getRetailStoreSubscriptions = () => {
    return subscriptions.filter(sub => 
      (sub.entity_type === 'store' && sub.store_type === 'retail') ||
      sub.package.solution_type?.includes('store')
    );
  };

  const getEstoreSubscriptions = () => {
    return subscriptions.filter(sub => 
      (sub.entity_type === 'store' && sub.store_type === 'estore') ||
      sub.package.display_name?.toLowerCase().includes('estore') ||
      sub.package.display_name?.toLowerCase().includes('e-store')
    );
  };

  const renderSubscriptionCard = (subscription: UserSubscription) => (
    <Card key={subscription.id} className="relative">
      {subscription.status === 'active' && (
        <div className="absolute -top-2 -right-2">
          <Badge className="bg-green-100 text-green-800">
            <Crown className="h-3 w-3 mr-1" />
            Active
          </Badge>
        </div>
      )}
      
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(subscription.status)}
              {subscription.package.display_name}
              {subscription.entity_name && (
                <Badge variant="outline" className="ml-2">
                  {subscription.entity_name}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {subscription.package.description}
            </CardDescription>
          </div>
          {getStatusBadge(subscription.status)}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Subscription Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CreditCard className="h-4 w-4" />
              Billing
            </div>
            <div className="text-lg font-semibold">
              {formatPrice(subscription.amount, subscription.currency)}
              <span className="text-sm font-normal text-muted-foreground">
                /{subscription.billing_cycle === 'yearly' ? 'year' : 'month'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Current Period
            </div>
            <div className="text-sm">
              <div>
                Ends {formatDistanceToNow(new Date(subscription.current_period_end), { addSuffix: true })}
              </div>
              <div className="text-muted-foreground">
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Subscribed
            </div>
            <div className="text-sm">
              {formatDistanceToNow(new Date(subscription.created_at), { addSuffix: true })}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-2">
          <h4 className="font-medium">Included Modules</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {subscription.package.included_items.map((module, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="capitalize">{module.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        {subscription.status === 'active' && (
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" size="sm">
              Manage Billing
            </Button>
            <Button variant="outline" size="sm">
              Download Invoice
            </Button>
          </div>
        )}

        {subscription.status === 'created' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Payment Pending</span>
            </div>
            <p className="text-sm text-yellow-700 mt-1">
              Complete your payment to activate this subscription.
            </p>
            <Button size="sm" className="mt-2">
              Complete Payment
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderSubscriptionSection = (
    title: string, 
    icon: React.ReactNode, 
    subscriptions: UserSubscription[], 
    emptyMessage: string
  ) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-lg font-semibold">{title}</h3>
        <Badge variant="secondary">{subscriptions.length}</Badge>
      </div>
      
      {subscriptions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <div className="text-muted-foreground">
              <div className="opacity-50 mb-2">{icon}</div>
              <p className="text-sm">{emptyMessage}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {subscriptions.map(renderSubscriptionCard)}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading subscriptions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Subscriptions</h1>
          <p className="text-muted-foreground mt-1">Manage subscription plans and billing across the platform</p>
        </div>
        <Button 
          onClick={checkSubscriptionStatus}
          disabled={refreshing}
          variant="outline"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Status
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="current">Current Subscriptions</TabsTrigger>
          <TabsTrigger value="hospital-plans">Hospital Solutions</TabsTrigger>
          <TabsTrigger value="store-plans">Store Solutions</TabsTrigger>
          <TabsTrigger value="device-plans">Device Solutions</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-6">
          {subscriptions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  No Active Subscriptions
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You don't have any active subscriptions yet. Browse our plans to get started.
                </p>
                <div className="space-x-2">
                  <Button onClick={() => setActiveTab("hospital-plans")}>
                    View Hospital Plans
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("store-plans")}>
                    View Store Plans
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("device-plans")}>
                    View Device Plans
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {/* Hospital Subscriptions */}
              {renderSubscriptionSection(
                "Hospital Subscriptions", 
                <Building2 className="h-5 w-5 text-blue-600" />, 
                getHospitalSubscriptions(),
                "No hospital subscriptions found."
              )}

              {/* Physical Store Subscriptions */}
              {renderSubscriptionSection(
                "Physical Store Subscriptions", 
                <Store className="h-5 w-5 text-green-600" />, 
                getRetailStoreSubscriptions(),
                "No physical store subscriptions found."
              )}

              {/* E-Store Subscriptions */}
              {renderSubscriptionSection(
                "E-Store Subscriptions", 
                <ShoppingCart className="h-5 w-5 text-purple-600" />, 
                getEstoreSubscriptions(),
                "No e-store subscriptions found."
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="hospital-plans">
          <div className="p-8 text-center text-muted-foreground">
            Subscription plans functionality has been removed
          </div>
        </TabsContent>

        <TabsContent value="store-plans">
          <div className="p-8 text-center text-muted-foreground">
            Subscription plans functionality has been removed
          </div>
        </TabsContent>

        <TabsContent value="device-plans">
          <div className="p-8 text-center text-muted-foreground">
            Subscription plans functionality has been removed
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Subscriptions;
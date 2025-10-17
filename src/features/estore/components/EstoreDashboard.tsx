import React from 'react';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Badge } from "@/shared/components/ui/badge";
import { DollarSign, Package, ShoppingCart, TrendingUp, Users, Plus } from "lucide-react";
import { useEstoreData } from "@/shared/hooks/useEstoreData";
import { useEntity } from "@/contexts/EntityContext";
import { formatCurrency } from "@/shared/lib/currency";
import SimpleDashboard, { QuickStat, ContentSection } from "@/shared/components/layouts/SimpleDashboard";

const EstoreDashboard = () => {
  const { selectedEntityId, currencyConfig } = useEntity();
  const { stats, recentOrders, topProducts, loading } = useEstoreData(selectedEntityId || undefined);

  if (loading) {
    return <EmptyState title="Loading store data..." />;
  }

  if (!stats) {
    return <EmptyState title="No store data available" />;
  }

  const quickStats: QuickStat[] = [
    {
      id: "total-revenue",
      label: "Total Revenue",
      value: formatCurrency(stats.totalRevenue, currencyConfig),
      description: "This month",
      icon: DollarSign,
      change: `${stats.revenueGrowth > 0 ? '+' : ''}${stats.revenueGrowth.toFixed(1)}%`,
      trend: stats.revenueGrowth > 0 ? "up" : "down"
    },
    {
      id: "orders",
      label: "Orders",
      value: stats.totalOrders.toString(),
      description: "This month",
      icon: ShoppingCart,
      change: `${stats.orderGrowth > 0 ? '+' : ''}${stats.orderGrowth.toFixed(1)}%`,
      trend: stats.orderGrowth > 0 ? "up" : "down"
    },
    {
      id: "products",
      label: "Products",
      value: stats.totalProducts.toString(),
      description: "Active products",
      icon: Package,
      change: `${stats.productGrowth > 0 ? '+' : ''}${stats.productGrowth.toFixed(1)}%`,
      trend: stats.productGrowth > 0 ? "up" : "down"
    },
    {
      id: "customers",
      label: "Customers",
      value: stats.totalCustomers.toString(),
      description: "Active customers",
      icon: Users,
      change: `${stats.customerGrowth > 0 ? '+' : ''}${stats.customerGrowth.toFixed(1)}%`,
      trend: stats.customerGrowth > 0 ? "up" : "down"
    }
  ];

  const recentOrdersContent = (
    <div className="space-y-4">
      {recentOrders.map((order) => (
        <div key={order.id} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
          <div className="space-y-1">
            <p className="text-sm font-medium">{order.id}</p>
            <p className="text-xs text-muted-foreground">{order.customer_name}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">{formatCurrency(order.total_amount, currencyConfig)}</p>
            <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
              {order.status}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );

  const topProductsContent = (
    <div className="space-y-4">
      {topProducts.map((product) => (
        <div key={product.id} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
          <div className="space-y-1">
            <p className="text-sm font-medium">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.sales_count} units sold</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">{formatCurrency(product.total_revenue, currencyConfig)}</p>
            <p className="text-xs text-muted-foreground">Revenue</p>
          </div>
        </div>
      ))}
    </div>
  );

  const sections: ContentSection[] = [
    {
      id: "recent-orders",
      title: "Recent Orders",
      description: "Latest orders from your store",
      icon: ShoppingCart,
      content: recentOrdersContent,
      className: "md:col-span-1"
    },
    {
      id: "top-products",
      title: "Top Products",
      description: "Best selling products this month",
      icon: Package,
      content: topProductsContent,
      className: "md:col-span-1"
    }
  ];

  return (
    <SimpleDashboard
      title="E-Store Management"
      description="Monitor online sales, products, and customer engagement"
      icon={ShoppingCart}
      quickStats={quickStats}
      sections={sections}
    />
  );
};

export default EstoreDashboard;
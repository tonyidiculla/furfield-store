import { Badge } from "@/shared/components/ui/badge";
import { DollarSign, ShoppingCart, Package, TrendingUp, Users, CreditCard, Banknote, AlertTriangle, Plus } from "lucide-react";
import SimpleDashboard, { QuickStat, ContentSection } from "@/shared/components/layouts/SimpleDashboard";

const RetailDashboard = () => {
  const quickStats: QuickStat[] = [
    {
      id: "todays-sales",
      label: "Today's Sales",
      value: "$1,245.67",
      description: "12 transactions",
      icon: DollarSign,
      change: "+8%",
      trend: "up"
    },
    {
      id: "items-sold",
      label: "Items Sold",
      value: "34",
      description: "Today",
      icon: ShoppingCart,
      change: "+12%",
      trend: "up"
    },
    {
      id: "inventory-value",
      label: "Inventory Value",
      value: "$45,892",
      description: "234 items in stock",
      icon: Package,
      change: "+3%",
      trend: "up"
    },
    {
      id: "average-sale",
      label: "Average Sale",
      value: "$103.81",
      description: "Per transaction",
      icon: TrendingUp,
      change: "+5%",
      trend: "up"
    }
  ];

  const recentTransactions = [
    {
      id: "TXN-001",
      customer: "Walk-in Customer",
      items: 3,
      total: 89.50,
      paymentMethod: "Cash",
      time: "14:30"
    },
    {
      id: "TXN-002",
      customer: "Sarah Johnson",
      items: 1,
      total: 156.00,
      paymentMethod: "Card",
      time: "14:15"
    },
    {
      id: "TXN-003",
      customer: "Mike Davis",
      items: 2,
      total: 67.25,
      paymentMethod: "Card",
      time: "13:45"
    }
  ];

  const lowStockItems = [
    {
      name: "Premium Dog Food",
      currentStock: 3,
      reorderLevel: 10,
      category: "Food"
    },
    {
      name: "Cat Litter",
      currentStock: 5,
      reorderLevel: 15,
      category: "Accessories"
    },
    {
      name: "Bird Seed Mix",
      currentStock: 2,
      reorderLevel: 8,
      category: "Food"
    }
  ];

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "Cash":
        return <Banknote className="h-4 w-4" />;
      case "Card":
        return <CreditCard className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const recentTransactionsContent = (
    <div className="space-y-4">
      {recentTransactions.map((transaction) => (
        <div key={transaction.id} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
          <div className="flex items-center gap-3">
            {getPaymentMethodIcon(transaction.paymentMethod)}
            <div>
              <p className="text-sm font-medium">{transaction.id}</p>
              <p className="text-xs text-muted-foreground">
                {transaction.customer} • {transaction.items} items
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">${transaction.total.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">
              {transaction.paymentMethod} • {transaction.time}
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  const lowStockContent = (
    <div className="space-y-4">
      {lowStockItems.map((item, index) => (
        <div key={index} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
          <div className="flex items-center gap-3">
            <Package className="h-4 w-4 text-orange-600" />
            <div>
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.category}</p>
            </div>
          </div>
          <div className="text-right">
            <Badge variant="destructive">
              {item.currentStock} left
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">
              Reorder at {item.reorderLevel}
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  const sections: ContentSection[] = [
    {
      id: "recent-transactions",
      title: "Recent Transactions",
      description: "Latest sales from the POS system",
      icon: CreditCard,
      content: recentTransactionsContent,
      className: "md:col-span-1"
    },
    {
      id: "low-stock",
      title: "Low Stock Alert",
      description: "Items that need to be restocked",
      icon: AlertTriangle,
      content: lowStockContent,
      className: "md:col-span-1"
    }
  ];

  return (
    <SimpleDashboard
      title="Retail Management"
      description="Monitor point-of-sale transactions, inventory, and retail operations"
      icon={ShoppingCart}
      quickStats={quickStats}
      sections={sections}
    />
  );
};

export default RetailDashboard;
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { DollarSign, Package, ShoppingCart, TrendingUp, Users } from "lucide-react";

const StoreAnalytics = () => {
  // Mock data - in real app, this would come from API
  const stats = [
    {
      title: "Total Revenue",
      value: "$15,678",
      description: "This month",
      icon: DollarSign,
      trend: "+18%"
    },
    {
      title: "Orders",
      value: "234",
      description: "This month", 
      icon: ShoppingCart,
      trend: "+12%"
    },
    {
      title: "Products",
      value: "156",
      description: "Active products",
      icon: Package,
      trend: "+5%"
    },
    {
      title: "Customers",
      value: "89",
      description: "Active customers",
      icon: Users,
      trend: "+22%"
    }
  ];

  const recentOrders = [
    {
      id: "ORD-001",
      customer: "Sarah Johnson",
      amount: "$89.99",
      status: "Delivered",
      date: "2024-01-15"
    },
    {
      id: "ORD-002", 
      customer: "Mike Chen",
      amount: "$156.50",
      status: "Processing",
      date: "2024-01-14"
    },
    {
      id: "ORD-003",
      customer: "Emma Davis",
      amount: "$234.25",
      status: "Shipped",
      date: "2024-01-13"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
                <span className="text-green-600 ml-2">{stat.trend}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest orders from your store</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-sm text-muted-foreground">{order.customer}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{order.amount}</p>
                    <p className="text-sm text-muted-foreground">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
            <CardDescription>Best selling products this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Premium Pet Food</p>
                  <p className="text-sm text-muted-foreground">67 units sold</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">$2,345.67</p>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Pet Accessories Kit</p>
                  <p className="text-sm text-muted-foreground">45 units sold</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">$1,890.00</p>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Pet Grooming Supplies</p>
                  <p className="text-sm text-muted-foreground">38 units sold</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">$1,140.00</p>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StoreAnalytics;
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { BarChart3, ShoppingCart, Package, Receipt, Store } from "lucide-react";
import RetailDashboard from "@/components/RetailDashboard";
import RetailPOS from "@/components/RetailPOS";
import RetailInventory from "@/components/RetailInventory";
import RetailSales from "@/components/RetailSales";

const Retail = () => {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="pos" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Point of Sale
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Inventory
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Sales
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <RetailDashboard />
        </TabsContent>

        <TabsContent value="pos">
          <RetailPOS />
        </TabsContent>

        <TabsContent value="inventory">
          <RetailInventory />
        </TabsContent>

        <TabsContent value="sales">
          <RetailSales />
        </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Retail;
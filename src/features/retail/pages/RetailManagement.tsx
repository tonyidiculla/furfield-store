import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, ShoppingCart, Package, Receipt, Tag } from "lucide-react";
import StandardizedHeader from "@/components/StandardizedHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Physical Retail Components
import RetailDashboard from "@/components/RetailDashboard";
import RetailPOS from "@/components/RetailPOS";
import RetailInventory from "@/components/RetailInventory";
import RetailSales from "@/components/RetailSales";

const PhysicalStoreManagement = () => {
  const [activeTab, setActiveTab] = useState("dashboard");

  const renderPhysicalRetailTabs = () => (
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
  );

  return (
    <div className="min-h-screen bg-background">
      <StandardizedHeader 
        type="entity" 
        title="Physical Store Management"
        subtitle="Manage your physical retail operations and POS systems"
        homeRoute="/org-home"
      />
      <div className="container mx-auto p-6">
        {renderPhysicalRetailTabs()}
      </div>
    </div>
  );
};

export default PhysicalStoreManagement;
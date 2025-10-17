import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StandardizedHeader from "@/components/StandardizedHeader";
import { ShoppingCart, Package, ShoppingBag, TrendingUp } from "lucide-react";
import EstoreDashboard from "@/components/EstoreDashboard";
import EstoreProducts from "@/components/EstoreProducts";
import EstoreOrders from "@/components/EstoreOrders";
import EstorePromotions from "@/components/EstorePromotions";

const EstoreManagement = () => {
  return (
    <div className="min-h-screen bg-background">
      <StandardizedHeader 
        type="entity" 
        title="E-Store Management"
        subtitle="Manage your online store operations"
        homeRoute="/org-home"
      />
      <div className="container mx-auto p-6 space-y-6">
      
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger value="orders" className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="promotions" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Promotions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <EstoreDashboard />
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <EstoreProducts />
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <EstoreOrders />
        </TabsContent>

        <TabsContent value="promotions" className="space-y-6">
          <EstorePromotions />
        </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EstoreManagement;
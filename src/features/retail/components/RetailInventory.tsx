import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Plus, Search, Edit, Trash2, Package, AlertTriangle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

const RetailInventory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Mock inventory data
  const inventory = [
    {
      id: "1",
      name: "Premium Dog Food",
      sku: "DOG-001",
      category: "Food",
      currentStock: 150,
      reorderLevel: 20,
      maxStock: 200,
      costPrice: 28.50,
      sellingPrice: 42.99,
      supplier: "Pet Nutrition Co.",
      lastRestocked: "2024-01-10"
    },
    {
      id: "2",
      name: "Cat Litter Box",
      sku: "CAT-002",
      category: "Accessories",
      currentStock: 75,
      reorderLevel: 10,
      maxStock: 100,
      costPrice: 19.99,
      sellingPrice: 29.99,
      supplier: "Feline Essentials",
      lastRestocked: "2024-01-08"
    },
    {
      id: "3",
      name: "Bird Seed Mix",
      sku: "BIRD-003",
      category: "Food",
      currentStock: 5,
      reorderLevel: 15,
      maxStock: 50,
      costPrice: 9.99,
      sellingPrice: 15.99,
      supplier: "Avian Supplies Ltd.",
      lastRestocked: "2023-12-20"
    },
    {
      id: "4",
      name: "Dog Leash",
      sku: "DOG-004",
      category: "Accessories",
      currentStock: 0,
      reorderLevel: 5,
      maxStock: 25,
      costPrice: 12.00,
      sellingPrice: 18.50,
      supplier: "Pet Gear Pro",
      lastRestocked: "2023-12-15"
    }
  ];

  const categories = [...new Set(inventory.map(item => item.category))];

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStockStatus = (currentStock: number, reorderLevel: number) => {
    if (currentStock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    if (currentStock <= reorderLevel) {
      return <Badge variant="secondary">Low Stock</Badge>;
    }
    return <Badge variant="default">In Stock</Badge>;
  };

  const getStockColor = (currentStock: number, reorderLevel: number) => {
    if (currentStock === 0) return "text-red-600";
    if (currentStock <= reorderLevel) return "text-orange-600";
    return "";
  };

  const calculateMargin = (costPrice: number, sellingPrice: number) => {
    const margin = ((sellingPrice - costPrice) / sellingPrice) * 100;
    return margin.toFixed(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Inventory Management</h2>
          <p className="text-muted-foreground">Track stock levels and manage product inventory</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventory.length}</div>
            <p className="text-xs text-muted-foreground">Active SKUs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {inventory.filter(item => item.currentStock <= item.reorderLevel && item.currentStock > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {inventory.filter(item => item.currentStock === 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Urgent restock</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${inventory.reduce((sum, item) => sum + (item.currentStock * item.costPrice), 0).toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground">At cost price</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
          <CardDescription>
            Monitor stock levels and manage product information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products, SKUs, or suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead>Pricing</TableHead>
                  <TableHead>Margin</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.sku} • {item.category}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className={`font-medium ${getStockColor(item.currentStock, item.reorderLevel)}`}>
                          {item.currentStock} / {item.maxStock}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Reorder at {item.reorderLevel}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">${item.sellingPrice.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">
                          Cost: ${item.costPrice.toFixed(2)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {calculateMargin(item.costPrice, item.sellingPrice)}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{item.supplier}</p>
                        <p className="text-xs text-muted-foreground">
                          Last: {new Date(item.lastRestocked).toLocaleDateString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStockStatus(item.currentStock, item.reorderLevel)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RetailInventory;
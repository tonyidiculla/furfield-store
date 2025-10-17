import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Plus, Search, Edit, Trash2, Tag, Calendar } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

const StorePromotions = () => {
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data - in real app, this would come from API
  const promotions = [
    {
      id: "1",
      name: "Store Launch Sale",
      promoCode: "LAUNCH25",
      discountType: "percentage",
      discountValue: 25,
      minimumOrder: 50,
      maxUses: 200,
      currentUses: 45,
      validFrom: "2024-01-01",
      validTo: "2024-01-31",
      isActive: true
    },
    {
      id: "2",
      name: "Free Store Delivery",
      promoCode: "FREEDELIVERY",
      discountType: "fixed",
      discountValue: 10,
      minimumOrder: 75,
      maxUses: 300,
      currentUses: 89,
      validFrom: "2024-01-01",
      validTo: "2024-12-31",
      isActive: true
    },
    {
      id: "3",
      name: "Pet Lover Special",
      promoCode: "PETLOVER15",
      discountType: "percentage",
      discountValue: 15,
      minimumOrder: 30,
      maxUses: 500,
      currentUses: 234,
      validFrom: "2023-12-01",
      validTo: "2024-06-30",
      isActive: true
    },
    {
      id: "4",
      name: "Valentine's Day Deal",
      promoCode: "VALENTINE40",
      discountType: "fixed",
      discountValue: 40,
      minimumOrder: 150,
      maxUses: 100,
      currentUses: 100,
      validFrom: "2024-02-10",
      validTo: "2024-02-16",
      isActive: false
    }
  ];

  const filteredPromotions = promotions.filter(promotion =>
    promotion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    promotion.promoCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (promotion: any) => {
    const now = new Date();
    const validFrom = new Date(promotion.validFrom);
    const validTo = new Date(promotion.validTo);
    
    if (!promotion.isActive) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    if (promotion.currentUses >= promotion.maxUses) {
      return <Badge variant="destructive">Limit Reached</Badge>;
    }
    if (now < validFrom) {
      return <Badge variant="outline">Scheduled</Badge>;
    }
    if (now > validTo) {
      return <Badge variant="secondary">Expired</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  const formatDiscount = (type: string, value: number) => {
    return type === "percentage" ? `${value}%` : `$${value}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Store Promotions</h2>
          <p className="text-muted-foreground">Create and manage promotional campaigns</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Promotion
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Uses</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">368</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Discount Given</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1,890</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18.7%</div>
            <p className="text-xs text-muted-foreground">Promo to purchase</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Promotion Campaigns</CardTitle>
          <CardDescription>
            Manage your store promotional codes and discount campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search promotions or promo codes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Promotion</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Valid Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPromotions.map((promotion) => (
                  <TableRow key={promotion.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{promotion.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Min. order: ${promotion.minimumOrder}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {promotion.promoCode}
                      </code>
                    </TableCell>
                    <TableCell>
                      {formatDiscount(promotion.discountType, promotion.discountValue)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {promotion.currentUses} / {promotion.maxUses}
                        </p>
                        <div className="w-full bg-muted rounded-full h-2 mt-1">
                          <div 
                            className="bg-primary rounded-full h-2" 
                            style={{ 
                              width: `${(promotion.currentUses / promotion.maxUses) * 100}%` 
                            }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{new Date(promotion.validFrom).toLocaleDateString()}</p>
                        <p className="text-muted-foreground">
                          to {new Date(promotion.validTo).toLocaleDateString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(promotion)}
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

export default StorePromotions;
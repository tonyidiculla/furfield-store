import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Search, Download, Eye, Receipt, Calendar } from "lucide-react";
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

const RetailSales = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [timeFilter, setTimeFilter] = useState("today");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Mock sales data
  const sales = [
    {
      id: "TXN-001",
      timestamp: "2024-01-15 14:30:25",
      customerName: "Walk-in Customer",
      items: [
        { name: "Premium Dog Food", quantity: 1, price: 42.99 },
        { name: "Dog Leash", quantity: 1, price: 18.50 },
        { name: "Cat Toy Set", quantity: 1, price: 24.99 }
      ],
      subtotal: 86.48,
      tax: 6.92,
      total: 93.40,
      paymentMethod: "Cash",
      cashierName: "Sarah Johnson"
    },
    {
      id: "TXN-002",
      timestamp: "2024-01-15 14:15:10",
      customerName: "Sarah Johnson",
      items: [
        { name: "Cat Litter Box", quantity: 1, price: 29.99 },
        { name: "Bird Seed Mix", quantity: 2, price: 15.99 }
      ],
      subtotal: 61.97,
      tax: 4.96,
      total: 66.93,
      paymentMethod: "Card",
      cashierName: "Mike Davis"
    },
    {
      id: "TXN-003",
      timestamp: "2024-01-15 13:45:33",
      customerName: "Mike Davis",
      items: [
        { name: "Fish Tank Filter", quantity: 1, price: 67.99 }
      ],
      subtotal: 67.99,
      tax: 5.44,
      total: 73.43,
      paymentMethod: "Card",
      cashierName: "Sarah Johnson"
    },
    {
      id: "TXN-004",
      timestamp: "2024-01-15 12:20:15",
      customerName: "Emily Wilson",
      items: [
        { name: "Premium Dog Food", quantity: 2, price: 42.99 },
        { name: "Dog Leash", quantity: 1, price: 18.50 }
      ],
      subtotal: 104.48,
      tax: 8.36,
      total: 112.84,
      paymentMethod: "Mobile",
      cashierName: "Mike Davis"
    }
  ];

  const filteredSales = sales.filter(sale => {
    const matchesSearch = sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.cashierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPayment = paymentFilter === "all" || sale.paymentMethod.toLowerCase() === paymentFilter;
    return matchesSearch && matchesPayment;
  });

  const getPaymentMethodBadge = (method: string) => {
    const variants = {
      "Cash": "default",
      "Card": "secondary",
      "Mobile": "outline"
    } as const;
    return <Badge variant={variants[method as keyof typeof variants] || "outline"}>{method}</Badge>;
  };

  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalTransactions = filteredSales.length;
  const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sales Report</h2>
          <p className="text-muted-foreground">View transaction history and sales analytics</p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Sales Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {totalTransactions} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Sale</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${averageTransaction.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Per transaction</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tax</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${filteredSales.reduce((sum, sale) => sum + sale.tax, 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Collected today</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            Detailed view of all sales transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions, customers, or cashiers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={timeFilter} onValueChange={setTimeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Time period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="card">Card</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Cashier</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{sale.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {new Date(sale.timestamp).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(sale.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{sale.customerName}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{sale.items.length} items</p>
                        <p className="text-sm text-muted-foreground">
                          {sale.items[0].name}
                          {sale.items.length > 1 && ` +${sale.items.length - 1} more`}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">${sale.total.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">
                          +${sale.tax.toFixed(2)} tax
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getPaymentMethodBadge(sale.paymentMethod)}
                    </TableCell>
                    <TableCell>{sale.cashierName}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Receipt className="h-4 w-4" />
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

export default RetailSales;
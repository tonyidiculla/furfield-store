import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Separator } from '@/shared/components/ui/separator';
import { Button } from '@/shared/components/ui/button';
import { 
  Receipt, 
  Calendar, 
  DollarSign,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { useBillingRecords } from '@/shared/hooks/useBilling';

interface BillingHistoryProps {
  patientId: string;
  patientName: string;
}

const BillingHistory = ({ patientId, patientName }: BillingHistoryProps) => {
  const { billingRecords, loading } = useBillingRecords(patientId);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'invoiced': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Billing History for {patientName}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {billingRecords.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              No billing records found
            </h3>
            <p className="text-sm text-muted-foreground">
              This patient has no billing records yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {billingRecords.map((record, index) => (
              <div key={record.id}>
                <div className="space-y-4">
                  {/* Billing Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(record.status)}>
                          {record.status}
                        </Badge>
                        {record.invoice_number && (
                          <Badge variant="outline">
                            Invoice: {record.invoice_number}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(record.billing_date).toLocaleDateString()}
                        </div>
                        {record.due_date && (
                          <div className="flex items-center gap-1">
                            <AlertCircle className="h-4 w-4" />
                            Due: {new Date(record.due_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Amount</div>
                      <div className="font-semibold text-lg flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {record.amount.toFixed(2)} {record.currency}
                      </div>
                    </div>
                  </div>

                  {/* Service Description */}
                  <div>
                    <h4 className="font-medium text-sm mb-2">Service</h4>
                    <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                      {record.service_description}
                    </p>
                  </div>

                  {/* Payment Information */}
                  {record.payment_method && record.payment_date && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                          <CreditCard className="h-4 w-4" />
                          Payment Method
                        </h4>
                        <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                          {record.payment_method}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-sm mb-2">Payment Date</h4>
                        <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                          {new Date(record.payment_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {record.notes && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Notes</h4>
                      <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                        {record.notes}
                      </p>
                    </div>
                  )}
                </div>
                
                {index < billingRecords.length - 1 && <Separator className="my-6" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BillingHistory;
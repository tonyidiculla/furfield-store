import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { CreditCard, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  consultationId?: string;
  patientActivationId?: string;
  defaultAmount?: number;
  onPaymentSuccess: (paymentData: any) => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  patientName,
  consultationId,
  patientActivationId,
  defaultAmount = 500,
  onPaymentSuccess,
}) => {
  const [amount, setAmount] = useState(defaultAmount);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');

  const handlePayment = async () => {
    try {
      setLoading(true);
      setPaymentStatus('processing');

      // Create payment order
      const { data, error } = await supabase.functions.invoke('create-razorpay-payment', {
        body: {
          amount,
          currency: 'USD',
          patientName,
          consultationId,
          patientActivationId,
          notes
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to create payment order');
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to create payment order');
      }

      const { order, keyId } = data;

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
        });
      }

      // Configure Razorpay options
      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'VetHMS',
        description: `Payment for ${patientName}`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // Verify payment
            const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
              body: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              }
            });

            if (verifyError || !verifyData.success) {
              throw new Error('Payment verification failed');
            }

            setPaymentStatus('success');
            toast.success('Payment completed successfully!');
            onPaymentSuccess(verifyData.paymentRecord);
            
            setTimeout(() => {
              onClose();
              setPaymentStatus('idle');
            }, 2000);

          } catch (error) {
            console.error('Payment verification error:', error);
            setPaymentStatus('failed');
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: patientName,
        },
        notes: {
          patient_name: patientName,
          consultation_id: consultationId || '',
          patient_activation_id: patientActivationId || ''
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function() {
            if (paymentStatus === 'processing') {
              setPaymentStatus('failed');
              toast.error('Payment was cancelled');
            }
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Payment initiation error:', error);
      setPaymentStatus('failed');
      toast.error(error instanceof Error ? error.message : 'Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAmount(defaultAmount);
    setNotes('');
    setPaymentStatus('idle');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment for {patientName}
          </DialogTitle>
        </DialogHeader>

        {paymentStatus === 'idle' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Details</CardTitle>
                <CardDescription>
                  Enter the amount to be charged for this consultation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min="1"
                    step="0.01"
                    placeholder="Enter amount"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes for this payment"
                    rows={3}
                  />
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">Total Amount:</span>
                  <span className="text-lg font-bold">₹{amount.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                onClick={handlePayment} 
                disabled={loading || amount <= 0}
                className="min-w-[120px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Pay Now'
                )}
              </Button>
            </div>
          </div>
        )}

        {paymentStatus === 'processing' && (
          <div className="text-center py-8">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Processing Payment</h3>
            <p className="text-muted-foreground">
              Please complete the payment in the Razorpay window
            </p>
          </div>
        )}

        {paymentStatus === 'success' && (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <h3 className="text-lg font-semibold mb-2 text-green-700">Payment Successful!</h3>
            <p className="text-muted-foreground">
              Payment of ₹{amount.toFixed(2)} has been processed successfully
            </p>
          </div>
        )}

        {paymentStatus === 'failed' && (
          <div className="text-center py-8">
            <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
            <h3 className="text-lg font-semibold mb-2 text-red-700">Payment Failed</h3>
            <p className="text-muted-foreground mb-4">
              There was an issue processing your payment
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={() => setPaymentStatus('idle')}>
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
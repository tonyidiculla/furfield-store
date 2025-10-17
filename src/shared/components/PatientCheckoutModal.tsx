import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';
import { Label } from '@/shared/components/ui/label';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { usePatientCheckout } from '@/shared/hooks/usePatientCheckout';
import { PatientActivation } from '@/shared/hooks/usePetActivations';
import { PaymentModal } from './PaymentModal';
import { LogOut, Clock, User, Calendar, CreditCard } from 'lucide-react';

interface PatientCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  activation: PatientActivation | null;
  consultationId?: string;
}

export const PatientCheckoutModal: React.FC<PatientCheckoutModalProps> = ({ 
  isOpen, 
  onClose, 
  activation, 
  consultationId 
}) => {
  const [notes, setNotes] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const { checkoutPatient, loading } = usePatientCheckout();

  const handleCheckout = async () => {
    if (!activation || !consultationId) return;

    const result = await checkoutPatient({
      consultationId,
      petId: activation.id,
      notes: notes.trim() || undefined,
      totalAmount: billAmount ? parseFloat(billAmount) : undefined
    });

    if (result.success) {
      onClose();
      setNotes('');
      setBillAmount('');
    }
  };

  const handlePaymentSuccess = (paymentData: any) => {
    setBillAmount(paymentData.amount.toString());
    setShowPayment(false);
    // Auto-checkout after successful payment
    setTimeout(() => {
      handleCheckout();
    }, 1000);
  };

  const getPatientName = () => {
    if (!activation) return 'Unknown Patient';
    return `${activation.name} - ${activation.species}`;
  };

  if (!activation) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5" />
              Patient Checkout
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Patient Information */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {getPatientName()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Owner: {activation.owner.first_name} {activation.owner.last_name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Created: {new Date(activation.created_at).toLocaleDateString()}
                </span>
                <Badge variant="outline" className="ml-auto">
                  {activation.display_status}
                </Badge>
              </div>
            </div>

            {/* Checkout Notes */}
            <div className="space-y-2">
              <Label htmlFor="checkout-notes">Checkout Notes (Optional)</Label>
              <Textarea
                id="checkout-notes"
                placeholder="Any additional notes for checkout..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            {/* Final Bill Amount */}
            <div className="space-y-2">
              <Label htmlFor="bill-amount">Final Bill Amount (Optional)</Label>
              <Input
                id="bill-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                For record keeping purposes. Use "Pay & Checkout" for payment processing.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowPayment(true)}
                className="flex-1"
                disabled={loading}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Pay & Checkout
              </Button>
              <Button
                onClick={handleCheckout}
                className="flex-1"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Complete Checkout'}
              </Button>
            </div>

            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Checking out will deactivate this patient's EMR access. 
                The consultation will be marked as completed and the patient will need to be 
                re-activated for future visits.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        patientName={getPatientName()}
        consultationId={consultationId}
        patientActivationId={activation?.id}
        defaultAmount={billAmount ? parseFloat(billAmount) : 500}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
};
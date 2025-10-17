import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Loader2, Shield, Phone } from "lucide-react";
import { useOTPVerification } from "@/shared/hooks/useOTPVerification";

interface OTPVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  phoneNumber: string;
  email?: string;
  otpType: 'emr_activation' | 'patient_registration' | 'consent_verification';
  patientId?: string;
  ownerId?: string;
  ownerName?: string;
  petName?: string;
  title: string;
  description: string;
}

const OTPVerificationModal = ({
  isOpen,
  onClose,
  onSuccess,
  phoneNumber,
  email,
  otpType,
  patientId,
  ownerId,
  ownerName,
  petName,
  title,
  description
}: OTPVerificationModalProps) => {
  const [otpCode, setOtpCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const { sendOTP, verifyOTP, resetOTP, isLoading, otpId, isOTPSent } = useOTPVerification();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (isOpen) {
      handleSendOTP();
    } else {
      resetOTP();
      setOtpCode("");
      setCountdown(0);
    }
  }, [isOpen]);

  const handleSendOTP = async () => {
    const result = await sendOTP({
      phoneNumber,
      email,
      otpType,
      patientId,
      ownerId,
      ownerName,
      petName
    });

    if (result) {
      setCountdown(600); // 10 minutes countdown
    }
  };

  const handleVerifyOTP = async () => {
    if (!otpId || !otpCode.trim()) return;

    const verified = await verifyOTP({
      otpId,
      otpCode: otpCode.trim()
    });

    if (verified) {
      onSuccess();
      onClose();
    }
  };

  const handleResendOTP = () => {
    if (countdown === 0) {
      handleSendOTP();
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {description}
          </div>

          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{phoneNumber}</span>
            {countdown > 0 && (
              <span className="text-xs text-green-600 ml-auto">
                Expires in {formatCountdown(countdown)}
              </span>
            )}
          </div>

          {isOTPSent && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="otp">Enter 6-digit OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-lg tracking-widest font-mono"
                />
              </div>

              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResendOTP}
                  disabled={countdown > 0 || isLoading}
                >
                  {countdown > 0 ? `Resend in ${Math.ceil(countdown / 60)}m` : 'Resend OTP'}
                </Button>

                <Button
                  onClick={handleVerifyOTP}
                  disabled={otpCode.length !== 6 || isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify & Continue
                </Button>
              </div>
            </div>
          )}

          {!isOTPSent && (
            <div className="text-center">
              <Button onClick={handleSendOTP} disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send OTP
              </Button>
            </div>
          )}

          <div className="text-xs text-muted-foreground text-center">
            <p>By continuing, you consent to the processing of your data for medical records management.</p>
            <p className="mt-1">OTP is valid for 10 minutes.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OTPVerificationModal;
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface ConsultationCompletionCardProps {
  consultationId?: string;
  petName?: string;
  ownerName?: string;
  onConsultationCompleted?: () => void;
}

export const ConsultationCompletionCard = ({}: ConsultationCompletionCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Consultation Completion
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Consultation functionality is not yet available. Database tables need to be created first.
          </AlertDescription>
        </Alert>
        <p className="text-muted-foreground mt-4">
          This card will allow veterinarians to complete consultations and add notes 
          once the consultation system is implemented.
        </p>
      </CardContent>
    </Card>
  );
};

export default ConsultationCompletionCard;
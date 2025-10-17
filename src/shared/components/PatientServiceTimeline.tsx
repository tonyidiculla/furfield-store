import React from 'react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { 
  Calendar, 
  Stethoscope, 
  TestTube, 
  Scissors, 
  Bed,
  DollarSign,
  FileText,
  Eye,
  Download,
  Pill,
  ShoppingCart,
  Syringe,
  AlertTriangle,
  Heart,
  Sparkles
} from 'lucide-react';
import { ServiceHistoryItem } from '@/shared/hooks/usePatientServiceHistory';
import { format } from 'date-fns';

interface PatientServiceTimelineProps {
  services: ServiceHistoryItem[];
  onViewDetails?: (service: ServiceHistoryItem) => void;
  onDownloadReport?: (service: ServiceHistoryItem) => void;
}

const getServiceIcon = (type: string) => {
  switch (type) {
    case 'appointment':
      return <Calendar className="h-4 w-4" />;
    case 'consultation':
      return <Stethoscope className="h-4 w-4" />;
    case 'diagnostic_test':
    case 'diagnostic_report':
      return <TestTube className="h-4 w-4" />;
    case 'surgery':
      return <Scissors className="h-4 w-4" />;
    case 'inpatient_admission':
      return <Bed className="h-4 w-4" />;
    case 'pharmacy_prescription':
    case 'pharmacy_purchase':
      return <Pill className="h-4 w-4" />;
    case 'store_purchase':
      return <ShoppingCart className="h-4 w-4" />;
    case 'vaccination':
      return <Syringe className="h-4 w-4" />;
    case 'emergency':
      return <AlertTriangle className="h-4 w-4" />;
    case 'follow_up':
      return <Heart className="h-4 w-4" />;
    case 'dental':
    case 'anesthesia':
    case 'grooming':
    case 'boarding':
      return <Sparkles className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
};

const getServiceColor = (type: string) => {
  switch (type) {
    case 'appointment':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'consultation':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'diagnostic_test':
    case 'diagnostic_report':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'surgery':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'inpatient_admission':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'pharmacy_prescription':
    case 'pharmacy_purchase':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'store_purchase':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'vaccination':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'emergency':
      return 'bg-red-200 text-red-900 border-red-300';
    case 'follow_up':
      return 'bg-pink-100 text-pink-800 border-pink-200';
    case 'dental':
    case 'anesthesia':
    case 'grooming':
    case 'boarding':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'scheduled':
      return 'bg-blue-100 text-blue-800';
    case 'in-progress':
      return 'bg-yellow-100 text-yellow-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'pending':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const PatientServiceTimeline: React.FC<PatientServiceTimelineProps> = ({
  services,
  onViewDetails,
  onDownloadReport
}) => {
  if (services.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Stethoscope className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No service history found for this patient.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {services.map((service, index) => (
        <Card key={service.id} className="relative">
          {/* Timeline connector */}
          {index < services.length - 1 && (
            <div className="absolute left-6 top-16 bottom-0 w-px bg-border" />
          )}
          
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              {/* Service type icon */}
              <div className={`
                flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
                ${getServiceColor(service.type)}
              `}>
                {getServiceIcon(service.type)}
              </div>

              {/* Service details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                      {service.title}
                    </h3>
                    <Badge 
                      variant="outline" 
                      className={getStatusColor(service.status)}
                    >
                      {service.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(service.date), 'MMM dd, yyyy HH:mm')}
                  </div>
                </div>

                <p className="text-muted-foreground mb-2">
                  {service.description}
                </p>

                {service.veterinarian && (
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Veterinarian:</strong> {service.veterinarian}
                  </p>
                )}

                {service.cost && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                    <DollarSign className="h-4 w-4" />
                    <span>${service.cost.toFixed(2)}</span>
                  </div>
                )}

                {service.notes && (
                  <p className="text-sm text-muted-foreground mb-3">
                    <strong>Notes:</strong> {service.notes}
                  </p>
                )}

                {/* Action buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails?.(service)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  
                  {(service.type === 'consultation' || service.type === 'diagnostic_test' || service.type === 'diagnostic_report') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDownloadReport?.(service)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download Report
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
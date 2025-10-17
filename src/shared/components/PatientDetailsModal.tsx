import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Separator } from '@/shared/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Heart,
  PawPrint,
  Activity,
  FileText,
  Clock
} from 'lucide-react';

interface PatientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: any;
}

export const PatientDetailsModal: React.FC<PatientDetailsModalProps> = ({ 
  isOpen, 
  onClose, 
  patient 
}) => {
  if (!patient) return null;

  const getSpeciesIcon = (species: string) => {
    switch (species.toLowerCase()) {
      case 'dog':
        return <PawPrint className="h-4 w-4" />;
      case 'cat':
        return <Heart className="h-4 w-4" />;
      default:
        return <PawPrint className="h-4 w-4" />;
    }
  };

  const getSpeciesColor = (species: string) => {
    switch (species.toLowerCase()) {
      case 'dog':
        return 'bg-blue-100 text-blue-800';
      case 'cat':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getSpeciesIcon(patient.species)}
            Patient Details - {patient.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PawPrint className="h-5 w-5" />
                Pet Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="font-semibold">{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Species</p>
                  <Badge className={getSpeciesColor(patient.species)}>
                    {patient.species}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Breed</p>
                  <p>{patient.breed || 'Mixed'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Age</p>
                  <p>{patient.age || 'Unknown'} years</p>
                </div>
                {patient.weight && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Weight</p>
                    <p>{patient.weight} kg</p>
                  </div>
                )}
                {patient.color && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Color</p>
                    <p>{patient.color}</p>
                  </div>
                )}
              </div>
              
              {patient.microchipId && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Microchip ID</p>
                  <p className="font-mono text-sm">{patient.microchipId}</p>
                </div>
              )}

              {patient.medicalNotes && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Medical Notes</p>
                  <p className="text-sm bg-muted p-3 rounded-lg">{patient.medicalNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Owner Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Owner Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {patient.owner?.name || `${patient.owner?.first_name} ${patient.owner?.last_name}`}
                  </span>
                </div>
                
                {patient.owner?.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{patient.owner.email}</span>
                  </div>
                )}
                
                {patient.owner?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{patient.owner.phone}</span>
                  </div>
                )}
                
                {(patient.owner?.address || patient.owner?.city) && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {patient.owner.address ? patient.owner.address : ''}
                      {patient.owner.city && patient.owner.address ? ', ' : ''}
                      {patient.owner.city || ''}
                      {patient.owner.state ? `, ${patient.owner.state}` : ''}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status and Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Status & Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Current Status</p>
                  <Badge className={getStatusColor(patient.status || patient.presenceStatus)}>
                    {patient.status || patient.presenceStatus || 'Unknown'}
                  </Badge>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">EMR Status</p>
                  <Badge className={patient.emrActivated ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {patient.emrActivated ? 'EMR Active' : 'EMR Inactive'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {patient.registrationDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Registered: {new Date(patient.registrationDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                {patient.lastUpdate && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Last Updated: {new Date(patient.lastUpdate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => {
              // You can add additional actions here like edit functionality
              console.log('Edit patient:', patient);
            }}>
              <FileText className="h-4 w-4 mr-2" />
              View Records
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { PatientCheckoutModal } from './PatientCheckoutModal';
import { usePetActivations } from '@/shared/hooks/usePetActivations';
import { LogOut, Clock, User, Calendar, RefreshCw } from 'lucide-react';

export const ActivePatientsView = () => {
  const { activePatients, loading, refetch } = usePetActivations();
  const [selectedActivation, setSelectedActivation] = useState<any>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  const handleCheckoutClick = (activation: any) => {
    setSelectedActivation(activation);
    setIsCheckoutModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCheckoutModalOpen(false);
    setSelectedActivation(null);
    refetch(); // Refresh the list after checkout
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading active patients...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Active Patients</h2>
        <Button variant="outline" onClick={refetch} size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {activePatients.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No active patients</p>
              <p className="text-sm">Patients will appear here when activated for consultations</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {activePatients.map((activation) => (
            <Card key={activation.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {activation.name} - {activation.species}
                  </CardTitle>
                  <Badge variant="secondary">{activation.display_status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Owner: {activation.owner.first_name} {activation.owner.last_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Created: {new Date(activation.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                {activation.breed && (
                  <div className="text-sm text-muted-foreground">
                    Breed: {activation.breed}
                  </div>
                )}

                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-sm">Pet ID: {activation.platform_id || activation.id}</p>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckoutClick(activation)}
                    className="flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Checkout Patient
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <PatientCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={handleCloseModal}
        activation={selectedActivation}
        consultationId={selectedActivation?.consultation_id}
      />
    </div>
  );
};
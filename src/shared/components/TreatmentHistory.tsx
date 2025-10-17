import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Separator } from '@/shared/components/ui/separator';
import { 
  Calendar, 
  User, 
  Building2, 
  FileText, 
  Pill,
  Clock,
  AlertCircle,
  Plus,
  Download
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuditLogger } from '@/shared/hooks/useAuditLogger';

interface TreatmentRecord {
  id: string;
  hospital_id: string;
  treating_veterinarian_id?: string;
  veterinarian_name?: string;
  treatment_date: string;
  diagnosis?: string;
  treatment_plan?: string;
  medications: any;
  status: string;
  priority: string;
  follow_up_date?: string;
  follow_up_required: boolean;
  treatment_notes?: string;
  created_at: string;
  updated_at: string;
  hospital?: {
    name: string;
  };
  documents?: Array<{
    id: string;
    document_name: string;
    document_type: string;
    file_url: string;
    uploaded_at: string;
  }>;
}

interface TreatmentHistoryProps {
  petId: string;
  petName: string;
  currentHospitalId: string;
}

const TreatmentHistory = ({ petId, petName, currentHospitalId }: TreatmentHistoryProps) => {
  const [treatments, setTreatments] = useState<TreatmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { logAuditEvent } = useAuditLogger();

  useEffect(() => {
    fetchTreatmentHistory();
    // Log patient view for audit
    logAuditEvent({
      action: 'VIEW_PATIENT',
      resource_type: 'patient',
      resource_id: petId,
      resource_identifier: petName,
      metadata: { compliance_category: 'patient_access' }
    });
  }, [petId, currentHospitalId, petName, logAuditEvent]);

  const fetchTreatmentHistory = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('treatment_records')
        .select(`
          *,
          documents:treatment_documents(
            id,
            document_name,
            document_type,
            file_url,
            uploaded_at
          )
        `)
        .eq('pet_id', petId)
        .order('treatment_date', { ascending: false });

      if (error) {
        console.error('Error fetching treatment history:', error);
        return;
      }

      // Transform the data to handle medications JSON and ensure proper typing
      const transformedData = (data || []).map(record => ({
        ...record,
        medications: Array.isArray(record.medications) ? record.medications : 
                    record.medications ? JSON.parse(record.medications as string) : [],
        documents: record.documents || []
      })) as TreatmentRecord[];

      setTreatments(transformedData);
    } catch (error) {
      console.error('Error fetching treatment history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'routine': return 'bg-green-100 text-green-800';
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
          <FileText className="h-5 w-5" />
          Treatment History for {petName}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {treatments.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              No treatment records found
            </h3>
            <p className="text-sm text-muted-foreground">
              This patient has no recorded treatments yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {treatments.map((treatment, index) => (
              <div key={treatment.id}>
                <div className="space-y-4">
                  {/* Treatment Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(treatment.status)}>
                          {treatment.status}
                        </Badge>
                        <Badge className={getPriorityColor(treatment.priority)}>
                          {treatment.priority}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(treatment.treatment_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          Hospital Treatment
                        </div>
                        {treatment.veterinarian_name && (
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {treatment.veterinarian_name}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Treatment Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {treatment.diagnosis && (
                      <div>
                        <h4 className="font-medium text-sm mb-2">Diagnosis</h4>
                        <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                          {treatment.diagnosis}
                        </p>
                      </div>
                    )}
                    {treatment.treatment_plan && (
                      <div>
                        <h4 className="font-medium text-sm mb-2">Treatment Plan</h4>
                        <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                          {treatment.treatment_plan}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Medications */}
                  {treatment.medications && treatment.medications.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Pill className="h-4 w-4" />
                        Medications
                      </h4>
                      <div className="space-y-2">
                        {treatment.medications.map((medication, medIndex) => (
                          <div key={medIndex} className="bg-muted/30 p-3 rounded text-sm">
                            <div className="font-medium">{medication.name}</div>
                            <div className="text-muted-foreground">
                              {medication.dosage} - {medication.frequency}
                            </div>
                            {medication.duration && (
                              <div className="text-muted-foreground text-xs">
                                Duration: {medication.duration}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Treatment Notes */}
                  {treatment.treatment_notes && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Notes</h4>
                      <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                        {treatment.treatment_notes}
                      </p>
                    </div>
                  )}

                  {/* Follow-up */}
                  {treatment.follow_up_required && treatment.follow_up_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-orange-500" />
                      <span>Follow-up required by {new Date(treatment.follow_up_date).toLocaleDateString()}</span>
                    </div>
                  )}

                  {/* Documents */}
                  {treatment.documents && treatment.documents.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Documents</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {treatment.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between bg-muted/30 p-3 rounded">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4" />
                              <div>
                                <div className="text-sm font-medium">{doc.document_name}</div>
                                <div className="text-xs text-muted-foreground">{doc.document_type}</div>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                              <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                <Download className="h-4 w-4" />
                              </a>
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {index < treatments.length - 1 && <Separator className="my-6" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TreatmentHistory;
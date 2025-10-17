import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Phone, User, Building, Clock, Save, X } from 'lucide-react';

interface UserRoleAssignment {
  id: string;
  user_id: string;
  system_role_id: string;
  hospital_id: string | null;
  professional_email?: string;
  professional_phone?: string;
  professional_contact_notes?: string;
  is_active: boolean;
  expires_at: string | null;
  system_role: {
    role_name: string;
    display_name: string;
    department: string;
    level: number;
  };
  hospital?: {
    name: string;
    display_id: string;
  };
}

interface ProfessionalContactRoleEditorProps {
  assignment: UserRoleAssignment | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const ProfessionalContactRoleEditor = ({
  assignment,
  isOpen,
  onClose,
  onSave
}: ProfessionalContactRoleEditorProps) => {
  const [professionalEmail, setProfessionalEmail] = useState(assignment?.professional_email || '');
  const [professionalPhone, setProfessionalPhone] = useState(assignment?.professional_phone || '');
  const [contactNotes, setContactNotes] = useState(assignment?.professional_contact_notes || '');
  const [expiresAt, setExpiresAt] = useState(
    assignment?.expires_at ? new Date(assignment.expires_at).toISOString().slice(0, 16) : ''
  );
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (!assignment) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('global_user_role_assignments')
        .update({
          professional_email: professionalEmail || null,
          professional_phone: professionalPhone || null,
          professional_contact_notes: contactNotes || null,
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        })
        .eq('id', assignment.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Professional contact information updated successfully",
      });

      onSave();
      onClose();
    } catch (error) {
      console.error('Error updating role assignment:', error);
      toast({
        title: "Error",
        description: "Failed to update professional contact information",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!assignment) return;
    
    // Reset form to original values
    setProfessionalEmail(assignment.professional_email || '');
    setProfessionalPhone(assignment.professional_phone || '');
    setContactNotes(assignment.professional_contact_notes || '');
    setExpiresAt(
      assignment.expires_at ? new Date(assignment.expires_at).toISOString().slice(0, 16) : ''
    );
    onClose();
  };

  if (!assignment) return null;

  const getExpirationStatus = () => {
    if (!assignment.expires_at) return { status: 'permanent', color: 'text-green-600' };
    
    const expirationDate = new Date(assignment.expires_at);
    const now = new Date();
    const daysUntilExpiration = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiration < 0) {
      return { status: 'expired', color: 'text-red-600' };
    } else if (daysUntilExpiration <= 7) {
      return { status: 'expiring_soon', color: 'text-orange-600' };
    } else {
      return { status: 'active', color: 'text-blue-600' };
    }
  };

  const expirationStatus = getExpirationStatus();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Edit Professional Contact Information
          </DialogTitle>
          <DialogDescription>
            Update professional contact details for this role assignment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Role Information Card */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Role</h4>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{assignment.system_role.display_name}</Badge>
                    <Badge variant="secondary" className="text-xs">
                      Level {assignment.system_role.level}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Department</h4>
                  <p className="text-sm">{assignment.system_role.department.replace(/_/g, ' ')}</p>
                </div>

                {assignment.hospital && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Entity</h4>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{assignment.hospital.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {assignment.hospital.display_id}
                      </Badge>
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Status</h4>
                  <div className={`flex items-center gap-1 text-sm ${expirationStatus.color}`}>
                    <Clock className="h-4 w-4" />
                    {assignment.expires_at ? (
                      <span>
                        {expirationStatus.status === 'expired' 
                          ? 'Expired' 
                          : `Expires ${new Date(assignment.expires_at).toLocaleDateString()}`}
                      </span>
                    ) : (
                      <span>Permanent</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Contact Form */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Professional Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="professional-email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Professional Email
                </Label>
                <Input
                  id="professional-email"
                  type="email"
                  value={professionalEmail}
                  onChange={(e) => setProfessionalEmail(e.target.value)}
                  placeholder="professional@hospital.com"
                />
                <p className="text-xs text-muted-foreground">
                  Email address used for professional communications in this role
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="professional-phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Professional Phone
                </Label>
                <Input
                  id="professional-phone"
                  type="tel"
                  value={professionalPhone}
                  onChange={(e) => setProfessionalPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
                <p className="text-xs text-muted-foreground">
                  Phone number for professional contact in this role
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-notes">Contact Notes</Label>
              <Textarea
                id="contact-notes"
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                placeholder="Additional contact information, availability, or special instructions..."
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Additional information about professional contact preferences
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expires-at" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Expiration Date (Optional)
              </Label>
              <Input
                id="expires-at"
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Leave empty for permanent assignment
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleClose} disabled={saving}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
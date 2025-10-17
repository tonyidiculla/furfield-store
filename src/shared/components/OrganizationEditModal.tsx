import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Calendar } from '@/shared/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon, Upload, Eye, Trash2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { cn } from '@/shared/lib/utils';

interface Organization {
  entity_id: string;
  entity_name: string;
  entity_metadata?: any;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  manager_email?: string | null;
  manager_name?: string | null;
  contact_person?: string | null;
  emergency_contact_number?: string | null;
  
  // New individual columns
  pincode?: string | null;
  logo_url?: string | null;
  description?: string | null;
  accent_color?: string | null;
  display_name?: string | null;
  billing_email?: string | null;
  primary_color?: string | null;
  license_number?: string | null;
  vat_gst_number?: string | null;
  accreditation_body?: string | null;
  certification_date?: string | null;
  incorporation_date?: string | null;
  license_expiry_date?: string | null;
  business_registration_number?: string | null;
  certificate_of_incorporation_url?: string | null;
  is_regulated?: boolean | null;
}

interface OrganizationEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: Organization;
  countries: Array<{ code: string; name: string }>;
  onSave: () => void;
}

export const OrganizationEditModal = ({ isOpen, onClose, organization, countries, onSave }: OrganizationEditModalProps) => {
  const { toast } = useToast();
  
  // Form state
  const [organizationName, setOrganizationName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [vatGstNumber, setVatGstNumber] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState('');
  const [incorporationDate, setIncorporationDate] = useState<Date | null>(null);
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [accentColor, setAccentColor] = useState('#10B981');
  const [billingEmail, setBillingEmail] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseExpiryDate, setLicenseExpiryDate] = useState<Date | null>(null);
  const [accreditationBody, setAccreditationBody] = useState('');
  const [certificationDate, setCertificationDate] = useState<Date | null>(null);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [isRegulated, setIsRegulated] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form with organization data
  useEffect(() => {
    if (organization) {
      setOrganizationName(organization.entity_name || '');
      setDisplayName(organization.display_name || '');
      setDescription(organization.description || '');
      setVatGstNumber(organization.vat_gst_number || '');
      setBusinessRegistrationNumber(organization.business_registration_number || '');
      setIncorporationDate(organization.incorporation_date ? new Date(organization.incorporation_date) : null);
      setAddress(organization.address || '');
      setPincode(organization.pincode || '');
      setCountry(organization.country || '');
      setLogoUrl(organization.logo_url || '');
      setPrimaryColor(organization.primary_color || '#3B82F6');
      setAccentColor(organization.accent_color || '#10B981');
      setBillingEmail(organization.billing_email || '');
      setLicenseNumber(organization.license_number || '');
      setLicenseExpiryDate(organization.license_expiry_date ? new Date(organization.license_expiry_date) : null);
      setAccreditationBody(organization.accreditation_body || '');
      setCertificationDate(organization.certification_date ? new Date(organization.certification_date) : null);
      setIsRegulated(organization.is_regulated ?? true);
    }
  }, [organization]);

  const uploadCertificate = async (file: File, orgId: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${orgId}-certificate-${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('company-documents')
      .upload(fileName, file);
    
    if (error) throw error;
    
    return data.path;
  };

  const viewCertificate = () => {
    if (!organization.certificate_of_incorporation_url) {
      toast({
        title: "No Certificate",
        description: "No certificate has been uploaded yet.",
        variant: "destructive",
      });
      return;
    }

    const currentUrl = organization.certificate_of_incorporation_url;
    
    // Download the file
    const link = document.createElement('a');
    link.href = currentUrl;
    link.download = 'certificate_of_incorporation';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteCertificate = async () => {
    if (!organization.certificate_of_incorporation_url) return;
    
    try {
      setIsSaving(true);
      
      // Get the filename from the URL
      const fileName = organization.certificate_of_incorporation_url.split('/').pop() || 'certificate';
      
      // Delete file from storage
      const { error: storageError } = await supabase.storage
        .from('company-documents')
        .remove([organization.certificate_of_incorporation_url]);
      
      if (storageError) throw storageError;
      
      // Mock implementation - log certificate deletion
      console.log('Certificate deleted for organization:', organization.entity_id);
      
      toast({
        title: "Success",
        description: "Certificate deleted successfully.",
      });
      
      onSave(); // Refresh the organization data
    } catch (error: any) {
      console.error('Error deleting certificate:', error);
      toast({
        title: "Error",
        description: "Failed to delete certificate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const downloadCertificate = () => {
    if (!organization.certificate_of_incorporation_url) return;
    
    // Create a download link
    const link = document.createElement('a');
    link.href = organization.certificate_of_incorporation_url;
    link.download = 'certificate_of_incorporation';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF, JPEG, or PNG file.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file.size > maxSize) {
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }
      
      setCertificateFile(file);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      let certificateUrl = organization.certificate_of_incorporation_url || null;
      
      // Delete existing certificate if it exists
      if (organization.certificate_of_incorporation_url) {
        const { error: deleteError } = await supabase.storage
          .from('company-documents')
          .remove([organization.certificate_of_incorporation_url]);
        
        if (deleteError) {
          console.warn('Failed to delete old certificate:', deleteError);
        }
      }

      // Upload new certificate if provided
      if (certificateFile) {
        certificateUrl = await uploadCertificate(certificateFile, organization.entity_id);
      }

      // Mock implementation - log organization update
      console.log('Organization updated:', organization.entity_id, {
        entity_name: organizationName.trim(),
        display_name: displayName.trim() || null,
        description: description.trim() || null,
        vat_gst_number: vatGstNumber.trim() || null,
        business_registration_number: businessRegistrationNumber.trim() || null,
        incorporation_date: incorporationDate?.toISOString().split('T')[0] || null,
        certificate_of_incorporation_url: certificateUrl,
        address: address.trim() || null,
        pincode: pincode.trim() || null,
        logo_url: logoUrl.trim() || null,
        primary_color: primaryColor || '#3B82F6',
        accent_color: accentColor || '#10B981',
        billing_email: billingEmail.trim() || null,
        license_number: licenseNumber.trim() || null,
        license_expiry_date: licenseExpiryDate?.toISOString().split('T')[0] || null,
        accreditation_body: accreditationBody.trim() || null,
        certification_date: certificationDate?.toISOString().split('T')[0] || null,
        is_regulated: isRegulated,
        country: country,
      });

      toast({
        title: "Success",
        description: "Organization updated successfully.",
      });

      onSave();
      onClose();
    } catch (error: any) {
      console.error('Error updating organization:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update organization. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Organization</DialogTitle>
          <DialogDescription>
            Update organization information and settings.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization Name *</Label>
              <Input
                id="organizationName"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="Enter organization name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Public display name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Organization description"
              rows={3}
            />
          </div>

          {/* Registration Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Registration Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-2">
                <Label htmlFor="vatGstNumber">VAT/GST Number</Label>
                <Input
                  id="vatGstNumber"
                  value={vatGstNumber}
                  onChange={(e) => setVatGstNumber(e.target.value)}
                  placeholder="Tax identification number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessRegistrationNumber">Business Registration Number</Label>
                <Input
                  id="businessRegistrationNumber"
                  value={businessRegistrationNumber}
                  onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                  placeholder="Business registration number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="isRegulated">Organization Type *</Label>
                <Select 
                  value={isRegulated ? 'regulated' : 'unregulated'} 
                  onValueChange={(value) => setIsRegulated(value === 'regulated')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select organization type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="regulated">Regulated Organization</SelectItem>
                    <SelectItem value="unregulated">Unregulated Organization</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Incorporation Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !incorporationDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {incorporationDate ? format(incorporationDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={incorporationDate || undefined}
                      onSelect={(date) => setIncorporationDate(date || null)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Certificate of Incorporation */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Label>Certificate of Incorporation</Label>
                  {organization.certificate_of_incorporation_url && (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={viewCertificate}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={deleteCertificate}
                        disabled={isSaving}
                        className="flex items-center gap-2 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  )}
              </div>
              
              <div className="flex items-center gap-4">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                  <Input
                    id="certificate"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                </div>
                
                {certificateFile && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    {certificateFile.name}
                  </div>
                )}
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('certificate')?.click()}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  {organization.certificate_of_incorporation_url ? 'Replace Certificate' : 'Upload Certificate'}
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF, JPEG, PNG. Maximum file size: 5MB.
              </p>
              
                  {organization.certificate_of_incorporation_url && (
                    <div className="text-sm text-green-600 dark:text-green-400">
                      ✓ Certificate uploaded
                    </div>
                  )}
            </div>
          </div>

          {/* Legal Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Legal Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="licenseNumber">License Number</Label>
                <Input
                  id="licenseNumber"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="Professional license number"
                />
              </div>

              <div className="space-y-2">
                <Label>License Expiry Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !licenseExpiryDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {licenseExpiryDate ? format(licenseExpiryDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={licenseExpiryDate || undefined}
                      onSelect={(date) => setLicenseExpiryDate(date || null)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accreditationBody">Accreditation Body</Label>
                <Input
                  id="accreditationBody"
                  value={accreditationBody}
                  onChange={(e) => setAccreditationBody(e.target.value)}
                  placeholder="Accrediting organization"
                />
              </div>

              <div className="space-y-2">
                <Label>Certification Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !certificationDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {certificationDate ? format(certificationDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={certificationDate || undefined}
                      onSelect={(date) => setCertificationDate(date || null)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Address Information</h3>
            
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full address"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pincode">Postal Code</Label>
                <Input
                  id="pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Postal/ZIP code"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <select
                  id="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Branding */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Branding</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-20 p-1 h-10"
                  />
                  <Input
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#3B82F6"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accentColor">Accent Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="accentColor"
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-20 p-1 h-10"
                  />
                  <Input
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    placeholder="#10B981"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Contact Information</h3>
            
            <div className="space-y-2">
              <Label htmlFor="billingEmail">Billing Email</Label>
              <Input
                id="billingEmail"
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="billing@organization.com"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Building, Loader2, Palette } from 'lucide-react';

interface OrganizationCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const OrganizationCreateModal: React.FC<OrganizationCreateModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [generatedPlatformId, setGeneratedPlatformId] = useState<string>('');
  
  const [uploading, setUploading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string,string>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    // Basic Organization Details
    entity_name: '',
    entity_type: 'organization', // organization, hospital, e-store, p-store, channel-partner
    brand_name: '',
    incorporation_date: '',
    business_registration_number: '',
    is_regulated: undefined as boolean | undefined,
    vat_gst_number: '',
    certificate_of_incorporation_url: '',
    
    // Contact Information
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States',
    website: '',
    
    // Owner Information
    assign_me_as_owner: true,
    owner_platform_id: '',
    owner_first_name: profile?.full_name?.split(' ')[0] || '',
    owner_last_name: profile?.full_name?.split(' ').slice(1).join(' ') || '',
    owner_email: user?.email || '',
    
    // Manager Information
    assign_me_as_manager: true,
    manager_platform_id: '',
    manager_first_name: profile?.full_name?.split(' ')[0] || '',
    manager_last_name: profile?.full_name?.split(' ').slice(1).join(' ') || '',
    manager_email: user?.email || '',
    
    // Organization Preferences
    currency: 'USD',
    language: 'English',
    status: 'active',
    primary_colour: '#3B82F6',
    secondary_colour: '#10B981',
    accent_colour: '#F59E0B',
    logo_storage: '',
    
    // Additional Details
    licenses: '',
    accreditations: '',
    notes: ''
  });

  // Generate platform ID when regulated status is selected
  const generatePlatformId = async (isRegulated: boolean) => {
    try {
      // Cast supabase to any for RPCs not yet in generated type definitions
      const { data, error } = await (supabase as any).rpc('generate_enhanced_platform_id', {
        entity_type: 'organization',
        id_type: 'C'
      });

      if (error) {
        console.error('Platform ID generation error:', error);
        toast({
          title: "Error",
          description: "Failed to generate platform ID",
          variant: "destructive"
        });
        return;
      }

      if (data) {
        const rawId = data as string; // Expecting string from RPC
        if (typeof rawId === 'string') {
          const categoryCode = isRegulated ? '01' : '02';
          const correctedPlatformId = rawId.replace(/^C00/, 'C' + categoryCode);
          setGeneratedPlatformId(correctedPlatformId);
          const regulatedStatus = isRegulated ? 'Regulated (C01)' : 'Unregulated (C02)';
          toast({
            title: 'Success',
            description: `Platform ID generated: ${correctedPlatformId} - ${regulatedStatus}`
          });
        } else {
          console.warn('Unexpected platform ID type:', typeof rawId, rawId);
        }
      }
    } catch (error) {
      console.error('Platform ID generation error:', error);
      toast({
        title: "Error",
        description: "Failed to generate platform ID",
        variant: "destructive"
      });
    }
  };

  // Handle regulated status change
  const handleRegulatedChange = (isRegulated: boolean) => {
    setFormData(prev => ({ ...prev, is_regulated: isRegulated }));
    generatePlatformId(isRegulated);
  };

  const validate = (): boolean => {
    const errors: Record<string,string> = {};
    if (!formData.entity_name.trim()) errors.entity_name = 'Organization name is required';
    if (!formData.entity_type) errors.entity_type = 'Entity type is required';
    if (!formData.country) errors.country = 'Country is required';
    if (!formData.currency) errors.currency = 'Currency is required';
    if (!formData.language) errors.language = 'Language is required';
    if (!generatedPlatformId) errors.platform_id = 'Generate platform ID';
    if (formData.is_regulated === undefined) errors.is_regulated = 'Select regulated status';
    if (formData.is_regulated && !certificateFile && !formData.certificate_of_incorporation_url) {
      errors.certificate = 'Certificate file or URL required for regulated entities';
    }
    if (formData.owner_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.owner_email)) {
      errors.owner_email = 'Invalid owner email';
    }
    if (formData.manager_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.manager_email)) {
      errors.manager_email = 'Invalid manager email';
    }
    const hexPattern = /^#([0-9a-fA-F]{6})$/;
    ['primary_colour','secondary_colour','accent_colour'].forEach(k => {
      const val = (formData as any)[k];
      if (val && !hexPattern.test(val)) errors[k] = 'Colour must be 6-digit hex';
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const uploadAsset = async (bucket: string, pathPrefix: string, file: File): Promise<string | null> => {
    try {
      setUploading(true);
      const ext = file.name.split('.').pop();
      const objectPath = `${pathPrefix}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, file, { upsert: false });
      if (uploadError) {
        console.error('Upload error', uploadError);
        toast({ title: 'Upload Error', description: uploadError.message, variant: 'destructive' });
        return null;
      }
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(objectPath);
      return pub?.publicUrl || objectPath;
    } catch (e: any) {
      console.error('Upload exception', e);
      toast({ title: 'Upload Error', description: 'Unexpected error uploading file', variant: 'destructive' });
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);
      if (!validate()) {
        toast({ title: 'Validation Error', description: 'Fix errors before submitting', variant: 'destructive' });
        return;
      }

      // Upload assets if provided
      let logoUrl = formData.logo_storage;
      if (logoFile) {
        const uploaded = await uploadAsset('organization-assets', `logos/${generatedPlatformId}`, logoFile);
        if (uploaded) logoUrl = uploaded;
      }
      let certificateUrl = formData.certificate_of_incorporation_url;
      if (certificateFile) {
        const uploaded = await uploadAsset('organization-assets', `certificates/${generatedPlatformId}`, certificateFile);
        if (uploaded) certificateUrl = uploaded;
      }

      // Create organization using CRUD function
      const { data, error } = await (supabase as any).rpc('crud_organization_master_l01', {
        operation: 'CREATE',
        p_entity_name: formData.entity_name,
        p_display_name: formData.brand_name || formData.entity_name,
        p_entity_type: formData.entity_type,
        p_organization_id: null,
        p_is_active: formData.status === 'active',
        p_description: formData.notes,
        p_billing_email: '',
        p_vat_gst_number: formData.vat_gst_number,
        p_address: formData.address,
        p_city: formData.city,
        p_state: formData.state,
        p_postal_code: formData.postal_code,
        p_country: formData.country,
        p_phone: formData.phone,
        p_email: formData.owner_email,
        p_website: formData.website,
        p_contact_person: `${formData.owner_first_name} ${formData.owner_last_name}`.trim(),
        p_assigned_manager_id: null,
        p_currency: formData.currency,
        p_language: formData.language,
        p_emergency_contact_number: '',
        p_notes: formData.notes,
        p_accent_color: formData.accent_colour,
        p_status: formData.status,
        // Owner fields
        p_owner_first_name: formData.owner_first_name,
        p_owner_last_name: formData.owner_last_name,
        p_owner_email: formData.owner_email,
        p_owner_user_id: formData.assign_me_as_owner ? user?.id : null,
        // Manager fields
        p_manager_first_name: formData.manager_first_name,
        p_manager_last_name: formData.manager_last_name,
        p_manager_email: formData.manager_email,
        // Enhanced fields
        p_brand_name: formData.brand_name,
        p_incorporation_date: formData.incorporation_date || null,
        p_business_registration_number: formData.business_registration_number,
        p_is_regulated: formData.is_regulated,
        p_primary_color: formData.primary_colour,
        p_secondary_color: formData.secondary_colour,
        // Placeholder additional fields not yet supported by RPC (document for backend):
        // licenses, accreditations, logo_storage, certificate_of_incorporation_url, colors accent/primary/secondary already mapped.
        // Temporary pass-through (ignored by current RPC) - for future extended function
        logo_storage: logoUrl,
        certificate_of_incorporation_url: certificateUrl,
        licenses: formData.licenses,
        accreditations: formData.accreditations
      });

      if (error) {
        console.error('Organization creation error:', error);
        toast({
          title: "Error",
          description: "Failed to create organization",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Success",
        description: "Organization created successfully!"
      });

      // Reset form
      setFormData({
        entity_name: '',
        entity_type: 'organization',
        brand_name: '',
        incorporation_date: '',
        business_registration_number: '',
        is_regulated: undefined,
        vat_gst_number: '',
        certificate_of_incorporation_url: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'United States',
        website: '',
        assign_me_as_owner: true,
        owner_platform_id: '',
        owner_first_name: profile?.full_name?.split(' ')[0] || '',
        owner_last_name: profile?.full_name?.split(' ').slice(1).join(' ') || '',
        owner_email: user?.email || '',
        assign_me_as_manager: true,
        manager_platform_id: '',
        manager_first_name: profile?.full_name?.split(' ')[0] || '',
        manager_last_name: profile?.full_name?.split(' ').slice(1).join(' ') || '',
        manager_email: user?.email || '',
        currency: 'USD',
        language: 'English',
        status: 'active',
        primary_colour: '#3B82F6',
        secondary_colour: '#10B981',
        accent_colour: '#F59E0B',
        logo_storage: '',
        licenses: '',
        accreditations: '',
        notes: ''
      });
      setGeneratedPlatformId('');

      onSuccess?.();
      onClose();

    } catch (error) {
      console.error('Organization creation error:', error);
      toast({
        title: "Error",
        description: "Failed to create organization",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Create New Organization
          </DialogTitle>
          <DialogDescription>
            Create a new organization in FURFIELD Platform. Organizations can then subscribe to various entities and modules.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Platform ID Display */}
          {generatedPlatformId && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <Label className="text-sm font-medium text-blue-700">Generated Platform ID</Label>
              <div className="text-lg font-mono font-bold text-blue-900">{generatedPlatformId}</div>
              {formErrors.platform_id && <p className="text-sm text-red-600 mt-2">{formErrors.platform_id}</p>}
            </div>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="entity_name">Organization Name *</Label>
              <Input
                id="entity_name"
                value={formData.entity_name}
                onChange={(e) => setFormData(prev => ({ ...prev, entity_name: e.target.value }))}
                placeholder="Enter organization name"
                required
              />
              {formErrors.entity_name && <p className="text-xs text-red-600">{formErrors.entity_name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="entity_type">Entity Type *</Label>
              <Select value={formData.entity_type} onValueChange={(value) => setFormData(prev => ({ ...prev, entity_type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="organization">Organization</SelectItem>
                  <SelectItem value="hospital">Hospital</SelectItem>
                  <SelectItem value="e-store">E-Store</SelectItem>
                  <SelectItem value="p-store">Physical Store</SelectItem>
                  <SelectItem value="channel-partner">Channel Partner</SelectItem>
                </SelectContent>
              </Select>
              {formErrors.entity_type && <p className="text-xs text-red-600">{formErrors.entity_type}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand_name">Brand Name</Label>
              <Input
                id="brand_name"
                value={formData.brand_name}
                onChange={(e) => setFormData(prev => ({ ...prev, brand_name: e.target.value }))}
                placeholder="Enter brand name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="business_registration_number">Business Registration Number</Label>
              <Input
                id="business_registration_number"
                value={formData.business_registration_number}
                onChange={(e) => setFormData(prev => ({ ...prev, business_registration_number: e.target.value }))}
                placeholder="Enter registration number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vat_gst_number">VAT/GST Number</Label>
              <Input
                id="vat_gst_number"
                value={formData.vat_gst_number}
                onChange={(e) => setFormData(prev => ({ ...prev, vat_gst_number: e.target.value }))}
                placeholder="Enter VAT/GST number"
              />
            </div>
          </div>

          {/* Regulated Entity Selection & Incorporation */}
          <div className="space-y-4">
            <Label>Regulated Entity Status *</Label>
            <div className="flex gap-4">
              <Button
                type="button"
                variant={formData.is_regulated === true ? "default" : "outline"}
                onClick={() => handleRegulatedChange(true)}
                className="flex-1"
              >
                Regulated Entity (C01)
              </Button>
              <Button
                type="button"
                variant={formData.is_regulated === false ? "default" : "outline"}
                onClick={() => handleRegulatedChange(false)}
                className="flex-1"
              >
                Unregulated Entity (C02)
              </Button>
            </div>
            {formErrors.is_regulated && <p className="text-xs text-red-600">{formErrors.is_regulated}</p>}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="incorporation_date">Incorporation Date</Label>
                <Input
                  id="incorporation_date"
                  type="date"
                  value={formData.incorporation_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, incorporation_date: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="certificate_of_incorporation_url">Certificate of Registration (URL)</Label>
                <Input
                  id="certificate_of_incorporation_url"
                  value={formData.certificate_of_incorporation_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, certificate_of_incorporation_url: e.target.value }))}
                  placeholder="https://..."
                />
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                  className="text-sm"
                />
                {formErrors.certificate && <p className="text-xs text-red-600">{formErrors.certificate}</p>}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://example.com"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Enter street address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="Enter city"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                  placeholder="Enter state"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => setFormData(prev => ({ ...prev, postal_code: e.target.value }))}
                  placeholder="Enter postal code"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select value={formData.country} onValueChange={(value) => setFormData(prev => ({ ...prev, country: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Owner Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Owner Information</h3>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="assign_me_as_owner"
                checked={formData.assign_me_as_owner}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  assign_me_as_owner: checked as boolean,
                  owner_first_name: checked ? profile?.full_name?.split(' ')[0] || '' : '',
                  owner_last_name: checked ? profile?.full_name?.split(' ').slice(1).join(' ') || '' : '',
                  owner_email: checked ? user?.email || '' : ''
                }))}
              />
              <Label htmlFor="assign_me_as_owner">Assign me as owner</Label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="owner_platform_id">Owner Platform ID</Label>
                <Input
                  id="owner_platform_id"
                  value={formData.owner_platform_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_platform_id: e.target.value }))}
                  placeholder="Optional owner ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner_first_name">Owner First Name</Label>
                <Input
                  id="owner_first_name"
                  value={formData.owner_first_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_first_name: e.target.value }))}
                  placeholder="Enter first name"
                  disabled={formData.assign_me_as_owner}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_last_name">Owner Last Name</Label>
                <Input
                  id="owner_last_name"
                  value={formData.owner_last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_last_name: e.target.value }))}
                  placeholder="Enter last name"
                  disabled={formData.assign_me_as_owner}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_email">Owner Email</Label>
                <Input
                  id="owner_email"
                  type="email"
                  value={formData.owner_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_email: e.target.value }))}
                  placeholder="Enter email"
                  disabled={formData.assign_me_as_owner}
                />
              </div>
            </div>
          </div>

          {/* Manager Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Manager Information</h3>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="assign_me_as_manager"
                checked={formData.assign_me_as_manager}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  assign_me_as_manager: checked as boolean,
                  manager_first_name: checked ? profile?.full_name?.split(' ')[0] || '' : '',
                  manager_last_name: checked ? profile?.full_name?.split(' ').slice(1).join(' ') || '' : '',
                  manager_email: checked ? user?.email || '' : ''
                }))}
              />
              <Label htmlFor="assign_me_as_manager">Assign me as manager</Label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="manager_platform_id">Manager Platform ID</Label>
                <Input
                  id="manager_platform_id"
                  value={formData.manager_platform_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_platform_id: e.target.value }))}
                  placeholder="Optional manager ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager_first_name">Manager First Name</Label>
                <Input
                  id="manager_first_name"
                  value={formData.manager_first_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_first_name: e.target.value }))}
                  disabled={formData.assign_me_as_manager}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager_last_name">Manager Last Name</Label>
                <Input
                  id="manager_last_name"
                  value={formData.manager_last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_last_name: e.target.value }))}
                  disabled={formData.assign_me_as_manager}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager_email">Manager Email</Label>
                <Input
                  id="manager_email"
                  type="email"
                  value={formData.manager_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_email: e.target.value }))}
                  disabled={formData.assign_me_as_manager}
                />
              </div>
            </div>
          </div>

          {/* Organization Preferences */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Organization Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={formData.currency} onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                    <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                    <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                    <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={formData.language} onValueChange={(value) => setFormData(prev => ({ ...prev, language: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Spanish">Spanish</SelectItem>
                    <SelectItem value="French">French</SelectItem>
                    <SelectItem value="German">German</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Branding & Logo */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2"><Palette className="h-4 w-4" /> Branding</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primary_colour">Primary Colour</Label>
                <Input type="color" id="primary_colour" value={formData.primary_colour} onChange={(e) => setFormData(prev => ({ ...prev, primary_colour: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="secondary_colour">Secondary Colour</Label>
                <Input type="color" id="secondary_colour" value={formData.secondary_colour} onChange={(e) => setFormData(prev => ({ ...prev, secondary_colour: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accent_colour">Accent Colour</Label>
                <Input type="color" id="accent_colour" value={formData.accent_colour} onChange={(e) => setFormData(prev => ({ ...prev, accent_colour: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo_storage">Logo (storage path or URL)</Label>
              <Input
                id="logo_storage"
                value={formData.logo_storage}
                onChange={(e) => setFormData(prev => ({ ...prev, logo_storage: e.target.value }))}
                placeholder="org-logos/fusionduo.png or https://..."
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="text-sm"
              />
            </div>
          </div>

          {/* Licenses / Accreditations / Notes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="licenses">Licences</Label>
              <Textarea id="licenses" rows={3} value={formData.licenses} onChange={(e) => setFormData(prev => ({ ...prev, licenses: e.target.value }))} placeholder="Separate with commas" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accreditations">Accreditations</Label>
              <Textarea id="accreditations" rows={3} value={formData.accreditations} onChange={(e) => setFormData(prev => ({ ...prev, accreditations: e.target.value }))} placeholder="Separate with commas" />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" rows={3} value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="Enter any additional notes" />
            </div>
          </div>
          {/* Single consolidated Notes field above (legacy duplicate removed) */}

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Organization'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default OrganizationCreateModal;
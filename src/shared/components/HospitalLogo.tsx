import React, { useState, useEffect } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { Upload, Trash2, Image } from 'lucide-react';

import { HospitalBranding } from '@/types/branding';

const HospitalLogo = () => {
  const { selectedEntityId, selectedEntityType } = useEntity();
  const { toast } = useToast();
  const [branding, setBranding] = useState<HospitalBranding | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (selectedEntityId && selectedEntityType === 'hospital') {
      fetchBranding();
    }
  }, [selectedEntityId, selectedEntityType]);

  const fetchBranding = async () => {
    try {
      // Mock implementation - return sample entity data
      const data = {
        entity_name: 'Sample Hospital'
      };

      setBranding(data ? {
        id: selectedEntityId!,
        hospital_id: selectedEntityId!,
        logo_url: null,
        logo_file_path: null,
        primary_color: '#174c72',
        secondary_color: '#186b65',
        accent_color: '#ba65c9',
        brand_name: data.entity_name || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } : {
        id: '',
        hospital_id: selectedEntityId!,
        logo_url: null,
        logo_file_path: null,
        primary_color: '#174c72',
        secondary_color: '#186b65',
        accent_color: '#ba65c9',
        brand_name: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load branding settings',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a JPEG, PNG, SVG, or WebP image',
        variant: 'destructive'
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please upload an image smaller than 5MB',
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/logo-${Date.now()}.${fileExt}`;

      // Delete existing logo if it exists
      if (branding?.logo_file_path) {
        await supabase.storage
          .from('hospital-logos')
          .remove([branding.logo_file_path]);
      }

      // Upload new logo
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('hospital-logos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('hospital-logos')
        .getPublicUrl(fileName);

      // Update branding record
      const updatedBranding = {
        ...branding,
        logo_url: publicUrl,
        logo_file_path: fileName
      };

      // Logo upload temporarily disabled during migration
      toast({
        title: 'Info',
        description: 'Logo upload will be available after migration completion',
        variant: 'default'
      });

    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload logo',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!branding?.logo_file_path) return;

    try {
      // Remove from storage
      await supabase.storage
        .from('hospital-logos')
        .remove([branding.logo_file_path]);

      // Logo removal temporarily disabled during migration
      toast({
        title: 'Info',
        description: 'Logo management will be available after migration completion',
        variant: 'default'
      });

      setBranding({
        ...branding,
        logo_url: null,
        logo_file_path: null
      });

      toast({
        title: 'Success',
        description: 'Logo removed successfully'
      });

    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to remove logo',
        variant: 'destructive'
      });
    }
  };

  if (selectedEntityType !== 'hospital') {
    return (
      <div className="text-center text-muted-foreground">
        Logo customization is only available for hospitals
      </div>
    );
  }

  if (loading) {
    return <div className="text-center">Loading logo settings...</div>;
  }

  return (
    <div className="space-y-4">
      {branding?.logo_url && (
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 border rounded-lg overflow-hidden bg-gray-50">
            <img
              src={branding.logo_url}
              alt="Hospital Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Current Logo</p>
            <p className="text-xs text-muted-foreground">
              Uploaded logo is active
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRemoveLogo}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Remove
          </Button>
        </div>
      )}

      <div className="flex items-center gap-4">
        <Input
          type="file"
          accept="image/jpeg,image/png,image/svg+xml,image/webp"
          onChange={handleLogoUpload}
          disabled={uploading}
          className="hidden"
          id="logo-upload"
        />
        <Button
          variant="outline"
          disabled={uploading}
          className="cursor-pointer"
          onClick={() => document.getElementById('logo-upload')?.click()}
        >
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? 'Uploading...' : branding?.logo_url ? 'Replace Logo' : 'Upload Logo'}
        </Button>
        <div className="text-xs text-muted-foreground">
          Supports JPEG, PNG, SVG, WebP (max 5MB)
        </div>
      </div>
    </div>
  );
};

export default HospitalLogo;
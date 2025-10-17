import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { Upload, Trash2, Palette, Image } from 'lucide-react';

import { HospitalBranding } from '@/types/branding';

const DesignCustomization = () => {
  const { selectedEntityId, selectedEntityType } = useEntity();
  const { toast } = useToast();
  const [branding, setBranding] = useState<HospitalBranding | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedEntityId && selectedEntityType === 'hospital') {
      fetchBranding();
    }
  }, [selectedEntityId, selectedEntityType]);

  const fetchBranding = async () => {
    try {
      // Mock implementation - return sample branding data
      const mockData = {
        entity_name: 'Sample Hospital'
      };

      setBranding({
        id: selectedEntityId!,
        hospital_id: selectedEntityId!,
        logo_url: null,
        logo_file_path: null,
        primary_color: '#174c72',
        secondary_color: '#186b65',
        accent_color: '#ba65c9',
        brand_name: mockData.entity_name || null,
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

    console.log('File selected:', file.name, file.type, file.size);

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

  const handleColorChange = (colorType: string, color: string) => {
    if (!branding) return;

    setBranding({
      ...branding,
      [colorType]: color
    });
  };

  const handleSaveBranding = async () => {
    if (!branding) return;

    setSaving(true);

    try {
      // Branding save temporarily disabled during migration
      toast({
        title: 'Info',
        description: 'Branding changes will be available after migration completion',
        variant: 'default'
      });

    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to save branding settings',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  if (selectedEntityType !== 'hospital') {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Design customization is only available for hospitals
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading branding settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Logo Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" />
            Hospital Logo
          </CardTitle>
          <CardDescription>
            Upload and manage your hospital's logo. Recommended size: 200x200px or larger.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      {/* Color Customization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Color Scheme
          </CardTitle>
          <CardDescription>
            Customize your hospital's brand colors for the interface.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primary-color">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="primary-color"
                  type="color"
                  value={branding?.primary_color || '#174c72'}
                  onChange={(e) => handleColorChange('primary_color', e.target.value)}
                  className="w-12 h-10 p-1 border rounded"
                />
                <Input
                  value={branding?.primary_color || '#174c72'}
                  onChange={(e) => handleColorChange('primary_color', e.target.value)}
                  placeholder="#174c72"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondary-color">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="secondary-color"
                  type="color"
                  value={branding?.secondary_color || '#186b65'}
                  onChange={(e) => handleColorChange('secondary_color', e.target.value)}
                  className="w-12 h-10 p-1 border rounded"
                />
                <Input
                  value={branding?.secondary_color || '#186b65'}
                  onChange={(e) => handleColorChange('secondary_color', e.target.value)}
                  placeholder="#186b65"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accent-color">Accent Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="accent-color"
                  type="color"
                  value={branding?.accent_color || '#ba65c9'}
                  onChange={(e) => handleColorChange('accent_color', e.target.value)}
                  className="w-12 h-10 p-1 border rounded"
                />
                <Input
                  value={branding?.accent_color || '#ba65c9'}
                  onChange={(e) => handleColorChange('accent_color', e.target.value)}
                  placeholder="#ba65c9"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          {/* Color Preview */}
          <div className="p-4 border rounded-lg space-y-2">
            <p className="text-sm font-medium">Color Preview</p>
            <div className="flex gap-4">
              <div 
                className="w-16 h-10 rounded border"
                style={{ backgroundColor: branding?.primary_color || '#174c72' }}
                title="Primary"
              />
              <div 
                className="w-16 h-10 rounded border"
                style={{ backgroundColor: branding?.secondary_color || '#186b65' }}
                title="Secondary"
              />
              <div 
                className="w-16 h-10 rounded border"
                style={{ backgroundColor: branding?.accent_color || '#ba65c9' }}
                title="Accent"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brand Name */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Name</CardTitle>
          <CardDescription>
            Customize the display name for your hospital.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="brand-name">Hospital Brand Name</Label>
            <Input
              id="brand-name"
              value={branding?.brand_name || ''}
              onChange={(e) => setBranding(branding ? { ...branding, brand_name: e.target.value } : null)}
              placeholder="Enter hospital brand name"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveBranding}
          disabled={saving}
          className="w-32"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default DesignCustomization;
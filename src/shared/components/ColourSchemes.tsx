import React, { useState, useEffect } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { useCombinedBranding } from '@/shared/hooks/useCombinedBranding';
import { useOrganizationBranding } from '@/shared/hooks/useOrganizationBranding';

import { HospitalBranding } from '@/types/branding';

const ColourSchemes = () => {
  const { selectedEntityId, selectedEntityType } = useEntity();
  const { toast } = useToast();
  const [branding, setBranding] = useState<HospitalBranding | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { branding: combinedBranding } = useCombinedBranding();
  const { branding: orgBranding } = useOrganizationBranding();

  useEffect(() => {
    if (selectedEntityId && selectedEntityType === 'hospital') {
      fetchBranding();
    }
  }, [selectedEntityId, selectedEntityType]);

  const fetchBranding = async () => {
    try {
      // Fetch branding using RPC function
      const { data: entityData, error } = await supabase
        .rpc('get_entity_details', { p_entity_id: selectedEntityId })
        .single();

      if (error) {
        console.error('Error fetching entity branding:', error);
        // Fallback implementation
        const entityName = selectedEntityType === 'hospital' ? `Hospital ${selectedEntityId?.slice(-4)}` : 
                           selectedEntityType === 'store' ? `Store ${selectedEntityId?.slice(-4)}` : 
                           selectedEntityType === 'channel_partner' ? `Partner ${selectedEntityId?.slice(-4)}` :
                           'Entity';

        // Use organization branding as defaults if no entity branding exists
        const defaultColors = orgBranding ? {
          primary_color: orgBranding.primary_color,
          secondary_color: orgBranding.secondary_color,
          accent_color: orgBranding.accent_color,
          logo_url: orgBranding.logo_url
        } : {
          primary_color: '#6366F1',
          secondary_color: '#EC4899',
          accent_color: '#06B6D4',
          logo_url: null
        };

        setBranding({
          id: selectedEntityId!,
          hospital_id: selectedEntityId!,
          brand_name: entityName,
          logo_file_path: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...defaultColors
        });
        return;
      }

      // Use actual data from the database
      const defaultColors = orgBranding ? {
        primary_color: orgBranding.primary_color,
        secondary_color: orgBranding.secondary_color,
        accent_color: orgBranding.accent_color,
        logo_url: orgBranding.logo_url
      } : {
        primary_color: '#6366F1',
        secondary_color: '#EC4899',
        accent_color: '#06B6D4',
        logo_url: null
      };

      const entity = entityData as any;
      setBranding({
        id: selectedEntityId!,
        hospital_id: selectedEntityId!,
        brand_name: entity?.brand_name || entity?.entity_name || 'Entity',
        primary_color: entity?.primary_color || defaultColors.primary_color,
        secondary_color: entity?.secondary_color || defaultColors.secondary_color,
        accent_color: entity?.accent_color || defaultColors.accent_color,
        logo_url: entity?.logo_url || defaultColors.logo_url,
        logo_file_path: null,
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

  const handleColorChange = (colorType: string, color: string) => {
    if (!branding) return;

    setBranding({
      ...branding,
      [colorType]: color
    });
  };

  const handleSaveColors = async () => {
    if (!branding) return;

    setSaving(true);

    try {
      // Update colors using RPC function
      const { error } = await supabase
        .rpc('update_entity_branding', { 
          p_entity_id: selectedEntityId,
          p_primary_color: branding.primary_color,
          p_secondary_color: branding.secondary_color,
          p_accent_color: branding.accent_color
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Color scheme saved successfully'
      });

    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to save color scheme',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  if (selectedEntityType !== 'hospital') {
    return (
      <div className="text-center text-muted-foreground">
        Color customization is only available for hospitals
      </div>
    );
  }

  if (loading) {
    return <div className="text-center">Loading color settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="primary-color">Primary Color</Label>
          <div className="flex items-center gap-2">
            <Input
              id="primary-color"
              type="color"
              value={branding?.primary_color || '#6366F1'}
              onChange={(e) => handleColorChange('primary_color', e.target.value)}
              className="w-12 h-10 p-1 border rounded"
            />
            <Input
              value={branding?.primary_color || '#6366F1'}
              onChange={(e) => handleColorChange('primary_color', e.target.value)}
              placeholder="#6366F1"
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
              value={branding?.secondary_color || '#EC4899'}
              onChange={(e) => handleColorChange('secondary_color', e.target.value)}
              className="w-12 h-10 p-1 border rounded"
            />
            <Input
              value={branding?.secondary_color || '#EC4899'}
              onChange={(e) => handleColorChange('secondary_color', e.target.value)}
              placeholder="#EC4899"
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
              value={branding?.accent_color || '#06B6D4'}
              onChange={(e) => handleColorChange('accent_color', e.target.value)}
              className="w-12 h-10 p-1 border rounded"
            />
            <Input
              value={branding?.accent_color || '#06B6D4'}
              onChange={(e) => handleColorChange('accent_color', e.target.value)}
              placeholder="#06B6D4"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* Inheritance Info */}
      {combinedBranding?.source === 'organization' && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Inheriting from Organization:</strong> These colors are inherited from your organization branding. 
            Change them here to override at the entity level.
          </p>
        </div>
      )}

      {/* Color Preview */}
      <div className="p-4 border rounded-lg space-y-2">
        <p className="text-sm font-medium">Color Preview</p>
        <div className="flex gap-4">
          <div 
            className="w-16 h-10 rounded border"
            style={{ backgroundColor: branding?.primary_color || '#6366F1' }}
            title="Primary"
          />
          <div 
            className="w-16 h-10 rounded border"
            style={{ backgroundColor: branding?.secondary_color || '#EC4899' }}
            title="Secondary"
          />
          <div 
            className="w-16 h-10 rounded border"
            style={{ backgroundColor: branding?.accent_color || '#06B6D4' }}
            title="Accent"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveColors}
          disabled={saving}
          className="w-32"
        >
          {saving ? 'Saving...' : 'Save Colors'}
        </Button>
      </div>
    </div>
  );
};

export default ColourSchemes;
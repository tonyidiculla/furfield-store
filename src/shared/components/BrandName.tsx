import React, { useState, useEffect } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { useEntity } from '@/contexts/EntityContext';
import { supabase } from '@/integrations/supabase/client';

import { HospitalBranding } from '@/types/branding';

const BrandName = () => {
  const { selectedEntityId, selectedEntityType } = useEntity();
  const { toast } = useToast();
  const [branding, setBranding] = useState<HospitalBranding | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
        const fallbackName = selectedEntityType === 'hospital' ? `Hospital ${selectedEntityId?.slice(-4)}` : 
                             selectedEntityType === 'store' ? `Store ${selectedEntityId?.slice(-4)}` : 
                             selectedEntityType === 'channel_partner' ? `Partner ${selectedEntityId?.slice(-4)}` :
                             'Entity';

        setBranding({
          id: selectedEntityId!,
          hospital_id: selectedEntityId!,
          brand_name: fallbackName,
          primary_color: '#6366F1',
          secondary_color: '#EC4899',
          accent_color: '#06B6D4',
          logo_url: null,
          logo_file_path: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
        return;
      }

      // Use actual data from the database
      const entity = entityData as any;
      setBranding({
        id: selectedEntityId!,
        hospital_id: selectedEntityId!,
        brand_name: entity?.brand_name || entity?.entity_name || 'Entity',
        primary_color: entity?.primary_color || '#6366F1',
        secondary_color: entity?.secondary_color || '#EC4899',
        accent_color: entity?.accent_color || '#06B6D4',
        logo_url: entity?.logo_url,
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
      // Provide fallback branding in case of error
      setBranding({
        id: '',
        hospital_id: selectedEntityId!,
        brand_name: 'Default Brand',
        primary_color: '#6366F1',
        secondary_color: '#EC4899',
        accent_color: '#06B6D4',
        logo_url: null,
        logo_file_path: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBrandName = async () => {
    if (!branding) return;

    setSaving(true);

    try {
      // Update brand_name using RPC function
      const { error } = await supabase
        .rpc('update_entity_branding', { 
          p_entity_id: selectedEntityId,
          p_brand_name: branding.brand_name 
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Brand name saved successfully'
      });

    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to save brand name',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  if (selectedEntityType !== 'hospital') {
    return (
      <div className="text-center text-muted-foreground">
        Brand name customization is only available for hospitals
      </div>
    );
  }

  if (loading) {
    return <div className="text-center">Loading brand name settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="brand-name">Hospital Brand Name</Label>
        <Input
          id="brand-name"
          value={branding?.brand_name || ''}
          onChange={(e) => setBranding(branding ? { ...branding, brand_name: e.target.value } : null)}
          placeholder="Enter hospital brand name"
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveBrandName}
          disabled={saving}
          className="w-32"
        >
          {saving ? 'Saving...' : 'Save Brand Name'}
        </Button>
      </div>
    </div>
  );
};

export default BrandName;
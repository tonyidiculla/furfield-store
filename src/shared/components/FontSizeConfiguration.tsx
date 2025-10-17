import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { Type, Eye, RotateCcw } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';

interface FontConfiguration {
  id?: string;
  hospital_id: string;
  base_font_size: number;
  heading_font_size: number;
  small_font_size: number;
  button_font_size: number;
  font_family: string;
  line_height: number;
  letter_spacing: number;
}

const FontSizeConfiguration = () => {
  const { selectedEntityId, selectedEntityType } = useEntity();
  const { toast } = useToast();
  const [fontConfig, setFontConfig] = useState<FontConfiguration>({
    hospital_id: selectedEntityId || '',
    base_font_size: 14,
    heading_font_size: 24,
    small_font_size: 12,
    button_font_size: 14,
    font_family: 'Inter',
    line_height: 1.5,
    letter_spacing: 0
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const fontOptions = [
    { value: 'Inter', label: 'Inter (Default)' },
    { value: 'Arial', label: 'Arial' },
    { value: 'Helvetica', label: 'Helvetica' },
    { value: 'Roboto', label: 'Roboto' },
    { value: 'Open Sans', label: 'Open Sans' },
    { value: 'Lato', label: 'Lato' },
    { value: 'Montserrat', label: 'Montserrat' },
    { value: 'Poppins', label: 'Poppins' }
  ];

  const presetSizes = [
    { name: 'Small', base: 12, heading: 20, small: 10, button: 12 },
    { name: 'Default', base: 14, heading: 24, small: 12, button: 14 },
    { name: 'Medium', base: 16, heading: 28, small: 14, button: 16 },
    { name: 'Large', base: 18, heading: 32, small: 16, button: 18 },
    { name: 'Extra Large', base: 20, heading: 36, small: 18, button: 20 }
  ];

  useEffect(() => {
    if (selectedEntityId && selectedEntityType === 'hospital') {
      fetchFontConfiguration();
    }
  }, [selectedEntityId, selectedEntityType]);

  const fetchFontConfiguration = async () => {
    try {
      // Mock implementation - return default font configuration
      const mockData = {
        hospital_id: selectedEntityId!,
        base_font_size: 14,
        heading_font_size: 20,
        small_font_size: 12,
        button_font_size: 14,
        line_height: 1.5,
        letter_spacing: 0,
        font_family: 'Inter',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setFontConfig(mockData);
      applyFontSettings(mockData);
    } catch (error: any) {
      console.error('Error fetching font configuration:', error);
      toast({
        title: 'Info',
        description: 'Using default font configuration',
      });
      setFontConfig(prev => ({ ...prev, hospital_id: selectedEntityId! }));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FontConfiguration, value: string | number) => {
    setFontConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const applyPreset = (preset: typeof presetSizes[0]) => {
    setFontConfig(prev => ({
      ...prev,
      base_font_size: preset.base,
      heading_font_size: preset.heading,
      small_font_size: preset.small,
      button_font_size: preset.button
    }));
  };

  const resetToDefaults = () => {
    setFontConfig({
      hospital_id: selectedEntityId || '',
      base_font_size: 14,
      heading_font_size: 24,
      small_font_size: 12,
      button_font_size: 14,
      font_family: 'Inter',
      line_height: 1.5,
      letter_spacing: 0
    });
  };

  const saveFontConfiguration = async () => {
    setSaving(true);
    try {
      // Mock implementation - log the font configuration save
      console.log('Saving font configuration:', fontConfig);

      // Apply the font settings to CSS variables
      applyFontSettings(fontConfig);

      toast({
        title: 'Success',
        description: 'Font configuration saved successfully',
      });
    } catch (error: any) {
      console.error('Error saving font configuration:', error);
      toast({
        title: 'Error',
        description: 'Failed to save font configuration',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const applyFontSettings = (config: FontConfiguration = fontConfig) => {
    const root = document.documentElement;
    root.style.setProperty('--font-size-base', `${config.base_font_size}px`);
    root.style.setProperty('--font-size-heading', `${config.heading_font_size}px`);
    root.style.setProperty('--font-size-small', `${config.small_font_size}px`);
    root.style.setProperty('--font-size-button', `${config.button_font_size}px`);
    root.style.setProperty('--font-family-main', config.font_family);
    root.style.setProperty('--line-height-base', config.line_height.toString());
    root.style.setProperty('--letter-spacing-base', `${config.letter_spacing}px`);
  };

  if (selectedEntityType !== 'hospital') {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Font configuration is only available for hospitals
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading font configuration...</div>
        </CardContent>
      </Card>
    );
  }

  const previewStyles = previewMode ? {
    fontSize: `${fontConfig.base_font_size}px`,
    fontFamily: fontConfig.font_family,
    lineHeight: fontConfig.line_height,
    letterSpacing: `${fontConfig.letter_spacing}px`
  } : {};

  return (
    <div className="space-y-6">
      {/* Font Size Presets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="h-5 w-5" />
            Font Size Presets
          </CardTitle>
          <CardDescription>
            Quick presets for common font size configurations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {presetSizes.map((preset) => (
              <Button
                key={preset.name}
                variant="outline"
                size="sm"
                onClick={() => applyPreset(preset)}
                className="flex flex-col h-auto p-3"
              >
                <span className="font-medium">{preset.name}</span>
                <span className="text-xs text-muted-foreground">
                  Base: {preset.base}px
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Font Sizes */}
      <Card>
        <CardHeader>
          <CardTitle>Font Sizes</CardTitle>
          <CardDescription>
            Configure font sizes for different text elements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base-font-size">Base Font Size (Body Text)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="base-font-size"
                  type="number"
                  value={fontConfig.base_font_size}
                  onChange={(e) => handleInputChange('base_font_size', parseInt(e.target.value))}
                  min="10"
                  max="24"
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">px</span>
                <div 
                  className="flex-1 text-sm p-2 border rounded"
                  style={{ fontSize: `${fontConfig.base_font_size}px` }}
                >
                  Sample body text
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="heading-font-size">Heading Font Size</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="heading-font-size"
                  type="number"
                  value={fontConfig.heading_font_size}
                  onChange={(e) => handleInputChange('heading_font_size', parseInt(e.target.value))}
                  min="16"
                  max="48"
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">px</span>
                <div 
                  className="flex-1 font-semibold p-2 border rounded"
                  style={{ fontSize: `${fontConfig.heading_font_size}px` }}
                >
                  Heading
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="small-font-size">Small Font Size</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="small-font-size"
                  type="number"
                  value={fontConfig.small_font_size}
                  onChange={(e) => handleInputChange('small_font_size', parseInt(e.target.value))}
                  min="8"
                  max="16"
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">px</span>
                <div 
                  className="flex-1 text-sm p-2 border rounded"
                  style={{ fontSize: `${fontConfig.small_font_size}px` }}
                >
                  Small text
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="button-font-size">Button Font Size</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="button-font-size"
                  type="number"
                  value={fontConfig.button_font_size}
                  onChange={(e) => handleInputChange('button_font_size', parseInt(e.target.value))}
                  min="10"
                  max="20"
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">px</span>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  style={{ fontSize: `${fontConfig.button_font_size}px` }}
                >
                  Sample Button
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Font Family and Typography */}
      <Card>
        <CardHeader>
          <CardTitle>Typography Settings</CardTitle>
          <CardDescription>
            Configure font family and spacing options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="font-family">Font Family</Label>
              <Select
                value={fontConfig.font_family}
                onValueChange={(value) => handleInputChange('font_family', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select font family" />
                </SelectTrigger>
                <SelectContent>
                  {fontOptions.map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      <span style={{ fontFamily: font.value }}>{font.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="line-height">Line Height</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="line-height"
                  type="number"
                  step="0.1"
                  value={fontConfig.line_height}
                  onChange={(e) => handleInputChange('line_height', parseFloat(e.target.value))}
                  min="1.0"
                  max="2.0"
                  className="w-20"
                />
                <span className="text-xs text-muted-foreground">em</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="letter-spacing">Letter Spacing</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="letter-spacing"
                  type="number"
                  step="0.1"
                  value={fontConfig.letter_spacing}
                  onChange={(e) => handleInputChange('letter_spacing', parseFloat(e.target.value))}
                  min="-2"
                  max="2"
                  className="w-20"
                />
                <span className="text-xs text-muted-foreground">px</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Preview
          </CardTitle>
          <CardDescription>
            Preview how the font settings will look
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant={previewMode ? "default" : "outline"}
              onClick={() => setPreviewMode(!previewMode)}
              size="sm"
            >
              {previewMode ? "Exit Preview" : "Enable Preview"}
            </Button>
            {previewMode && (
              <Badge variant="secondary">Preview Mode Active</Badge>
            )}
          </div>

          <div 
            className="p-6 border rounded-lg space-y-4"
            style={previewStyles}
          >
            <h1 
              className="font-bold"
              style={{ fontSize: `${fontConfig.heading_font_size}px` }}
            >
              Sample Heading Text
            </h1>
            <p style={{ fontSize: `${fontConfig.base_font_size}px` }}>
              This is a sample paragraph showing how the base font size will appear. 
              The quick brown fox jumps over the lazy dog. This text demonstrates 
              the line height and letter spacing settings.
            </p>
            <p 
              className="text-muted-foreground"
              style={{ fontSize: `${fontConfig.small_font_size}px` }}
            >
              This is small text that might be used for captions or descriptions.
            </p>
            <div className="flex gap-2">
              <Button 
                variant="default" 
                style={{ fontSize: `${fontConfig.button_font_size}px` }}
              >
                Primary Button
              </Button>
              <Button 
                variant="outline"
                style={{ fontSize: `${fontConfig.button_font_size}px` }}
              >
                Secondary Button
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={resetToDefaults}
          className="flex items-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Reset to Defaults
        </Button>
        
        <Button
          onClick={saveFontConfiguration}
          disabled={saving}
          className="w-32"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default FontSizeConfiguration;
import React, { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { X, Plus, MapPin } from 'lucide-react';

interface TerritoryManagementProps {
  territories: string[];
  onChange: (territories: string[]) => void;
  label?: string;
  placeholder?: string;
}

const PREDEFINED_TERRITORIES = [
  'North America',
  'South America',
  'Europe',
  'Asia Pacific',
  'Middle East',
  'Africa',
  'USA - East Coast',
  'USA - West Coast',
  'USA - Central',
  'Canada',
  'Mexico',
  'United Kingdom',
  'Germany',
  'France',
  'Australia',
  'New Zealand',
  'India',
  'China',
  'Japan',
  'Singapore'
];

export const TerritoryManagement: React.FC<TerritoryManagementProps> = ({
  territories,
  onChange,
  label = "Territory Coverage",
  placeholder = "Enter territory name"
}) => {
  const [newTerritory, setNewTerritory] = useState('');

  const addTerritory = () => {
    if (newTerritory.trim() && !territories.includes(newTerritory.trim())) {
      onChange([...territories, newTerritory.trim()]);
      setNewTerritory('');
    }
  };

  const removeTerritory = (territoryToRemove: string) => {
    onChange(territories.filter(territory => territory !== territoryToRemove));
  };

  const addPredefinedTerritory = (territory: string) => {
    if (!territories.includes(territory)) {
      onChange([...territories, territory]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTerritory();
    }
  };

  return (
    <div className="space-y-4">
      <Label className="flex items-center gap-2">
        <MapPin className="w-4 h-4" />
        {label}
      </Label>
      
      {/* Current Territories */}
      {territories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {territories.map((territory) => (
            <Badge key={territory} variant="secondary" className="flex items-center gap-1">
              {territory}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => removeTerritory(territory)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {/* Add New Territory */}
      <div className="flex gap-2">
        <Input
          value={newTerritory}
          onChange={(e) => setNewTerritory(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button
          type="button"
          onClick={addTerritory}
          disabled={!newTerritory.trim() || territories.includes(newTerritory.trim())}
          size="sm"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Predefined Territories */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Quick Add</Label>
        <div className="flex flex-wrap gap-2">
          {PREDEFINED_TERRITORIES
            .filter(territory => !territories.includes(territory))
            .map((territory) => (
              <Button
                key={territory}
                variant="outline"
                size="sm"
                onClick={() => addPredefinedTerritory(territory)}
                className="h-auto py-1 px-2 text-xs"
              >
                {territory}
              </Button>
            ))}
        </div>
      </div>
    </div>
  );
};
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import { Badge } from "@/shared/components/ui/badge";
import { X } from "lucide-react";

interface BreedEditFormProps {
  breed: any;
  species: any[];
  onSave: (data: any) => void;
  onCancel: () => void;
}

export const BreedEditForm = ({ breed, species, onSave, onCancel }: BreedEditFormProps) => {
  const [formData, setFormData] = useState({
    name: breed?.name || '',
    species_id: breed?.species_id || '',
    size_category: breed?.size_category || '',
    weight_range_min: breed?.weight_range_min || 0,
    weight_range_max: breed?.weight_range_max || 0,
    energy_level: breed?.energy_level || '',
    diet_type: breed?.diet_type || '',
    temperament_traits: breed?.temperament_traits || [],
    good_with_children: breed?.good_with_children || false,
    good_with_pets: breed?.good_with_pets || false,
    apartment_friendly: breed?.apartment_friendly || false,
    origin_country: breed?.origin_country || '',
    description: breed?.description || '',
  });

  const [newTrait, setNewTrait] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addTrait = () => {
    if (newTrait.trim() && !formData.temperament_traits.includes(newTrait.trim())) {
      setFormData({
        ...formData,
        temperament_traits: [...formData.temperament_traits, newTrait.trim()]
      });
      setNewTrait('');
    }
  };

  const removeTrait = (trait: string) => {
    setFormData({
      ...formData,
      temperament_traits: formData.temperament_traits.filter(t => t !== trait)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>
        <div>
          <Label htmlFor="species">Species</Label>
          <Select value={formData.species_id} onValueChange={(value) => setFormData({ ...formData, species_id: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {species.map((spec) => (
                <SelectItem key={spec.id} value={spec.id}>
                  {spec.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="size_category">Size Category</Label>
          <Select value={formData.size_category} onValueChange={(value) => setFormData({ ...formData, size_category: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="toy">Toy</SelectItem>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
              <SelectItem value="giant">Giant</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="energy_level">Energy Level</Label>
          <Select value={formData.energy_level} onValueChange={(value) => setFormData({ ...formData, energy_level: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="very_high">Very High</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="diet_type">Diet Type</Label>
          <Select value={formData.diet_type} onValueChange={(value) => setFormData({ ...formData, diet_type: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select diet type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="carnivore">Carnivore</SelectItem>
              <SelectItem value="herbivore">Herbivore</SelectItem>
              <SelectItem value="omnivore">Omnivore</SelectItem>
              <SelectItem value="insectivore">Insectivore</SelectItem>
              <SelectItem value="varies">Varies</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="weight_min">Min Weight (kg)</Label>
          <Input
            id="weight_min"
            type="number"
            step="0.1"
            value={formData.weight_range_min}
            onChange={(e) => setFormData({ ...formData, weight_range_min: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div>
          <Label htmlFor="weight_max">Max Weight (kg)</Label>
          <Input
            id="weight_max"
            type="number"
            step="0.1"
            value={formData.weight_range_max}
            onChange={(e) => setFormData({ ...formData, weight_range_max: parseFloat(e.target.value) || 0 })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="origin_country">Origin Country</Label>
        <Input
          id="origin_country"
          value={formData.origin_country}
          onChange={(e) => setFormData({ ...formData, origin_country: e.target.value })}
        />
      </div>

      <div>
        <Label>Temperament Traits</Label>
        <div className="flex gap-2 mb-2">
          <Input
            value={newTrait}
            onChange={(e) => setNewTrait(e.target.value)}
            placeholder="Add trait..."
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTrait())}
          />
          <Button type="button" onClick={addTrait}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-1">
          {formData.temperament_traits.map((trait, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1">
              {trait}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => removeTrait(trait)}
              />
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Switch
            id="good_with_children"
            checked={formData.good_with_children}
            onCheckedChange={(checked) => setFormData({ ...formData, good_with_children: checked })}
          />
          <Label htmlFor="good_with_children">Good with Children</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="good_with_pets"
            checked={formData.good_with_pets}
            onCheckedChange={(checked) => setFormData({ ...formData, good_with_pets: checked })}
          />
          <Label htmlFor="good_with_pets">Good with Pets</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="apartment_friendly"
            checked={formData.apartment_friendly}
            onCheckedChange={(checked) => setFormData({ ...formData, apartment_friendly: checked })}
          />
          <Label htmlFor="apartment_friendly">Apartment Friendly</Label>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Save Changes
        </Button>
      </div>
    </form>
  );
};
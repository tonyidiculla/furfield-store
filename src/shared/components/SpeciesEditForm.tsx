import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";

interface SpeciesEditFormProps {
  species: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

export const SpeciesEditForm = ({ species, onSave, onCancel }: SpeciesEditFormProps) => {
  const [formData, setFormData] = useState({
    name: species?.name || '',
    scientific_name: species?.scientific_name || '',
    category: species?.category || '',
    description: species?.description || '',
    average_lifespan_min: species?.average_lifespan_min || 0,
    average_lifespan_max: species?.average_lifespan_max || 0,
    is_domestic: species?.is_domestic || false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          <Label htmlFor="scientific_name">Scientific Name</Label>
          <Input
            id="scientific_name"
            value={formData.scientific_name}
            onChange={(e) => setFormData({ ...formData, scientific_name: e.target.value })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="category">Category</Label>
        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mammal">Mammal</SelectItem>
            <SelectItem value="bird">Bird</SelectItem>
            <SelectItem value="reptile">Reptile</SelectItem>
            <SelectItem value="fish">Fish</SelectItem>
            <SelectItem value="amphibian">Amphibian</SelectItem>
            <SelectItem value="invertebrate">Invertebrate</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="lifespan_min">Min Lifespan (years)</Label>
          <Input
            id="lifespan_min"
            type="number"
            value={formData.average_lifespan_min}
            onChange={(e) => setFormData({ ...formData, average_lifespan_min: parseInt(e.target.value) || 0 })}
          />
        </div>
        <div>
          <Label htmlFor="lifespan_max">Max Lifespan (years)</Label>
          <Input
            id="lifespan_max"
            type="number"
            value={formData.average_lifespan_max}
            onChange={(e) => setFormData({ ...formData, average_lifespan_max: parseInt(e.target.value) || 0 })}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="is_domestic"
          checked={formData.is_domestic}
          onCheckedChange={(checked) => setFormData({ ...formData, is_domestic: checked })}
        />
        <Label htmlFor="is_domestic">Domestic Species</Label>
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
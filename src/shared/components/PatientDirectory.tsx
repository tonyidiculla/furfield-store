import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Search, Plus, Phone, Mail, Calendar, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface Pet {
  id: string;
  platform_id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
  weight: number;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  last_visit: string;
  created_at: string;
  avatar_url?: string;
  is_active: boolean;
}

const PatientDirectory = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { profile } = useAuth();

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    if (!profile?.organization_id) return;

    try {
      // Using direct API call to avoid TypeScript issues
      const response = await fetch(
        `http://13.204.36.83:8000/rest/v1/pets?select=id,platform_id,name,species,breed,age,weight,is_active,owner_name,owner_phone,owner_email,created_at&organization_id=eq.${profile.organization_id}&is_active=eq.true&order=name`,
        {
          headers: {
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1NTAxMzIsImV4cCI6MjA2OTEyNjEzMn0.c4ElvdfzhkQGM2KXCg_kXNkuSbzeSy7_fFVBLiQ23A8',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) throw new Error('Failed to fetch pets');
      const data = await response.json();
      
      // Map the data to include last_visit as created_at for display
      const mappedPets: Pet[] = (data || []).map((pet: any) => ({
        id: pet.id,
        platform_id: pet.platform_id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        age: pet.age,
        weight: pet.weight,
        is_active: pet.is_active,
        owner_name: pet.owner_name || 'Unknown Owner',
        owner_phone: pet.owner_phone || 'No phone',
        owner_email: pet.owner_email || 'No email',
        created_at: pet.created_at,
        last_visit: pet.created_at || new Date().toISOString(),
        avatar_url: undefined
      }));
      setPets(mappedPets);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load patient directory",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPets = pets.filter(pet =>
    pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pet.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pet.platform_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Remove the getStatusColor function since we don't have medical_status field

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Patient Directory</h2>
          <p className="text-muted-foreground">Manage your patient records and information</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Patient
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search patients by name, owner, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPets.map((pet) => (
          <Card key={pet.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={pet.avatar_url} />
                  <AvatarFallback>
                    <Heart className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">{pet.name}</CardTitle>
                  <CardDescription>
                    {pet.species} • {pet.breed} • {pet.age}y
                  </CardDescription>
                </div>
                <Badge variant="secondary">
                  Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">ID:</span>
                  <span className="ml-2">{pet.platform_id}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">Weight:</span>
                  <span className="ml-2">{pet.weight}kg</span>
                </div>
              </div>
              
              <div className="border-t pt-3 space-y-2">
                <div className="text-sm font-medium">Owner: {pet.owner_name}</div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Phone className="h-3 w-3 mr-1" />
                  {pet.owner_phone}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Mail className="h-3 w-3 mr-1" />
                  {pet.owner_email}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3 mr-1" />
                  Last visit: {new Date(pet.last_visit).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPets.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No patients found</h3>
          <p className="text-muted-foreground">
            {searchTerm ? 'Try adjusting your search criteria' : 'Start by adding your first patient'}
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientDirectory;
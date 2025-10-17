import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Calendar as CalendarUI } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shared/components/ui/command";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Badge } from "@/shared/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  User, 
  PawPrint, 
  Check, 
  ChevronsUpDown,
  UserPlus,
  Users,
  Search,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import { format } from "date-fns";
import { useEntity } from "@/contexts/EntityContext";
import { useAsyncOperation } from "@/shared/hooks/useAsyncOperation";
import { usePets } from "@/shared/hooks/usePets";
import { useVeterinarians } from "@/shared/hooks/useVeterinarians";
import { usePatientOnboarding } from "@/shared/hooks/usePatientOnboarding";
import { useFormSpeciesData } from "@/shared/hooks/useFormSpeciesData";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { cn } from "@/shared/lib/utils";

interface EnhancedAppointmentBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBook: (appointment: any) => void;
  selectedDate?: Date;
  selectedTimeSlot?: string;
  selectedVeterinarianId?: string;
}

interface AppointmentFormData {
  pet_id: string;
  veterinarian_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  appointment_type: string;
  priority: string;
  chief_complaint: string;
  notes: string;
}

interface OwnerFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
}

interface PetFormData {
  name: string;
  species: string;
  breed: string;
  age: number;
  weight: number;
  color: string;
  microchip_id: string;
  medical_notes: string;
}

type BookingFlow = "onboarded" | "platform" | "register";
type Step = "select_flow" | "search_platform_pets" | "register_owner" | "register_pet" | "onboard_pet" | "appointment_details";

const EnhancedAppointmentBookingModal = ({ 
  isOpen, 
  onClose, 
  onBook, 
  selectedDate: initialSelectedDate, 
  selectedTimeSlot = "",
  selectedVeterinarianId = ""
}: EnhancedAppointmentBookingModalProps) => {
  const { selectedEntityId } = useEntity();
  const { pets: onboardedPets, loading: petsLoading } = usePets();
  const { veterinarians, loading: vetsLoading } = useVeterinarians();
  const { onboardPatient } = usePatientOnboarding();
  const { speciesOptions, getBreedsBySpecies } = useFormSpeciesData();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState<Step>("select_flow");
  const [selectedFlow, setSelectedFlow] = useState<BookingFlow | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(initialSelectedDate || new Date());
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [platformPets, setPlatformPets] = useState<any[]>([]);
  const [platformPetSearch, setPlatformPetSearch] = useState("");
  const [petSearchOpen, setPetSearchOpen] = useState(false);
  const [createdOwnerId, setCreatedOwnerId] = useState<string>("");
  const [createdPetId, setCreatedPetId] = useState<string>("");
  
  const [ownerData, setOwnerData] = useState<OwnerFormData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    emergency_contact_name: "",
    emergency_contact_phone: ""
  });

  const [petData, setPetData] = useState<PetFormData>({
    name: "",
    species: "",
    breed: "",
    age: 0,
    weight: 0,
    color: "",
    microchip_id: "",
    medical_notes: ""
  });

  const [formData, setFormData] = useState<AppointmentFormData>({
    pet_id: "",
    veterinarian_id: selectedVeterinarianId,
    appointment_date: format(initialSelectedDate || new Date(), "yyyy-MM-dd"),
    appointment_time: selectedTimeSlot,
    duration_minutes: 30,
    appointment_type: "consultation",
    priority: "routine",
    chief_complaint: "",
    notes: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const bookingOperation = useAsyncOperation({
    successMessage: "Appointment booked successfully",
    errorMessage: "Failed to book appointment"
  });

  const appointmentTypes = [
    { value: "consultation", label: "General Consultation", duration: 30 },
    { value: "vaccination", label: "Vaccination", duration: 20 },
    { value: "surgery", label: "Surgery", duration: 120 },
    { value: "dental", label: "Dental Care", duration: 60 },
    { value: "emergency", label: "Emergency", duration: 45 },
    { value: "follow_up", label: "Follow-up", duration: 20 }
  ];

  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", 
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30"
  ];

  // Search platform pets when flow is selected
  const searchPlatformPets = async () => {
    if (!platformPetSearch.trim()) return;
    
    try {
      // Search pets not onboarded to current hospital
      const { data: petsData, error } = await (supabase as any)
        .from('pets')
        .select(`
          id, name, species, breed, age, weight, color, platform_id, user_id,
          user:profiles!inner(id, first_name, last_name, email, phone)
        `)
        .not('id', 'in', `(${onboardedPets.map(p => `'${p.id}'`).join(',') || "''"})`)
        .or(`name.ilike.%${platformPetSearch}%, user.email.ilike.%${platformPetSearch}%, user.first_name.ilike.%${platformPetSearch}%, user.last_name.ilike.%${platformPetSearch}%`)
        .limit(20);

      if (error) throw error;
      setPlatformPets(petsData || []);
    } catch (error) {
      console.error('Error searching platform pets:', error);
      toast({
        title: "Error",
        description: "Failed to search platform pets",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (selectedFlow === "platform" && platformPetSearch.length > 2) {
      const timer = setTimeout(searchPlatformPets, 300);
      return () => clearTimeout(timer);
    }
  }, [platformPetSearch, selectedFlow]);

  const handleFlowSelection = (flow: BookingFlow) => {
    setSelectedFlow(flow);
    switch (flow) {
      case "onboarded":
        setCurrentStep("appointment_details");
        break;
      case "platform":
        setCurrentStep("search_platform_pets");
        break;
      case "register":
        setCurrentStep("register_owner");
        break;
    }
  };

  const handleCreateOwner = async () => {
    try {
      const { data: ownerResult, error } = await (supabase as any)
        .schema('master_data').from('profiles')
        .insert({
          first_name: ownerData.first_name,
          last_name: ownerData.last_name,
          email: ownerData.email,
          phone: ownerData.phone || null,
          address: ownerData.address || null,
          emergency_contact_name: ownerData.emergency_contact_name || null,
          emergency_contact_phone: ownerData.emergency_contact_phone || null,
          platform_id: `H00${Date.now().toString().slice(-6)}`,
          country: 'United States',
          is_pet_owner: true
        })
        .select()
        .single();

      if (error) throw error;
      setCreatedOwnerId(ownerResult?.id);
      setCurrentStep("register_pet");
    } catch (error) {
      console.error('Error creating owner:', error);
      toast({
        title: "Error",
        description: "Failed to create owner profile",
        variant: "destructive"
      });
    }
  };

  const handleCreatePet = async () => {
    try {
      const { data: petResult, error } = await (supabase as any)
        .from('pets')
        .insert({
          name: petData.name,
          species: petData.species,
          breed: petData.breed || null,
          age: petData.age || null,
          weight: petData.weight || null,
          color: petData.color || null,
          microchip_id: petData.microchip_id || null,
          medical_notes: petData.medical_notes || null,
          user_id: createdOwnerId,
          platform_id: `H00${Date.now().toString().slice(-6)}`
        })
        .select()
        .single();

      if (error) throw error;
      setCreatedPetId(petResult.id);
      setCurrentStep("onboard_pet");
    } catch (error) {
      console.error('Error creating pet:', error);
      toast({
        title: "Error",
        description: "Failed to create pet profile",
        variant: "destructive"
      });
    }
  };

  const handleOnboardPet = async (petId: string) => {
    try {
      await onboardPatient(petId, `Onboarded for appointment booking on ${format(new Date(), 'yyyy-MM-dd')}`, true);
      setSelectedPetId(petId);
      setFormData(prev => ({ ...prev, pet_id: petId }));
      setCurrentStep("appointment_details");
    } catch (error) {
      console.error('Error onboarding pet:', error);
      toast({
        title: "Error",
        description: "Failed to onboard pet",
        variant: "destructive"
      });
    }
  };

  const validateAppointmentForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.pet_id) newErrors.pet_id = "Pet selection is required";
    if (!formData.veterinarian_id) newErrors.veterinarian_id = "Veterinarian selection is required";
    if (!formData.appointment_date) newErrors.appointment_date = "Date is required";
    if (!formData.appointment_time) newErrors.appointment_time = "Time is required";
    if (!formData.appointment_type) newErrors.appointment_type = "Appointment type is required";
    if (!formData.chief_complaint?.trim()) newErrors.chief_complaint = "Chief complaint is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateAppointmentForm()) return;
    if (!selectedEntityId) return;

    const appointmentData = {
      ...formData,
      hospital_id: selectedEntityId,
      room_id: null,
      estimated_cost: null,
      actual_cost: null,
      platform_id: null
    };

    const result = await bookingOperation.execute(async () => {
      return appointmentData;
    });

    if (result) {
      onBook(result);
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setCurrentStep("select_flow");
    setSelectedFlow(null);
    setSelectedPetId("");
    setPlatformPets([]);
    setPlatformPetSearch("");
    setCreatedOwnerId("");
    setCreatedPetId("");
    setOwnerData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      address: "",
      emergency_contact_name: "",
      emergency_contact_phone: ""
    });
    setPetData({
      name: "",
      species: "",
      breed: "",
      age: 0,
      weight: 0,
      color: "",
      microchip_id: "",
      medical_notes: ""
    });
    setFormData({
      pet_id: "",
      veterinarian_id: "",
      appointment_date: format(new Date(), "yyyy-MM-dd"),
      appointment_time: "",
      duration_minutes: 30,
      appointment_type: "consultation",
      priority: "routine",
      chief_complaint: "",
      notes: ""
    });
    setErrors({});
  };

  const handleBack = () => {
    switch (currentStep) {
      case "search_platform_pets":
      case "register_owner":
        setCurrentStep("select_flow");
        break;
      case "register_pet":
        setCurrentStep("register_owner");
        break;
      case "onboard_pet":
        if (selectedFlow === "register") {
          setCurrentStep("register_pet");
        } else {
          setCurrentStep("search_platform_pets");
        }
        break;
      case "appointment_details":
        if (selectedFlow === "onboarded") {
          setCurrentStep("select_flow");
        } else if (selectedFlow === "platform") {
          setCurrentStep("search_platform_pets");
        } else {
          setCurrentStep("onboard_pet");
        }
        break;
    }
  };

  const renderFlowSelection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">How would you like to book this appointment?</h3>
        <p className="text-muted-foreground">Choose the option that best fits your situation</p>
      </div>
      
      <div className="grid gap-4">
        <Card 
          className="cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary"
          onClick={() => handleFlowSelection("onboarded")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PawPrint className="h-5 w-5 text-green-600" />
              Existing Hospital Patient
            </CardTitle>
            <CardDescription>
              Pet is already registered and onboarded to this hospital
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary">{onboardedPets.length} pets available</Badge>
          </CardContent>
        </Card>

        <Card 
          className="cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary"
          onClick={() => handleFlowSelection("platform")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Existing Platform User
            </CardTitle>
            <CardDescription>
              Pet owner exists on platform but needs onboarding to this hospital
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Onboard existing platform pets to this hospital</div>
          </CardContent>
        </Card>

        <Card 
          className="cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary"
          onClick={() => handleFlowSelection("register")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-purple-600" />
              New User Registration
            </CardTitle>
            <CardDescription>
              Register new pet owner, add pet, onboard to hospital, then book appointment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Complete registration and onboarding process</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderPlatformPetSearch = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Search Platform Pets</h3>
        <p className="text-muted-foreground">Search for existing pets by name, owner name, or email</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by pet name, owner name, or email..."
            value={platformPetSearch}
            onChange={(e) => setPlatformPetSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {platformPets.length > 0 && (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {platformPets.map((pet) => (
              <Card 
                key={pet.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleOnboardPet(pet.id)}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold">{pet.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {pet.species} • {pet.breed || 'Mixed'} • {pet.age} years
                      </p>
                      <p className="text-sm">
                        Owner: {pet.user?.first_name} {pet.user?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">{pet.user?.email}</p>
                    </div>
                    <Badge variant="outline">Platform ID: {pet.platform_id}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {platformPetSearch.length > 2 && platformPets.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No pets found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderOwnerRegistration = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Register New Owner</h3>
        <p className="text-muted-foreground">Enter the pet owner's information</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="first_name">First Name *</Label>
          <Input
            id="first_name"
            value={ownerData.first_name}
            onChange={(e) => setOwnerData(prev => ({ ...prev, first_name: e.target.value }))}
            placeholder="Enter first name"
          />
        </div>
        <div>
          <Label htmlFor="last_name">Last Name *</Label>
          <Input
            id="last_name"
            value={ownerData.last_name}
            onChange={(e) => setOwnerData(prev => ({ ...prev, last_name: e.target.value }))}
            placeholder="Enter last name"
          />
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={ownerData.email}
            onChange={(e) => setOwnerData(prev => ({ ...prev, email: e.target.value }))}
            placeholder="Enter email address"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={ownerData.phone}
            onChange={(e) => setOwnerData(prev => ({ ...prev, phone: e.target.value }))}
            placeholder="Enter phone number"
          />
        </div>
        <div className="col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={ownerData.address}
            onChange={(e) => setOwnerData(prev => ({ ...prev, address: e.target.value }))}
            placeholder="Enter address"
          />
        </div>
        <div>
          <Label htmlFor="emergency_name">Emergency Contact Name</Label>
          <Input
            id="emergency_name"
            value={ownerData.emergency_contact_name}
            onChange={(e) => setOwnerData(prev => ({ ...prev, emergency_contact_name: e.target.value }))}
            placeholder="Emergency contact name"
          />
        </div>
        <div>
          <Label htmlFor="emergency_phone">Emergency Contact Phone</Label>
          <Input
            id="emergency_phone"
            value={ownerData.emergency_contact_phone}
            onChange={(e) => setOwnerData(prev => ({ ...prev, emergency_contact_phone: e.target.value }))}
            placeholder="Emergency contact phone"
          />
        </div>
      </div>

      <Button 
        onClick={handleCreateOwner}
        disabled={!ownerData.first_name || !ownerData.last_name || !ownerData.email}
        className="w-full"
      >
        Continue to Pet Registration
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );

  const renderPetRegistration = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Register Pet</h3>
        <p className="text-muted-foreground">Enter the pet's information</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="pet_name">Pet Name *</Label>
          <Input
            id="pet_name"
            value={petData.name}
            onChange={(e) => setPetData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter pet name"
          />
        </div>
        <div>
          <Label htmlFor="species">Species *</Label>
          <Select 
            value={petData.species} 
            onValueChange={(value) => setPetData(prev => ({ ...prev, species: value, breed: "" }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select species" />
            </SelectTrigger>
            <SelectContent>
              {speciesOptions.map((species) => (
                <SelectItem key={species.value} value={species.value}>
                  {species.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="breed">Breed</Label>
          <Select 
            value={petData.breed} 
            onValueChange={(value) => setPetData(prev => ({ ...prev, breed: value }))}
            disabled={!petData.species}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select breed" />
            </SelectTrigger>
            <SelectContent>
              {getBreedsBySpecies(petData.species).map((breed) => (
                <SelectItem key={breed.value} value={breed.value}>
                  {breed.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="age">Age (years)</Label>
          <Input
            id="age"
            type="number"
            value={petData.age || ""}
            onChange={(e) => setPetData(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
            placeholder="Age in years"
          />
        </div>
        <div>
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input
            id="weight"
            type="number"
            step="0.1"
            value={petData.weight || ""}
            onChange={(e) => setPetData(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
            placeholder="Weight in kg"
          />
        </div>
        <div>
          <Label htmlFor="color">Color</Label>
          <Input
            id="color"
            value={petData.color}
            onChange={(e) => setPetData(prev => ({ ...prev, color: e.target.value }))}
            placeholder="Pet color"
          />
        </div>
        <div>
          <Label htmlFor="microchip">Microchip ID</Label>
          <Input
            id="microchip"
            value={petData.microchip_id}
            onChange={(e) => setPetData(prev => ({ ...prev, microchip_id: e.target.value }))}
            placeholder="Microchip number"
          />
        </div>
        <div className="col-span-2">
          <Label htmlFor="medical_notes">Medical Notes</Label>
          <Textarea
            id="medical_notes"
            value={petData.medical_notes}
            onChange={(e) => setPetData(prev => ({ ...prev, medical_notes: e.target.value }))}
            placeholder="Any medical history or notes"
            rows={3}
          />
        </div>
      </div>

      <Button 
        onClick={handleCreatePet}
        disabled={!petData.name || !petData.species}
        className="w-full"
      >
        Continue to Onboarding
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );

  const renderOnboardingStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Onboard Pet to Hospital</h3>
        <p className="text-muted-foreground">
          {selectedFlow === "register" ? "Complete the onboarding process for the newly registered pet" : "Onboard this platform pet to the hospital"}
        </p>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-semibold mb-2">Onboarding Process</h4>
        <ul className="text-sm space-y-1">
          <li>• Pet will be added to hospital's patient records</li>
          <li>• Owner consent will be recorded</li>
          <li>• Medical records access will be activated</li>
          <li>• Pet will be available for future appointments</li>
        </ul>
      </div>

      <Button 
        onClick={() => handleOnboardPet(selectedFlow === "register" ? createdPetId : selectedPetId)}
        className="w-full"
      >
        Complete Onboarding & Continue
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );

  const renderAppointmentDetails = () => {
    const selectedPet = selectedFlow === "onboarded" 
      ? onboardedPets.find(p => p.id === selectedPetId)
      : null;

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Appointment Details</h3>
          <p className="text-muted-foreground">
            Complete the appointment information for {format(selectedDate, "MMMM d, yyyy")}
          </p>
        </div>

        {/* Pet Selection for Onboarded Pets */}
        {selectedFlow === "onboarded" && (
          <div className="space-y-2">
            <Label htmlFor="pet-search">Select Pet *</Label>
            <Popover open={petSearchOpen} onOpenChange={setPetSearchOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={petSearchOpen}
                  className={cn(
                    "w-full justify-between",
                    errors.pet_id && "border-destructive"
                  )}
                >
                  {selectedPet ? (
                    <span className="flex items-center gap-2">
                      <PawPrint className="h-4 w-4" />
                      {selectedPet.name} - {selectedPet.species}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Search and select pet...</span>
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search pets..." />
                  <CommandEmpty>
                    {petsLoading ? "Loading pets..." : "No pets found."}
                  </CommandEmpty>
                  <CommandList>
                    <CommandGroup>
                      {onboardedPets.map((pet) => (
                        <CommandItem
                          key={pet.id}
                          value={`${pet.name} ${pet.species} ${pet.breed || ''}`}
                          onSelect={() => {
                            setSelectedPetId(pet.id);
                            setFormData(prev => ({ ...prev, pet_id: pet.id }));
                            setPetSearchOpen(false);
                          }}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <PawPrint className="h-4 w-4" />
                              <div>
                                <div className="font-medium">{pet.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {pet.species} • {pet.breed || 'Mixed'}
                                </div>
                              </div>
                            </div>
                            <Check
                              className={cn(
                                "h-4 w-4",
                                selectedPetId === pet.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {errors.pet_id && (
              <p className="text-sm text-destructive">{errors.pet_id}</p>
            )}
          </div>
        )}

        {/* Veterinarian Selection */}
        <div className="space-y-2">
          <Label htmlFor="veterinarian">Select Veterinarian *</Label>
          <Select 
            value={formData.veterinarian_id} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, veterinarian_id: value }))}
          >
            <SelectTrigger className={cn(errors.veterinarian_id && "border-destructive")}>
              <SelectValue placeholder="Select veterinarian" />
            </SelectTrigger>
            <SelectContent>
              {vetsLoading ? (
                <SelectItem value="loading" disabled>Loading veterinarians...</SelectItem>
              ) : veterinarians.length === 0 ? (
                <SelectItem value="no-vets" disabled>No veterinarians available</SelectItem>
              ) : (
                veterinarians.map((vet) => (
                  <SelectItem key={vet.id} value={vet.id}>
                    {vet.first_name} {vet.last_name} - {vet.position}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {errors.veterinarian_id && (
            <p className="text-sm text-destructive">{errors.veterinarian_id}</p>
          )}
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground",
                    errors.appointment_date && "border-destructive"
                  )}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarUI
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedDate(date);
                      setFormData(prev => ({ ...prev, appointment_date: format(date, "yyyy-MM-dd") }));
                    }
                  }}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            {errors.appointment_date && (
              <p className="text-sm text-destructive">{errors.appointment_date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Time *</Label>
            <Select 
              value={formData.appointment_time} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, appointment_time: value }))}
            >
              <SelectTrigger className={cn(errors.appointment_time && "border-destructive")}>
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {slot}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.appointment_time && (
              <p className="text-sm text-destructive">{errors.appointment_time}</p>
            )}
          </div>
        </div>

        {/* Appointment Type and Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="type">Appointment Type *</Label>
            <Select 
              value={formData.appointment_type} 
              onValueChange={(value) => {
                const type = appointmentTypes.find(t => t.value === value);
                setFormData(prev => ({
                  ...prev,
                  appointment_type: value,
                  duration_minutes: type?.duration || 30
                }));
              }}
            >
              <SelectTrigger className={cn(errors.appointment_type && "border-destructive")}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {appointmentTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label} ({type.duration} min)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.appointment_type && (
              <p className="text-sm text-destructive">{errors.appointment_type}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select 
              value={formData.priority} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="routine">Routine</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Chief Complaint */}
        <div className="space-y-2">
          <Label htmlFor="complaint">Chief Complaint *</Label>
          <Input
            id="complaint"
            value={formData.chief_complaint}
            onChange={(e) => setFormData(prev => ({ ...prev, chief_complaint: e.target.value }))}
            placeholder="Brief description of the issue"
            className={cn(errors.chief_complaint && "border-destructive")}
          />
          {errors.chief_complaint && (
            <p className="text-sm text-destructive">{errors.chief_complaint}</p>
          )}
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Any additional information"
            rows={3}
          />
        </div>

        <Button 
          onClick={handleSubmit}
          disabled={bookingOperation.loading}
          className="w-full"
        >
          {bookingOperation.loading ? "Booking..." : "Book Appointment"}
        </Button>
      </div>
    );
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case "select_flow": return "Book New Appointment";
      case "search_platform_pets": return "Search Platform Pets";
      case "register_owner": return "Register Owner";
      case "register_pet": return "Register Pet";
      case "onboard_pet": return "Onboard Pet";
      case "appointment_details": return "Appointment Details";
      default: return "Book Appointment";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {getStepTitle()}
          </DialogTitle>
          <DialogDescription>
            {currentStep === "select_flow" && "Choose how you want to schedule this appointment"}
            {currentStep === "search_platform_pets" && "Find existing pets on the platform to onboard"}
            {currentStep === "register_owner" && "Register a new pet owner in the system"}
            {currentStep === "register_pet" && "Add the pet's information"}
            {currentStep === "onboard_pet" && "Complete hospital onboarding process"}
            {currentStep === "appointment_details" && `Schedule appointment for ${format(selectedDate, "MMMM d, yyyy")}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {currentStep === "select_flow" && renderFlowSelection()}
          {currentStep === "search_platform_pets" && renderPlatformPetSearch()}
          {currentStep === "register_owner" && renderOwnerRegistration()}
          {currentStep === "register_pet" && renderPetRegistration()}
          {currentStep === "onboard_pet" && renderOnboardingStep()}
          {currentStep === "appointment_details" && renderAppointmentDetails()}

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={currentStep === "select_flow" ? onClose : handleBack}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {currentStep === "select_flow" ? "Cancel" : "Back"}
            </Button>
            
            {currentStep !== "appointment_details" && currentStep !== "select_flow" && (
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="flex gap-1">
                  {["select_flow", "search_platform_pets", "register_owner", "register_pet", "onboard_pet", "appointment_details"].map((step, index) => (
                    <div 
                      key={step}
                      className={cn(
                        "w-2 h-2 rounded-full",
                        currentStep === step ? "bg-primary" : 
                        ["select_flow", "search_platform_pets", "register_owner", "register_pet", "onboard_pet", "appointment_details"].indexOf(currentStep) > index ? "bg-green-500" : "bg-muted"
                      )}
                    />
                  ))}
                </div>
                Step {["select_flow", "search_platform_pets", "register_owner", "register_pet", "onboard_pet", "appointment_details"].indexOf(currentStep) + 1} of 6
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedAppointmentBookingModal;
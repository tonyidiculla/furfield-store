import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  Activity,
  DollarSign,
  Calendar,
  TrendingUp,
  FileText,
  Eye,
  User,
  Heart
} from 'lucide-react';
import { usePatientServiceHistory, ServiceHistoryItem } from '@/shared/hooks/usePatientServiceHistory';
import { PatientServiceTimeline } from './PatientServiceTimeline';
import { toast } from 'sonner';

interface PatientRecord {
  id: string;
  petName: string;
  ownerName: string;
  petSpecies: string;
  petBreed: string;
  lastUpdate: string;
  phone: string;
  email: string;
  status: string;
}

const PatientHistory: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  
  // Real patient data states
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  
  // Comprehensive history search states
  const [searchOwner, setSearchOwner] = useState('');
  const [searchPet, setSearchPet] = useState('');
  const [searchPetId, setSearchPetId] = useState('');
  
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<ServiceHistoryItem | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const { data, loading, error, refetch } = usePatientServiceHistory(
    searchOwner || undefined, 
    searchPet || undefined,
    searchPetId || undefined
  );

  // Fetch real patient data from the database - only activated EMR records
  useEffect(() => {
    const fetchPatients = async () => {
      setPatientsLoading(true);
      try {
        const { data: petsData, error } = await (supabase as any)
          .from('pets')
          .select(`
            id,
            name,
            species,
            breed,
            updated_at,
            user_id
          `)
          .eq('is_active', true)
          .order('updated_at', { ascending: false })
          .limit(50);

        if (error) {
          console.error('Error fetching patients:', error);
          toast.error('Failed to load patient data');
          return;
        }

        // Get owner information for each pet
        const userIds = [...new Set(petsData?.map(pet => pet.user_id).filter(Boolean))] as string[];
        const ownersData = userIds.length > 0 ? await (supabase as any)
          .schema('master_data').from('profiles')
          .select('user_id, first_name, last_name, phone, email')
          .in('user_id', userIds) : { data: [] };

        const ownersMap = new Map<string, any>(ownersData.data?.map(owner => [owner.id, owner] as [string, any]) || []);

        const patientRecords: PatientRecord[] = petsData?.map(pet => {
          const owner = pet.user_id ? ownersMap.get(pet.user_id) : null;
          return {
            id: pet.id,
            petName: pet.name,
            ownerName: (owner as any)?.computed_full_name || 'Unknown Owner',
            petSpecies: pet.species,
            petBreed: pet.breed || 'Mixed',
            lastUpdate: new Date(pet.updated_at).toLocaleDateString(),
            phone: (owner as any)?.phone || 'N/A',
            email: (owner as any)?.email || 'N/A',
            status: 'Active'
          };
        }) || [];

        setPatients(patientRecords);
      } catch (error) {
        console.error('Error fetching patients:', error);
        toast.error('Failed to load patient data');
      } finally {
        setPatientsLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.petSpecies.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.petBreed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || patient.petSpecies.toLowerCase().includes(typeFilter.toLowerCase());
    return matchesSearch && matchesType;
  });

  const getSpeciesBadge = (species: string) => {
    const variants = {
      "Dog": "default",
      "Cat": "secondary",
      "Bird": "outline",
      "Rabbit": "outline",
      "Fish": "outline"
    } as const;
    return <Badge variant={variants[species as keyof typeof variants] || "outline"}>{species}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSearch = () => {
    const hasNameSearch = searchOwner.trim() && searchPet.trim();
    const hasIdSearch = searchPetId.trim();
    
    if (!hasNameSearch && !hasIdSearch) {
      toast.error('Please enter either names (owner + pet) or pet ID');
      return;
    }
    refetch();
  };

  const handleClearSearch = () => {
    setSearchOwner('');
    setSearchPet('');
    setSearchPetId('');
  };

  const handleViewDetails = (service: ServiceHistoryItem) => {
    setSelectedService(service);
    setShowDetails(true);
  };

  const handleDownloadReport = (service: ServiceHistoryItem) => {
    toast.info('Report download functionality would be implemented here');
  };

  const handleExportHistory = () => {
    if (!data) return;
    
    const csvContent = [
      ['Date', 'Type', 'Title', 'Description', 'Veterinarian', 'Cost', 'Status'].join(','),
      ...data.services.map(service => [
        service.date,
        service.type,
        service.title,
        `"${service.description}"`,
        service.veterinarian || '',
        service.cost || '',
        service.status
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.petName}-${data.ownerName}-service-history.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Service history exported successfully');
  };

  // Filter services based on selected filters
  const filteredServices = data?.services.filter(service => {
    const typeMatch = serviceTypeFilter === 'all' || service.type === serviceTypeFilter;
    const statusMatch = statusFilter === 'all' || service.status === statusFilter;
    return typeMatch && statusMatch;
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Patient Details</h2>
          <p className="text-muted-foreground">View and manage patient information (EMR-activated records only)</p>
        </div>
        <Button onClick={handleExportHistory} disabled={!data}>
          <Download className="h-4 w-4 mr-2" />
          Export Records
        </Button>
      </div>


      {/* Default View - Recent Activity */}
      {!data && (
        <>
          {/* Summary Stats for Recent Activity */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Consultations</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredPatients.length}</div>
                <p className="text-xs text-muted-foreground">Total patients</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Dogs</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredPatients.filter(p => p.petSpecies === 'Dog').length}</div>
                <p className="text-xs text-muted-foreground">Dog patients</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cats</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredPatients.filter(p => p.petSpecies === 'Cat').length}</div>
                <p className="text-xs text-muted-foreground">Cat patients</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Patients</CardTitle>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {filteredPatients.filter(p => p.status === 'Active').length}
                </div>
                <p className="text-xs text-muted-foreground">Pending follow-ups</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Filters for General View */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Records</CardTitle>
              <CardDescription>Filter recent consultation records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search patients, pets, diagnoses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="general">General Checkup</SelectItem>
                    <SelectItem value="vaccination">Vaccination</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="follow-up">Follow-up</SelectItem>
                    <SelectItem value="dental">Dental Cleaning</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dates</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Records Table */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Last Update</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Pet</TableHead>
                    <TableHead>Species</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patientsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                        Loading patients...
                      </TableCell>
                    </TableRow>
                  ) : filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="space-y-2">
                          <p className="text-muted-foreground">No EMR-activated patients found.</p>
                          <p className="text-sm text-muted-foreground">
                            Patients will appear here once their electronic medical records have been activated.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{patient.lastUpdate}</p>
                            <p className="text-xs text-muted-foreground">Last updated</p>
                          </div>
                        </TableCell>
                        <TableCell>{patient.ownerName}</TableCell>
                        <TableCell>
                          <div>
                            <p>{patient.petName}</p>
                            <p className="text-xs text-muted-foreground">{patient.petBreed}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getSpeciesBadge(patient.petSpecies)}
                        </TableCell>
                        <TableCell>{patient.phone}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(patient.status)}>
                            {patient.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setSearchOwner(patient.ownerName.split(' ')[0]);
                              setSearchPet(patient.petName);
                              handleSearch();
                            }}
                          >
                            <Eye className="h-4 w-4" />
                            View History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">Error loading patient history: {error}</p>
          </CardContent>
        </Card>
      )}

      {/* Service Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Service Details</DialogTitle>
            <DialogDescription>
              Complete information for this service
            </DialogDescription>
          </DialogHeader>
          {selectedService && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Date</Label>
                  <p className="text-sm">{selectedService.date}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Type</Label>
                  <p className="text-sm">{selectedService.type}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Title</Label>
                  <p className="text-sm">{selectedService.title}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusBadge(selectedService.status)}>
                    {selectedService.status}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm mt-1">{selectedService.description}</p>
              </div>
              {selectedService.veterinarian && (
                <div>
                  <Label className="text-sm font-medium">Veterinarian</Label>
                  <p className="text-sm">{selectedService.veterinarian}</p>
                </div>
              )}
              {selectedService.cost && (
                <div>
                  <Label className="text-sm font-medium">Cost</Label>
                  <p className="text-sm">${selectedService.cost}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PatientHistory;
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { 
  Heart, 
  Thermometer, 
  Wind, 
  Scale, 
  TrendingUp, 
  TrendingDown, 
  Droplets, 
  Search,
  Monitor,
  Ruler,
  Check,
  X,
  Edit2,
  Activity,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";
import { usePetVitals } from "@/shared/hooks/usePetVitals";
import { toast } from "sonner";

interface VitalSignsViewProps {
  selectedPatient?: {
    id: string;
  } | null;
}

const VitalSignsView = ({ selectedPatient }: VitalSignsViewProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingCell, setEditingCell] = useState<{ id: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  
  const { vitals, loading, error, updateVitals } = usePetVitals(selectedPatient?.id);

  const filteredVitals = vitals.filter(vital => {
    // If a patient is selected, only show vitals for that patient
    if (selectedPatient) {
      return vital.pet_id === selectedPatient.id;
    }
    // Otherwise, filter by search query
    const petName = vital.pet?.name || '';
    return petName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStatusColor = (vital: any) => {
    const alertFlags = vital.alert_flags || [];
    if (alertFlags.length === 0) return "default";
    if (alertFlags.some((flag: string) => flag.includes("critical"))) return "destructive";
    return "secondary";
  };

  const getTrendIcon = (value: number, normal: number) => {
    if (value > normal * 1.1) return <TrendingUp className="h-4 w-4 text-red-500" />;
    if (value < normal * 0.9) return <TrendingDown className="h-4 w-4 text-blue-500" />;
    return null;
  };

  const normalRanges = {
    dog: { temp: 38.5, hr: 100, rr: 20, spo2: 98 },
    cat: { temp: 38.5, hr: 150, rr: 25, spo2: 98 }
  };

  const getVitalStatus = (vital: any) => {
    const alertFlags = vital.alert_flags || [];
    if (alertFlags.length === 0) return "Normal";
    return alertFlags.join(", ");
  };

  const handleEditStart = (vitalId: string, field: string, currentValue: any) => {
    setEditingCell({ id: vitalId, field });
    setEditValue(currentValue?.toString() || "");
  };

  const handleEditCancel = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const handleEditSave = async () => {
    if (!editingCell) return;
    
    try {
      const numericValue = parseFloat(editValue);
      if (isNaN(numericValue)) {
        toast.error("Please enter a valid number");
        return;
      }

      const updates: any = {};
      updates[editingCell.field] = numericValue;

      await updateVitals(editingCell.id, updates);
      toast.success("Vital sign updated successfully");
      setEditingCell(null);
      setEditValue("");
    } catch (error) {
      toast.error("Failed to update vital sign");
      console.error("Error updating vital:", error);
    }
  };

  const renderEditableCell = (vital: any, field: string, value: any, unit: string, icon: React.ReactNode) => {
    const isEditing = editingCell?.id === vital.id && editingCell?.field === field;
    
    if (isEditing) {
      return (
        <div className="flex items-center gap-2 animate-fade-in">
          {icon}
          <Input
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-20 h-8 border-primary focus:ring-2 focus:ring-primary/20"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEditSave();
              if (e.key === "Escape") handleEditCancel();
            }}
          />
          <span className="text-sm text-muted-foreground">{unit}</span>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={handleEditSave} 
            className="h-6 w-6 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
          >
            <Check className="h-3 w-3" />
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={handleEditCancel} 
            className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      );
    }

    if (value) {
      return (
        <div className="flex items-center gap-2 group hover:bg-muted/30 rounded-md p-1 -m-1 transition-all duration-200 cursor-pointer">
          {icon}
          <span className="font-medium">{value}{unit}</span>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => handleEditStart(vital.id, field, value)}
            className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary/10 hover:text-primary"
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        </div>
      );
    }

    return (
      <Button 
        size="sm" 
        variant="ghost" 
        onClick={() => handleEditStart(vital.id, field, "")}
        className="text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 hover:scale-105"
      >
        <Edit2 className="h-3 w-3 mr-1" />
        Add {field.replace('_', ' ')}
      </Button>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        Error loading vitals: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          {selectedPatient ? `Vital Signs - Pet ID: ${selectedPatient.id}` : "Vital Signs"}
        </h2>
        <p className="text-muted-foreground">
          {selectedPatient 
            ? `Monitor vital signs for Pet ID: ${selectedPatient.id}`
            : "Monitor and track patient vital signs"
          }
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {selectedPatient ? "Patient Recordings" : "Recent Recordings"}
            </CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredVitals.length}</div>
            <p className="text-xs text-muted-foreground">
              {selectedPatient ? "For this patient" : "From wellness monitors"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Normal Readings</CardTitle>
            <Heart className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredVitals.filter(vital => getVitalStatus(vital) === "Normal").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Automated Readings</CardTitle>
            <Monitor className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredVitals.filter(vital => vital.is_automated).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredVitals.filter(vital => (vital.alert_flags || []).length > 0).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Vital Signs</CardTitle>
              <CardDescription>
                {filteredVitals.length} recordings found
              </CardDescription>
            </div>
            <div className="w-72">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search vitals..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date/Time</TableHead>
                <TableHead>Monitor Device</TableHead>
                <TableHead>Temperature</TableHead>
                <TableHead>Heart Rate</TableHead>
                <TableHead>Respiratory Rate</TableHead>
                <TableHead>SpO2</TableHead>
                <TableHead>Measurements</TableHead>
                <TableHead>Activity Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quality</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVitals.map((vital) => {
                const species = vital.pet?.species?.toLowerCase() || 'dog';
                const normal = normalRanges[species as keyof typeof normalRanges] || normalRanges.dog;
                
                return (
                  <TableRow key={vital.id}>
                    <TableCell>
                      <div className="font-medium">{vital.pet?.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {vital.pet?.species} • {vital.pet?.owner?.first_name} {vital.pet?.owner?.last_name}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(vital.recorded_at), 'MMM dd, HH:mm')}
                      {vital.is_automated && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Monitor className="h-3 w-3" />
                          Auto
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {vital.monitor_device_id ? (
                        <div className="flex items-center gap-1">
                          <Monitor className="h-4 w-4 text-primary" />
                          {vital.monitor_device_id}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Manual</span>
                      )}
                    </TableCell>
                     <TableCell>
                       {renderEditableCell(
                         vital, 
                         'temperature', 
                         vital.temperature, 
                         '°C',
                         <Thermometer className="h-4 w-4 text-muted-foreground" />
                       )}
                     </TableCell>
                     <TableCell>
                       {renderEditableCell(
                         vital, 
                         'heart_rate', 
                         vital.heart_rate, 
                         ' bpm',
                         <Heart className="h-4 w-4 text-muted-foreground" />
                       )}
                     </TableCell>
                     <TableCell>
                       {renderEditableCell(
                         vital, 
                         'respiratory_rate', 
                         vital.respiratory_rate, 
                         ' /min',
                         <Wind className="h-4 w-4 text-muted-foreground" />
                       )}
                     </TableCell>
                    <TableCell>
                      {vital.spo2 ? (
                        <div className="flex items-center gap-2">
                          <Droplets className="h-4 w-4 text-muted-foreground" />
                          <span>{vital.spo2}%</span>
                          {getTrendIcon(vital.spo2, normal.spo2)}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                     <TableCell>
                       <div className="text-sm space-y-2">
                         {vital.length_cm && (
                           <div className="flex items-center gap-1">
                             <Ruler className="h-3 w-3 text-muted-foreground" />
                             <span>L: {vital.length_cm}cm</span>
                           </div>
                         )}
                         {vital.height_to_shoulder_cm && (
                           <div className="flex items-center gap-1">
                             <Ruler className="h-3 w-3 text-muted-foreground" />
                             <span>H: {vital.height_to_shoulder_cm}cm</span>
                           </div>
                         )}
                         <div className="group">
                           {renderEditableCell(
                             vital, 
                             'weight_kg', 
                             vital.weight_kg, 
                             'kg',
                             <Scale className="h-3 w-3 text-muted-foreground" />
                           )}
                         </div>
                         {!vital.length_cm && !vital.height_to_shoulder_cm && !vital.weight_kg && (
                           <span className="text-muted-foreground">-</span>
                         )}
                       </div>
                     </TableCell>
                    <TableCell>
                      {vital.activity_level ? (
                        <Badge 
                          variant={vital.activity_level === 'high' || vital.activity_level === 'very_high' ? 'secondary' : 'outline'}
                          className="capitalize"
                        >
                          {vital.activity_level.replace('_', ' ')}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(vital)}>
                        {getVitalStatus(vital)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {vital.quality_score ? (
                        <div className="flex items-center gap-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <div
                                key={i}
                                className={`h-2 w-2 rounded-full mr-1 ${
                                  i < vital.quality_score! ? 'bg-primary' : 'bg-muted'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">{vital.quality_score}/5</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default VitalSignsView;

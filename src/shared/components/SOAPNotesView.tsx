import React, { useState, useEffect } from 'react';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { format } from "date-fns";
import { useToast } from "@/shared/hooks/use-toast";
import { cn } from "@/shared/lib/utils";
import { 
  Plus, 
  Search, 
  FileText, 
  Eye,
  Edit,
  Lock,
  AlertCircle,
  Clock,
  User,
  Activity,
  CheckCircle,
  Calendar as CalendarIcon,
  CalendarPlus,
  Archive
} from "lucide-react";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useSOAPNotes, type SOAPNote } from "@/shared/hooks/useSOAPNotes";

// Mock data for demonstration
const mockPatients = [
  { id: "1", name: "Buddy", species: "Dog", breed: "Golden Retriever" },
  { id: "2", name: "Whiskers", species: "Cat", breed: "Persian" },
  { id: "3", name: "Max", species: "Dog", breed: "German Shepherd" },
];

const noteTypeOptions = [
  { value: "initial", label: "Initial" },
  { value: "follow_up", label: "Follow-up" },
  { value: "progress", label: "Progress" },
  { value: "discharge", label: "Discharge" },
  { value: "emergency", label: "Emergency" },
  { value: "consultation", label: "Consultation" },
  { value: "surgery", label: "Surgery" },
  { value: "vaccination", label: "Vaccination" },
  { value: "dental", label: "Dental" },
  { value: "wellness", label: "Wellness" },
  { value: "lab_review", label: "Lab Review" },
  { value: "diagnostic", label: "Diagnostic" }
];

interface SOAPNotesViewProps {
  selectedPatient?: any;
  medicalHistory?: any[];
}

const SOAPNotesView: React.FC<SOAPNotesViewProps> = ({ selectedPatient: propSelectedPatient, medicalHistory }) => {
  const { toast } = useToast();
  const { notes, loading, createNote, appendToNote, updateNoteTypes, formatContentForDisplay } = useSOAPNotes();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<SOAPNote | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [visitDate, setVisitDate] = useState<Date>();
  const [followUpDate, setFollowUpDate] = useState<Date>();
  const [scheduleFollowUp, setScheduleFollowUp] = useState(false);

  // Form state for creating/editing notes
  const [newSOAPNote, setNewSOAPNote] = useState({
    petName: "",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
    noteTypes: [] as string[]
  });

  // State for appending content
  const [appendContent, setAppendContent] = useState({
    subjective: "",
    objective: "",
    assessment: "",
    plan: ""
  });

  // State for adding new note types
  const [additionalNoteTypes, setAdditionalNoteTypes] = useState<string[]>([]);

  // Initialize with propSelectedPatient if provided
  useEffect(() => {
    if (propSelectedPatient && !selectedPatient) {
      setSelectedPatient(propSelectedPatient);
      setNewSOAPNote(prev => ({ ...prev, petName: propSelectedPatient.name || "" }));
    }
  }, [propSelectedPatient, selectedPatient]);

  const filteredNotes = notes.filter(note => {
    const patientName = note.patient_name || '';
    const searchTerm = searchQuery || '';
    
    const nameMatch = patientName.toLowerCase().includes(searchTerm.toLowerCase());
    const typeMatch = note.note_types && note.note_types.some(type => 
      type && type.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return nameMatch || typeMatch;
  });

  const resetForm = () => {
    setNewSOAPNote({
      petName: "",
      subjective: "",
      objective: "",
      assessment: "",
      plan: "",
      noteTypes: []
    });
    setAppendContent({
      subjective: "",
      objective: "",
      assessment: "",
      plan: ""
    });
    setAdditionalNoteTypes([]);
    // Don't reset selectedPatient if it was passed as a prop
    if (!propSelectedPatient) {
      setSelectedPatient(null);
    }
    setVisitDate(undefined);
    setFollowUpDate(undefined);
    setScheduleFollowUp(false);
  };

  const handleCreateNote = async () => {
    if (!selectedPatient || !visitDate) {
      toast({
        title: "Error",
        description: "Please select a patient and visit date",
        variant: "destructive",
      });
      return;
    }

    console.log('Creating SOAP note with data:', {
      selectedPatient,
      visitDate,
      noteTypes: newSOAPNote.noteTypes,
      propSelectedPatient
    });

    try {
      await createNote({
        pet_id: selectedPatient.id,
        patient_name: selectedPatient.name || selectedPatient.petName || 'Unknown Patient',
        hospital_id: "80d26a4b-3d57-4806-921f-0a854866840f", // Use proper hospital ID
        visit_date: format(visitDate, 'yyyy-MM-dd'),
        follow_up_date: followUpDate ? format(followUpDate, 'yyyy-MM-dd') : undefined,
        created_by_name: "Dr. Smith", // This should come from user context in real app
        priority: 'routine',
        note_types: newSOAPNote.noteTypes.length > 0 ? newSOAPNote.noteTypes : ['consultation'],
        subjective: newSOAPNote.subjective,
        objective: newSOAPNote.objective,
        assessment: newSOAPNote.assessment,
        plan: newSOAPNote.plan
      });

      toast({
        title: "Success",
        description: "SOAP note created successfully",
      });

      setIsCreateModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating note:', error);
      toast({
        title: "Error",
        description: "Failed to create SOAP note",
        variant: "destructive",
      });
    }
  };

  const handleViewNote = (note: SOAPNote) => {
    setSelectedNote(note);
    setIsViewDialogOpen(true);
  };

  const handleAppendToSection = async (section: 'subjective' | 'objective' | 'assessment' | 'plan') => {
    if (!selectedNote || !appendContent[section]?.trim()) {
      toast({
        title: "Error",
        description: "Please enter content to append",
        variant: "destructive",
      });
      return;
    }

    try {
      await appendToNote(selectedNote.id, section, appendContent[section], "Dr. Smith"); // Author should come from context
      setAppendContent(prev => ({ ...prev, [section]: "" }));
      
      // Refresh the selected note data by finding it again
      // This will be updated when the notes list refreshes
    } catch (error) {
      console.error('Error appending to note:', error);
    }
  };

  const handleAddNoteTypes = async () => {
    if (!selectedNote || additionalNoteTypes.length === 0) {
      return;
    }

    try {
      const currentTypes = selectedNote.note_types || [];
      const newTypes = [...currentTypes];
      
      // Add only types that aren't already present
      additionalNoteTypes.forEach(type => {
        if (!currentTypes.includes(type)) {
          newTypes.push(type);
        }
      });

      if (newTypes.length > currentTypes.length) {
        await updateNoteTypes(selectedNote.id, newTypes);
        setAdditionalNoteTypes([]);
      }
    } catch (error) {
      console.error('Error adding note types:', error);
    }
  };


  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'routine': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'locked': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderContentSection = (title: string, color: string, content: any[], section: 'subjective' | 'objective' | 'assessment' | 'plan') => {
    const displayContent = Array.isArray(content) ? formatContentForDisplay(content) : content || '';
    
    return (
      <div className="space-y-2">
        <Label className={`text-lg font-semibold ${color}`}>
          {title}
        </Label>
        <div className="p-3 bg-muted rounded-md min-h-[100px] max-h-[200px] overflow-y-auto">
          <div className="text-sm whitespace-pre-wrap">
            {displayContent || "No content added yet."}
          </div>
        </div>
        <div className="flex gap-2">
          <Textarea
            value={appendContent[section]}
            onChange={(e) => setAppendContent(prev => ({ ...prev, [section]: e.target.value }))}
            placeholder={`Add to ${section.toLowerCase()} section...`}
            rows={3}
            className="flex-1"
          />
          <Button 
            onClick={() => handleAppendToSection(section)}
            disabled={!appendContent[section]?.trim()}
            size="sm"
          >
            Append
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">SOAP Notes</h2>
          <p className="text-muted-foreground">Manage patient SOAP notes with append-only medical records</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add SOAP Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New SOAP Note</DialogTitle>
              <DialogDescription>
                Create a new SOAP note for a patient. Once created, content can only be appended, never edited.
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Patient</Label>
                <Select onValueChange={(value) => {
                  const patient = mockPatients.find(p => p.id === value);
                  setSelectedPatient(patient);
                  setNewSOAPNote(prev => ({ ...prev, petName: patient?.name || "" }));
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockPatients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name} - {patient.species} ({patient.breed})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Visit Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !visitDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {visitDate ? format(visitDate, "PPP") : "Select visit date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={visitDate}
                      onSelect={setVisitDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Note Types</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue 
                      placeholder={
                        newSOAPNote.noteTypes.length > 0 
                          ? `${newSOAPNote.noteTypes.length} type(s) selected` 
                          : "Select note types"
                      } 
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {noteTypeOptions.map((option) => (
                      <div 
                        key={option.value} 
                        className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                        onClick={() => {
                          const isSelected = newSOAPNote.noteTypes.includes(option.value);
                          if (isSelected) {
                            setNewSOAPNote(prev => ({ 
                              ...prev, 
                              noteTypes: prev.noteTypes.filter(type => type !== option.value) 
                            }));
                          } else {
                            setNewSOAPNote(prev => ({ 
                              ...prev, 
                              noteTypes: [...prev.noteTypes, option.value] 
                            }));
                          }
                        }}
                      >
                        <Checkbox
                          checked={newSOAPNote.noteTypes.includes(option.value)}
                          onChange={() => {}} // Handled by parent div onClick
                        />
                        <span className="text-sm">{option.label}</span>
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="subjective" className="text-lg font-semibold text-blue-600">
                  S - Subjective (Chief Complaint & History)
                </Label>
                <Textarea
                  id="subjective"
                  value={newSOAPNote.subjective}
                  onChange={(e) => setNewSOAPNote(prev => ({ ...prev, subjective: e.target.value }))}
                  placeholder="What the owner reports: symptoms, history, behavior changes..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objective" className="text-lg font-semibold text-green-600">
                  O - Objective (Physical Examination)
                </Label>
                <Textarea
                  id="objective"
                  value={newSOAPNote.objective}
                  onChange={(e) => setNewSOAPNote(prev => ({ ...prev, objective: e.target.value }))}
                  placeholder="Clinical findings: TPR, weight, physical exam findings, diagnostic results..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="assessment" className="text-lg font-semibold text-orange-600">
                  A - Assessment (Diagnosis)
                </Label>
                <Textarea
                  id="assessment"
                  value={newSOAPNote.assessment}
                  onChange={(e) => setNewSOAPNote(prev => ({ ...prev, assessment: e.target.value }))}
                  placeholder="Clinical interpretation: diagnosis, differential diagnoses, prognosis..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="plan" className="text-lg font-semibold text-purple-600">
                  P - Plan (Treatment & Follow-up)
                </Label>
                <Textarea
                  id="plan"
                  value={newSOAPNote.plan}
                  onChange={(e) => setNewSOAPNote(prev => ({ ...prev, plan: e.target.value }))}
                  placeholder="Treatment plan, medications, follow-up instructions..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateNote}>
                Create SOAP Note
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>


      {/* Notes Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            <Input
              placeholder="Search notes by patient name or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <EmptyState title="Loading notes..." className="py-4" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Visit Date</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Date/Time</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNotes.map((note) => (
                  <TableRow key={note.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{note.patient_name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {note.note_types?.map((type) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {noteTypeOptions.find(opt => opt.value === type)?.label || type}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{note.visit_date ? format(new Date(note.visit_date), 'MMM dd, yyyy') : '-'}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>{note.created_by_name || 'Unknown'}</span>
                      </div>
                    </TableCell>
                    <TableCell>{format(new Date(note.created_at), 'MMM dd, yyyy HH:mm')}</TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(note.priority)}>
                        {note.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(note.status)}>
                        {note.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                         <Button
                           variant="outline"
                           size="sm"
                           onClick={() => handleViewNote(note)}
                         >
                           <Edit className="h-4 w-4 mr-1" />
                           View/Edit
                         </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* View/Edit Note Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>SOAP Note - {selectedNote?.patient_name}</span>
              <div className="flex items-center space-x-2">
                <Badge className={getPriorityColor(selectedNote?.priority || '')}>
                  {selectedNote?.priority}
                </Badge>
                <Badge className={getStatusColor(selectedNote?.status || '')}>
                  {selectedNote?.status}
                </Badge>
              </div>
            </DialogTitle>
            <DialogDescription>
              Add new content to any section. Previous content will be preserved with author attribution.
              Created by {selectedNote?.created_by_name} on {selectedNote?.created_at ? format(new Date(selectedNote.created_at), 'PPP') : ''}
            </DialogDescription>
          </DialogHeader>

          {selectedNote && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Visit Date</Label>
                  <p className="text-sm">
                    {selectedNote.visit_date ? format(new Date(selectedNote.visit_date), 'PPP') : 'Not specified'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Note Types</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedNote.note_types?.map((type) => (
                      <Badge key={type} variant="outline" className="text-xs">
                        {noteTypeOptions.find(opt => opt.value === type)?.label || type}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add Additional Note Types Section */}
              <div className="grid grid-cols-1 gap-4 p-4 bg-accent/50 rounded-lg">
                <div>
                  <Label className="text-sm font-medium">Add Additional Note Types</Label>
                  <div className="flex gap-2 mt-2">
                    <Select>
                      <SelectTrigger className="flex-1">
                        <SelectValue 
                          placeholder={
                            additionalNoteTypes.length > 0 
                              ? `${additionalNoteTypes.length} type(s) selected` 
                              : "Select additional note types"
                          } 
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {noteTypeOptions
                          .filter(option => !selectedNote?.note_types?.includes(option.value))
                          .map((option) => (
                          <div 
                            key={option.value} 
                            className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                            onClick={() => {
                              const isSelected = additionalNoteTypes.includes(option.value);
                              if (isSelected) {
                                setAdditionalNoteTypes(prev => prev.filter(type => type !== option.value));
                              } else {
                                setAdditionalNoteTypes(prev => [...prev, option.value]);
                              }
                            }}
                          >
                            <Checkbox
                              checked={additionalNoteTypes.includes(option.value)}
                              onChange={() => {}} // Handled by parent div onClick
                            />
                            <span className="text-sm">{option.label}</span>
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={handleAddNoteTypes}
                      disabled={additionalNoteTypes.length === 0}
                      size="sm"
                    >
                      Add Notes
                    </Button>
                  </div>
                  {additionalNoteTypes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {additionalNoteTypes.map((type) => (
                        <Badge key={type} variant="secondary" className="text-xs">
                          {noteTypeOptions.find(opt => opt.value === type)?.label || type}
                          <button
                            onClick={() => setAdditionalNoteTypes(prev => prev.filter(t => t !== type))}
                            className="ml-1 text-xs hover:text-destructive"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                {renderContentSection(
                  "S - Subjective (Chief Complaint & History)",
                  "text-blue-600",
                  selectedNote.subjective_content,
                  'subjective'
                )}
                
                {renderContentSection(
                  "O - Objective (Physical Examination)",
                  "text-green-600",
                  selectedNote.objective_content,
                  'objective'
                )}
                
                {renderContentSection(
                  "A - Assessment (Diagnosis)",
                  "text-orange-600",
                  selectedNote.assessment_content,
                  'assessment'
                )}
                
                {renderContentSection(
                  "P - Plan (Treatment & Follow-up)",
                  "text-purple-600",
                  selectedNote.plan_content,
                  'plan'
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsViewDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SOAPNotesView;
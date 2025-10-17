import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, CalendarIcon, Clock, User, Scissors, Building, AlertTriangle } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';

interface ScheduleSurgeryModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const ScheduleSurgeryModal: React.FC<ScheduleSurgeryModalProps> = ({
  isOpen,
  onOpenChange
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    // Patient Information
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    petName: '',
    petSpecies: '',
    petBreed: '',
    petAge: '',
    petWeight: '',
    
    // Surgery Details
    procedure: '',
    surgeryDate: '',
    startTime: '',
    estimatedDuration: '',
    priority: 'routine',
    
    // Team Assignment
    surgeon: '',
    assistant: '',
    anesthetist: '',
    theater: '',
    
    // Medical Information
    preOpNotes: '',
    specialInstructions: '',
    allergies: '',
    medications: '',
    
    // Cost Estimation
    estimatedCost: '',
    depositRequired: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const surgeons = [
    'Dr. Smith', 'Dr. Johnson', 'Dr. Brown', 'Dr. Wilson', 'Dr. Davis'
  ];

  const assistants = [
    'Dr. Brown', 'Dr. Wilson', 'Dr. Davis', 'Dr. Thompson', 'Dr. Anderson'
  ];

  const anesthetists = [
    'Dr. Wilson', 'Dr. Davis', 'Dr. Thompson', 'Dr. Martinez'
  ];

  const theaters = [
    'Theater 1', 'Theater 2', 'Theater 3'
  ];

  const commonProcedures = [
    'Spay Surgery',
    'Neuter Surgery', 
    'Dental Surgery',
    'ACL Repair',
    'Tumor Removal',
    'Fracture Repair',
    'Cataract Surgery',
    'Gastropexy',
    'Amputation',
    'Biopsy'
  ];

  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (!formData.ownerName || !formData.petName || !formData.procedure || 
          !formData.surgeryDate || !formData.startTime || !formData.surgeon || 
          !formData.theater) {
        toast({
          title: 'Validation Error',
          description: 'Please fill in all required fields',
          variant: 'destructive'
        });
        return;
      }

      // Mock API call - in real app this would save to database
      console.log('Scheduling surgery:', formData);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: 'Surgery Scheduled',
        description: `Surgery for ${formData.petName} has been scheduled successfully`,
      });

      // Reset form and close modal
      setFormData({
        ownerName: '', ownerPhone: '', ownerEmail: '', petName: '', petSpecies: '',
        petBreed: '', petAge: '', petWeight: '', procedure: '', surgeryDate: '',
        startTime: '', estimatedDuration: '', priority: 'routine', surgeon: '',
        assistant: '', anesthetist: '', theater: '', preOpNotes: '',
        specialInstructions: '', allergies: '', medications: '', estimatedCost: '',
        depositRequired: ''
      });
      onOpenChange(false);

    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to schedule surgery. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scissors className="h-5 w-5" />
            Schedule Surgery
          </DialogTitle>
          <DialogDescription>
            Schedule a new surgical procedure for a patient
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-4 w-4" />
              Patient Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ownerName">Owner Name *</Label>
                <Input
                  id="ownerName"
                  value={formData.ownerName}
                  onChange={(e) => handleInputChange('ownerName', e.target.value)}
                  placeholder="Enter owner's full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerPhone">Phone Number *</Label>
                <Input
                  id="ownerPhone"
                  value={formData.ownerPhone}
                  onChange={(e) => handleInputChange('ownerPhone', e.target.value)}
                  placeholder="(555) 123-4567"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerEmail">Email Address</Label>
                <Input
                  id="ownerEmail"
                  type="email"
                  value={formData.ownerEmail}
                  onChange={(e) => handleInputChange('ownerEmail', e.target.value)}
                  placeholder="owner@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="petName">Pet Name *</Label>
                <Input
                  id="petName"
                  value={formData.petName}
                  onChange={(e) => handleInputChange('petName', e.target.value)}
                  placeholder="Enter pet's name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="petSpecies">Species</Label>
                <Select value={formData.petSpecies} onValueChange={(value) => handleInputChange('petSpecies', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select species" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dog">Dog</SelectItem>
                    <SelectItem value="cat">Cat</SelectItem>
                    <SelectItem value="bird">Bird</SelectItem>
                    <SelectItem value="rabbit">Rabbit</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="petBreed">Breed</Label>
                <Input
                  id="petBreed"
                  value={formData.petBreed}
                  onChange={(e) => handleInputChange('petBreed', e.target.value)}
                  placeholder="Enter breed"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="petAge">Age (years)</Label>
                <Input
                  id="petAge"
                  type="number"
                  value={formData.petAge}
                  onChange={(e) => handleInputChange('petAge', e.target.value)}
                  placeholder="Enter age"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="petWeight">Weight (kg)</Label>
                <Input
                  id="petWeight"
                  type="number"
                  step="0.1"
                  value={formData.petWeight}
                  onChange={(e) => handleInputChange('petWeight', e.target.value)}
                  placeholder="Enter weight"
                />
              </div>
            </div>
          </div>

          {/* Surgery Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Scissors className="h-4 w-4" />
              Surgery Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="procedure">Procedure *</Label>
                <Select value={formData.procedure} onValueChange={(value) => handleInputChange('procedure', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select procedure" />
                  </SelectTrigger>
                  <SelectContent>
                    {commonProcedures.map(procedure => (
                      <SelectItem key={procedure} value={procedure}>{procedure}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => handleInputChange('priority', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="surgeryDate">Surgery Date *</Label>
                <Input
                  id="surgeryDate"
                  type="date"
                  value={formData.surgeryDate}
                  onChange={(e) => handleInputChange('surgeryDate', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time *</Label>
                <Select value={formData.startTime} onValueChange={(value) => handleInputChange('startTime', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map(time => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedDuration">Estimated Duration (minutes)</Label>
                <Input
                  id="estimatedDuration"
                  type="number"
                  value={formData.estimatedDuration}
                  onChange={(e) => handleInputChange('estimatedDuration', e.target.value)}
                  placeholder="90"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="theater">Theater *</Label>
                <Select value={formData.theater} onValueChange={(value) => handleInputChange('theater', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select theater" />
                  </SelectTrigger>
                  <SelectContent>
                    {theaters.map(theater => (
                      <SelectItem key={theater} value={theater}>{theater}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Team Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Building className="h-4 w-4" />
              Surgical Team
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="surgeon">Surgeon *</Label>
                <Select value={formData.surgeon} onValueChange={(value) => handleInputChange('surgeon', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select surgeon" />
                  </SelectTrigger>
                  <SelectContent>
                    {surgeons.map(surgeon => (
                      <SelectItem key={surgeon} value={surgeon}>{surgeon}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assistant">Assistant</Label>
                <Select value={formData.assistant} onValueChange={(value) => handleInputChange('assistant', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assistant" />
                  </SelectTrigger>
                  <SelectContent>
                    {assistants.map(assistant => (
                      <SelectItem key={assistant} value={assistant}>{assistant}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="anesthetist">Anesthetist</Label>
                <Select value={formData.anesthetist} onValueChange={(value) => handleInputChange('anesthetist', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select anesthetist" />
                  </SelectTrigger>
                  <SelectContent>
                    {anesthetists.map(anesthetist => (
                      <SelectItem key={anesthetist} value={anesthetist}>{anesthetist}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Medical Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preOpNotes">Pre-Operative Notes</Label>
                <Textarea
                  id="preOpNotes"
                  value={formData.preOpNotes}
                  onChange={(e) => handleInputChange('preOpNotes', e.target.value)}
                  placeholder="Enter pre-operative assessment and notes..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialInstructions">Special Instructions</Label>
                <Textarea
                  id="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                  placeholder="Enter any special instructions..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="allergies">Known Allergies</Label>
                <Input
                  id="allergies"
                  value={formData.allergies}
                  onChange={(e) => handleInputChange('allergies', e.target.value)}
                  placeholder="List any known allergies"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="medications">Current Medications</Label>
                <Input
                  id="medications"
                  value={formData.medications}
                  onChange={(e) => handleInputChange('medications', e.target.value)}
                  placeholder="List current medications"
                />
              </div>
            </div>
          </div>

          {/* Cost Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Cost Estimation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="estimatedCost">Estimated Cost ($)</Label>
                <Input
                  id="estimatedCost"
                  type="number"
                  step="0.01"
                  value={formData.estimatedCost}
                  onChange={(e) => handleInputChange('estimatedCost', e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="depositRequired">Deposit Required ($)</Label>
                <Input
                  id="depositRequired"
                  type="number"
                  step="0.01"
                  value={formData.depositRequired}
                  onChange={(e) => handleInputChange('depositRequired', e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Scheduling...' : 'Schedule Surgery'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleSurgeryModal;
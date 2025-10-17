import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { 
  CalendarIcon, 
  Upload, 
  FileText, 
  Download, 
  Trash2, 
  Plus, 
  GraduationCap,
  ClipboardCheck,
  Calendar as CalendarIcon2,
  Star,
  Edit,
  Save,
  X
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/shared/lib/utils";
import { Employee } from "@/types/employee";

interface EmployeeProfileModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export const EmployeeProfileModal = ({ employee, isOpen, onClose, onUpdate }: EmployeeProfileModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [isEditing, setIsEditing] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  
  // State for different sections
  const [qualifications, setQualifications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [performanceReviews, setPerformanceReviews] = useState<any[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  
  // Form states
  const [showAddQualification, setShowAddQualification] = useState(false);
  const [showUploadDocument, setShowUploadDocument] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  const [newQualification, setNewQualification] = useState({
    qualification_type: "",
    qualification_name: "",
    institution: "",
    year_obtained: "",
    expiry_date: null as Date | null,
    credential_id: "",
  });

  useEffect(() => {
    if (employee && isOpen) {
      setEditedEmployee(employee);
      setIsEditing(false);
      fetchEmployeeDetails();
    }
  }, [employee, isOpen]);

  const fetchEmployeeDetails = async () => {
    if (!employee) return;
    
    setLoading(true);
    try {
      // Fetch qualifications
      const { data: qualData } = await (supabase as any)
        .from('employee_qualifications')
        .select('*')
        .eq('employee_id', employee.id)
        .order('created_at', { ascending: false });
      
      // Fetch documents
      const { data: docData } = await (supabase as any)
        .from('employee_documents')
        .select('*')
        .eq('employee_id', employee.id)
        .eq('is_active', true)
        .order('uploaded_at', { ascending: false });
      
      // Fetch performance reviews
      const { data: reviewData } = await (supabase as any)
        .from('employee_reviews')
        .select('*')
        .eq('employee_id', employee.id)
        .order('created_at', { ascending: false });
      
      // Fetch leave balance
      const { data: balanceData } = await (supabase as any)
        .from('employee_leave_balances')
        .select('*')
        .eq('employee_id', employee.id)
        .eq('year', new Date().getFullYear());
      
      // Fetch leave requests
      const { data: leaveData } = await (supabase as any)
        .from('employee_leave_requests')
        .select('*')
        .eq('employee_id', employee.id)
        .order('created_at', { ascending: false })
        .limit(10);
      
      setQualifications(qualData || []);
      setDocuments(docData || []);
      setPerformanceReviews(reviewData || []);
      setLeaveBalance(balanceData || []);
      setLeaveRequests(leaveData || []);
    } catch (error) {
      console.error('Error fetching employee details:', error);
      toast({
        title: "Error",
        description: "Failed to fetch employee details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEmployee = async () => {
    if (!editedEmployee) return;

    setLoading(true);
    try {
      const { error } = await (supabase as any)
        .from('hospital_employees')
        .update({
          first_name: editedEmployee.first_name,
          last_name: editedEmployee.last_name,
          email: editedEmployee.email,
          phone: editedEmployee.phone,
          department: editedEmployee.department,
          position: editedEmployee.position,
          employment_type: editedEmployee.employment_type,
          salary: editedEmployee.salary,
          address: editedEmployee.address,
          emergency_contact_name: editedEmployee.emergency_contact_name,
          emergency_contact_phone: editedEmployee.emergency_contact_phone,
          notes: editedEmployee.notes,
        })
        .eq('id', editedEmployee.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Employee profile updated successfully",
      });

      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating employee:', error);
      toast({
        title: "Error",
        description: "Failed to update employee profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedEmployee(employee);
    setIsEditing(false);
  };

  const handleAddQualification = async () => {
    if (!employee || !newQualification.qualification_name || !newQualification.qualification_type) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await (supabase as any)
        .from('employee_qualifications')
        .insert({
          employee_id: employee.id,
          qualification_type: newQualification.qualification_type,
          qualification_name: newQualification.qualification_name,
          institution: newQualification.institution,
          year_obtained: newQualification.year_obtained ? parseInt(newQualification.year_obtained) : null,
          expiry_date: newQualification.expiry_date ? newQualification.expiry_date.toISOString().split('T')[0] : null,
          credential_id: newQualification.credential_id,
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Qualification added successfully",
      });

      setNewQualification({
        qualification_type: "",
        qualification_name: "",
        institution: "",
        year_obtained: "",
        expiry_date: null,
        credential_id: "",
      });
      setShowAddQualification(false);
      fetchEmployeeDetails();
    } catch (error) {
      console.error('Error adding qualification:', error);
      toast({
        title: "Error",
        description: "Failed to add qualification",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!employee || !event.target.files || !event.target.files[0]) return;

    const file = event.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${employee.id}/${Date.now()}.${fileExt}`;

    setUploadingFile(true);
    try {
      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('employee-documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('employee-documents')
        .getPublicUrl(fileName);

      // Save document record
      const { error: dbError } = await (supabase as any)
        .from('employee_documents')
        .insert({
          employee_id: employee.id,
          document_name: file.name,
          document_type: 'other',
          file_url: publicUrl,
          file_size: file.size,
          mime_type: file.type,
        });

      if (dbError) throw dbError;

      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });

      setShowUploadDocument(false);
      fetchEmployeeDetails();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploadingFile(false);
      event.target.value = '';
    }
  };

  const getVerificationBadge = (status: string) => {
    const colors = {
      verified: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      expired: "bg-red-100 text-red-800"
    };
    return <Badge className={colors[status as keyof typeof colors] || colors.pending}>{status}</Badge>;
  };

  const getLeaveStatusBadge = (status: string) => {
    const colors = {
      approved: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      rejected: "bg-red-100 text-red-800"
    };
    return <Badge className={colors[status as keyof typeof colors] || colors.pending}>{status}</Badge>;
  };

  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-medium text-primary">
                  {employee.first_name[0]}{employee.last_name[0]}
                </span>
              </div>
              {employee.first_name} {employee.last_name} - Employee Profile
            </DialogTitle>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button size="sm" onClick={handleSaveEmployee} disabled={loading}>
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? 'Saving...' : 'Save'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="leave">Leave Management</TabsTrigger>
          </TabsList>

          <div className="mt-4 overflow-y-auto max-h-[60vh]">
            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium">First Name</Label>
                        {isEditing ? (
                          <Input
                            value={editedEmployee?.first_name || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, first_name: e.target.value } : null)}
                          />
                        ) : (
                          <p className="text-sm">{editedEmployee?.first_name || employee.first_name}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Last Name</Label>
                        {isEditing ? (
                          <Input
                            value={editedEmployee?.last_name || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, last_name: e.target.value } : null)}
                          />
                        ) : (
                          <p className="text-sm">{editedEmployee?.last_name || employee.last_name}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Employee ID</Label>
                        <p className="text-sm">{employee.employee_id}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Email</Label>
                        {isEditing ? (
                          <Input
                            type="email"
                            value={editedEmployee?.email || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, email: e.target.value } : null)}
                          />
                        ) : (
                          <p className="text-sm">{editedEmployee?.email || employee.email}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Phone</Label>
                        {isEditing ? (
                          <Input
                            value={editedEmployee?.phone || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, phone: e.target.value } : null)}
                          />
                        ) : (
                          <p className="text-sm">{editedEmployee?.phone || employee.phone || 'Not provided'}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Hire Date</Label>
                        <p className="text-sm">{new Date(employee.hire_date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Address</Label>
                      {isEditing ? (
                        <Textarea
                          value={editedEmployee?.address || ''}
                          onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, address: e.target.value } : null)}
                          rows={3}
                        />
                      ) : (
                        <p className="text-sm">{editedEmployee?.address || employee.address || 'Not provided'}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Employment Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium">Department</Label>
                        {isEditing ? (
                          <Select 
                            value={editedEmployee?.department || ''} 
                            onValueChange={(value) => setEditedEmployee(prev => prev ? { ...prev, department: value } : null)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Veterinary">Veterinary</SelectItem>
                              <SelectItem value="Nursing">Nursing</SelectItem>
                              <SelectItem value="Administration">Administration</SelectItem>
                              <SelectItem value="Laboratory">Laboratory</SelectItem>
                              <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                              <SelectItem value="Reception">Reception</SelectItem>
                              <SelectItem value="Support">Support</SelectItem>
                              <SelectItem value="Food Services">Food Services</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <p className="text-sm">{editedEmployee?.department || employee.department}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Position</Label>
                        {isEditing ? (
                          <Input
                            value={editedEmployee?.position || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, position: e.target.value } : null)}
                          />
                        ) : (
                          <p className="text-sm">{editedEmployee?.position || employee.position}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Employment Type</Label>
                        {isEditing ? (
                          <Select 
                            value={editedEmployee?.employment_type || ''} 
                            onValueChange={(value) => setEditedEmployee(prev => prev ? { ...prev, employment_type: value } : null)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="full_time">Full Time</SelectItem>
                              <SelectItem value="part_time">Part Time</SelectItem>
                              <SelectItem value="contract">Contract</SelectItem>
                              <SelectItem value="intern">Intern</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant="outline">
                            {(editedEmployee?.employment_type || employee.employment_type).replace('_', ' ').toUpperCase()}
                          </Badge>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Salary</Label>
                        {isEditing ? (
                          <Input
                            type="number"
                            value={editedEmployee?.salary || ''}
                            onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, salary: parseFloat(e.target.value) || undefined } : null)}
                          />
                        ) : (
                          <p className="text-sm">{(editedEmployee?.salary || employee.salary) ? `$${editedEmployee?.salary || employee.salary}` : 'Not specified'}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Emergency Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-medium">Contact Name</Label>
                      {isEditing ? (
                        <Input
                          value={editedEmployee?.emergency_contact_name || ''}
                          onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, emergency_contact_name: e.target.value } : null)}
                        />
                      ) : (
                        <p className="text-sm">{editedEmployee?.emergency_contact_name || employee.emergency_contact_name || 'Not provided'}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Contact Phone</Label>
                      {isEditing ? (
                        <Input
                          value={editedEmployee?.emergency_contact_phone || ''}
                          onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, emergency_contact_phone: e.target.value } : null)}
                        />
                      ) : (
                        <p className="text-sm">{editedEmployee?.emergency_contact_phone || employee.emergency_contact_phone || 'Not provided'}</p>
                      )}
                    </div>
                  </div>
                  {isEditing && (
                    <div className="mt-3">
                      <Label className="text-sm font-medium">Notes</Label>
                      <Textarea
                        value={editedEmployee?.notes || ''}
                        onChange={(e) => setEditedEmployee(prev => prev ? { ...prev, notes: e.target.value } : null)}
                        rows={3}
                        placeholder="Additional notes about the employee..."
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="qualifications" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Qualifications & Certifications</h3>
                <Button onClick={() => setShowAddQualification(true)} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Qualification
                </Button>
              </div>

              {showAddQualification && (
                <Card>
                  <CardHeader>
                    <CardTitle>Add New Qualification</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Type</Label>
                        <Select 
                          value={newQualification.qualification_type} 
                          onValueChange={(value) => setNewQualification(prev => ({ ...prev, qualification_type: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="degree">Degree</SelectItem>
                            <SelectItem value="certification">Certification</SelectItem>
                            <SelectItem value="license">License</SelectItem>
                            <SelectItem value="training">Training</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Qualification Name</Label>
                        <Input
                          value={newQualification.qualification_name}
                          onChange={(e) => setNewQualification(prev => ({ ...prev, qualification_name: e.target.value }))}
                          placeholder="e.g., Doctor of Veterinary Medicine"
                        />
                      </div>
                      <div>
                        <Label>Institution</Label>
                        <Input
                          value={newQualification.institution}
                          onChange={(e) => setNewQualification(prev => ({ ...prev, institution: e.target.value }))}
                          placeholder="e.g., University of Veterinary Medicine"
                        />
                      </div>
                      <div>
                        <Label>Year Obtained</Label>
                        <Input
                          type="number"
                          value={newQualification.year_obtained}
                          onChange={(e) => setNewQualification(prev => ({ ...prev, year_obtained: e.target.value }))}
                          placeholder="2020"
                        />
                      </div>
                      <div>
                        <Label>Credential ID</Label>
                        <Input
                          value={newQualification.credential_id}
                          onChange={(e) => setNewQualification(prev => ({ ...prev, credential_id: e.target.value }))}
                          placeholder="Certificate/License number"
                        />
                      </div>
                      <div>
                        <Label>Expiry Date (if applicable)</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !newQualification.expiry_date && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {newQualification.expiry_date ? format(newQualification.expiry_date, "PPP") : "No expiry"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={newQualification.expiry_date || undefined}
                              onSelect={(date) => setNewQualification(prev => ({ ...prev, expiry_date: date || null }))}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddQualification}>Add Qualification</Button>
                      <Button variant="outline" onClick={() => setShowAddQualification(false)}>Cancel</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-4">
                {qualifications.map((qual) => (
                  <Card key={qual.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4" />
                            <h4 className="font-semibold">{qual.qualification_name}</h4>
                            {getVerificationBadge(qual.verification_status)}
                          </div>
                          <p className="text-sm text-muted-foreground">{qual.institution}</p>
                          <div className="flex gap-4 text-sm">
                            <span>Type: {qual.qualification_type}</span>
                            {qual.year_obtained && <span>Year: {qual.year_obtained}</span>}
                            {qual.credential_id && <span>ID: {qual.credential_id}</span>}
                            {qual.expiry_date && (
                              <span className={new Date(qual.expiry_date) < new Date() ? "text-red-600" : ""}>
                                Expires: {new Date(qual.expiry_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {qualifications.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No qualifications added yet</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Documents</h3>
                <div>
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                  <Button 
                    onClick={() => document.getElementById('file-upload')?.click()}
                    size="sm"
                    disabled={uploadingFile}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploadingFile ? 'Uploading...' : 'Upload Document'}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4">
                {documents.map((doc) => (
                  <Card key={doc.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="h-6 w-6 text-blue-600" />
                          <div>
                            <h4 className="font-medium">{doc.document_name}</h4>
                            <p className="text-sm text-muted-foreground">
                              Uploaded {new Date(doc.uploaded_at).toLocaleDateString()} • 
                              {doc.file_size ? ` ${(doc.file_size / 1024 / 1024).toFixed(2)} MB` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(doc.file_url, '_blank')}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {documents.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No documents uploaded yet</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <h3 className="text-lg font-semibold">Performance Reviews</h3>
              
              <div className="grid gap-4">
                {performanceReviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-semibold">
                            Review Period: {new Date(review.review_period_start).toLocaleDateString()} - {new Date(review.review_period_end).toLocaleDateString()}
                          </h4>
                          <div className="flex items-center gap-2">
                            {review.overall_rating && (
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-medium">{review.overall_rating}/5</span>
                              </div>
                            )}
                            <Badge variant={review.status === 'completed' ? 'default' : 'secondary'}>
                              {review.status}
                            </Badge>
                          </div>
                        </div>
                        
                        {review.achievements && (
                          <div>
                            <Label className="text-sm font-medium">Key Achievements</Label>
                            <p className="text-sm mt-1">{review.achievements}</p>
                          </div>
                        )}
                        
                        {review.areas_for_improvement && (
                          <div>
                            <Label className="text-sm font-medium">Areas for Improvement</Label>
                            <p className="text-sm mt-1">{review.areas_for_improvement}</p>
                          </div>
                        )}

                        {review.performance_goals && (
                          <div>
                            <Label className="text-sm font-medium">Performance Goals</Label>
                            <p className="text-sm mt-1">{review.performance_goals}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {performanceReviews.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No performance reviews yet</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="leave" className="space-y-4">
              <h3 className="text-lg font-semibold">Leave Management</h3>
              
              {/* Leave Balance */}
              <Card>
                <CardHeader>
                  <CardTitle>Leave Balance ({new Date().getFullYear()})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {leaveBalance.map((balance) => (
                      <div key={balance.id} className="bg-muted/50 p-4 rounded-lg">
                        <h4 className="font-medium">{balance.leave_type}</h4>
                        <div className="text-sm text-muted-foreground mt-1">
                          <p>Total: {balance.total_days} days</p>
                          <p>Used: {balance.used_days} days</p>
                          <p className="font-medium">Remaining: {balance.remaining_days} days</p>
                        </div>
                      </div>
                    ))}
                    {leaveBalance.length === 0 && (
                      <p className="text-muted-foreground col-span-3">No leave balance configured</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Leave Requests */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Leave Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Reason</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>{request.leave_type}</TableCell>
                          <TableCell>
                            {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{request.total_days}</TableCell>
                          <TableCell>{getLeaveStatusBadge(request.status)}</TableCell>
                          <TableCell className="max-w-xs truncate">{request.reason || 'No reason provided'}</TableCell>
                        </TableRow>
                      ))}
                      {leaveRequests.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No leave requests found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
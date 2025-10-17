import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { FileText, Plus, Calendar, Award, Clock, Star, Search, Eye, TrendingDown, AlertTriangle, Users, DollarSign, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { Employee } from "@/types/employee";

const StaffRecords = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [isAttritionDialogOpen, setIsAttritionDialogOpen] = useState(false);
  const [isCompensationDialogOpen, setIsCompensationDialogOpen] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedEntityId, selectedEntityType } = useEntity();

  useEffect(() => {
    console.log('StaffRecords: useEffect triggered, entity state:', { selectedEntityId, selectedEntityType });
    fetchEmployees();
  }, [selectedEntityId, selectedEntityType]);

  const fetchEmployees = async () => {
    console.log('StaffRecords: fetchEmployees called', { selectedEntityId, selectedEntityType });
    
    if (!selectedEntityId || selectedEntityType !== 'hospital') {
      console.log('StaffRecords: No entity selected or not a hospital');
      setEmployees([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('StaffRecords: Fetching employees for hospital:', selectedEntityId);
      
      const { data, error } = await supabase
        .from('hospital_employees' as any)
        .select('*')
        .eq('hospital_id', selectedEntityId)
        .eq('is_active', true)
        .order('hire_date', { ascending: false });

      console.log('StaffRecords: Employee query result:', { data, error, count: data?.length });

      if (error) {
        console.error('Error fetching employees:', error);
        setEmployees([]);
      } else {
        const typedData = data as any[];
        setEmployees(typedData || []);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Transform employees to match the existing UI structure
  const staff = employees.map(emp => ({
    id: emp.employee_id,
    name: `${emp.first_name} ${emp.last_name}`,
    department: emp.department,
    position: emp.position,
    hireDate: emp.hire_date,
    lastReview: "2024-03-15", // Default values for now
    nextReview: "2024-09-15",
    totalLeave: 25,
    usedLeave: 12,
    performanceRating: 5,
    specializations: emp.specializations || []
  }));
  
  console.log('StaffRecords: Transformed staff data:', staff);

  const performanceReviews = [
    {
      id: 1,
      staffId: "STF-001",
      staffName: "Dr. Sarah Johnson",
      reviewPeriod: "Q1 2024",
      overallRating: 5,
      reviewer: "Dr. Amanda Miller",
      reviewDate: "2024-03-15",
      status: "completed",
      goals: "Continue excellent patient care, mentor junior staff",
      achievements: "Performed 50+ successful surgeries, trained 3 new veterinarians"
    },
    {
      id: 2,
      staffId: "STF-002",
      staffName: "Mike Thompson",
      reviewPeriod: "Q4 2023",
      overallRating: 4,
      reviewer: "Lisa Chen",
      reviewDate: "2024-02-10",
      status: "completed",
      goals: "Improve inventory management, implement new pharmacy software",
      achievements: "Reduced medication waste by 15%, improved prescription accuracy"
    },
    {
      id: 3,
      staffId: "STF-003",
      staffName: "Emily Rodriguez",
      reviewPeriod: "Q4 2023",
      overallRating: 4,
      reviewer: "Lisa Chen",
      reviewDate: "2024-01-10",
      status: "completed",
      goals: "Enhance customer service skills, learn scheduling software",
      achievements: "Customer satisfaction increased by 20%, zero scheduling errors"
    }
  ];

  const leaveRequests = [
    {
      id: 1,
      staffId: "STF-001",
      staffName: "Dr. Sarah Johnson",
      leaveType: "vacation",
      startDate: "2024-08-15",
      endDate: "2024-08-25",
      totalDays: 10,
      status: "approved",
      reason: "Annual family vacation",
      appliedDate: "2024-07-10"
    },
    {
      id: 2,
      staffId: "STF-002",
      staffName: "Mike Thompson",
      leaveType: "sick",
      startDate: "2024-08-05",
      endDate: "2024-08-07",
      totalDays: 3,
      status: "approved",
      reason: "Medical appointment and recovery",
      appliedDate: "2024-08-04"
    },
    {
      id: 3,
      staffId: "STF-003",
      staffName: "Emily Rodriguez",
      leaveType: "personal",
      startDate: "2024-08-20",
      endDate: "2024-08-22",
      totalDays: 3,
      status: "pending",
      reason: "Family emergency",
      appliedDate: "2024-08-01"
    }
  ];

  const attritionRecords = [
    {
      id: 1,
      staffId: "STF-001",
      staffName: "Dr. Sarah Johnson",
      riskLevel: "low",
      satisfactionScore: 4.5,
      lastSurveyDate: "2024-07-15",
      retentionPlan: "Career development path, mentorship program",
      interventions: ["Salary review completed", "Additional training provided"],
      flightRisk: false,
      tenureMonths: 52,
      promotionDue: true
    },
    {
      id: 2,
      staffId: "STF-002",
      staffName: "Mike Thompson",
      riskLevel: "medium",
      satisfactionScore: 3.2,
      lastSurveyDate: "2024-06-20",
      retentionPlan: "Work-life balance improvement, flexible hours",
      interventions: ["Workload redistribution", "Stress management counseling"],
      flightRisk: true,
      tenureMonths: 60,
      promotionDue: false
    },
    {
      id: 3,
      staffId: "STF-003",
      staffName: "Emily Rodriguez",
      riskLevel: "high",
      satisfactionScore: 2.8,
      lastSurveyDate: "2024-08-01",
      retentionPlan: "Urgent intervention required, career progression discussion",
      interventions: ["Exit interview scheduled", "Manager coaching", "Role restructuring"],
      flightRisk: true,
      tenureMonths: 36,
      promotionDue: true
    }
  ];

  const compensationRecords = [
    {
      id: 1,
      staffId: "STF-001",
      staffName: "Dr. Sarah Johnson",
      currentSalary: 120000,
      previousSalary: 115000,
      lastReviewDate: "2024-03-15",
      nextReviewDate: "2024-09-15",
      bonuses: [
        { type: "Performance", amount: 8000, date: "2024-03-15" },
        { type: "Retention", amount: 5000, date: "2024-01-01" }
      ],
      benefits: ["Health Insurance", "Dental", "401k Match", "PTO"],
      payGrade: "Senior",
      marketComparison: "Above Market",
      raiseDue: false,
      totalCompensation: 145000
    },
    {
      id: 2,
      staffId: "STF-002",
      staffName: "Mike Thompson",
      currentSalary: 85000,
      previousSalary: 82000,
      lastReviewDate: "2024-02-10",
      nextReviewDate: "2024-08-10",
      bonuses: [
        { type: "Performance", amount: 3000, date: "2024-02-10" }
      ],
      benefits: ["Health Insurance", "Dental", "401k Match"],
      payGrade: "Lead",
      marketComparison: "At Market",
      raiseDue: true,
      totalCompensation: 98000
    },
    {
      id: 3,
      staffId: "STF-003",
      staffName: "Emily Rodriguez",
      currentSalary: 55000,
      previousSalary: 52000,
      lastReviewDate: "2024-01-10",
      nextReviewDate: "2024-07-10",
      bonuses: [
        { type: "Performance", amount: 1500, date: "2024-01-10" }
      ],
      benefits: ["Health Insurance", "PTO"],
      payGrade: "Coordinator",
      marketComparison: "Below Market",
      raiseDue: true,
      totalCompensation: 62500
    }
  ];

  const filteredStaff = staff.filter(staffMember =>
    staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "default";
      case "pending": return "secondary";
      case "rejected": return "destructive";
      case "completed": return "default";
      default: return "outline";
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case "vacation": return "default";
      case "sick": return "secondary";
      case "personal": return "outline";
      case "emergency": return "destructive";
      default: return "outline";
    }
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case "low": return "default";
      case "medium": return "secondary";
      case "high": return "destructive";
      default: return "outline";
    }
  };

  const getSatisfactionStars = (score: number) => {
    const filledStars = Math.floor(score);
    const hasHalfStar = score % 1 !== 0;
    
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${
          i < filledStars 
            ? 'text-yellow-400 fill-current' 
            : i === filledStars && hasHalfStar 
            ? 'text-yellow-400 fill-current opacity-50' 
            : 'text-gray-300'
        }`} 
      />
    ));
  };

  const getMarketComparisonColor = (comparison: string) => {
    switch (comparison) {
      case "Above Market": return "default";
      case "At Market": return "secondary";
      case "Below Market": return "destructive";
      default: return "outline";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateSalaryIncrease = (current: number, previous: number) => {
    const increase = ((current - previous) / previous * 100).toFixed(1);
    return `+${increase}%`;
  };

  return (
    <div className="space-y-6">
      {/* Search and Staff Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Staff Records
          </CardTitle>
          <CardDescription>Manage staff performance reviews, leave requests, and records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {loading ? (
            <div className="col-span-full text-center py-8">
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                Loading staff records...
              </div>
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              No staff records found
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {filteredStaff.map((staffMember) => (
                <div key={staffMember.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium">{staffMember.name}</h4>
                      <p className="text-sm text-muted-foreground">{staffMember.position}</p>
                      <p className="text-xs text-muted-foreground">{staffMember.id}</p>
                      {staffMember.specializations && staffMember.specializations.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {staffMember.specializations.slice(0, 2).map((spec, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                          {staffMember.specializations.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{staffMember.specializations.length - 2}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Performance:</span>
                      <div className="flex">
                        {getRatingStars(staffMember.performanceRating)}
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Leave Used:</span>
                      <span>{staffMember.usedLeave}/{staffMember.totalLeave} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Next Review:</span>
                      <span>{new Date(staffMember.nextReview).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Records Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="reviews" className="w-full">
            <div className="px-6 pt-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="reviews" className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Performance Reviews
                </TabsTrigger>
                <TabsTrigger value="leave" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Work Schedule
                </TabsTrigger>
                <TabsTrigger value="attrition" className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4" />
                  Attrition Management
                </TabsTrigger>
                <TabsTrigger value="compensation" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Compensation
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="reviews" className="p-6 pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Performance Reviews</h3>
                <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      New Review
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Performance Review</DialogTitle>
                      <DialogDescription>
                        Create a new performance review for a staff member
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="staff">Staff Member</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select staff member" />
                            </SelectTrigger>
                            <SelectContent>
                              {staff.map((staffMember) => (
                                <SelectItem key={staffMember.id} value={staffMember.id}>
                                  {staffMember.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="rating">Overall Rating</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="5">5 - Excellent</SelectItem>
                              <SelectItem value="4">4 - Good</SelectItem>
                              <SelectItem value="3">3 - Satisfactory</SelectItem>
                              <SelectItem value="2">2 - Needs Improvement</SelectItem>
                              <SelectItem value="1">1 - Unsatisfactory</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="goals">Performance Goals</Label>
                        <Textarea 
                          id="goals" 
                          placeholder="Enter performance goals and objectives"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="achievements">Key Achievements</Label>
                        <Textarea 
                          id="achievements" 
                          placeholder="List key achievements and accomplishments"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="improvements">Areas for Improvement</Label>
                        <Textarea 
                          id="improvements" 
                          placeholder="Areas that need improvement or development"
                          rows={3}
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Save Review</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-4">
                {performanceReviews.map((review) => (
                  <div key={review.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{review.staffName}</h4>
                        <p className="text-sm text-muted-foreground">
                          {review.reviewPeriod} • Reviewed by {review.reviewer}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          {getRatingStars(review.overallRating)}
                        </div>
                        <Badge variant={getStatusColor(review.status)}>
                          {review.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm space-y-2">
                      <div>
                        <span className="font-medium">Goals: </span>
                        {review.goals}
                      </div>
                      <div>
                        <span className="font-medium">Achievements: </span>
                        {review.achievements}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="leave" className="p-6 pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Leave Requests</h3>
                <Dialog open={isLeaveDialogOpen} onOpenChange={setIsLeaveDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      New Request
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Leave Request</DialogTitle>
                      <DialogDescription>
                        Submit a new leave request for a staff member
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="staff">Staff Member</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select staff member" />
                          </SelectTrigger>
                          <SelectContent>
                            {staff.map((staffMember) => (
                              <SelectItem key={staffMember.id} value={staffMember.id}>
                                {staffMember.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="leaveType">Leave Type</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select leave type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vacation">Vacation</SelectItem>
                            <SelectItem value="sick">Sick Leave</SelectItem>
                            <SelectItem value="personal">Personal</SelectItem>
                            <SelectItem value="emergency">Emergency</SelectItem>
                            <SelectItem value="maternity">Maternity</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="startDate">Start Date</Label>
                          <Input id="startDate" type="date" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="endDate">End Date</Label>
                          <Input id="endDate" type="date" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reason">Reason</Label>
                        <Textarea 
                          id="reason" 
                          placeholder="Reason for leave request"
                          rows={3}
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsLeaveDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Submit Request</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-4">
                {leaveRequests.map((request) => (
                  <div key={request.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{request.staffName}</h4>
                        <p className="text-sm text-muted-foreground">
                          Applied on {new Date(request.appliedDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={getLeaveTypeColor(request.leaveType)} className="mb-1">
                          {request.leaveType}
                        </Badge>
                        <br />
                        <Badge variant={getStatusColor(request.status)}>
                          {request.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration:</span>
                        <span>
                          {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()} ({request.totalDays} days)
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reason: </span>
                        {request.reason}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="attrition" className="p-6 pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Attrition Management</h3>
                <Dialog open={isAttritionDialogOpen} onOpenChange={setIsAttritionDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      New Assessment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Attrition Assessment</DialogTitle>
                      <DialogDescription>
                        Assess attrition risk and create retention plans for staff members
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="staff">Staff Member</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select staff member" />
                            </SelectTrigger>
                            <SelectContent>
                              {staff.map((staffMember) => (
                                <SelectItem key={staffMember.id} value={staffMember.id}>
                                  {staffMember.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="riskLevel">Risk Level</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select risk level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low Risk</SelectItem>
                              <SelectItem value="medium">Medium Risk</SelectItem>
                              <SelectItem value="high">High Risk</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="satisfaction">Satisfaction Score (1-5)</Label>
                          <Input 
                            id="satisfaction" 
                            type="number" 
                            min="1" 
                            max="5" 
                            step="0.1" 
                            placeholder="e.g., 4.2" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="surveyDate">Last Survey Date</Label>
                          <Input id="surveyDate" type="date" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="retentionPlan">Retention Plan</Label>
                        <Textarea 
                          id="retentionPlan" 
                          placeholder="Describe the retention strategy and action plan"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="interventions">Interventions Taken</Label>
                        <Textarea 
                          id="interventions" 
                          placeholder="List interventions and actions taken to improve retention"
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" id="flightRisk" className="rounded" />
                          <Label htmlFor="flightRisk">Mark as Flight Risk</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" id="promotionDue" className="rounded" />
                          <Label htmlFor="promotionDue">Promotion Due</Label>
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsAttritionDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Save Assessment</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-4">
                {attritionRecords.map((record) => (
                  <div key={record.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          {record.staffName}
                          {record.flightRisk && (
                            <AlertTriangle className="h-4 w-4 text-orange-500" />
                          )}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Tenure: {Math.floor(record.tenureMonths / 12)} years {record.tenureMonths % 12} months
                          {record.promotionDue && " • Promotion Due"}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          {getSatisfactionStars(record.satisfactionScore)}
                          <span className="text-sm ml-1">({record.satisfactionScore})</span>
                        </div>
                        <Badge variant={getRiskLevelColor(record.riskLevel)}>
                          {record.riskLevel} risk
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm space-y-2">
                      <div>
                        <span className="font-medium">Retention Plan: </span>
                        {record.retentionPlan}
                      </div>
                      <div>
                        <span className="font-medium">Recent Interventions: </span>
                        <div className="mt-1">
                          {record.interventions.map((intervention, index) => (
                            <Badge key={index} variant="outline" className="mr-1 mb-1 text-xs">
                              {intervention}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-muted-foreground">
                          Last Survey: {new Date(record.lastSurveyDate).toLocaleDateString()}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Users className="h-3 w-3 mr-1" />
                            Schedule 1:1
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="compensation" className="p-6 pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Compensation Management</h3>
                <Dialog open={isCompensationDialogOpen} onOpenChange={setIsCompensationDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      New Compensation Review
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Compensation Review</DialogTitle>
                      <DialogDescription>
                        Review and update compensation details for staff members
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="staff">Staff Member</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select staff member" />
                            </SelectTrigger>
                            <SelectContent>
                              {staff.map((staffMember) => (
                                <SelectItem key={staffMember.id} value={staffMember.id}>
                                  {staffMember.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="payGrade">Pay Grade</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select pay grade" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="entry">Entry Level</SelectItem>
                              <SelectItem value="coordinator">Coordinator</SelectItem>
                              <SelectItem value="lead">Lead</SelectItem>
                              <SelectItem value="senior">Senior</SelectItem>
                              <SelectItem value="principal">Principal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentSalary">Current Salary</Label>
                          <Input 
                            id="currentSalary" 
                            type="number" 
                            placeholder="e.g., 65000" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="proposedSalary">Proposed Salary</Label>
                          <Input 
                            id="proposedSalary" 
                            type="number" 
                            placeholder="e.g., 70000" 
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="marketComparison">Market Comparison</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select comparison" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Below Market">Below Market</SelectItem>
                              <SelectItem value="At Market">At Market</SelectItem>
                              <SelectItem value="Above Market">Above Market</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="nextReviewDate">Next Review Date</Label>
                          <Input id="nextReviewDate" type="date" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bonus">Performance Bonus</Label>
                        <Input 
                          id="bonus" 
                          type="number" 
                          placeholder="e.g., 5000" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="benefits">Benefits Package</Label>
                        <Textarea 
                          id="benefits" 
                          placeholder="List benefits (e.g., Health Insurance, 401k Match, PTO)"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="justification">Compensation Justification</Label>
                        <Textarea 
                          id="justification" 
                          placeholder="Provide justification for compensation changes"
                          rows={3}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="raiseDue" className="rounded" />
                        <Label htmlFor="raiseDue">Mark as Raise Due</Label>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsCompensationDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Save Review</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-4">
                {compensationRecords.map((record) => (
                  <div key={record.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          {record.staffName}
                          {record.raiseDue && (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          )}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {record.payGrade} • Last Review: {new Date(record.lastReviewDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold mb-1">
                          {formatCurrency(record.currentSalary)}
                          <span className="text-sm text-green-600 ml-1">
                            {calculateSalaryIncrease(record.currentSalary, record.previousSalary)}
                          </span>
                        </div>
                        <Badge variant={getMarketComparisonColor(record.marketComparison)}>
                          {record.marketComparison}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm space-y-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Total Compensation: </span>
                          {formatCurrency(record.totalCompensation)}
                        </div>
                        <div>
                          <span className="font-medium">Next Review: </span>
                          {new Date(record.nextReviewDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Recent Bonuses: </span>
                        <div className="mt-1">
                          {record.bonuses.map((bonus, index) => (
                            <Badge key={index} variant="outline" className="mr-1 mb-1 text-xs">
                              {bonus.type}: {formatCurrency(bonus.amount)}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Benefits: </span>
                        <div className="mt-1">
                          {record.benefits.map((benefit, index) => (
                            <Badge key={index} variant="secondary" className="mr-1 mb-1 text-xs">
                              {benefit}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-muted-foreground">
                          Previous Salary: {formatCurrency(record.previousSalary)}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <DollarSign className="h-3 w-3 mr-1" />
                            Salary Review
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3 mr-1" />
                            View History
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffRecords;
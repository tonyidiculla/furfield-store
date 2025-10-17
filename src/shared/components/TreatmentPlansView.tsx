import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Progress } from "@/shared/components/ui/progress";
import { 
  Search, 
  Plus, 
  ClipboardList, 
  Eye,
  Edit,
  CheckCircle,
  Clock,
  Target,
  DollarSign,
  Calendar,
  Activity
} from "lucide-react";
import { useState } from "react";

const TreatmentPlansView = () => {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock treatment plans data
  const treatmentPlans = [
    {
      id: "TP001",
      patientName: "Bella",
      title: "Post-Surgical Recovery Plan",
      primaryDiagnosis: "Dental disease with extractions",
      secondaryDiagnoses: ["Gingivitis", "Tartar buildup"],
      createdBy: "Dr. Smith",
      approvedBy: "Dr. Wilson",
      startDate: "2024-01-15",
      targetCompletionDate: "2024-01-29",
      estimatedDurationDays: 14,
      estimatedCost: 450.00,
      actualCost: 425.00,
      status: "Active",
      progress: 65,
      context: "Post-surgery care",
      goals: "Pain management, infection prevention, proper healing"
    },
    {
      id: "TP002",
      patientName: "Max",
      title: "Respiratory Infection Treatment",
      primaryDiagnosis: "Upper respiratory infection",
      secondaryDiagnoses: ["Conjunctivitis"],
      createdBy: "Dr. Wilson",
      approvedBy: "Dr. Wilson",
      startDate: "2024-01-14",
      targetCompletionDate: "2024-01-28",
      estimatedDurationDays: 14,
      estimatedCost: 180.00,
      actualCost: 165.00,
      status: "Active",
      progress: 50,
      context: "Antibiotic therapy",
      goals: "Resolve infection, improve breathing, monitor appetite"
    },
    {
      id: "TP003",
      patientName: "Rocky",
      title: "Chronic Pain Management",
      primaryDiagnosis: "Hip dysplasia",
      secondaryDiagnoses: ["Arthritis", "Muscle atrophy"],
      createdBy: "Dr. Johnson",
      approvedBy: "Dr. Brown",
      startDate: "2024-01-10",
      targetCompletionDate: "2024-02-10",
      estimatedDurationDays: 31,
      estimatedCost: 680.00,
      actualCost: 320.00,
      status: "Active",
      progress: 40,
      context: "Long-term management",
      goals: "Pain reduction, mobility improvement, quality of life"
    },
    {
      id: "TP004",
      patientName: "Luna",
      title: "Allergy Management Protocol",
      primaryDiagnosis: "Food allergies",
      secondaryDiagnoses: ["Dermatitis"],
      createdBy: "Dr. Brown",
      approvedBy: "Dr. Smith",
      startDate: "2024-01-05",
      targetCompletionDate: "2024-01-12",
      estimatedDurationDays: 7,
      estimatedCost: 220.00,
      actualCost: 210.00,
      status: "Completed",
      progress: 100,
      context: "Elimination diet trial",
      goals: "Identify allergens, stabilize condition"
    }
  ];

  const filteredPlans = treatmentPlans.filter(plan =>
    plan.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.primaryDiagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.createdBy.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active": return "default";
      case "completed": return "secondary";
      case "modified": return "outline";
      case "cancelled": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "active": return <Clock className="h-4 w-4" />;
      case "completed": return <CheckCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-blue-500";
    if (progress >= 25) return "bg-yellow-500";
    return "bg-red-500";
  };

  const calculateDaysRemaining = (targetDate: string, status: string) => {
    if (status === "Completed") return 0;
    const target = new Date(targetDate);
    const today = new Date();
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Treatment Plans</h2>
          <p className="text-muted-foreground">Comprehensive patient treatment planning and monitoring</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Treatment Plan
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <ClipboardList className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {treatmentPlans.filter(p => p.status === "Active").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed This Month</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {treatmentPlans.filter(p => p.status === "Completed").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estimated Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${treatmentPlans.reduce((sum, p) => sum + p.estimatedCost, 0).toFixed(0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Completion Rate</CardTitle>
            <Target className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(treatmentPlans.reduce((sum, p) => sum + p.progress, 0) / treatmentPlans.length)}%
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Treatment Plans</CardTitle>
              <CardDescription>
                {filteredPlans.length} plans found
              </CardDescription>
            </div>
            <div className="w-72">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search treatment plans..."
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
                <TableHead>Plan Title</TableHead>
                <TableHead>Primary Diagnosis</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlans.map((plan) => {
                const daysRemaining = calculateDaysRemaining(plan.targetCompletionDate, plan.status);
                return (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div className="font-medium">{plan.patientName}</div>
                      <div className="text-sm text-muted-foreground">{plan.context}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{plan.title}</div>
                      <div className="text-sm text-muted-foreground">{plan.goals}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{plan.primaryDiagnosis}</div>
                        {plan.secondaryDiagnoses.length > 0 && (
                          <div className="text-muted-foreground">
                            +{plan.secondaryDiagnoses.length} more
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{plan.createdBy}</div>
                        <div className="text-muted-foreground">Approved by {plan.approvedBy}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {plan.estimatedDurationDays} days
                        </div>
                        {daysRemaining > 0 && (
                          <div className="text-muted-foreground">
                            {daysRemaining} days left
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>{plan.progress}%</span>
                        </div>
                        <Progress value={plan.progress} className="w-20" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">${plan.actualCost.toFixed(0)}</div>
                        <div className="text-muted-foreground">
                          of ${plan.estimatedCost.toFixed(0)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusColor(plan.status)} className="flex items-center gap-1">
                          {getStatusIcon(plan.status)}
                          {plan.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {plan.status === "Active" && (
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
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

export default TreatmentPlansView;
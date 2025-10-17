import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { 
  Plus,
  Edit,
  Download,
  FileText,
  Scissors,
  Heart,
  Clock,
  CheckCircle,
  AlertTriangle,
  Clipboard,
  Activity
} from "lucide-react";
import { EMRMaster } from "@/shared/hooks/useEMRData";

interface SurgeryDocumentsViewProps {
  record: EMRMaster;
}

const SurgeryDocumentsView = ({ record }: SurgeryDocumentsViewProps) => {
  // Mock surgery documents data - would come from database
  const surgeryDocuments = {
    preOperative: [
      {
        id: 1,
        type: "Pre-operative Checklist",
        status: "completed",
        completedBy: "Dr. Smith",
        completedAt: "2024-01-15 08:30",
        notes: "All pre-operative requirements verified"
      },
      {
        id: 2,
        type: "Surgical Consent",
        status: "signed",
        completedBy: "Owner: Sarah Johnson",
        completedAt: "2024-01-15 08:45",
        notes: "Consent signed for spay procedure"
      },
      {
        id: 3,
        type: "Anesthesia Assessment",
        status: "completed",
        completedBy: "Dr. Williams",
        completedAt: "2024-01-15 09:00",
        notes: "ASA Class II - Low risk"
      }
    ],
    operative: [
      {
        id: 4,
        type: "Operative Report",
        status: "completed",
        surgeon: "Dr. Smith",
        assistants: ["Dr. Johnson", "Nurse Davis"],
        startTime: "09:15",
        endTime: "10:30",
        procedure: "Ovariohysterectomy",
        findings: "Normal reproductive organs, no complications",
        complications: "None"
      }
    ],
    anesthesia: [
      {
        id: 5,
        type: "Anesthesia Record",
        anesthetist: "Dr. Williams",
        premedication: "Acepromazine 0.5mg/kg, Butorphanol 0.2mg/kg",
        induction: "Propofol 4mg/kg IV",
        maintenance: "Isoflurane 1.5-2.5% with oxygen",
        monitoring: "Continuous ECG, pulse oximetry, capnography",
        recovery: "Smooth recovery, extubated at 11:00"
      }
    ],
    postOperative: [
      {
        id: 6,
        type: "Recovery Notes",
        status: "stable",
        vitalSigns: "HR: 90 bpm, RR: 20 rpm, Temp: 101.2°F",
        painScore: "2/10",
        notes: "Alert and responsive, good pain control"
      },
      {
        id: 7,
        type: "Post-op Orders",
        medications: [
          "Carprofen 2mg/kg BID x 5 days",
          "Tramadol 2mg/kg TID x 3 days"
        ],
        instructions: [
          "Restrict activity for 10-14 days",
          "Keep incision dry",
          "Return for suture removal in 10 days"
        ]
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'signed': return 'secondary';
      case 'pending': return 'destructive';
      case 'stable': return 'default';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'signed': return <FileText className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'stable': return <Heart className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Scissors className="h-6 w-6 text-primary" />
            Surgery Documents
          </h2>
          <p className="text-muted-foreground">Comprehensive surgical documentation and records</p>
          <p className="text-xs text-muted-foreground mt-1">📝 Surgery documents are managed through the Operation Theater (OT) module</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="preop">Pre-operative</TabsTrigger>
          <TabsTrigger value="operative">Operative</TabsTrigger>
          <TabsTrigger value="anesthesia">Anesthesia</TabsTrigger>
          <TabsTrigger value="postop">Post-operative</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pre-operative</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">3/3</div>
                <p className="text-xs text-muted-foreground">Documents completed</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Surgery Duration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">1h 15m</div>
                <p className="text-xs text-muted-foreground">09:15 - 10:30</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Complications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">None</div>
                <p className="text-xs text-muted-foreground">No complications reported</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Recovery Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Stable</div>
                <p className="text-xs text-muted-foreground">Pain score: 2/10</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clipboard className="h-5 w-5 text-primary" />
                Surgery Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-sm">Procedure</p>
                    <p className="text-sm text-muted-foreground">Ovariohysterectomy (Spay)</p>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Primary Surgeon</p>
                    <p className="text-sm text-muted-foreground">Dr. Smith</p>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Assistants</p>
                    <p className="text-sm text-muted-foreground">Dr. Johnson, Nurse Davis</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-sm">Anesthetist</p>
                    <p className="text-sm text-muted-foreground">Dr. Williams</p>
                  </div>
                  <div>
                    <p className="font-medium text-sm">ASA Classification</p>
                    <p className="text-sm text-muted-foreground">Class II - Low Risk</p>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Surgery Date</p>
                    <p className="text-sm text-muted-foreground">{new Date(record.encounter_date).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preop">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clipboard className="h-5 w-5 text-primary" />
                    Pre-operative Documents
                  </CardTitle>
                  <CardDescription>
                    Documentation completed before surgery
                  </CardDescription>
                </div>
                <p className="text-xs text-muted-foreground">View only</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {surgeryDocuments.preOperative.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-primary/10">
                        {getStatusIcon(doc.status)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm">{doc.type}</p>
                          <Badge variant={getStatusColor(doc.status)} className="text-xs">
                            {doc.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Completed by: {doc.completedBy} at {doc.completedAt}
                        </p>
                        <p className="text-xs text-muted-foreground">{doc.notes}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" disabled>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="operative">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Scissors className="h-5 w-5 text-primary" />
                    Operative Report
                  </CardTitle>
                  <CardDescription>
                    Detailed surgical procedure documentation
                  </CardDescription>
                </div>
                <p className="text-xs text-muted-foreground">View only</p>
              </div>
            </CardHeader>
            <CardContent>
              {surgeryDocuments.operative.map((report) => (
                <div key={report.id} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Surgical Team</h4>
                        <div className="space-y-1">
                          <p className="text-sm"><span className="font-medium">Primary Surgeon:</span> {report.surgeon}</p>
                          <p className="text-sm"><span className="font-medium">Assistants:</span> {report.assistants.join(', ')}</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Timing</h4>
                        <div className="space-y-1">
                          <p className="text-sm"><span className="font-medium">Start Time:</span> {report.startTime}</p>
                          <p className="text-sm"><span className="font-medium">End Time:</span> {report.endTime}</p>
                          <p className="text-sm"><span className="font-medium">Duration:</span> 1h 15m</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Procedure</h4>
                        <p className="text-sm text-muted-foreground">{report.procedure}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Complications</h4>
                        <p className="text-sm text-muted-foreground">{report.complications}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Surgical Findings</h4>
                    <p className="text-sm text-muted-foreground">{report.findings}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anesthesia">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Anesthesia Record
                  </CardTitle>
                  <CardDescription>
                    Anesthetic management and monitoring
                  </CardDescription>
                </div>
                <p className="text-xs text-muted-foreground">View only</p>
              </div>
            </CardHeader>
            <CardContent>
              {surgeryDocuments.anesthesia.map((record) => (
                <div key={record.id} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Anesthetist</h4>
                        <p className="text-sm text-muted-foreground">{record.anesthetist}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Premedication</h4>
                        <p className="text-sm text-muted-foreground">{record.premedication}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Induction</h4>
                        <p className="text-sm text-muted-foreground">{record.induction}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Maintenance</h4>
                        <p className="text-sm text-muted-foreground">{record.maintenance}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Monitoring</h4>
                        <p className="text-sm text-muted-foreground">{record.monitoring}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Recovery</h4>
                        <p className="text-sm text-muted-foreground">{record.recovery}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="postop">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-primary" />
                      Recovery Notes
                    </CardTitle>
                    <CardDescription>
                      Post-operative monitoring and care
                  </CardDescription>
                </div>
                <p className="text-xs text-muted-foreground">View only</p>
                </div>
              </CardHeader>
              <CardContent>
                {surgeryDocuments.postOperative.slice(0, 1).map((note) => (
                  <div key={note.id} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-2">Recovery Status</h4>
                        <Badge variant={getStatusColor(note.status)} className="mb-2">
                          {note.status}
                        </Badge>
                        <p className="text-sm text-muted-foreground">{note.notes}</p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Vital Signs</h4>
                        <p className="text-sm text-muted-foreground">{note.vitalSigns}</p>
                        <h4 className="font-medium mb-2 mt-3">Pain Score</h4>
                        <p className="text-sm text-muted-foreground">{note.painScore}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Post-operative Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                {surgeryDocuments.postOperative.slice(1, 2).map((orders) => (
                  <div key={orders.id} className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Medications</h4>
                      <ul className="space-y-1">
                        {orders.medications.map((med, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            {med}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Discharge Instructions</h4>
                      <ul className="space-y-1">
                        {orders.instructions.map((instruction, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            {instruction}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SurgeryDocumentsView;
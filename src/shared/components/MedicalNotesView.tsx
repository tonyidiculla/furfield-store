import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { 
  Search, 
  Plus, 
  FileText, 
  Eye,
  Edit,
  Lock,
  AlertCircle,
  Clock
} from "lucide-react";
import { useState } from "react";

const MedicalNotesView = () => {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock medical notes data
  const notes = [
    {
      id: "MN001",
      petName: "Bella",
      noteType: "Progress",
      title: "Post-surgery follow-up",
      content: "Patient recovering well from dental procedure. Appetite has returned to normal. Incision site healing properly with no signs of infection...",
      createdBy: "Dr. Smith",
      createdByRole: "Veterinarian",
      createdAt: "2024-01-15 14:30",
      priority: "normal",
      isLocked: false,
      isConfidential: false,
      context: "Surgery Follow-up"
    },
    {
      id: "MN002",
      petName: "Max",
      noteType: "Treatment",
      title: "Antibiotic treatment plan",
      content: "Started on amoxicillin 250mg twice daily for upper respiratory infection. Owner instructed on administration. Recheck in 7 days...",
      createdBy: "Dr. Wilson",
      createdByRole: "Veterinarian",
      createdAt: "2024-01-15 11:15",
      priority: "high",
      isLocked: true,
      isConfidential: false,
      context: "Consultation"
    },
    {
      id: "MN003",
      petName: "Rocky",
      noteType: "Progress",
      title: "Pain management assessment",
      content: "Patient showing signs of discomfort. Pain score 4/10. Adjusting pain medication dosage. Owner advised to monitor closely...",
      createdBy: "Nurse Johnson",
      createdByRole: "Veterinary Nurse",
      createdAt: "2024-01-15 09:45",
      priority: "urgent",
      isLocked: false,
      isConfidential: true,
      context: "Hospitalization"
    },
    {
      id: "MN004",
      petName: "Luna",
      noteType: "Discharge",
      title: "Discharge instructions",
      content: "Patient discharged in stable condition. Home care instructions provided. Follow-up appointment scheduled for next week...",
      createdBy: "Dr. Brown",
      createdByRole: "Veterinarian",
      createdAt: "2024-01-14 16:20",
      priority: "normal",
      isLocked: true,
      isConfidential: false,
      context: "Discharge"
    }
  ];

  const filteredNotes = notes.filter(note =>
    note.petName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.createdBy.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getNoteTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "progress": return "default";
      case "treatment": return "secondary";
      case "discharge": return "outline";
      case "admission": return "destructive";
      default: return "outline";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "destructive";
      case "high": return "secondary";
      default: return "outline";
    }
  };

  const truncateContent = (content: string, maxLength: number = 100) => {
    return content.length > maxLength ? content.substring(0, maxLength) + "..." : content;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Medical Notes</h2>
          <p className="text-muted-foreground">Comprehensive patient progress and treatment notes</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Note
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Notes</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent Notes</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Locked Notes</CardTitle>
            <Lock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Medical Notes</CardTitle>
              <CardDescription>
                {filteredNotes.length} notes found
              </CardDescription>
            </div>
            <div className="w-72">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search notes..."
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
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Content Preview</TableHead>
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
                    <div className="font-medium">{note.petName}</div>
                    <div className="text-sm text-muted-foreground">{note.context}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getNoteTypeColor(note.noteType)}>
                      {note.noteType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{note.title}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground max-w-xs">
                      {truncateContent(note.content)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{note.createdBy}</div>
                      <div className="text-muted-foreground">{note.createdByRole}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{note.createdAt}</TableCell>
                  <TableCell>
                    <Badge variant={getPriorityColor(note.priority)}>
                      {note.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {note.isLocked && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                      {note.isConfidential && (
                        <Badge variant="secondary" className="text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Confidential
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {!note.isLocked && (
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicalNotesView;
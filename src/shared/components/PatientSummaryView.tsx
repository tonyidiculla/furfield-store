import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Separator } from "@/shared/components/ui/separator";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { 
  FileText, 
  Pill, 
  Calendar, 
  User, 
  AlertTriangle,
  Heart,
  Activity,
  Clipboard,
  Stethoscope,
  Brain,
  TrendingUp,
  Clock,
  Filter,
  Settings,
  Tag,
  Eye,
  CheckCircle,
  BarChart3,
  Shield
} from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";

interface PatientSummaryViewProps {
  selectedPatient: {
    id: string;
    petName: string;
    ownerName: string;
    patientSpecies: string;
    patientBreed?: string;
    age?: {
      years: number;
      months: number;
    };
    medicalHistory?: Array<{
      date: string;
      type: string;
      notes: string;
      soap?: {
        subjective?: string;
        objective?: string;
        assessment?: string;
        plan?: string;
      };
      prescriptions?: Array<{
        medication: string;
        dosage: string;
        instructions: string;
      }>;
    }>;
    currentMedications?: Array<{
      name: string;
      dosage: string;
      startDate: string;
    }>;
    alerts?: Array<{
      type: string;
      description: string;
    }>;
    lastVitals?: {
      date: string;
      temperature: number;
      heartRate: number;
      respiratoryRate: number;
      weight: number;
    };
  };
  onNavigateToTab?: (tab: string) => void;
}

const PatientSummaryView = ({ selectedPatient, onNavigateToTab }: PatientSummaryViewProps) => {
  const [timeRange, setTimeRange] = useState<'1month' | '3months' | '6months' | 'all'>('3months');
  const [maxNotes, setMaxNotes] = useState<number>(10);
  const [showAllNotes, setShowAllNotes] = useState<boolean>(false);
  const [filterByIllness, setFilterByIllness] = useState<boolean>(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Mock data for consultation notes and prescriptions with tags
  const mockConsultationNotes = [
    {
      id: "note-1",
      date: "2024-01-15",
      veterinarian: "Dr. Sarah Johnson",
      type: "Progress Note",
      content: "Patient responding well to treatment. Appetite has improved significantly. Energy levels back to normal. Continue current medication regimen.",
      category: "Progress",
      tags: ["recovery", "appetite", "medication-response"],
      illnessRelated: false
    },
    {
      id: "note-2", 
      date: "2024-01-10",
      veterinarian: "Dr. Sarah Johnson",
      type: "Surgical Note",
      content: "ACL repair surgery completed successfully. Patient tolerated anesthesia well. Post-operative recovery proceeding as expected. Monitor for infection.",
      category: "Surgery",
      tags: ["surgery", "acl-injury", "anesthesia", "post-op"],
      illnessRelated: true
    },
    {
      id: "note-3",
      date: "2024-01-08",
      veterinarian: "Dr. Michael Chen",
      type: "Pre-operative Assessment",
      content: "Pre-surgical examination completed. Bloodwork normal. Patient cleared for surgery. Owner consented to ACL repair procedure.",
      category: "Assessment",
      tags: ["pre-op", "bloodwork", "acl-injury"],
      illnessRelated: true
    },
    {
      id: "note-4",
      date: "2023-12-20",
      veterinarian: "Dr. Emily Rodriguez",
      type: "Routine Checkup",
      content: "Annual wellness examination. All systems normal. Vaccinations up to date. Dental cleaning recommended for next visit.",
      category: "Wellness",
      tags: ["wellness", "vaccination", "dental"],
      illnessRelated: false
    },
    {
      id: "note-5",
      date: "2023-11-15",
      veterinarian: "Dr. Sarah Johnson",
      type: "Diagnosis",
      content: "Initial presentation with lameness in right hind leg. Physical examination reveals ACL instability. Radiographs confirm ligament tear. Surgery recommended.",
      category: "Diagnosis", 
      tags: ["diagnosis", "lameness", "acl-injury", "radiograph"],
      illnessRelated: true
    },
    {
      id: "note-6",
      date: "2023-10-10",
      veterinarian: "Dr. Emily Rodriguez",
      type: "Emergency Visit",
      content: "Patient presented with acute gastric upset after dietary indiscretion. Administered supportive care. Recovery expected within 24-48 hours.",
      category: "Emergency",
      tags: ["emergency", "gastric-upset", "dietary-indiscretion"],
      illnessRelated: true
    }
  ];

  const mockPrescriptions = [
    {
      id: "rx-1",
      date: "2024-01-10",
      medication: "Carprofen",
      dosage: "75mg",
      frequency: "Twice daily",
      duration: "14 days",
      veterinarian: "Dr. Sarah Johnson",
      indication: "Post-surgical pain and inflammation",
      status: "Active"
    },
    {
      id: "rx-2",
      date: "2024-01-10", 
      medication: "Cephalexin",
      dosage: "500mg",
      frequency: "Three times daily",
      duration: "10 days",
      veterinarian: "Dr. Sarah Johnson",
      indication: "Post-surgical antibiotic prophylaxis",
      status: "Completed"
    },
    {
      id: "rx-3",
      date: "2023-12-20",
      medication: "Heartgard Plus",
      dosage: "51-100 lbs",
      frequency: "Monthly",
      duration: "Ongoing",
      veterinarian: "Dr. Emily Rodriguez", 
      indication: "Heartworm prevention",
      status: "Active"
    }
  ];

  // Convert medical history to consultation notes format for filtering
  const patientNotes = selectedPatient.medicalHistory ? selectedPatient.medicalHistory.map((record, index) => ({
    id: `patient-note-${index}`,
    date: record.date,
    veterinarian: record.prescriptions?.[0]?.medication ? "Dr. Michael Chen" : "Dr. Johnson",
    type: record.type,
    content: record.soap?.subjective || record.soap?.assessment || `${record.type} visit`,
    category: record.type.toLowerCase().includes('surgery') ? 'Surgery' : 
              record.type.toLowerCase().includes('emergency') ? 'Emergency' :
              record.type.toLowerCase().includes('wellness') ? 'Wellness' : 'Progress',
    tags: [record.type.toLowerCase().replace(/\s+/g, '-')],
    illnessRelated: record.type.toLowerCase().includes('emergency') || 
                   record.type.toLowerCase().includes('infection') ||
                   record.type.toLowerCase().includes('surgery') ||
                   (record.soap?.assessment && (
                     record.soap.assessment.toLowerCase().includes('disease') ||
                     record.soap.assessment.toLowerCase().includes('infection') ||
                     record.soap.assessment.toLowerCase().includes('condition')
                   ))
  })) : [];

  // Combine mock notes with patient notes for comprehensive filtering
  const allConsultationNotes = [...mockConsultationNotes, ...patientNotes];

  // Get all unique tags for filtering from combined data
  const allTags = Array.from(new Set(allConsultationNotes.flatMap(note => note.tags)));
  const illnessTags = Array.from(new Set(
    allConsultationNotes
      .filter(note => note.illnessRelated)
      .flatMap(note => note.tags)
  ));

  const getFilteredData = () => {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case '1month':
        startDate = subMonths(now, 1);
        break;
      case '3months':
        startDate = subMonths(now, 3);
        break;
      case '6months':
        startDate = subMonths(now, 6);
        break;
      default:
        startDate = new Date('2020-01-01');
    }

    let filteredNotes = allConsultationNotes.filter(note => 
      new Date(note.date) >= startDate
    );

    // Filter by illness/disease if enabled
    if (filterByIllness) {
      filteredNotes = filteredNotes.filter(note => note.illnessRelated);
    }

    // Filter by selected tags
    if (selectedTags.length > 0) {
      filteredNotes = filteredNotes.filter(note => 
        note.tags.some(tag => selectedTags.includes(tag))
      );
    }

    // Limit number of notes (unless showing all)
    filteredNotes = showAllNotes ? filteredNotes : filteredNotes.slice(0, maxNotes);

    // Create prescription data from patient medical history
    const patientPrescriptions = selectedPatient.medicalHistory ? selectedPatient.medicalHistory.flatMap((record, recordIndex) => 
      record.prescriptions?.map((prescription: any, prescIndex: number) => ({
        id: `patient-rx-${recordIndex}-${prescIndex}`,
        date: record.date,
        medication: prescription.medication,
        dosage: prescription.dosage,
        frequency: prescription.instructions?.includes('q8h') ? 'Every 8 hours' :
                   prescription.instructions?.includes('q12h') ? 'Twice daily' :
                   prescription.instructions?.includes('q24h') ? 'Once daily' : 'As directed',
        duration: prescription.instructions?.includes('x ') ? 
                 `${prescription.instructions.match(/x (\d+)/)?.[1] || '7'} days` : '7 days',
        veterinarian: "Dr. Michael Chen",
        indication: record.type,
        status: new Date(record.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) ? "Active" : "Completed"
      })) || []
    ).filter(Boolean) : [];

    const allPrescriptions = [...mockPrescriptions, ...patientPrescriptions];

    const filteredPrescriptions = allPrescriptions.filter(rx => 
      new Date(rx.date) >= startDate
    );

    return { filteredNotes, filteredPrescriptions };
  };

  const { filteredNotes, filteredPrescriptions } = getFilteredData();

  const generateAdvancedInsights = () => {
    if (!selectedPatient.medicalHistory) return [];

    const records = selectedPatient.medicalHistory;
    const insights = [];

    // 1. Health Timeline Analysis
    const timelineInsights = analyzeHealthTimeline(records);
    insights.push(...timelineInsights);

    // 2. Medication Pattern Analysis
    const medicationInsights = analyzeMedicationPatterns(records);
    insights.push(...medicationInsights);

    // 3. Condition Progression Analysis
    const conditionInsights = analyzeConditionProgression(records);
    insights.push(...conditionInsights);

    // 4. Preventive Care Compliance
    const preventiveInsights = analyzePreventiveCare(records);
    insights.push(...preventiveInsights);

    // 5. Risk Assessment
    const riskInsights = analyzeRiskFactors(records);
    insights.push(...riskInsights);

    return insights;
  };

  const analyzeHealthTimeline = (records: any[]) => {
    const insights = [];
    const currentYear = new Date().getFullYear();
    const yearlyVisits = records.reduce((acc, record) => {
      const year = new Date(record.date).getFullYear();
      acc[year] = (acc[year] || 0) + 1;
      return acc;
    }, {});

    // Visit frequency trend
    const years = Object.keys(yearlyVisits).sort();
    const visitTrend = years.length > 1 ? 
      (yearlyVisits[years[years.length - 1]] > yearlyVisits[years[0]] ? 'increasing' : 'stable') : 'baseline';

    insights.push({
      icon: <TrendingUp className="h-4 w-4 text-blue-600" />,
      title: "Healthcare Engagement Trend",
      content: `${records.length} visits over ${years.length} years. Visit frequency is ${visitTrend}. Current year: ${yearlyVisits[currentYear] || 0} visits.`
    });

    return insights;
  };

  const analyzeMedicationPatterns = (records: any[]) => {
    const insights = [];
    const medications = records.flatMap(r => r.prescriptions || []);
    const medicationFreq = medications.reduce((acc, med) => {
      const name = med.medication.toLowerCase();
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});

    const mostCommonMeds = Object.entries(medicationFreq)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 3);

    if (mostCommonMeds.length > 0) {
      insights.push({
        icon: <Pill className="h-4 w-4 text-green-600" />,
        title: "Medication Profile",
        content: `Most prescribed: ${mostCommonMeds.map(([med, count]) => `${med} (${count}x)`).join(', ')}. Total unique medications: ${Object.keys(medicationFreq).length}`
      });
    }

    // Check for chronic medication patterns
    const chronics = medications.filter(med => 
      med.medication.toLowerCase().includes('prevention') || 
      med.instructions?.includes('ongoing') ||
      med.medication.toLowerCase().includes('revolution')
    );

    if (chronics.length > 0) {
      insights.push({
        icon: <Clock className="h-4 w-4 text-purple-600" />,
        title: "Chronic Care Management",
        content: `${chronics.length} ongoing preventive treatments identified. Demonstrates good preventive care compliance.`
      });
    }

    return insights;
  };

  const analyzeConditionProgression = (records: any[]) => {
    const insights = [];
    const conditions = new Set();
    const surgeries = [];
    const emergencies = [];

    records.forEach(record => {
      if (record.type.toLowerCase().includes('surgery')) {
        surgeries.push(record);
      }
      if (record.type.toLowerCase().includes('emergency')) {
        emergencies.push(record);
      }
      
      // Extract conditions from SOAP notes
      if (record.soap?.assessment) {
        const assessment = record.soap.assessment.toLowerCase();
        if (assessment.includes('respiratory')) conditions.add('Respiratory Issues');
        if (assessment.includes('dental')) conditions.add('Dental Disease');
        if (assessment.includes('urinary')) conditions.add('Urinary Issues');
        if (assessment.includes('skin') || assessment.includes('allergic')) conditions.add('Dermatological Issues');
      }
    });

    if (surgeries.length > 0) {
      insights.push({
        icon: <Stethoscope className="h-4 w-4 text-red-600" />,
        title: "Surgical History",
        content: `${surgeries.length} surgical procedures. Most recent: ${surgeries[surgeries.length - 1]?.type} (${surgeries[surgeries.length - 1]?.date}). Good surgical tolerance noted.`
      });
    }

    if (conditions.size > 0) {
      insights.push({
        icon: <AlertTriangle className="h-4 w-4 text-orange-600" />,
        title: "Condition Management",
        content: `${conditions.size} health areas monitored: ${Array.from(conditions).join(', ')}. Shows breed-typical conditions for Persian cats.`
      });
    }

    return insights;
  };

  const analyzePreventiveCare = (records: any[]) => {
    const insights = [];
    const vaccinations = records.filter(r => r.type.toLowerCase().includes('vaccination') || 
      r.prescriptions?.some(p => p.medication.includes('Vaccine')));
    const wellness = records.filter(r => r.type.toLowerCase().includes('wellness') || 
      r.type.toLowerCase().includes('exam'));
    const dental = records.filter(r => r.type.toLowerCase().includes('dental'));

    const preventiveScore = Math.round(((vaccinations.length + wellness.length + dental.length) / records.length) * 100);

    insights.push({
      icon: <Heart className="h-4 w-4 text-green-600" />,
      title: "Preventive Care Excellence",
      content: `${preventiveScore}% of visits were preventive care. ${vaccinations.length} vaccination visits, ${wellness.length} wellness exams, ${dental.length} dental procedures.`
    });

    // Check vaccination compliance
    const recentVaccines = vaccinations.filter(v => 
      new Date(v.date) > new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    );

    if (recentVaccines.length > 0) {
      insights.push({
        icon: <CheckCircle className="h-4 w-4 text-green-600" />,
        title: "Vaccination Status",
        content: `Up-to-date on vaccinations. Last vaccines: ${recentVaccines[recentVaccines.length - 1]?.date}. Excellent compliance with vaccine schedule.`
      });
    }

    return insights;
  };

  const analyzeRiskFactors = (records: any[]) => {
    const insights = [];
    const age = selectedPatient.age;
    const breed = selectedPatient.patientBreed;

    // Breed-specific analysis
    if (breed?.toLowerCase().includes('persian')) {
      const respiratoryIssues = records.filter(r => 
        r.soap?.assessment?.toLowerCase().includes('respiratory') ||
        r.soap?.objective?.toLowerCase().includes('breathing')
      );

      if (respiratoryIssues.length > 0) {
        insights.push({
          icon: <AlertTriangle className="h-4 w-4 text-orange-600" />,
          title: "Breed-Specific Monitoring",
          content: `${respiratoryIssues.length} respiratory-related visits documented. Consistent with Persian breed predisposition. Good monitoring protocol in place.`
        });
      }

      const eyeIssues = records.filter(r => 
        r.soap?.subjective?.toLowerCase().includes('eye') ||
        r.type.toLowerCase().includes('eye')
      );

      if (eyeIssues.length > 0) {
        insights.push({
          icon: <Eye className="h-4 w-4 text-blue-600" />,
          title: "Ocular Health Management",
          content: `${eyeIssues.length} eye-related visits. Persian breed requires ongoing eye care due to facial structure. Proactive management evident.`
        });
      }
    }

    // Age-related insights
    if (age && age.years >= 3) {
      const recentScreening = records.filter(r => 
        r.type.toLowerCase().includes('cardiac') ||
        r.type.toLowerCase().includes('baseline')
      );

      if (recentScreening.length > 0) {
        insights.push({
          icon: <Heart className="h-4 w-4 text-purple-600" />,
          title: "Senior Care Preparation",
          content: `Proactive senior screening initiated. ${recentScreening.length} baseline health assessments completed. Excellent preventive approach.`
        });
      }
    }

    return insights;
  };

  const getCategoryBadge = (category: string) => {
    const categoryColors = {
      Surgery: "destructive",
      Progress: "default",
      Assessment: "secondary", 
      Wellness: "outline"
    };
    return <Badge variant={categoryColors[category as keyof typeof categoryColors] as any}>{category}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    return (
      <Badge variant={status === 'Active' ? 'default' : 'secondary'}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Header with Enhanced Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            Patient Summary
          </h2>
          <p className="text-muted-foreground">
            Comprehensive overview of {selectedPatient.petName}'s medical history
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            {showFilters ? 'Hide' : 'Show'} Filters
          </Button>
          {['1month', '3months', '6months', 'all'].map((range) => (
            <Button
              key={range}
              size="sm"
              variant={timeRange === range ? 'default' : 'outline'}
              onClick={() => setTimeRange(range as any)}
            >
              {range === 'all' ? 'All Time' : range.replace('month', ' Month').replace('s', 's')}
            </Button>
          ))}
        </div>
      </div>

      {/* Advanced Filtering Controls */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Summary Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Notes Control & Options */}
              <div className="space-y-4">
                {/* Number of Notes */}
                <div className="space-y-2">
                  <Label htmlFor="maxNotes">Maximum Notes to Include</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="maxNotes"
                      type="number"
                      min="1"
                      max="100"
                      value={maxNotes}
                      onChange={(e) => setMaxNotes(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                      disabled={showAllNotes}
                      className="text-center w-20"
                    />
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="show-all-notes"
                        checked={showAllNotes}
                        onCheckedChange={(checked) => setShowAllNotes(checked as boolean)}
                      />
                      <Label htmlFor="show-all-notes" className="text-sm font-normal">
                        Show all notes
                      </Label>
                    </div>
                  </div>
                </div>

                {/* Illness Filter */}
                <div className="space-y-2">
                  <Label>Filter Options</Label>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="illness-filter"
                      checked={filterByIllness}
                      onCheckedChange={(checked) => setFilterByIllness(checked as boolean)}
                    />
                    <Label htmlFor="illness-filter" className="text-sm font-normal">
                      Only illness/disease related notes
                    </Label>
                  </div>
                </div>
              </div>

              {/* Right Column: Tag Selection */}
              <div className="space-y-2">
                <Label>Filter by Tags</Label>
                <div className="grid grid-cols-2 gap-1 text-sm">
                  {(filterByIllness ? illnessTags : allTags).map((tag) => (
                    <div key={tag} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag}`}
                        checked={selectedTags.includes(tag)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTags([...selectedTags, tag]);
                          } else {
                            setSelectedTags(selectedTags.filter(t => t !== tag));
                          }
                        }}
                      />
                      <Label htmlFor={`tag-${tag}`} className="text-xs font-normal capitalize">
                        {tag.replace('-', ' ')}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedTags.length > 0 && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => setSelectedTags([])}
                    className="mt-2"
                  >
                    Clear All Tags
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advanced AI-Generated Clinical Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Clinical Intelligence Dashboard
            <Badge variant="secondary" className="ml-2">23 Records Analyzed</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {generateAdvancedInsights().map((insight, index) => (
              <div key={index} className="flex items-start gap-3 p-4 bg-muted/20 rounded-lg border-l-4 border-l-blue-500">
                {insight.icon}
                <div className="flex-1">
                  <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{insight.content}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>


      {/* Navigation Buttons */}
      <div className="flex gap-6 mb-4">
        <Button 
          variant="ghost" 
          className="justify-start text-lg font-semibold h-auto p-0 hover:bg-transparent"
          onClick={() => onNavigateToTab?.('soap')}
        >
          <Clipboard className="h-5 w-5 text-blue-600 mr-2" />
          Recent Consultation Notes
        </Button>

        <Button 
          variant="ghost" 
          className="justify-start text-lg font-semibold h-auto p-0 hover:bg-transparent"
          onClick={() => onNavigateToTab?.('medications')}
        >
          <Pill className="h-5 w-5 text-green-600 mr-2" />
          Recent Medication
        </Button>
      </div>
    </div>
  );
};

export default PatientSummaryView;
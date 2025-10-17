import { useState } from "react";
import { AlertTriangle, Bell, Heart, Shield, Clock, CheckCircle, X, Eye, Edit } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useEMRAlerts } from "@/shared/hooks/useEMRAlerts";

const MedicalAlertsView = () => {
  const { alerts, loading, acknowledgeAlert, dismissAlert } = useEMRAlerts();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAlerts = alerts.filter(alert =>
    alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.patient?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.alert_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'drug_allergy': return <Shield className="h-4 w-4" />;
      case 'condition': return <Heart className="h-4 w-4" />;
      case 'emergency': return <AlertTriangle className="h-4 w-4" />;
      case 'follow_up': return <Clock className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'drug_allergy': return 'destructive';
      case 'condition': return 'secondary';
      case 'emergency': return 'destructive';
      case 'follow_up': return 'outline';
      default: return 'outline';
    }
  };

  // Calculate quick stats
  const activeAlerts = alerts.filter(a => a.is_active && !a.is_acknowledged).length;
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.is_active).length;
  const drugAllergyAlerts = alerts.filter(a => a.alert_type === 'drug_allergy' && a.is_active).length;
  const acknowledgedAlerts = alerts.filter(a => a.is_acknowledged).length;

  const handleAcknowledge = async (alertId: string) => {
    try {
      await acknowledgeAlert(alertId);
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const handleDismiss = async (alertId: string) => {
    try {
      await dismissAlert(alertId);
    } catch (error) {
      console.error('Error dismissing alert:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Medical Alerts</h2>
          <p className="text-muted-foreground">Monitor and manage patient medical alerts</p>
        </div>
        <Button>
          <Bell className="h-4 w-4 mr-2" />
          Add Alert
        </Button>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{activeAlerts}</div>
            <p className="text-xs text-muted-foreground">Pending attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">Require immediate action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Drug Allergies</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{drugAllergyAlerts}</div>
            <p className="text-xs text-muted-foreground">Allergy alerts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Acknowledged</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{acknowledgedAlerts}</div>
            <p className="text-xs text-muted-foreground">Reviewed alerts</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Medical Alerts</CardTitle>
          <CardDescription>
            All active and acknowledged medical alerts for patients
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Search alerts by patient, type, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Alert Type</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Symptoms</TableHead>
                  <TableHead>Treatment</TableHead>
                  <TableHead>Verified By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{alert.patient?.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {alert.patient?.platform_id} • {alert.patient?.species}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getAlertTypeColor(alert.alert_type)} className="gap-1">
                        {getAlertTypeIcon(alert.alert_type)}
                        {alert.alert_type.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{alert.title}</div>
                        {alert.description && (
                          <div className="text-sm text-muted-foreground">{alert.description}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getSeverityColor(alert.severity)}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-32 truncate">
                      {alert.trigger_condition || '-'}
                    </TableCell>
                    <TableCell className="max-w-32 truncate">
                      {alert.symptoms || '-'}
                    </TableCell>
                    <TableCell className="max-w-32 truncate">
                      {alert.treatment_notes || '-'}
                    </TableCell>
                    <TableCell>
                      {alert.verified_by_employee ? 
                        `${alert.verified_by_employee.first_name} ${alert.verified_by_employee.last_name}` 
                        : '-'
                      }
                    </TableCell>
                    <TableCell>
                      {alert.is_acknowledged ? (
                        <Badge variant="outline" className="text-green-700 border-green-700">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Acknowledged
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <Bell className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!alert.is_acknowledged && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleAcknowledge(alert.id)}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDismiss(alert.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredAlerts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No medical alerts found</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicalAlertsView;
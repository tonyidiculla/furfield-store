import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Heart } from "lucide-react";

const HealthcareSettings = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Clinical Settings
          </CardTitle>
          <CardDescription>Veterinary and healthcare specific configurations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Appointment Duration (Minutes)</Label>
            <Input type="number" defaultValue="30" min="15" max="120" />
          </div>
          <div className="space-y-2">
            <Label>Prescription Validity (Days)</Label>
            <Input type="number" defaultValue="30" min="1" max="365" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Emergency Alerts</Label>
              <p className="text-sm text-muted-foreground">Enable emergency notification system</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="space-y-2">
            <Label>Medical Record Format</Label>
            <Select defaultValue="soap">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="soap">SOAP Notes</SelectItem>
                <SelectItem value="ccrm">CCRM Format</SelectItem>
                <SelectItem value="pomr">POMR Format</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Vaccination Reminders</Label>
              <p className="text-sm text-muted-foreground">Automatic vaccination reminders</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HealthcareSettings;
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Building2, AlertTriangle, Users, Gauge, Wrench, CheckCircle } from "lucide-react";
import InfrastructureManagement from "@/shared/components/InfrastructureManagement";

const FacilityReports = () => {
  const facilityMetrics = {
    systemUptime: 95,
    pendingMaintenance: 3,
    activeStaff: 12,
    totalRooms: 28,
    availableRooms: 22,
    maintenanceScheduled: 5,
    energyEfficiency: 87,
    complianceScore: 92
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold">Facility Analytics</h3>
        <p className="text-muted-foreground">Infrastructure performance and facility operations metrics</p>
      </div>

      {/* Quick Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Gauge className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{facilityMetrics.systemUptime}%</div>
            <p className="text-xs text-muted-foreground">Infrastructure reliability</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Maintenance</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{facilityMetrics.pendingMaintenance}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{facilityMetrics.activeStaff}</div>
            <p className="text-xs text-muted-foreground">On duty today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Room Utilization</CardTitle>
            <Building2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {Math.round((facilityMetrics.availableRooms / facilityMetrics.totalRooms) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">{facilityMetrics.availableRooms}/{facilityMetrics.totalRooms} available</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Facility Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Efficiency</CardTitle>
            <Gauge className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facilityMetrics.energyEfficiency}%</div>
            <p className="text-xs text-muted-foreground">Above industry standard</p>
            <div className="mt-2 w-full bg-secondary rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${facilityMetrics.energyEfficiency}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facilityMetrics.maintenanceScheduled}</div>
            <p className="text-xs text-muted-foreground">This week</p>
            <p className="text-xs text-green-600 mt-1">All on schedule</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{facilityMetrics.complianceScore}%</div>
            <p className="text-xs text-muted-foreground">Safety & regulations</p>
            <div className="mt-2 w-full bg-secondary rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${facilityMetrics.complianceScore}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Infrastructure Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Infrastructure Performance</CardTitle>
          <CardDescription>Detailed system monitoring and infrastructure analytics</CardDescription>
        </CardHeader>
        <CardContent>
          <InfrastructureManagement />
        </CardContent>
      </Card>

      {/* Facility Trends */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
            <CardDescription>Key facility metrics over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Energy Consumption</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">2,450 kWh</span>
                  <span className="text-xs text-green-600">↓ 8%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Maintenance Costs</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">$3,200</span>
                  <span className="text-xs text-red-600">↑ 12%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Room Utilization</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">78%</span>
                  <span className="text-xs text-green-600">↑ 5%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Safety Incidents</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">0</span>
                  <span className="text-xs text-green-600">No change</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Equipment Status</CardTitle>
            <CardDescription>Critical equipment monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "HVAC System", status: "Operational", lastMaintenance: "Jan 10, 2024" },
                { name: "Emergency Generators", status: "Operational", lastMaintenance: "Jan 8, 2024" },
                { name: "Fire Safety System", status: "Operational", lastMaintenance: "Jan 12, 2024" },
                { name: "Security System", status: "Operational", lastMaintenance: "Jan 15, 2024" },
              ].map((equipment, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{equipment.name}</p>
                    <p className="text-xs text-muted-foreground">Last: {equipment.lastMaintenance}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-600">{equipment.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FacilityReports;
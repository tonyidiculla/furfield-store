import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { 
  Users, 
  Building2, 
  MapPin, 
  BarChart3,
  PieChart
} from "lucide-react";
import { useEmployeeDistribution } from '@/shared/hooks/useEmployeeDistribution';

const EmployeeDistributionOverview = () => {
  const { 
    hospitalData, 
    stats, 
    loading, 
    error,
    getTopHospitals,
    getHospitalsBySize 
  } = useEmployeeDistribution();

  const getDepartmentColor = (department: string): string => {
    const colors: { [key: string]: string } = {
      'Veterinary': 'bg-blue-100 text-blue-800',
      'Nursing': 'bg-green-100 text-green-800',
      'Administration': 'bg-purple-100 text-purple-800',
      'Laboratory': 'bg-yellow-100 text-yellow-800',
      'Pharmacy': 'bg-red-100 text-red-800',
      'Housekeeping': 'bg-gray-100 text-gray-800',
      'Support': 'bg-orange-100 text-orange-800',
      'Food Services': 'bg-pink-100 text-pink-800',
    };
    return colors[department] || 'bg-slate-100 text-slate-800';
  };

  const getHospitalSize = (count: number): { label: string; color: string } => {
    if (count >= 5) return { label: 'Large', color: 'bg-emerald-100 text-emerald-800' };
    if (count >= 3) return { label: 'Medium', color: 'bg-blue-100 text-blue-800' };
    return { label: 'Small', color: 'bg-gray-100 text-gray-800' };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-20 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="h-96 bg-muted animate-pulse rounded" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <p>Error loading distribution data</p>
            <p className="text-sm">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Employees</p>
                <p className="text-3xl font-bold text-primary">{stats.totalEmployees}</p>
                <p className="text-xs text-muted-foreground mt-1">Active staff members</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Hospitals</p>
                <p className="text-3xl font-bold text-primary">{stats.totalHospitals}</p>
                <p className="text-xs text-muted-foreground mt-1">With staff assigned</p>
              </div>
              <Building2 className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg per Hospital</p>
                <p className="text-3xl font-bold text-primary">{stats.averagePerHospital}</p>
                <p className="text-xs text-muted-foreground mt-1">Employees per location</p>
              </div>
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Distribution Tabs */}
      <Tabs defaultValue="hospitals" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="hospitals" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            By Hospital
          </TabsTrigger>
          <TabsTrigger value="chart" className="flex items-center gap-2">
            <PieChart className="h-4 w-4" />
            Distribution Chart
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hospitals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Employee Distribution by Hospital
              </CardTitle>
              <CardDescription>
                Overview of staff allocation across all hospital locations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hospitalData.map((hospital) => {
                const sizeInfo = getHospitalSize(hospital.employee_count);
                const percentage = stats.totalEmployees > 0 ? (hospital.employee_count / stats.totalEmployees) * 100 : 0;
                
                return (
                  <div key={hospital.hospital_id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h3 className="font-semibold">{hospital.hospital_name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {hospital.employee_count} employees ({percentage.toFixed(1)}% of total)
                          </p>
                        </div>
                      </div>
                      <Badge className={sizeInfo.color}>
                        {sizeInfo.label}
                      </Badge>
                    </div>
                    
                    <Progress value={percentage} className="h-2" />
                    
                    {/* Department breakdown */}
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(hospital.departments || {}).map(([dept, count]) => (
                        <Badge 
                          key={dept} 
                          variant="outline" 
                          className={getDepartmentColor(dept)}
                        >
                          {dept}: {count}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chart" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Hospital Size Distribution
              </CardTitle>
              <CardDescription>
                Categorization of hospitals by employee count
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Large (5+ employees)', count: stats.largeHospitals, color: 'bg-emerald-100 text-emerald-800' },
                  { label: 'Medium (3-4 employees)', count: stats.mediumHospitals, color: 'bg-blue-100 text-blue-800' },
                  { label: 'Small (1-2 employees)', count: stats.smallHospitals, color: 'bg-gray-100 text-gray-800' }
                ].map((category, index) => (
                  <Card key={category.label}>
                    <CardContent className="p-4 text-center">
                      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${category.color} mb-2`}>
                        <Building2 className="h-6 w-6" />
                      </div>
                      <p className="font-semibold text-lg">{category.count}</p>
                      <p className="text-sm text-muted-foreground">{category.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeDistributionOverview;
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { 
  DollarSign,
  Calendar,
  Bed,
  Scissors,
  ShoppingCart,
  Store,
  Activity,
  Pill,
  Building2,
  Users,
  Heart,
  FileText,
  Package,
  Lock,
  CalendarDays,
  UserCheck,
  User,
  BarChart3,
  Stethoscope,
  CreditCard
} from "lucide-react";
import { useNavigate } from "@/lib/navigation";

const HMSPortal = () => {
  console.log("HMSPortal component is rendering");
  const navigate = useNavigate();

  // Define modules
  const modules = [
    {
      title: "Outpatient",
      description: "Outpatient payment processing and management",
      icon: CreditCard,
      route: "/hms-outpatient",
      color: "text-green-600",
      bgColor: "bg-green-50 hover:bg-green-100"
    },
    {
      title: "Inpatient",
      description: "Ward management and patient admission tracking",
      icon: Bed,
      route: "/hms-inpatient",
      color: "text-purple-600",
      bgColor: "bg-purple-50 hover:bg-purple-100"
    },
    {
      title: "Operation Theater",
      description: "Surgery scheduling and theater management",
      icon: Scissors,
      route: "/hms-operation-theater",
      color: "text-red-600",
      bgColor: "bg-red-50 hover:bg-red-100"
    },
    {
      title: "Diagnostics",
      description: "Lab tests, results, and diagnostic reports",
      icon: Activity,
      route: "/hms-diagnostics",
      color: "text-pink-600",
      bgColor: "bg-pink-50 hover:bg-pink-100"
    },
    {
      title: "Consultation",
      description: "Patient consultation and clinical tools",
      icon: Stethoscope,
      route: "/hms-consultation",
      color: "text-blue-700",
      bgColor: "bg-blue-50 hover:bg-blue-100"
    },
    {
      title: "EMR",
      description: "Electronic Medical Records system",
      icon: FileText,
      route: "/hms-emr",
      color: "text-green-700",
      bgColor: "bg-green-50 hover:bg-green-100"
    },
    {
      title: "Pharmacy",
      description: "Medication management and prescription handling",
      icon: Pill,
      route: "/hms-pharmacy",
      color: "text-cyan-600",
      bgColor: "bg-cyan-50 hover:bg-cyan-100"
    },
    {
      title: "Physical Store",
      description: "In-store sales and POS system",
      icon: Store,
      route: "/physical-store",
      color: "text-amber-600",
      bgColor: "bg-amber-50 hover:bg-amber-100"
    },
    {
      title: "Financial Management",
      description: "Revenue, expenses, invoicing, and tax management",
      icon: DollarSign,
      route: "/financial",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 hover:bg-emerald-100"
    },
    {
      title: "Human Resources",
      description: "Staff management, schedules, and HR operations",
      icon: Users,
      route: "/hr",
      color: "text-slate-600",
      bgColor: "bg-slate-50 hover:bg-slate-100"
    },
    {
      title: "Purchasing",
      description: "Procurement, suppliers, and purchase orders",
      icon: Package,
      route: "/hms-purchasing",
      color: "text-orange-600",
      bgColor: "bg-orange-50 hover:bg-orange-100"
    },
    {
      title: "Configuration & Administration",
      description: "System settings, user roles, permissions, and operational management",
      icon: Lock,
      route: "/hms-config-admin",
      color: "text-red-600",
      bgColor: "bg-red-50 hover:bg-red-100"
    },
    {
      title: "Facility",
      description: "Infrastructure and facility management",
      icon: Building2,
      route: "/hms-facility",
      color: "text-teal-600",
      bgColor: "bg-teal-50 hover:bg-teal-100"
    },
    {
      title: "Roster",
      description: "Staff scheduling and roster generation",
      icon: CalendarDays,
      route: "/hms-roster-management",
      color: "text-purple-600",
      bgColor: "bg-purple-50 hover:bg-purple-100"
    }
  ];

  // Silver package modules
  const silverModules = modules.filter(module => 
    ['Outpatient', 'EMR', 'Consultation', 'Inpatient'].includes(module.title)
  );

  // Other modules
  const otherModules = modules.filter(module => 
    !['Outpatient', 'EMR', 'Consultation', 'Inpatient'].includes(module.title)
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">
          Welcome to Hospital Management System
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Manage your hospital operations efficiently with our comprehensive platform.
          Access all modules without restrictions.
        </p>
      </div>

      {/* Silver Package */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Silver Package</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {silverModules.map((module) => {
            const IconComponent = module.icon;
            return (
              <Card 
                key={module.title} 
                className={`${module.bgColor} border-0 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                onClick={() => navigate(module.route)}
              >
                <CardHeader className="pb-2 p-4">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg bg-white/80 ${module.color}`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base font-semibold group-hover:text-primary">
                      {module.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 p-4">
                  <CardDescription className="text-xs leading-relaxed">
                    {module.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* All Modules */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">All Modules</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modules.map((module) => {
            const IconComponent = module.icon;
            return (
              <Card 
                key={module.title} 
                className={`${module.bgColor} border-0 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                onClick={() => navigate(module.route)}
              >
                <CardHeader className="pb-2 p-4">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg bg-white/80 ${module.color}`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base font-semibold group-hover:text-primary">
                      {module.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 p-4">
                  <CardDescription className="text-xs leading-relaxed">
                    {module.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HMSPortal;
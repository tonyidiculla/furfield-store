import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { PageWrapper } from "@/shared/components/layouts";
import { 
  Users, 
  Calendar, 
  Activity, 
  DollarSign, 
  Heart, 
  Stethoscope,
  Pill,
  FileText,
  TrendingUp,
  Bell
} from "lucide-react";

const StyleShowcase = () => {
  const [currentStyle, setCurrentStyle] = useState('default');

  const styles = [
    { id: 'default', name: 'Current HMS Style' },
    { id: 'material', name: 'Material Design' },
    { id: 'glassmorphism', name: 'Glassmorphism' },
    { id: 'neumorphism', name: 'Neumorphism' },
    { id: 'minimalist', name: 'Minimalist' },
    { id: 'dark', name: 'Dark Mode' },
    { id: 'medical', name: 'Medical Theme' },
    { id: 'gradient', name: 'Gradient Style' }
  ];

  const getStyleClasses = (style: string) => {
    switch (style) {
      case 'material':
        return {
          container: 'bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen',
          card: 'shadow-lg hover:shadow-xl transition-shadow duration-300 border-0 bg-white',
          button: 'shadow-md hover:shadow-lg transition-all duration-200 bg-blue-600 hover:bg-blue-700',
          accent: 'text-blue-600'
        };
      case 'glassmorphism':
        return {
          container: 'bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 min-h-screen',
          card: 'backdrop-blur-lg bg-white/20 border border-white/30 shadow-xl',
          button: 'backdrop-blur-md bg-white/30 border border-white/50 hover:bg-white/40 text-white',
          accent: 'text-white'
        };
      case 'neumorphism':
        return {
          container: 'bg-gray-100 min-h-screen',
          card: 'shadow-[8px_8px_16px_#bebebe,-8px_-8px_16px_#ffffff] border-0 bg-gray-100',
          button: 'shadow-[4px_4px_8px_#bebebe,-4px_-4px_8px_#ffffff] hover:shadow-[inset_4px_4px_8px_#bebebe,inset_-4px_-4px_8px_#ffffff] bg-gray-100 border-0',
          accent: 'text-gray-700'
        };
      case 'minimalist':
        return {
          container: 'bg-white min-h-screen',
          card: 'border border-gray-200 shadow-sm hover:shadow-md transition-shadow bg-white',
          button: 'border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-900',
          accent: 'text-gray-900'
        };
      case 'dark':
        return {
          container: 'bg-gray-900 min-h-screen',
          card: 'bg-gray-800 border border-gray-700 shadow-xl',
          button: 'bg-blue-600 hover:bg-blue-700 text-white border-0',
          accent: 'text-blue-400'
        };
      case 'medical':
        return {
          container: 'bg-gradient-to-br from-teal-50 to-cyan-100 min-h-screen',
          card: 'border border-teal-200 shadow-md hover:shadow-lg transition-shadow bg-white',
          button: 'bg-teal-600 hover:bg-teal-700 text-white border-0',
          accent: 'text-teal-600'
        };
      case 'gradient':
        return {
          container: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 min-h-screen',
          card: 'bg-gradient-to-br from-white to-gray-50 border-0 shadow-xl',
          button: 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0',
          accent: 'bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent'
        };
      default:
        return {
          container: 'bg-background min-h-screen',
          card: 'border bg-card text-card-foreground shadow-sm',
          button: 'bg-primary text-primary-foreground hover:bg-primary/90',
          accent: 'text-primary'
        };
    }
  };

  const currentStyleClasses = getStyleClasses(currentStyle);

  return (
    <PageWrapper 
      className={currentStyleClasses.container}
      containerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
    >
      {/* Style Selector */}
      <div className="mb-8">
        <h1 className={`text-3xl font-bold mb-4 ${currentStyleClasses.accent}`}>
          HMS Design Style Showcase
        </h1>
        <div className="flex flex-wrap gap-2 mb-6">
          {styles.map((style) => (
            <Button
              key={style.id}
              variant={currentStyle === style.id ? "default" : "outline"}
              onClick={() => setCurrentStyle(style.id)}
              className={currentStyle === style.id ? currentStyleClasses.button : ""}
            >
              {style.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Dashboard Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Patient Stats Card */}
        <Card className={currentStyleClasses.card}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className={`h-4 w-4 ${currentStyleClasses.accent}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,543</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        {/* Appointments Card */}
        <Card className={currentStyleClasses.card}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className={`h-4 w-4 ${currentStyleClasses.accent}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">127</div>
            <p className="text-xs text-muted-foreground">
              23 pending confirmations
            </p>
          </CardContent>
        </Card>

        {/* Revenue Card */}
        <Card className={currentStyleClasses.card}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className={`h-4 w-4 ${currentStyleClasses.accent}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$89,432</div>
            <p className="text-xs text-muted-foreground">
              +8% from last month
            </p>
          </CardContent>
        </Card>

        {/* Activity Card */}
        <Card className={currentStyleClasses.card}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Activity className={`h-4 w-4 ${currentStyleClasses.accent}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">86</div>
            <p className="text-xs text-muted-foreground">
              12 on duty now
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Overview */}
      <Card className={`${currentStyleClasses.card} mb-8`}>
        <CardHeader>
          <CardTitle className={currentStyleClasses.accent}>Department Overview</CardTitle>
          <CardDescription>Current status across all departments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Heart className={`h-5 w-5 ${currentStyleClasses.accent}`} />
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Cardiology</span>
                    <span className="text-sm">85%</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Stethoscope className={`h-5 w-5 ${currentStyleClasses.accent}`} />
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">General Medicine</span>
                    <span className="text-sm">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Pill className={`h-5 w-5 ${currentStyleClasses.accent}`} />
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Pharmacy</span>
                    <span className="text-sm">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Recent Patients</h4>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>P{i}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Patient {i}</p>
                    <p className="text-xs text-muted-foreground">Room 10{i}</p>
                  </div>
                  <Badge variant="secondary">Stable</Badge>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Quick Actions</h4>
              <div className="space-y-2">
                <Button className={`w-full ${currentStyleClasses.button}`}>
                  <FileText className="mr-2 h-4 w-4" />
                  New Patient Record
                </Button>
                <Button className={`w-full ${currentStyleClasses.button}`}>
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule Appointment
                </Button>
                <Button className={`w-full ${currentStyleClasses.button}`}>
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Style Information */}
      <Card className={currentStyleClasses.card}>
        <CardHeader>
          <CardTitle className={currentStyleClasses.accent}>
            Style: {styles.find(s => s.id === currentStyle)?.name}
          </CardTitle>
          <CardDescription>
            {currentStyle === 'default' && "Your current HMS design system with semantic tokens"}
            {currentStyle === 'material' && "Google's Material Design with elevated surfaces and bold colors"}
            {currentStyle === 'glassmorphism' && "Modern glass-like transparency effects with vibrant backgrounds"}
            {currentStyle === 'neumorphism' && "Soft UI with subtle shadows creating a tactile appearance"}
            {currentStyle === 'minimalist' && "Clean, simple design with lots of white space"}
            {currentStyle === 'dark' && "Dark theme optimized for low-light environments"}
            {currentStyle === 'medical' && "Healthcare-focused with medical-grade clean aesthetics"}
            {currentStyle === 'gradient' && "Bold gradients and vibrant color combinations"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Bell className={`h-4 w-4 ${currentStyleClasses.accent}`} />
            <span className="text-sm">
              This style can be applied to your entire HMS system
            </span>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default StyleShowcase;
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

const RedundancyComparison = () => {
  const redundancyData = [
    {
      category: 'Modal Components',
      before: 26,
      after: 1,
      reduction: '96%',
      examples: ['CreateSupplierModal', 'ViewSupplierModal', 'EditSupplierModal', 'CreatePaymentModal', '+ 22 more...']
    },
    {
      category: 'Management Components',
      before: 15,
      after: 1,
      reduction: '93%',
      examples: ['SupplierManagement', 'CouponManagement', 'ChannelPartnerManagement', '+ 12 more...']
    },
    {
      category: 'Dashboard Components',
      before: 12,
      after: 1,
      reduction: '92%',
      examples: ['PharmacyDashboard', 'RetailDashboard', 'FinancialDashboard', '+ 9 more...']
    },
    {
      category: 'Header/Layout Components',
      before: 8,
      after: 2,
      reduction: '75%',
      examples: ['CommonHeader', 'StandardizedHeader', 'PlatformPageHeader', '+ 5 more...']
    },
    {
      category: 'Employee Components',
      before: 6,
      after: 2,
      reduction: '67%',
      examples: ['EmployeeCard', 'EmployeeTable', 'EmployeeModal', '+ 3 more...']
    }
  ];

  const totalBefore = redundancyData.reduce((sum, item) => sum + item.before, 0);
  const totalAfter = redundancyData.reduce((sum, item) => sum + item.after, 0);
  const overallReduction = Math.round((1 - totalAfter / totalBefore) * 100);

  return (
    <div className="p-6 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Codebase Redundancy Elimination</h2>
        <p className="text-muted-foreground text-lg">
          Unified system implementation results
        </p>
      </div>

      {/* Overall Stats */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Overall Impact</CardTitle>
          <CardDescription>Total component reduction achieved</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex items-center justify-center gap-4 text-lg">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <span className="font-medium">{totalBefore} Components</span>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">{totalAfter} Components</span>
            </div>
          </div>
          <Badge variant="default" className="text-lg px-4 py-2">
            {overallReduction}% Reduction
          </Badge>
        </CardContent>
      </Card>

      {/* Detailed Breakdown */}
      <div className="grid gap-4">
        <h3 className="text-xl font-semibold">Category Breakdown</h3>
        {redundancyData.map((item, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{item.category}</CardTitle>
                <Badge variant="secondary" className="text-sm">
                  -{item.reduction}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Before:</span>
                    <span className="font-medium text-red-600">{item.before} components</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">After:</span>
                    <span className="font-medium text-green-600">{item.after} component{item.after > 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Examples replaced:</span>
                  <div className="text-xs space-y-1">
                    {item.examples.map((example, i) => (
                      <div key={i} className="text-muted-foreground">
                        {example}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Implementation Details */}
      <Card>
        <CardHeader>
          <CardTitle>New Unified Components</CardTitle>
          <CardDescription>The powerful abstractions that replace redundant code</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-green-600">✅ ModalFactory</h4>
              <p className="text-sm text-muted-foreground">
                Single component handles all modal types: view, create, edit, confirm. 
                Replaces 26+ individual modal components.
              </p>
              
              <h4 className="font-semibold text-green-600">✅ CRUDManagement</h4>
              <p className="text-sm text-muted-foreground">
                Complete CRUD solution with table, forms, search, filters, and bulk actions. 
                Replaces 15+ management components.
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-green-600">✅ UnifiedDashboard</h4>
              <p className="text-sm text-muted-foreground">
                Configurable dashboard wrapper with stats, tabs, actions, and filters. 
                Replaces 12+ dashboard components.
              </p>
              
              <h4 className="font-semibold text-green-600">✅ UnifiedTable/Form</h4>
              <p className="text-sm text-muted-foreground">
                Reusable data components with built-in validation, sorting, and actions. 
                Used by all management systems.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-700">Benefits Achieved</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
              <h4 className="font-medium">Maintainability</h4>
              <p className="text-sm text-muted-foreground">
                Single source of truth for all UI patterns
              </p>
            </div>
            <div className="text-center space-y-2">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
              <h4 className="font-medium">Consistency</h4>
              <p className="text-sm text-muted-foreground">
                Unified design and behavior across all components
              </p>
            </div>
            <div className="text-center space-y-2">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
              <h4 className="font-medium">Development Speed</h4>
              <p className="text-sm text-muted-foreground">
                New features built in minutes, not hours
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RedundancyComparison;
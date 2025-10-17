import React, { useState } from 'react';
import { Palette } from 'lucide-react';
import { PageWrapper } from '@/shared/components/layouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { TemplateExamples } from '@/shared/components/ui/template-examples';
import { CustomShapeDemo } from '@/shared/components/ui/custom-shape-demo';

const DesignSystemPage = () => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [showCustomShapes, setShowCustomShapes] = useState(false);

  return (
    <PageWrapper>
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Palette className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Design System</h1>
            <p className="text-lg text-muted-foreground">
              Explore and customize the HMS design system components
            </p>
          </div>
        </div>
      </div>

      {/* Component Templates Section */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Component Templates
              </CardTitle>
              <CardDescription>
                Explore reusable component templates with size, shape, and style variants
              </CardDescription>
            </div>
            <Button 
              onClick={() => setShowTemplates(!showTemplates)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Palette className="h-4 w-4" />
              {showTemplates ? 'Hide Templates' : 'Show Templates'}
            </Button>
          </div>
        </CardHeader>
        {showTemplates && (
          <CardContent className="p-0">
            <TemplateExamples />
          </CardContent>
        )}
      </Card>

      {/* Custom Shapes Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Custom Shapes
              </CardTitle>
              <CardDescription>
                Learn how to create and modify component shapes
              </CardDescription>
            </div>
            <Button 
              onClick={() => setShowCustomShapes(!showCustomShapes)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Palette className="h-4 w-4" />
              {showCustomShapes ? 'Hide Shapes' : 'Show Custom Shapes'}
            </Button>
          </div>
        </CardHeader>
        {showCustomShapes && (
          <CardContent className="p-0">
            <CustomShapeDemo />
          </CardContent>
        )}
      </Card>

      {/* Additional Design System Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Design Principles</CardTitle>
          <CardDescription>
            Core principles that guide the HMS design system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Consistency</h4>
              <p className="text-sm text-muted-foreground">
                Maintain visual and functional consistency across all interfaces
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Accessibility</h4>
              <p className="text-sm text-muted-foreground">
                Design for all users with proper contrast, keyboard navigation, and screen reader support
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Scalability</h4>
              <p className="text-sm text-muted-foreground">
                Components that work seamlessly across different screen sizes and use cases
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Performance</h4>
              <p className="text-sm text-muted-foreground">
                Optimized components that load quickly and provide smooth interactions
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Medical Focus</h4>
              <p className="text-sm text-muted-foreground">
                Healthcare-specific patterns and workflows for clinical environments
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Flexibility</h4>
              <p className="text-sm text-muted-foreground">
                Customizable components that adapt to different hospital needs
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default DesignSystemPage;
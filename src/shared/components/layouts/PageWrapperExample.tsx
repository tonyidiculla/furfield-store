import React from 'react';
import { PageWrapper } from '@/shared/components/layouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Home, Settings, Users, BarChart3 } from 'lucide-react';

/**
 * Example demonstrating different PageWrapper usage patterns
 */
const PageWrapperExample = () => {
  return (
    <div className="space-y-8">
      {/* Default Usage */}
      <PageWrapper>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              Default PageWrapper
            </CardTitle>
            <CardDescription>
              Standard page wrapper with consistent header alignment and spacing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              This content is perfectly aligned with the header above. The PageWrapper ensures
              consistent max-width, margins, and padding across all screen sizes.
            </p>
          </CardContent>
        </Card>
      </PageWrapper>

      {/* Full Width */}
      <PageWrapper fullWidth>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Full Width PageWrapper
            </CardTitle>
            <CardDescription>
              Full width wrapper for content that needs to span the entire viewport
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              This content spans the full width of the viewport - useful for tables, 
              dashboards, or other wide content.
            </p>
          </CardContent>
        </Card>
      </PageWrapper>

      {/* Muted Background */}
      <PageWrapper background="muted">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Muted Background
            </CardTitle>
            <CardDescription>
              Wrapper with muted background for visual separation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              This section has a subtle muted background that helps separate it from 
              other content areas.
            </p>
          </CardContent>
        </Card>
      </PageWrapper>

      {/* No Padding */}
      <PageWrapper noPadding background="transparent">
        <Card className="border-0 shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              No Padding + Transparent
            </CardTitle>
            <CardDescription>
              Edge-to-edge content with no padding and transparent background
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-20">Action 1</Button>
              <Button variant="outline" className="h-20">Action 2</Button>
              <Button variant="outline" className="h-20">Action 3</Button>
            </div>
          </CardContent>
        </Card>
      </PageWrapper>

      {/* Custom Classes */}
      <PageWrapper 
        containerClassName="max-w-4xl" 
        contentClassName="space-y-8"
        className="bg-gradient-to-r from-blue-50 to-purple-50"
      >
        <Card>
          <CardHeader>
            <CardTitle>Custom Styling</CardTitle>
            <CardDescription>
              PageWrapper with custom container width, content spacing, and gradient background
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              This demonstrates how you can override the default styling while maintaining 
              the core layout benefits of PageWrapper.
            </p>
          </CardContent>
        </Card>
      </PageWrapper>
    </div>
  );
};

export default PageWrapperExample;
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import { LucideIcon } from 'lucide-react';

interface QuickCard {
  title: string;
  description?: string;
  icon?: LucideIcon;
  content: React.ReactNode;
  className?: string;
}

interface TabStructure {
  id: string;
  label: string;
  quickCards?: QuickCard[];
  content?: React.ReactNode;
}

interface StandardizedPageStructureProps {
  pageTitle?: string;
  pageDescription?: string;
  tabs: TabStructure[];
  defaultTab?: string;
  className?: string;
}

/**
 * Standardized page structure enforcing consistent layout:
 * 1. Tab heading
 * 2. Tabs navigation
 * 3. Quick cards (first)
 * 4. Other content (below)
 */
export const StandardizedPageStructure: React.FC<StandardizedPageStructureProps> = ({
  pageTitle,
  pageDescription,
  tabs,
  defaultTab,
  className
}) => {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Page Header (if provided) */}
      {pageTitle && (
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
          {pageDescription && (
            <p className="text-muted-foreground">{pageDescription}</p>
          )}
        </div>
      )}

      {/* Tabs Structure */}
      <Tabs defaultValue={defaultTab || tabs[0]?.id} className="w-full">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="space-y-4">
            {/* Quick Cards Section (Always First) */}
            {tab.quickCards && tab.quickCards.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tab.quickCards.map((quickCard, index) => (
                  <Card key={index} className={quickCard.className}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        {quickCard.icon && <quickCard.icon className="h-4 w-4" />}
                        {quickCard.title}
                      </CardTitle>
                      {quickCard.description && (
                        <CardDescription>{quickCard.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      {quickCard.content}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Other Content Section (Always Below Quick Cards) */}
            {tab.content && (
              <div className="space-y-4">
                {tab.content}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default StandardizedPageStructure;

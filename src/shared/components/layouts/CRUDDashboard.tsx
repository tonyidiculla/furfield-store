import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import UnifiedTable, { TableColumn, TableAction, BulkAction } from './UnifiedTable';

export interface StatCard {
  label: string;
  value: string | number;
  change?: number;
  icon?: LucideIcon;
}

export interface FilterField {
  label: string;
  type: 'text' | 'select' | 'date';
  value: string;
  placeholder?: string;
  options?: { label: string; value: string }[];
  onChange: (value: string) => void;
}

export interface HeaderAction {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  icon?: LucideIcon;
}

export interface QuickAction {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  icon?: LucideIcon;
}

interface CRUDDashboardProps<T = any> {
  title: string;
  description?: string;
  icon?: LucideIcon;
  
  // Header actions
  actions?: HeaderAction[];
  
  // Stats overview
  statsCards?: StatCard[];
  
  // Filters
  filters?: FilterField[];
  
  // Quick actions bar
  quickActions?: QuickAction[];
  
  // Table configuration
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  tableActions?: TableAction<T>[];
  bulkActions?: BulkAction<T>[];
  selectable?: boolean;
  tableTitle?: string;
  tableDescription?: string;
  
  // Additional content
  children?: React.ReactNode;
  
  // Layout
  showBackButton?: boolean;
  backRoute?: string;
  backLabel?: string;
}

export const CRUDDashboard = <T,>({
  title,
  description,
  icon: IconComponent,
  actions = [],
  statsCards,
  filters,
  quickActions,
  data,
  columns,
  loading = false,
  tableActions = [],
  bulkActions = [],
  selectable = false,
  tableTitle,
  tableDescription,
  children
}: CRUDDashboardProps<T>) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {IconComponent && <IconComponent className="h-6 w-6 text-primary" />}
            <div>
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
              {description && <p className="text-muted-foreground">{description}</p>}
            </div>
          </div>
          {actions.length > 0 && (
            <div className="flex gap-2">
              {actions.map((action, index) => {
                const ActionIcon = action.icon;
                return (
                  <Button 
                    key={index}
                    onClick={action.onClick}
                    variant={action.variant}
                    size="sm"
                    className="flex items-center gap-1"
                  >
                    {ActionIcon && <ActionIcon className="h-4 w-4" />}
                    {action.label}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Stats Cards */}
        {statsCards && statsCards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statsCards.map((stat, index) => {
              const StatIcon = stat.icon;
              return (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        {stat.change && (
                          <p className={`text-xs ${stat.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stat.change > 0 ? '+' : ''}{stat.change}% from last period
                          </p>
                        )}
                      </div>
                      {StatIcon && <StatIcon className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Filters */}
        {filters && filters.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {filters.map((filter, index) => (
                  <div key={index} className="space-y-2">
                    <label className="text-sm font-medium">{filter.label}</label>
                    {filter.type === 'select' && (
                      <Select value={filter.value} onValueChange={filter.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder={filter.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {filter.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {filter.type === 'text' && (
                      <Input
                        placeholder={filter.placeholder}
                        value={filter.value}
                        onChange={(e) => filter.onChange?.(e.target.value)}
                      />
                    )}
                    {filter.type === 'date' && (
                      <Input
                        type="date"
                        value={filter.value}
                        onChange={(e) => filter.onChange?.(e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        {quickActions && quickActions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action, index) => {
                  const QuickIcon = action.icon;
                  return (
                    <Button
                      key={index}
                      onClick={action.onClick}
                      variant={action.variant || "outline"}
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      {QuickIcon && <QuickIcon className="h-4 w-4" />}
                      {action.label}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content - Data Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{tableTitle || `${title} Data`}</CardTitle>
            {tableDescription && (
              <p className="text-sm text-muted-foreground">{tableDescription}</p>
            )}
          </CardHeader>
          <CardContent>
            <UnifiedTable
              data={data}
              columns={columns}
              loading={loading}
              actions={tableActions}
              bulkActions={bulkActions}
              selectable={selectable}
            />
          </CardContent>
        </Card>

        {/* Additional Content */}
        {children}
      </div>
    </div>
  );
};

export default CRUDDashboard;
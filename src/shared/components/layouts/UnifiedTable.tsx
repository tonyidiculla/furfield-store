import React, { useState, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu';
import { Search, Filter, Download, MoreHorizontal, ArrowUpDown, ArrowUp, ArrowDown, Trash2, Edit, Eye } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

// Column definition interface
export interface TableColumn<T = any> {
  key: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  width?: string;
  className?: string;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  filterType?: 'text' | 'select' | 'multiselect' | 'date' | 'number';
  filterOptions?: Array<{ label: string; value: string }>;
}

// Table action interface
export interface TableAction<T = any> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (row: T, index: number) => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: (row: T) => boolean;
  hidden?: (row: T) => boolean;
}

// Bulk action interface
export interface BulkAction<T = any> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (selectedRows: T[]) => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: (selectedRows: T[]) => boolean;
}

// Filter state interface
interface FilterState {
  [key: string]: any;
}

// Sort state interface
interface SortState {
  column: string | null;
  direction: 'asc' | 'desc' | null;
}

// Main table props interface
export interface UnifiedTableProps<T = any> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  searchPlaceholder?: string;
  sortable?: boolean;
  filterable?: boolean;
  selectable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  actions?: TableAction<T>[];
  bulkActions?: BulkAction<T>[];
  onRowClick?: (row: T, index: number) => void;
  onSelectionChange?: (selectedRows: T[]) => void;
  emptyState?: React.ReactNode;
  title?: string;
  description?: string;
  headerActions?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'bordered' | 'striped';
  size?: 'sm' | 'md' | 'lg';
}

const UnifiedTable = <T extends Record<string, any>>({
  data = [],
  columns,
  loading = false,
  searchPlaceholder = "Search...",
  sortable = true,
  filterable = false,
  selectable = false,
  pagination = true,
  pageSize = 10,
  actions = [],
  bulkActions = [],
  onRowClick,
  onSelectionChange,
  emptyState,
  title,
  description,
  headerActions,
  className,
  variant = 'default',
  size = 'md',
}: UnifiedTableProps<T>) => {
  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterState>({});
  const [sort, setSort] = useState<SortState>({ column: null, direction: null });
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Process data with search, filter, and sort
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply search
    if (searchTerm) {
      const searchColumns = columns.filter(col => col.searchable !== false);
      result = result.filter(row =>
        searchColumns.some(col => {
          const value = row[col.key];
          return String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        result = result.filter(row => {
          const rowValue = row[key];
          if (Array.isArray(value)) {
            return value.includes(rowValue);
          }
          return String(rowValue).toLowerCase().includes(String(value).toLowerCase());
        });
      }
    });

    // Apply sorting
    if (sort.column && sort.direction) {
      result.sort((a, b) => {
        const aVal = a[sort.column!];
        const bVal = b[sort.column!];
        
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, filters, sort, columns]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / pageSize);
  const paginatedData = pagination 
    ? processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : processedData;

  // Handle sorting
  const handleSort = (columnKey: string) => {
    if (!sortable) return;
    
    const column = columns.find(col => col.key === columnKey);
    if (!column?.sortable) return;

    setSort(prev => {
      if (prev.column === columnKey) {
        if (prev.direction === 'asc') return { column: columnKey, direction: 'desc' };
        if (prev.direction === 'desc') return { column: null, direction: null };
      }
      return { column: columnKey, direction: 'asc' };
    });
  };

  // Handle selection
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(paginatedData);
    } else {
      setSelectedRows([]);
    }
    onSelectionChange?.(checked ? paginatedData : []);
  };

  const handleSelectRow = (row: T, checked: boolean) => {
    const newSelection = checked 
      ? [...selectedRows, row]
      : selectedRows.filter(selected => selected !== row);
    
    setSelectedRows(newSelection);
    onSelectionChange?.(newSelection);
  };

  // Render sort icon
  const renderSortIcon = (columnKey: string) => {
    if (sort.column !== columnKey) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />;
    }
    return sort.direction === 'asc' 
      ? <ArrowUp className="h-4 w-4" />
      : <ArrowDown className="h-4 w-4" />;
  };

  // Render filter for column
  const renderFilter = (column: TableColumn<T>) => {
    if (!column.filterable) return null;

    const value = filters[column.key] || '';

    if (column.filterType === 'select' && column.filterOptions) {
      return (
        <Select value={value} onValueChange={(newValue) => setFilters(prev => ({ ...prev, [column.key]: newValue }))}>
          <SelectTrigger className="h-8 w-32">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {column.filterOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    return (
      <Input
        placeholder={`Filter ${column.header.toLowerCase()}`}
        value={value}
        onChange={(e) => setFilters(prev => ({ ...prev, [column.key]: e.target.value }))}
        className="h-8 w-32"
      />
    );
  };

  // Render actions for row
  const renderRowActions = (row: T, index: number) => {
    if (!actions.length) return null;

    const visibleActions = actions.filter(action => !action.hidden?.(row));
    if (!visibleActions.length) return null;

    if (visibleActions.length === 1) {
      const action = visibleActions[0];
      const IconComponent = action.icon;
      return (
        <Button
          variant={action.variant || 'outline'}
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            action.onClick(row, index);
          }}
          disabled={action.disabled?.(row)}
        >
          {IconComponent && <IconComponent className="h-4 w-4" />}
          {!IconComponent && action.label}
        </Button>
      );
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {visibleActions.map((action, actionIndex) => {
            const IconComponent = action.icon;
            return (
              <DropdownMenuItem
                key={actionIndex}
                onClick={() => action.onClick(row, index)}
                disabled={action.disabled?.(row)}
                className={cn(
                  action.variant === 'destructive' && 'text-destructive focus:text-destructive'
                )}
              >
                {IconComponent && <IconComponent className="h-4 w-4 mr-2" />}
                {action.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  // Render table header
  const renderTableHeader = () => (
    <TableHeader>
      <TableRow>
        {selectable && (
          <TableHead className="w-12">
            <Checkbox
              checked={selectedRows.length === paginatedData.length && paginatedData.length > 0}
              onCheckedChange={handleSelectAll}
            />
          </TableHead>
        )}
        {columns.map((column) => (
          <TableHead 
            key={column.key} 
            className={cn(
              column.className,
              column.sortable && sortable && "cursor-pointer select-none hover:bg-muted/50",
              column.width && `w-[${column.width}]`
            )}
            onClick={() => handleSort(column.key)}
          >
            <div className="flex items-center gap-2">
              <span>{column.header}</span>
              {column.sortable && sortable && renderSortIcon(column.key)}
            </div>
          </TableHead>
        ))}
        {actions.length > 0 && (
          <TableHead className="w-24">Actions</TableHead>
        )}
      </TableRow>
      {filterable && (
        <TableRow>
          {selectable && <TableHead />}
          {columns.map((column) => (
            <TableHead key={`filter-${column.key}`}>
              {renderFilter(column)}
            </TableHead>
          ))}
          {actions.length > 0 && <TableHead />}
        </TableRow>
      )}
    </TableHeader>
  );

  // Render table body
  const renderTableBody = () => {
    if (loading) {
      return (
        <TableBody>
          {Array.from({ length: pageSize }).map((_, index) => (
            <TableRow key={index}>
              {selectable && <TableCell><div className="h-4 bg-muted animate-pulse rounded" /></TableCell>}
              {columns.map((column) => (
                <TableCell key={column.key}>
                  <div className="h-4 bg-muted animate-pulse rounded" />
                </TableCell>
              ))}
              {actions.length > 0 && (
                <TableCell>
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      );
    }

    if (paginatedData.length === 0) {
      return (
        <TableBody>
          <TableRow>
            <TableCell 
              colSpan={columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)}
              className="text-center py-8"
            >
              {emptyState || (
                <div className="text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No data found</p>
                </div>
              )}
            </TableCell>
          </TableRow>
        </TableBody>
      );
    }

    return (
      <TableBody>
        {paginatedData.map((row, index) => (
          <TableRow 
            key={index}
            className={cn(
              onRowClick && "cursor-pointer hover:bg-muted/50",
              selectedRows.includes(row) && "bg-muted/25"
            )}
            onClick={() => onRowClick?.(row, index)}
          >
            {selectable && (
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedRows.includes(row)}
                  onCheckedChange={(checked) => handleSelectRow(row, !!checked)}
                />
              </TableCell>
            )}
            {columns.map((column) => (
              <TableCell key={column.key} className={column.className}>
                {column.render 
                  ? column.render(row[column.key], row, index)
                  : String(row[column.key] || '')
                }
              </TableCell>
            ))}
            {actions.length > 0 && (
              <TableCell onClick={(e) => e.stopPropagation()}>
                {renderRowActions(row, index)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    );
  };

  // Render pagination
  const renderPagination = () => {
    if (!pagination || totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between px-4 py-3 border-t">
        <div className="text-sm text-muted-foreground">
          Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, processedData.length)} of {processedData.length} results
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className={className}>
      {(title || description || searchTerm !== undefined || bulkActions.length > 0 || headerActions) && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              {title && <CardTitle>{title}</CardTitle>}
              {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
            </div>
            <div className="flex items-center gap-2">
              {headerActions}
            </div>
          </div>
          
          <div className="flex items-center gap-4 pt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            
            {bulkActions.length > 0 && selectedRows.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {selectedRows.length} selected
                </span>
                {bulkActions.map((action, index) => {
                  const IconComponent = action.icon;
                  return (
                    <Button
                      key={index}
                      variant={action.variant || 'outline'}
                      size="sm"
                      onClick={() => action.onClick(selectedRows)}
                      disabled={action.disabled?.(selectedRows)}
                    >
                      {IconComponent && <IconComponent className="h-4 w-4 mr-2" />}
                      {action.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      
      <CardContent className="p-0">
        <div className={cn(
          "relative overflow-auto",
          variant === 'bordered' && "border",
          size === 'sm' && "text-sm",
          size === 'lg' && "text-base"
        )}>
          <Table className={cn(
            variant === 'striped' && "[&_tr:nth-child(even)]:bg-muted/25"
          )}>
            {renderTableHeader()}
            {renderTableBody()}
          </Table>
        </div>
        {renderPagination()}
      </CardContent>
    </Card>
  );
};

// Helper function to create common column types
export const createTableColumn = <T,>(config: TableColumn<T>): TableColumn<T> => config;

// Common column renderers
export const ColumnRenderers = {
  Badge: (variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'default') => 
    (value: any) => <Badge variant={variant}>{value}</Badge>,
    
  Date: (format: 'short' | 'long' = 'short') => 
    (value: any) => {
      if (!value) return '-';
      const date = new Date(value);
      return format === 'long' 
        ? date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
        : date.toLocaleDateString();
    },
    
  Currency: (currency = 'USD') => 
    (value: any) => {
      if (value == null) return '-';
      return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
    },
    
  Boolean: (trueLabel = 'Yes', falseLabel = 'No') =>
    (value: any) => <Badge variant={value ? 'default' : 'secondary'}>{value ? trueLabel : falseLabel}</Badge>,
    
  Link: (onClick: (value: any, row: any) => void) =>
    (value: any, row: any) => (
      <Button variant="link" size="sm" onClick={() => onClick(value, row)} className="p-0 h-auto">
        {value}
      </Button>
    ),
};

// Common table actions
export const CommonActions = {
  View: (onClick: (row: any) => void): TableAction => ({
    label: 'View',
    icon: Eye,
    onClick: (row) => onClick(row),
    variant: 'outline',
  }),
  
  Edit: (onClick: (row: any) => void): TableAction => ({
    label: 'Edit',
    icon: Edit,
    onClick: (row) => onClick(row),
    variant: 'outline',
  }),
  
  Delete: (onClick: (row: any) => void): TableAction => ({
    label: 'Delete',
    icon: Trash2,
    onClick: (row) => onClick(row),
    variant: 'destructive',
  }),
};

export default UnifiedTable;
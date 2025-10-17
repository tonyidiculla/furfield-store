import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Plus, Download, Trash2 } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import UnifiedTable, { 
  TableColumn, 
  TableAction, 
  BulkAction,
  createTableColumn,
  ColumnRenderers,
  CommonActions 
} from './UnifiedTable';

// Sample data interface
interface SampleEmployee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  status: 'active' | 'inactive' | 'pending';
  startDate: string;
  lastLogin: string;
}

// Sample data
const sampleEmployees: SampleEmployee[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@company.com',
    department: 'Engineering',
    position: 'Senior Developer',
    salary: 85000,
    status: 'active',
    startDate: '2023-01-15',
    lastLogin: '2024-01-20T10:30:00Z',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    department: 'Design',
    position: 'UX Designer',
    salary: 75000,
    status: 'active',
    startDate: '2023-03-20',
    lastLogin: '2024-01-19T14:15:00Z',
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike.johnson@company.com',
    department: 'Marketing',
    position: 'Marketing Manager',
    salary: 70000,
    status: 'pending',
    startDate: '2023-06-10',
    lastLogin: '2024-01-18T09:45:00Z',
  },
  {
    id: '4',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@company.com',
    department: 'Engineering',
    position: 'DevOps Engineer',
    salary: 90000,
    status: 'active',
    startDate: '2022-11-05',
    lastLogin: '2024-01-20T16:20:00Z',
  },
  {
    id: '5',
    name: 'Tom Brown',
    email: 'tom.brown@company.com',
    department: 'Sales',
    position: 'Sales Representative',
    salary: 55000,
    status: 'inactive',
    startDate: '2023-02-28',
    lastLogin: '2024-01-15T11:10:00Z',
  },
];

const UnifiedTableExample = () => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<SampleEmployee[]>(sampleEmployees);
  const [loading, setLoading] = useState(false);

  // Column definitions
  const columns: TableColumn<SampleEmployee>[] = [
    createTableColumn({
      key: 'name',
      header: 'Name',
      sortable: true,
      searchable: true,
    }),
    createTableColumn({
      key: 'email',
      header: 'Email',
      sortable: true,
      searchable: true,
    }),
    createTableColumn({
      key: 'department',
      header: 'Department',
      sortable: true,
      filterable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Engineering', value: 'Engineering' },
        { label: 'Design', value: 'Design' },
        { label: 'Marketing', value: 'Marketing' },
        { label: 'Sales', value: 'Sales' },
      ],
    }),
    createTableColumn({
      key: 'position',
      header: 'Position',
      sortable: true,
    }),
    createTableColumn({
      key: 'salary',
      header: 'Salary',
      sortable: true,
      render: ColumnRenderers.Currency('USD'),
    }),
    createTableColumn({
      key: 'status',
      header: 'Status',
      sortable: true,
      filterable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Pending', value: 'pending' },
      ],
      render: (value) => {
        const variant = value === 'active' ? 'default' : value === 'pending' ? 'secondary' : 'destructive';
        return ColumnRenderers.Badge(variant)(value);
      },
    }),
    createTableColumn({
      key: 'startDate',
      header: 'Start Date',
      sortable: true,
      render: ColumnRenderers.Date('short'),
    }),
    createTableColumn({
      key: 'lastLogin',
      header: 'Last Login',
      sortable: true,
      render: ColumnRenderers.Date('long'),
    }),
  ];

  // Row actions
  const actions: TableAction<SampleEmployee>[] = [
    CommonActions.View((row) => {
      toast({
        title: "View Employee",
        description: `Viewing details for ${row.name}`,
      });
    }),
    CommonActions.Edit((row) => {
      toast({
        title: "Edit Employee",
        description: `Editing ${row.name}`,
      });
    }),
    CommonActions.Delete((row) => {
      setEmployees(prev => prev.filter(emp => emp.id !== row.id));
      toast({
        title: "Employee Deleted",
        description: `${row.name} has been removed`,
        variant: "destructive",
      });
    }),
  ];

  // Bulk actions
  const bulkActions: BulkAction<SampleEmployee>[] = [
    {
      label: 'Delete Selected',
      icon: Trash2,
      variant: 'destructive',
      onClick: (selectedRows) => {
        const selectedIds = selectedRows.map(row => row.id);
        setEmployees(prev => prev.filter(emp => !selectedIds.includes(emp.id)));
        toast({
          title: "Employees Deleted",
          description: `${selectedRows.length} employees have been removed`,
          variant: "destructive",
        });
      },
    },
    {
      label: 'Export Selected',
      icon: Download,
      variant: 'default',
      onClick: (selectedRows) => {
        toast({
          title: "Export Started",
          description: `Exporting ${selectedRows.length} employees`,
        });
      },
    },
  ];

  // Handle row click
  const handleRowClick = (row: SampleEmployee) => {
    toast({
      title: "Row Clicked",
      description: `Clicked on ${row.name}`,
    });
  };

  // Simulate loading
  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Data Refreshed",
        description: "Employee data has been updated",
      });
    }, 2000);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">UnifiedTable Component</h2>
        <p className="text-muted-foreground text-lg">
          Comprehensive table solution replacing 39+ redundant implementations
        </p>
      </div>

      <UnifiedTable
        data={employees}
        columns={columns}
        loading={loading}
        title="Employee Management"
        description="Manage your organization's employees with powerful table features"
        searchPlaceholder="Search employees..."
        sortable={true}
        filterable={true}
        selectable={true}
        pagination={true}
        pageSize={5}
        actions={actions}
        bulkActions={bulkActions}
        onRowClick={handleRowClick}
        onSelectionChange={(selected) => {
          console.log('Selected employees:', selected);
        }}
        headerActions={
          <div className="flex gap-2">
            <Button onClick={handleRefresh} variant="outline" disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button onClick={() => toast({ title: "Add Employee", description: "Opening add employee form" })}>
              <Plus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </div>
        }
        variant="default"
        size="md"
      />

      {/* Feature showcase cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">🔍 Advanced Search & Filter</h3>
          <p className="text-sm text-muted-foreground">
            Real-time search across multiple columns with type-specific filters (select, date, number)
          </p>
        </div>
        
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">🎯 Row & Bulk Actions</h3>
          <p className="text-sm text-muted-foreground">
            Configurable row actions with automatic overflow to dropdown menu, plus bulk operations
          </p>
        </div>
        
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">📊 Smart Sorting</h3>
          <p className="text-sm text-muted-foreground">
            Click column headers to sort with visual indicators for current sort state
          </p>
        </div>
        
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">✅ Selection System</h3>
          <p className="text-sm text-muted-foreground">
            Multi-row selection with select all functionality and selection state management
          </p>
        </div>
        
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">📄 Pagination</h3>
          <p className="text-sm text-muted-foreground">
            Built-in pagination with configurable page sizes and navigation controls
          </p>
        </div>
        
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">🎨 Custom Renderers</h3>
          <p className="text-sm text-muted-foreground">
            Column-specific renderers for badges, dates, currency, links, and custom components
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnifiedTableExample;
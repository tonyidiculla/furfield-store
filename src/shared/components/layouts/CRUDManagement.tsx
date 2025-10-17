import React, { useState } from 'react';
import { LucideIcon, Plus, Edit, Trash2, Eye, RefreshCw, Download } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";
import { Button } from "@/shared/components/ui/button";
import SimpleDashboard, { QuickStat, ContentSection } from './SimpleDashboard';
import UnifiedTable, { TableColumn, TableAction, BulkAction } from './UnifiedTable';
import UnifiedForm, { FormField, FormAction } from './UnifiedForm';

// Action interface
export interface DashboardAction {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'default' | 'outline' | 'secondary' | 'destructive';
}

// Filter configuration
export interface FilterConfig {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date';
  options?: { label: string; value: string }[];
  placeholder?: string;
}

// ============= CRUD Management Component =============
// Complete management solution for any entity type

interface CRUDManagementProps<T = any> {
  // Entity Configuration
  entityName: string;
  entityNamePlural: string;
  icon?: LucideIcon;
  description?: string;

  // Data
  data: T[];
  loading?: boolean;
  error?: string;
  keyField?: keyof T;

  // Statistics
  stats?: QuickStat[];
  statsLoading?: boolean;

  // Table Configuration
  columns: TableColumn<T>[];
  
  // Search & Filters
  searchEnabled?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: FilterConfig[];

  // CRUD Operations
  onCreate?: () => void;
  onView?: (item: T) => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onBulkDelete?: (items: T[]) => void;
  onRefresh?: () => void;
  onExport?: () => void;

  // Form Configuration (if inline editing)
  createFormFields?: FormField[];
  editFormFields?: FormField[];
  onCreateSubmit?: (data: any) => Promise<void>;
  onEditSubmit?: (id: string, data: any) => Promise<void>;

  // Customization
  customActions?: DashboardAction[];
  customTableActions?: TableAction<T>[];
  customBulkActions?: BulkAction<T>[];
  hideDefaultActions?: boolean;
  
  // Layout
  variant?: 'table' | 'cards' | 'dashboard';
  showStats?: boolean;
  fullWidth?: boolean;
}

const CRUDManagement = <T extends Record<string, any>>({
  entityName,
  entityNamePlural,
  icon,
  description,
  data,
  loading = false,
  error,
  keyField = 'id' as keyof T,
  stats = [],
  statsLoading = false,
  columns,
  searchEnabled = true,
  searchPlaceholder,
  searchValue = "",
  onSearchChange,
  filters = [],
  onCreate,
  onView,
  onEdit,
  onDelete,
  onBulkDelete,
  onRefresh,
  onExport,
  createFormFields = [],
  editFormFields = [],
  onCreateSubmit,
  onEditSubmit,
  customActions = [],
  customTableActions = [],
  customBulkActions = [],
  hideDefaultActions = false,
  variant = 'table',
  showStats = true,
  fullWidth = false
}: CRUDManagementProps<T>) => {
  const { toast } = useToast();
  const [selectedItems, setSelectedItems] = useState<T[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [viewingItem, setViewingItem] = useState<T | null>(null);

  // Default Actions
  const defaultPrimaryActions: DashboardAction[] = hideDefaultActions ? [] : [
    ...(onCreate || onCreateSubmit ? [{
      label: `Add ${entityName}`,
      icon: Plus,
      onClick: () => {
        if (onCreate) {
          onCreate();
        } else if (onCreateSubmit) {
          setShowCreateForm(true);
        }
      },
      variant: "default" as const
    }] : [])
  ];

  const defaultSecondaryActions: DashboardAction[] = hideDefaultActions ? [] : [
    ...(onRefresh ? [{
      label: "Refresh",
      icon: RefreshCw,
      onClick: onRefresh,
      variant: "outline" as const
    }] : []),
    ...(onExport ? [{
      label: "Export",
      icon: Download,
      onClick: onExport,
      variant: "outline" as const
    }] : [])
  ];

  // Table Actions
  const defaultTableActions: TableAction<T>[] = hideDefaultActions ? [] : [
    ...(onView ? [{
      label: "View",
      icon: Eye,
      onClick: (item: T) => {
        if (onView) {
          onView(item);
        } else {
          setViewingItem(item);
        }
      }
    }] : []),
    ...(onEdit || onEditSubmit ? [{
      label: "Edit",
      icon: Edit,
      onClick: (item: T) => {
        if (onEdit) {
          onEdit(item);
        } else if (onEditSubmit) {
          setEditingItem(item);
        }
      }
    }] : []),
    ...(onDelete ? [{
      label: "Delete",
      icon: Trash2,
      onClick: onDelete,
      variant: "destructive" as const
    }] : [])
  ];

  const defaultBulkActions: BulkAction<T>[] = hideDefaultActions ? [] : [
    ...(onBulkDelete ? [{
      label: "Delete Selected",
      icon: Trash2,
      onClick: onBulkDelete,
      variant: "destructive" as const
    }] : [])
  ];

  // Form Actions
  const createFormActions: FormAction[] = onCreateSubmit ? [
    {
      label: `Create ${entityName}`,
      icon: Plus,
      onClick: async (data) => {
        try {
          await onCreateSubmit(data);
          setShowCreateForm(false);
          toast({
            title: "Success",
            description: `${entityName} created successfully.`,
          });
        } catch (error) {
          toast({
            title: "Error",
            description: `Failed to create ${entityName.toLowerCase()}.`,
            variant: "destructive",
          });
        }
      },
      variant: "default",
      requiresValidation: true
    }
  ] : [];

  const editFormActions: FormAction[] = onEditSubmit && editingItem ? [
    {
      label: `Update ${entityName}`,
      icon: Edit,
      onClick: async (data) => {
        try {
          await onEditSubmit(editingItem[keyField], data);
          setEditingItem(null);
          toast({
            title: "Success",
            description: `${entityName} updated successfully.`,
          });
        } catch (error) {
          toast({
            title: "Error",
            description: `Failed to update ${entityName.toLowerCase()}.`,
            variant: "destructive",
          });
        }
      },
      variant: "default",
      requiresValidation: true
    }
  ] : [];

  const sections: ContentSection[] = [
    {
      id: 'main-table',
      title: entityNamePlural,
      description: `Manage and organize your ${entityNamePlural.toLowerCase()}`,
      icon: icon,
      content: (
        <div className="space-y-4">
          {/* Add button inside the content container */}
          {createFormFields.length > 0 && (
            <div className="flex justify-end">
              <Button 
                onClick={() => setShowCreateForm(true)}
                variant="default"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add {entityName}
              </Button>
            </div>
          )}
          <div className="h-80 overflow-y-auto">
            <UnifiedTable
              data={data}
              columns={columns}
              loading={loading}
              selectable={[...defaultBulkActions, ...customBulkActions].length > 0}
              onSelectionChange={setSelectedItems}
              actions={[...defaultTableActions, ...customTableActions]}
              bulkActions={[...defaultBulkActions, ...customBulkActions]}
              pagination={false}
            />
          </div>
        </div>
      ),
      className: "md:col-span-2"
    }
  ];

  return (
    <>
      <SimpleDashboard
        title={`${entityNamePlural} Management`}
        description={description || `Manage and organize your ${entityNamePlural.toLowerCase()}`}
        icon={icon}
        quickStats={showStats ? stats : []}
        sections={sections}
        className="max-w-none"
      />

      {/* Create Form Modal */}
      {createFormFields.length > 0 && (
        <UnifiedForm
          isModal
          isOpen={showCreateForm}
          onOpenChange={setShowCreateForm}
          title=""
          description=""
          icon={Plus}
          fields={createFormFields}
          actions={createFormActions}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* Edit Form Modal */}
      {editFormFields.length > 0 && editingItem && (
        <UnifiedForm
          isModal
          isOpen={!!editingItem}
          onOpenChange={(open) => !open && setEditingItem(null)}
          title=""
          description=""
          icon={Edit}
          fields={editFormFields}
          initialData={editingItem}
          actions={editFormActions}
          onCancel={() => setEditingItem(null)}
        />
      )}

      {/* View Item Modal */}
      {viewingItem && (
        <UnifiedForm
          isModal
          isOpen={!!viewingItem}
          onOpenChange={(open) => !open && setViewingItem(null)}
          title={`View ${entityName}`}
          description={`${entityName} details and information`}
          icon={Eye}
          fields={editFormFields.map(field => ({ ...field, disabled: true }))}
          initialData={viewingItem}
          showDefaultActions={false}
          actions={[
            {
              label: "Close",
              onClick: () => setViewingItem(null),
              variant: "outline"
            },
            ...(onEdit || onEditSubmit ? [{
              label: "Edit",
              icon: Edit,
              onClick: () => {
                setViewingItem(null);
                if (onEdit) {
                  onEdit(viewingItem);
                } else if (onEditSubmit) {
                  setEditingItem(viewingItem);
                }
              },
              variant: "default" as const
            }] : [])
          ]}
        />
      )}
    </>
  );
};

export default CRUDManagement;
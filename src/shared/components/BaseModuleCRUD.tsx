import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';
import { FormField } from '@/shared/components/layouts/UnifiedForm';
import { CRUDManagement } from '@/shared/components/layouts';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useModuleConfig } from '@/shared/hooks/useModuleConfig';

export interface BaseModule {
  id: string;
  module_name: string | null;
  module_display_name: string | null;
  module_description: string | null;
  module_base_price: number;
  payment_frequency: string;
  solution_type: string;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

interface BaseModuleCRUDProps {
  moduleTypeKey: string;
  entityName?: string;
  entityNamePlural?: string;
}

const BaseModuleCRUD: React.FC<BaseModuleCRUDProps> = ({ 
  moduleTypeKey, 
  entityName = "Module",
  entityNamePlural = "Modules"
}) => {
  const [data, setData] = useState<BaseModule[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { execute } = useAsyncOperation();
  
  const {
    moduleType,
    formFields,
    generateStatistics,
    formatCurrency,
    loading: configLoading
  } = useModuleConfig(moduleTypeKey);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log(`🔄 Fetching ${moduleType.displayName} modules data via HMS RPC...`);
      
      const { data: hmsData, error } = await supabase.rpc('get_modules_data');

      if (error) {
        console.error('❌ HMS modules RPC error:', error);
        throw error;
      }

      // Filter based on solution_type and map data structure
      const filteredData = hmsData?.filter((module: any) => {
        if (!module.solution_type) return false;
        
        // Check if solution_type contains the filter type
        return module.solution_type.toLowerCase().includes(moduleType.filterType);
      }).map((module: any) => ({
        ...module,
        module_base_price: module.base_price || 0 // Map base_price to module_base_price
      })) || [];

      console.log(`✅ ${moduleType.displayName} modules data filtered:`, {
        total: filteredData.length,
        data: filteredData
      });

      setData(filteredData);
    } catch (error) {
      console.error(`Error fetching ${moduleType.displayName} modules:`, error);
      toast({
        title: "Error",
        description: `Failed to fetch ${moduleType.displayName} modules data`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!configLoading) {
      fetchData();
    }
  }, [configLoading]);

  const handleCreateSubmit = async (formData: any) => {
    const { data: result, error } = await supabase.rpc('create_module', {
      p_module_name: formData.module_name,
      p_module_display_name: formData.module_display_name,
      p_module_description: formData.module_description || null,
      p_module_base_price: Number(formData.module_base_price) || 0,
      p_payment_frequency: moduleType.priceFrequency,
      p_solution_type: Array.isArray(formData.solution_type) 
        ? formData.solution_type.join(', ') 
        : (formData.solution_type || moduleType.defaultSolutionType),
      p_sort_order: Number(formData.sort_order) || 0,
      p_is_active: formData.is_active === 'true'
    });

    if (error) throw error;
    await fetchData();
  };

  const handleEditSubmit = async (id: string, formData: any) => {
    const { data: result, error } = await supabase.rpc('update_module', {
      p_module_id: id,
      p_module_name: formData.module_name,
      p_module_display_name: formData.module_display_name,
      p_module_description: formData.module_description || null,
      p_module_base_price: Number(formData.module_base_price) || 0,
      p_payment_frequency: moduleType.priceFrequency,
      p_solution_type: Array.isArray(formData.solution_type) 
        ? formData.solution_type.join(', ') 
        : (formData.solution_type || moduleType.defaultSolutionType),
      p_sort_order: Number(formData.sort_order) || 0,
      p_is_active: formData.is_active === 'true'
    });

    if (error) throw error;
    if (!result) throw new Error('Failed to update module');
    await fetchData();
  };

  const handleDelete = (item: BaseModule) => {
    execute(async () => {
      const { data: result, error } = await supabase.rpc('delete_module', {
        p_module_id: item.id
      });

      if (error) throw error;
      if (!result) throw new Error('Failed to delete module');
      await fetchData();
    }, { successMessage: `${moduleType.displayName} module deleted successfully` });
  };

  // Generate columns configuration
  const columns = [
    {
      key: 'sort_order' as keyof BaseModule,
      header: '#',
      sortable: true,
      render: (value: number) => value || '-'
    },
    {
      key: 'module_display_name' as keyof BaseModule,
      header: moduleType.key === 'device' ? 'Device' : 'Module',
      sortable: true
    },
    {
      key: 'module_description' as keyof BaseModule,
      header: 'Description',
      sortable: false,
      render: (value: string | null) => value ? (value.length > 50 ? `${value.substring(0, 50)}...` : value) : '-'
    },
    {
      key: 'module_base_price' as keyof BaseModule,
      header: moduleType.priceFrequency === 'one_time' ? 'One Time Price' : 'Monthly Price',
      sortable: true,
      render: (value: number | null | undefined) => formatCurrency(value)
    },
    {
      key: 'is_active' as keyof BaseModule,
      header: 'Status',
      sortable: true,
      render: (value: boolean) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
        }`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    }
  ];

  if (configLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <CRUDManagement
      entityName={entityName}
      entityNamePlural={entityNamePlural}
      description={moduleType.description}
      data={data}
      columns={columns}
      stats={generateStatistics(data)}
      onRefresh={fetchData}
      loading={loading}
      
      // Form Configuration
      createFormFields={formFields as FormField[]}
      editFormFields={formFields as FormField[]}
      
      // CRUD Operations
      onCreateSubmit={handleCreateSubmit}
      onEditSubmit={handleEditSubmit}
      onDelete={handleDelete}
      
      // Search & Filter
      searchEnabled={true}
      searchPlaceholder={moduleType.placeholders.searchPlaceholder}
    />
  );
};

export default BaseModuleCRUD;
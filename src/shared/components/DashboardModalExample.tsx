import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Plus, Edit, Eye, Trash2 } from 'lucide-react';
import { ModalFactory, createFormModalConfig, createViewModalConfig, createConfirmModalConfig, ModalAction, ModalSection } from '@/shared/components/layouts/ModalFactory';
import { useToast } from '@/shared/hooks/use-toast';

interface SampleItem {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

const DashboardModalExample = () => {
  const { toast } = useToast();
  const [items, setItems] = useState<SampleItem[]>([
    {
      id: '1',
      name: 'Sample Item 1',
      description: 'This is a sample item for demonstration',
      status: 'active',
      createdAt: '2024-01-01',
    },
    {
      id: '2',
      name: 'Sample Item 2',
      description: 'Another sample item',
      status: 'inactive',
      createdAt: '2024-01-02',
    },
  ]);

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Selected items
  const [selectedItem, setSelectedItem] = useState<SampleItem | null>(null);
  const [editingItem, setEditingItem] = useState<SampleItem | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      status: 'active',
    });
  };

  const handleCreate = () => {
    const newItem: SampleItem = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString().split('T')[0],
    };
    
    setItems(prev => [...prev, newItem]);
    setIsCreateModalOpen(false);
    resetForm();
    
    toast({
      title: "Success",
      description: "Item created successfully",
    });
  };

  const handleEdit = () => {
    if (!editingItem) return;
    
    setItems(prev => prev.map(item => 
      item.id === editingItem.id 
        ? { ...editingItem }
        : item
    ));
    
    setIsEditModalOpen(false);
    setEditingItem(null);
    
    toast({
      title: "Success",
      description: "Item updated successfully",
    });
  };

  const handleDelete = () => {
    if (!selectedItem) return;
    
    setItems(prev => prev.filter(item => item.id !== selectedItem.id));
    setIsDeleteModalOpen(false);
    setSelectedItem(null);
    
    toast({
      title: "Success",
      description: "Item deleted successfully",
    });
  };

  // Create Modal Configuration
  const createFormContent = (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="create-name">Name</Label>
        <Input
          id="create-name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Enter item name"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="create-description">Description</Label>
        <Input
          id="create-description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Enter item description"
        />
      </div>
    </div>
  );

  const createModalActions: ModalAction[] = [
    {
      label: "Cancel",
      variant: "outline",
      onClick: () => {
        setIsCreateModalOpen(false);
        resetForm();
      },
    },
    {
      label: "Create Item",
      variant: "default",
      onClick: handleCreate,
      disabled: !formData.name,
    },
  ];

  const createModalConfig = createFormModalConfig(
    "Create New Item",
    createFormContent,
    createModalActions,
    "Add a new item to your collection"
  );

  // Edit Modal Configuration
  const editFormContent = editingItem ? (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-name">Name</Label>
        <Input
          id="edit-name"
          value={editingItem.name}
          onChange={(e) => setEditingItem(prev => prev ? { ...prev, name: e.target.value } : null)}
          placeholder="Enter item name"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-description">Description</Label>
        <Input
          id="edit-description"
          value={editingItem.description}
          onChange={(e) => setEditingItem(prev => prev ? { ...prev, description: e.target.value } : null)}
          placeholder="Enter item description"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-status">Status</Label>
        <select
          id="edit-status"
          value={editingItem.status}
          onChange={(e) => setEditingItem(prev => prev ? { ...prev, status: e.target.value as 'active' | 'inactive' } : null)}
          className="w-full p-2 border rounded"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
    </div>
  ) : null;

  const editModalActions: ModalAction[] = [
    {
      label: "Cancel",
      variant: "outline",
      onClick: () => {
        setIsEditModalOpen(false);
        setEditingItem(null);
      },
    },
    {
      label: "Update Item",
      variant: "default",
      icon: Edit,
      onClick: handleEdit,
      disabled: !editingItem?.name,
    },
  ];

  const editModalConfig = createFormModalConfig(
    "Edit Item",
    editFormContent,
    editModalActions,
    "Update item information"
  );

  // View Modal Configuration
  const viewModalSections: ModalSection[] = selectedItem ? [
    {
      title: "Basic Information",
      content: (
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="font-medium">Name:</span>
            <span>{selectedItem.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Description:</span>
            <span>{selectedItem.description}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Status:</span>
            <span className={`px-2 py-1 rounded text-xs ${
              selectedItem.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {selectedItem.status}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Created:</span>
            <span>{selectedItem.createdAt}</span>
          </div>
        </div>
      ),
    },
  ] : [];

  const viewModalActions: ModalAction[] = [
    {
      label: "Edit",
      variant: "default",
      icon: Edit,
      onClick: () => {
        setIsViewModalOpen(false);
        setEditingItem(selectedItem);
        setIsEditModalOpen(true);
      },
    },
    {
      label: "Delete",
      variant: "destructive",
      icon: Trash2,
      onClick: () => {
        setIsViewModalOpen(false);
        setIsDeleteModalOpen(true);
      },
    },
  ];

  const viewModalConfig = createViewModalConfig(
    `Item Details: ${selectedItem?.name || ''}`,
    viewModalSections,
    viewModalActions
  );

  // Delete Confirmation Modal Configuration
  const deleteModalConfig = createConfirmModalConfig(
    "Delete Item",
    `Are you sure you want to delete "${selectedItem?.name}"? This action cannot be undone.`,
    handleDelete,
    () => {
      setIsDeleteModalOpen(false);
      setSelectedItem(null);
    },
    "Delete",
    "Cancel",
    true
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Dashboard Modal Factory Example
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Item
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </span>
                    <span className="text-xs text-muted-foreground">Created: {item.createdAt}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedItem(item);
                      setIsViewModalOpen(true);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingItem(item);
                      setIsEditModalOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedItem(item);
                      setIsDeleteModalOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Modal Factory Implementations */}
      <ModalFactory
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        config={createModalConfig}
      />
      
      <ModalFactory
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        config={editModalConfig}
      />
      
      <ModalFactory
        isOpen={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        config={viewModalConfig}
      />
      
      <ModalFactory
        isOpen={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        config={deleteModalConfig}
      />
    </div>
  );
};

export default DashboardModalExample;
import React from 'react';
import EntitySubscriptionEditModal from './EntitySubscriptionEditModal';

interface EntityItem {
  id: string;
  name: string;
  display_id?: string;
  platform_id?: string;
  manager_email?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  subscription_status?: string;
  store_type?: string;
  entity_type?: string;
  status?: string;
  company_name?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  website?: string;
  currency?: string;
  language?: string;
  manager_name?: string;
  assigned_manager_id?: string;
  vat_gst_number?: string;
  emergency_contact_number?: string;
  notes?: string;
  entity_metadata?: any;
  accreditation_details?: any;
  entityType: string;
}

interface OrganizationEntityEditModalProps {
  entity: EntityItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEntityUpdated: () => void;
}

const OrganizationEntityEditModal: React.FC<OrganizationEntityEditModalProps> = (props) => {
  // Delegate to the new enhanced modal
  return <EntitySubscriptionEditModal {...props} />;
};

export default OrganizationEntityEditModal;
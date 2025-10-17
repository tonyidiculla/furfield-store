// HMS Module Permission Configuration
// Defines available permissions for each HMS module

export interface ModulePermissionConfig {
  module: string;
  displayName: string;
  category: string;
  permissions: {
    [key: string]: {
      name: string;
      description: string;
      requiresHigherRole?: boolean; // For sensitive operations like financial processing
    };
  };
}

export const HMS_MODULE_PERMISSIONS: Record<string, ModulePermissionConfig> = {
  outpatient: {
    module: 'outpatient',
    displayName: 'Outpatient Services',
    category: 'Clinical',
    permissions: {
      'schedule_appointments': {
        name: 'Schedule Appointments',
        description: 'Book and schedule patient appointments'
      },
      'view_appointments': {
        name: 'View Appointments',
        description: 'View appointment schedules and details'
      },
      'checkin_patients': {
        name: 'Check-in Patients',
        description: 'Process patient check-ins and registrations'
      },
      'manage_waiting_room': {
        name: 'Manage Waiting Room',
        description: 'Update patient status and queue management'
      },
      'cancel_appointments': {
        name: 'Cancel Appointments',
        description: 'Cancel or reschedule appointments'
      },
      'view_patient_history': {
        name: 'View Patient History',
        description: 'Access patient medical history and records'
      }
    }
  },
  
  inpatient: {
    module: 'inpatient',
    displayName: 'Inpatient Services',
    category: 'Clinical',
    permissions: {
      'manage_admissions': {
        name: 'Manage Admissions',
        description: 'Admit and discharge patients'
      },
      'assign_beds': {
        name: 'Assign Beds',
        description: 'Allocate and manage bed assignments'
      },
      'monitor_patients': {
        name: 'Monitor Patients',
        description: 'Track patient status and vital signs'
      },
      'manage_treatment_plans': {
        name: 'Manage Treatment Plans',
        description: 'Create and update treatment protocols'
      },
      'view_ward_status': {
        name: 'View Ward Status',
        description: 'Monitor ward occupancy and capacity'
      }
    }
  },

  pharmacy: {
    module: 'pharmacy',
    displayName: 'Pharmacy',
    category: 'Clinical',
    permissions: {
      'dispense_medications': {
        name: 'Dispense Medications',
        description: 'Process and dispense prescriptions',
        requiresHigherRole: true
      },
      'view_prescriptions': {
        name: 'View Prescriptions',
        description: 'Access prescription details and history'
      },
      'manage_inventory': {
        name: 'Manage Inventory',
        description: 'Track and manage medication stock'
      },
      'verify_prescriptions': {
        name: 'Verify Prescriptions',
        description: 'Review and validate prescriptions'
      },
      'update_stock': {
        name: 'Update Stock',
        description: 'Modify inventory levels and reorder medications'
      }
    }
  },

  financial: {
    module: 'financial',
    displayName: 'Financial Management',
    category: 'Administration',
    permissions: {
      'process_payments': {
        name: 'Process Payments',
        description: 'Handle payment transactions and collections',
        requiresHigherRole: true
      },
      'view_invoices': {
        name: 'View Invoices',
        description: 'Access billing and invoice information'
      },
      'generate_bills': {
        name: 'Generate Bills',
        description: 'Create and manage patient bills'
      },
      'manage_insurance': {
        name: 'Manage Insurance',
        description: 'Process insurance claims and verifications'
      },
      'view_reports': {
        name: 'View Financial Reports',
        description: 'Access financial analytics and reports'
      },
      'process_refunds': {
        name: 'Process Refunds',
        description: 'Handle payment refunds and adjustments',
        requiresHigherRole: true
      }
    }
  },

  human_resources: {
    module: 'human_resources',
    displayName: 'Human Resources',
    category: 'Administration',
    permissions: {
      'manage_staff': {
        name: 'Manage Staff',
        description: 'Add, edit, and manage staff records'
      },
      'view_attendance': {
        name: 'View Attendance',
        description: 'Monitor staff attendance and schedules'
      },
      'manage_schedules': {
        name: 'Manage Schedules',
        description: 'Create and modify staff work schedules'
      },
      'access_payroll': {
        name: 'Access Payroll',
        description: 'View and manage payroll information',
        requiresHigherRole: true
      },
      'conduct_reviews': {
        name: 'Conduct Reviews',
        description: 'Perform staff performance evaluations'
      }
    }
  },

  facility: {
    module: 'facility',
    displayName: 'Facility Management',
    category: 'Operations',
    permissions: {
      'manage_rooms': {
        name: 'Manage Rooms',
        description: 'Configure and maintain room assignments'
      },
      'maintain_equipment': {
        name: 'Maintain Equipment',
        description: 'Track and service medical equipment'
      },
      'monitor_utilities': {
        name: 'Monitor Utilities',
        description: 'Oversee facility utilities and services'
      },
      'manage_security': {
        name: 'Manage Security',
        description: 'Control facility access and security systems'
      },
      'schedule_maintenance': {
        name: 'Schedule Maintenance',
        description: 'Plan and coordinate facility maintenance'
      }
    }
  },

  purchasing: {
    module: 'purchasing',
    displayName: 'Purchasing',
    category: 'Operations',
    permissions: {
      'create_orders': {
        name: 'Create Purchase Orders',
        description: 'Generate new purchase orders and requests'
      },
      'approve_orders': {
        name: 'Approve Orders',
        description: 'Review and approve purchase orders',
        requiresHigherRole: true
      },
      'manage_suppliers': {
        name: 'Manage Suppliers',
        description: 'Add and maintain supplier information'
      },
      'track_deliveries': {
        name: 'Track Deliveries',
        description: 'Monitor order status and deliveries'
      },
      'process_invoices': {
        name: 'Process Invoices',
        description: 'Handle supplier invoices and payments'
      }
    }
  },

  roster_management: {
    module: 'roster_management',
    displayName: 'Roster Management',
    category: 'Operations',
    permissions: {
      'view_staff_roster': {
        name: 'View Staff Roster',
        description: 'View staff schedules and assignments'
      },
      'manage_shifts': {
        name: 'Manage Shifts',
        description: 'Create and modify staff shift schedules'
      },
      'assign_staff': {
        name: 'Assign Staff',
        description: 'Assign staff to departments and shifts'
      },
      'generate_roster': {
        name: 'Generate Roster',
        description: 'Auto-generate staff rosters and schedules',
        requiresHigherRole: true
      },
      'manage_availability': {
        name: 'Manage Availability',
        description: 'Update staff availability and time-off requests'
      },
      'view_department_staffing': {
        name: 'View Department Staffing',
        description: 'Monitor department staffing levels and metrics'
      }
    }
  },

  administration: {
    module: 'administration',
    displayName: 'Administration',
    category: 'Administration',
    permissions: {
      'manage_settings': {
        name: 'Manage Settings',
        description: 'Configure system and organization settings'
      },
      'view_reports': {
        name: 'View Reports',
        description: 'Access administrative reports and analytics'
      },
      'manage_users': {
        name: 'Manage Users',
        description: 'Add and manage user accounts'
      },
      'backup_data': {
        name: 'Backup Data',
        description: 'Perform system backups and data exports'
      },
      'audit_logs': {
        name: 'Audit Logs',
        description: 'Review system activity and audit trails'
      }
    }
  }
};

// Helper functions
export const getModulePermissions = (moduleKey: string) => {
  return HMS_MODULE_PERMISSIONS[moduleKey]?.permissions || {};
};

export const getModuleDisplayName = (moduleKey: string) => {
  return HMS_MODULE_PERMISSIONS[moduleKey]?.displayName || moduleKey;
};

export const getAllModules = () => {
  return Object.keys(HMS_MODULE_PERMISSIONS);
};

export const getModulesByCategory = () => {
  const categories: Record<string, string[]> = {};
  
  Object.entries(HMS_MODULE_PERMISSIONS).forEach(([key, config]) => {
    if (!categories[config.category]) {
      categories[config.category] = [];
    }
    categories[config.category].push(key);
  });
  
  return categories;
};

// Predefined role-module mappings for quick setup
export const ROLE_MODULE_PRESETS = {
  receptionist: {
    modules: ['outpatient', 'administration'],
    permissions: {
      outpatient: ['schedule_appointments', 'view_appointments', 'checkin_patients', 'manage_waiting_room'],
      administration: ['view_reports']
    }
  },
  cashier: {
    modules: ['financial'],
    permissions: {
      financial: ['process_payments', 'view_invoices', 'generate_bills', 'manage_insurance']
    }
  },
  pharmacist: {
    modules: ['pharmacy'],
    permissions: {
      pharmacy: ['dispense_medications', 'view_prescriptions', 'manage_inventory', 'verify_prescriptions', 'update_stock']
    }
  },
  nurse: {
    modules: ['inpatient', 'outpatient'],
    permissions: {
      inpatient: ['monitor_patients', 'manage_treatment_plans', 'view_ward_status'],
      outpatient: ['view_appointments', 'checkin_patients', 'view_patient_history']
    }
  },
  doctor: {
    modules: ['outpatient', 'inpatient', 'pharmacy'],
    permissions: {
      outpatient: ['view_appointments', 'view_patient_history', 'manage_waiting_room'],
      inpatient: ['manage_admissions', 'assign_beds', 'monitor_patients', 'manage_treatment_plans'],
      pharmacy: ['view_prescriptions', 'verify_prescriptions']
    }
  }
};
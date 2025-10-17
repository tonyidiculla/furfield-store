// Role-Permission Matrix Types based on comprehensive veterinary hospital matrix

export type AccessLevel = 'C' | 'R' | 'U' | 'D' | '-'; // Create, Read, Update, Delete, No Access
export type PermissionSet = {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
};

export interface ModulePermissions {
  // 1. Administration & Governance
  organizationSettings: PermissionSet;
  staffManagement: PermissionSet;
  policyComplianceDocs: PermissionSet;
  auditLogs: PermissionSet;

  // 2. Clinical (Medical Records)
  patientMasterRecord: PermissionSet;
  consultationsNotes: PermissionSet;
  prescriptions: PermissionSet;
  treatmentPlans: PermissionSet;
  surgeryAnesthesiaRecords: PermissionSet;

  // 3. Diagnostics & Imaging
  testOrders: PermissionSet;
  testResultsUploads: PermissionSet;
  imagingStudies: PermissionSet;
  labInventory: PermissionSet;

  // 4. Pharmacy
  prescriptionProcessing: PermissionSet;
  medicationDispensing: PermissionSet;
  stockManagement: PermissionSet;
  expiryRecallTracking: PermissionSet;

  // 5. Finance & Billing
  invoiceBilling: PermissionSet;
  insuranceClaims: PermissionSet;
  paymentsPos: PermissionSet;
  financialReports: PermissionSet;

  // 6. HR & Support
  employeeRecords: PermissionSet;
  leaveRosterMgmt: PermissionSet;
  performanceScheduling: PermissionSet;
  recruitingFeedingChain: PermissionSet;
  inventoryLogs: PermissionSet;

  // 7. Facility Management
  facilityAssetInventory: PermissionSet;
  equipmentMaintenanceLogs: PermissionSet;
  facilitySeafetyCompliance: PermissionSet;
  accessControlRoomsWards: PermissionSet;
  sanitationReports: PermissionSet;

  // 8. Information Technology
  userRoleManagement: PermissionSet;
  networkSecurityConfig: PermissionSet;
  databaseManagement: PermissionSet;
  hmisDerpApplicationConfig: PermissionSet;
  incidentTicketingSystem: PermissionSet;
  securityLogsAuditTrail: PermissionSet;
  backupDisasterRecovery: PermissionSet;

  // 9. Purchasing/Supply Chain
  vendorManagement: PermissionSet;
  purchaseOrders: PermissionSet;
  inventoryRequisition: PermissionSet;
  commissionTenderDocs: PermissionSet;
  stockAuditReports: PermissionSet;

  // 10. Technical Services (Biomedical Engineering)
  medicalEquipmentMaintList: PermissionSet;
  deviceMaintenanceLogs: PermissionSet;
  calibrationComplianceCerts: PermissionSet;
  incidentReportsBadgerFailures: PermissionSet;

  // 11. Special Services
  multiClinicPatientRecords: PermissionSet;
  boardingDogCareRecords: PermissionSet;
  transportationAnesthesiaOther: PermissionSet;
  counselingNotes: PermissionSet;
  groundingWellnessRecords: PermissionSet;
  emergencyAccessOverride: PermissionSet;
}

export interface HospitalRole {
  roleId: string;
  roleName: string;
  displayName: string;
  department: string;
  level: number;
  category: 'admin' | 'medical' | 'technical' | 'support' | 'management';
  permissions: ModulePermissions;
}

// Predefined role templates based on the matrix
export const HOSPITAL_ROLE_TEMPLATES: Record<string, Partial<ModulePermissions>> = {
  // Administration & Governance
  'facility_admin': {
    organizationSettings: { create: true, read: true, update: true, delete: true },
    staffManagement: { create: true, read: true, update: true, delete: true },
    policyComplianceDocs: { create: true, read: true, update: true, delete: true },
    auditLogs: { create: false, read: true, update: false, delete: false },
  },
  
  'director_ceo': {
    organizationSettings: { create: true, read: true, update: true, delete: true },
    staffManagement: { create: true, read: true, update: true, delete: true },
    policyComplianceDocs: { create: false, read: true, update: false, delete: false },
    auditLogs: { create: false, read: true, update: false, delete: false },
  },

  // Medical Roles
  'senior_veterinarian': {
    patientMasterRecord: { create: true, read: true, update: true, delete: false },
    consultationsNotes: { create: true, read: true, update: true, delete: true },
    prescriptions: { create: true, read: true, update: true, delete: true },
    treatmentPlans: { create: true, read: true, update: true, delete: true },
    surgeryAnesthesiaRecords: { create: true, read: true, update: true, delete: true },
  },

  'veterinarian': {
    patientMasterRecord: { create: true, read: true, update: true, delete: false },
    consultationsNotes: { create: true, read: true, update: true, delete: false },
    prescriptions: { create: true, read: true, update: true, delete: false },
    treatmentPlans: { create: true, read: true, update: true, delete: false },
    surgeryAnesthesiaRecords: { create: true, read: true, update: true, delete: false },
  },

  // Support Roles
  'vet_nurse_tech': {
    patientMasterRecord: { create: false, read: true, update: true, delete: false },
    consultationsNotes: { create: true, read: true, update: false, delete: false },
    prescriptions: { create: false, read: true, update: false, delete: false },
    treatmentPlans: { create: false, read: true, update: false, delete: false },
  },

  // Pharmacy
  'chief_pharmacist': {
    prescriptionProcessing: { create: false, read: true, update: false, delete: false },
    medicationDispensing: { create: true, read: true, update: true, delete: true },
    stockManagement: { create: true, read: true, update: true, delete: true },
    expiryRecallTracking: { create: true, read: true, update: true, delete: true },
  },

  // Finance
  'finance_manager': {
    invoiceBilling: { create: true, read: true, update: true, delete: false },
    insuranceClaims: { create: true, read: true, update: true, delete: false },
    paymentsPos: { create: true, read: true, update: true, delete: false },
    financialReports: { create: true, read: true, update: true, delete: false },
  },

  // Technical
  'lab_tech': {
    testOrders: { create: false, read: true, update: false, delete: false },
    testResultsUploads: { create: true, read: true, update: false, delete: false },
    labInventory: { create: false, read: true, update: false, delete: false },
  },

  'imaging_tech': {
    testOrders: { create: false, read: true, update: false, delete: false },
    testResultsUploads: { create: true, read: true, update: false, delete: false },
    imagingStudies: { create: false, read: true, update: false, delete: false },
  }
};

// Helper function to convert access level to permission set
export const convertAccessLevel = (level: AccessLevel): boolean => {
  return level !== '-';
};

// Helper function to get CRUD permissions from access levels
export const getPermissionSet = (
  create: AccessLevel = '-',
  read: AccessLevel = '-', 
  update: AccessLevel = '-',
  deleteAccess: AccessLevel = '-'
): PermissionSet => ({
  create: create === 'C',
  read: read === 'R' || create === 'C' || update === 'U' || deleteAccess === 'D',
  update: update === 'U',
  delete: deleteAccess === 'D'
});
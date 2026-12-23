// Role groups used for RBAC across routes.
// Keep in sync with lib/navigation.ts role lists on the frontend.

export const ALL_ROLES = [
  'superadmin', 'admin', 'doctor', 'nurse', 'pharmacist',
  'lab_scientist', 'receptionist', 'cashier', 'records_officer',
];

export const MANAGEMENT = ['superadmin', 'admin'];

export const CLINICAL = [...MANAGEMENT, 'doctor', 'nurse'];

export const NURSING = [...MANAGEMENT, 'nurse', 'doctor'];
export const CONSULT = [...MANAGEMENT, 'doctor'];
export const LAB = [...MANAGEMENT, 'lab_scientist', 'doctor'];
export const PHARMACY = [...MANAGEMENT, 'pharmacist'];
export const ADMISSIONS = [...MANAGEMENT, 'nurse', 'doctor'];
export const BILLING = [...MANAGEMENT, 'cashier'];
export const RECORDS = [...MANAGEMENT, 'records_officer'];
export const ROSTER = MANAGEMENT;
import type { UserRole } from './types';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles?: UserRole[];
}

export interface NavGroup {
  section: string;
  items: NavItem[];
}

const ALL: UserRole[] = [
  'superadmin',
  'admin',
  'doctor',
  'nurse',
  'pharmacist',
  'lab_scientist',
  'receptionist',
  'cashier',
  'records_officer',
];

const management: UserRole[] = ['superadmin', 'admin'];

export const NAV_GROUPS: NavGroup[] = [
  {
    section: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' }],
  },
  {
    section: 'Patient Care',
    items: [
      { href: '/modules/patients', label: 'Patients', icon: 'Users', roles: ALL },
      { href: '/modules/visits', label: 'Visits & Queue', icon: 'CalendarClock', roles: ALL },
      { href: '/modules/nursing', label: 'Nursing & Vitals', icon: 'HeartPulse', roles: [...management, 'nurse', 'doctor'] },
      { href: '/modules/consultations', label: 'Consultations', icon: 'Stethoscope', roles: [...management, 'doctor'] },
      { href: '/modules/laboratory', label: 'Laboratory', icon: 'FlaskConical', roles: [...management, 'lab_scientist', 'doctor'] },
      { href: '/modules/pharmacy', label: 'Pharmacy', icon: 'Pill', roles: [...management, 'pharmacist'] },
      { href: '/modules/admissions', label: 'Admissions', icon: 'BedDouble', roles: [...management, 'nurse', 'doctor'] },
    ],
  },
  {
    section: 'Administration',
    items: [
      { href: '/modules/billing', label: 'Billing & Invoices', icon: 'Receipt', roles: [...management, 'cashier'] },
      { href: '/modules/inventory', label: 'Inventory', icon: 'Boxes', roles: [...management, 'pharmacist'] },
      { href: '/modules/records', label: 'Medical Records', icon: 'FolderHeart', roles: [...management, 'records_officer'] },
      { href: '/modules/roster', label: 'Duty Roster', icon: 'CalendarDays', roles: management },
      { href: '/modules/appointments', label: 'Appointments', icon: 'CalendarCheck2', roles: ALL },
    ],
  },
  {
    section: 'Intelligence',
    items: [
      { href: '/modules/reports', label: 'Reports', icon: 'BarChart3', roles: management },
      { href: '/modules/notifications', label: 'Notifications', icon: 'Bell', roles: ALL },
      { href: '/modules/activity', label: 'Activity Log', icon: 'Shield', roles: management },
    ],
  },
  {
    section: 'System',
    items: [{ href: '/modules/admin', label: 'Staff & Settings', icon: 'ShieldCheck', roles: management }],
  },
];

// Returns the roles allowed to access a given module slug.
// Defaults to all roles when the module has no explicit role list.
export function moduleRoles(slug: string): UserRole[] {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((i) => i.href === `/modules/${slug}`);
    if (item) return item.roles ?? ALL;
  }
  return ALL;
}

export function canAccessModule(slug: string, role: UserRole | undefined): boolean {
  if (!role) return false;
  return moduleRoles(slug).includes(role);
}

export function navForRole(role: UserRole | undefined): NavGroup[] {
  if (!role) return [];
  return NAV_GROUPS.map((group) => ({
    section: group.section,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}

export interface ModuleBlueprint {
  title: string;
  description: string;
  capabilities: string[];
  workflow: string[];
}

export const MODULE_BLUEPRINTS: Record<string, ModuleBlueprint> = {
  patients: {
    title: 'Patient Management',
    description: 'Register patients, assign CGMC IDs, and maintain demographics and medical history.',
    capabilities: ['Patient registration (CGMC-XXXXXX)', 'Demographics & contact details', 'Medical history & allergies', 'Search, filter and pagination'],
    workflow: ['Reception registers patient', 'Records verifies details', 'Visit created'],
  },
  visits: {
    title: 'Visits & Queue System',
    description: 'Coordinate department queues from records through nursing, doctor, cashier, lab and pharmacy.',
    capabilities: ['Department queues', 'Visit status state machine', 'Queue position & routing', 'Visit history'],
    workflow: ['registered', 'checked_in', 'vitals_completed', 'ready_for_doctor', 'in_consultation', 'completed'],
  },
  nursing: {
    title: 'Nursing & Vitals',
    description: 'Record patient vitals, prepare patients for consultation, and request admissions.',
    capabilities: ['Vitals capture', 'Admission requests', 'Ward/room assignment', 'Inpatient care notes'],
    workflow: ['Vitals recorded', 'Ready for doctor', 'Admission request (if needed)'],
  },
  consultations: {
    title: 'Doctor Consultations',
    description: 'Run consultations, record diagnoses, issue prescriptions and order lab investigations.',
    capabilities: ['Encounter notes & diagnosis', 'Prescription creation', 'Lab investigation orders', 'Drug interaction checks'],
    workflow: ['Start consultation', 'Diagnose & prescribe', 'Complete encounter'],
  },
  laboratory: {
    title: 'Laboratory',
    description: 'Manage test orders, sample collection, result entry and verification.',
    capabilities: ['Investigation queue', 'Sample collection', 'Result recording', 'Result verification'],
    workflow: ['pending', 'paid', 'in_progress', 'sample_collected', 'result_recorded', 'verified'],
  },
  pharmacy: {
    title: 'Pharmacy',
    description: 'Dispense prescriptions and manage the medicine catalog and stock.',
    capabilities: ['Prescription dispensing', 'Medicine catalog', 'Stock levels & expiry', 'Dispense audit'],
    workflow: ['pending', 'paid', 'ready_for_dispensing', 'dispensed'],
  },
  admissions: {
    title: 'Admissions',
    description: 'Manage ward/room/bed allocation, admission payment confirmation and discharge.',
    capabilities: ['Ward / room / bed hierarchy', 'Bed status state machine', 'Transfer workflow', 'Discharge workflow'],
    workflow: ['requested', 'room_pending', 'room_selected', 'payment_pending', 'payment_confirmed', 'active', 'discharge_requested', 'discharged'],
  },
  billing: {
    title: 'Billing & Invoices',
    description: 'Create invoices from the service catalog and record Cash, POS or Transfer payments.',
    capabilities: ['Service catalog', 'Invoice creation', 'Multi-method payments', 'Invoice status tracking'],
    workflow: ['pending', 'partially_paid', 'paid'],
  },
  inventory: {
    title: 'Inventory',
    description: 'Track stock movements, low-stock alerts and item expiry.',
    capabilities: ['Stock ledger', 'Movements & adjustments', 'Low-stock alerts', 'Expiry tracking'],
    workflow: ['Stock in', 'Stock out', 'Audit & alerts'],
  },
  records: {
    title: 'Medical Records',
    description: 'Maintain patient documents and verified clinical records.',
    capabilities: ['Document upload', 'Patient document list', 'Verification workflow', 'Secure downloads'],
    workflow: ['Uploaded', 'Verified', 'Archived'],
  },
  roster: {
    title: 'Duty Roster',
    description: 'Schedule staff shifts and department coverage.',
    capabilities: ['Shift templates', 'Staff scheduling', 'Department coverage', 'Roster publishing'],
    workflow: ['Draft', 'Published', 'Locked'],
  },
  appointments: {
    title: 'Appointments',
    description: 'Schedule and check in patient appointments.',
    capabilities: ['Appointment booking', 'Check-in', 'Consultation link', 'Status tracking'],
    workflow: ['scheduled', 'checked_in', 'in_consultation', 'completed'],
  },
  reports: {
    title: 'Reports',
    description: 'Revenue, patient demographics, appointments and clinical reports.',
    capabilities: ['Revenue summaries', 'Patient demographics', 'Department activity', 'Exportable reports'],
    workflow: ['Select range', 'Generate', 'Export PDF / CSV'],
  },
  notifications: {
    title: 'Notifications',
    description: 'In-app staff notifications with unread counts and routing.',
    capabilities: ['Role-based notifications', 'Unread counter', 'Mark as read', 'Queue alerts'],
    workflow: ['Event raised', 'Delivered to role', 'Acknowledged'],
  },
  activity: {
    title: 'Activity Log',
    description: 'Full audit trail with before/after snapshots for accountability.',
    capabilities: ['Action timeline', 'User attribution', 'Entity snapshots', 'Filter by module'],
    workflow: ['Action recorded', 'Immutable log', 'Review'],
  },
  admin: {
    title: 'Staff & Settings',
    description: 'Manage staff accounts, roles, permissions and system settings.',
    capabilities: ['Staff accounts', 'Role-based access control', 'Permission matrix', 'System settings'],
    workflow: ['Create account', 'Assign role', 'Activate'],
  },
};

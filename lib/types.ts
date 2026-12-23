export type UserRole =
  | 'superadmin'
  | 'admin'
  | 'doctor'
  | 'nurse'
  | 'pharmacist'
  | 'lab_scientist'
  | 'receptionist'
  | 'cashier'
  | 'records_officer';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Paginated<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  doctor: 'Doctor',
  nurse: 'Nurse',
  pharmacist: 'Pharmacist',
  lab_scientist: 'Lab Scientist',
  receptionist: 'Receptionist',
  cashier: 'Cashier',
  records_officer: 'Records Officer',
};

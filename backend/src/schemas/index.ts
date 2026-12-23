import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export const patientSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  middleName: z.string().trim().optional().nullable(),
  gender: z.string().trim().min(1),
  dateOfBirth: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  address: z.string().trim().optional().nullable(),
  bloodGroup: z.string().trim().optional().nullable(),
  genotype: z.string().trim().optional().nullable(),
  allergies: z.string().trim().optional().nullable(),
  medicalHistory: z.string().trim().optional().nullable(),
  nextOfKinName: z.string().trim().optional().nullable(),
  nextOfKinPhone: z.string().trim().optional().nullable(),
  nextOfKinRelation: z.string().trim().optional().nullable(),
});

export const visitSchema = z.object({
  patientId: z.string().min(1),
  visitType: z.string().optional(),
  reason: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const vitalSchema = z.object({
  visitId: z.string().min(1),
  patientId: z.string().min(1),
  temperature: z.string().optional().nullable(),
  bloodPressure: z.string().optional().nullable(),
  pulse: z.string().optional().nullable(),
  respiratoryRate: z.string().optional().nullable(),
  weight: z.string().optional().nullable(),
  height: z.string().optional().nullable(),
  oxygenSaturation: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const encounterSchema = z.object({
  visitId: z.string().min(1),
  patientId: z.string().min(1),
  chiefComplaint: z.string().optional().nullable(),
  symptoms: z.string().optional().nullable(),
  diagnosis: z.string().optional().nullable(),
  treatmentPlan: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const labSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  visitId: z.string().optional().nullable(),
  testName: z.string().min(1),
  priority: z.string().optional().nullable(),
  clinicalNotes: z.string().optional().nullable(),
});

export const medicineSchema = z.object({
  name: z.string().min(1),
  genericName: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),
  stock: z.coerce.number().int().nonnegative().optional(),
  reorderLevel: z.coerce.number().int().nonnegative().optional(),
  unitPrice: z.coerce.number().nonnegative().optional(),
  expiryDate: z.string().optional().nullable(),
});

export const rxSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  visitId: z.string().optional().nullable(),
  medicineId: z.string().optional().nullable(),
  medicineName: z.string().min(1),
  dosage: z.string().optional().nullable(),
  frequency: z.string().optional().nullable(),
  duration: z.string().optional().nullable(),
  quantity: z.coerce.number().int().positive().optional(),
  instructions: z.string().optional().nullable(),
});

export const invoiceSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  visitId: z.string().optional().nullable(),
  description: z.string().min(1),
  totalAmount: z.coerce.number().nonnegative(),
});

export const appointmentSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  doctorId: z.string().optional().nullable(),
  doctorName: z.string().optional().nullable(),
  appointmentDate: z.string().min(1),
  appointmentTime: z.string().optional().nullable(),
  type: z.string().optional(),
  reason: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const admissionSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  visitId: z.string().optional().nullable(),
  ward: z.string().optional().nullable(),
  bed: z.string().optional().nullable(),
  reason: z.string().optional().nullable(),
  diagnosis: z.string().optional().nullable(),
});

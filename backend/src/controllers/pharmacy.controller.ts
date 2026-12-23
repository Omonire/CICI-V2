import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Medicine } from '../entities/Medicine';
import { Prescription } from '../entities/Prescription';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, RX_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listMedicines = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Medicine);
  const [items, total] = await repo.findAndCount({ order: { name: 'ASC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createMedicine = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Medicine);
  const item: any = repo.create({ id: genUuid(), ...req.body });
  await repo.save(item);
  res.status(201).json({ data: item });
});

export const updateMedicine = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Medicine);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Medicine not found');
  Object.assign(item, req.body);
  await repo.save(item);
  res.json({ data: item });
});

export const listPrescriptions = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Prescription);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  if (req.query.patientId) where.patientId = String(req.query.patientId);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createPrescription = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Prescription);
  const item: any = repo.create({ id: genUuid(), ...req.body, status: 'pending', prescribedBy: req.user?.id ?? null });
  await repo.save(item);
  await logActivity({ action: 'prescription.created', userId: req.user?.id ?? null, entityType: 'prescription', entityId: item.id, details: item.medicineName });
  res.status(201).json({ data: item });
});

export const updatePrescriptionStatus = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Prescription);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Prescription not found');
  const status = String(req.body.status);
  assertTransition(RX_TRANSITIONS, item.status, status, 'prescription');
  // dispense decrements stock
  if (status === 'dispensed' && item.medicineId) {
    const medRepo = AppDataSource.getRepository(Medicine);
    const med = await medRepo.findOne({ where: { id: item.medicineId } });
    if (med) { med.stock = Math.max(0, med.stock - (item.quantity || 1)); await medRepo.save(med); }
    item.dispensedBy = req.user?.id ?? null;
  }
  item.status = status as any;
  await repo.save(item);
  await logActivity({ action: 'prescription.status', userId: req.user?.id ?? null, entityType: 'prescription', entityId: item.id, details: status });
  res.json({ data: item });
});

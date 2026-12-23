import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Admission } from '../entities/Admission';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, ADMISSION_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listAdmissions = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Admission);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createAdmission = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Admission);
  const item: any = repo.create({ id: genUuid(), ...req.body, status: 'requested', admittedBy: req.user?.id ?? null });
  await repo.save(item);
  await logActivity({ action: 'admission.requested', userId: req.user?.id ?? null, entityType: 'admission', entityId: item.id, details: item.patientName });
  res.status(201).json({ data: item });
});

export const updateAdmissionStatus = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Admission);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Admission not found');
  const status = String(req.body.status);
  assertTransition(ADMISSION_TRANSITIONS, item.status, status, 'admission');
  item.status = status as any;
  if (status === 'discharged') item.dischargedAt = new Date();
  await repo.save(item);
  res.json({ data: item });
});

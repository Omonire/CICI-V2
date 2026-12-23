import { Request, Response } from 'express';
import { Like } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Patient } from '../entities/Patient';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { logActivity } from '../services/activity-log';

async function nextPatientUid() {
  const repo = AppDataSource.getRepository(Patient);
  const count = await repo.count();
  return `CGMC-${String(count + 1).padStart(6, '0')}`;
}

export const listPatients = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const q = String(req.query.q ?? '').trim();
  const repo = AppDataSource.getRepository(Patient);
  const where = q
    ? [
        { firstName: Like(`%${q}%`) },
        { lastName: Like(`%${q}%`) },
        { patientUid: Like(`%${q}%`) },
        { phone: Like(`%${q}%`) },
      ]
    : {};
  const [items, total] = await repo.findAndCount({ where: where as any, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const getPatient = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Patient);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Patient not found');
  res.json({ data: item });
});

export const createPatient = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Patient);
  const patient: any = repo.create({
    id: genUuid(),
    patientUid: await nextPatientUid(),
    ...req.body,
    email: req.body.email || null,
  });
  await repo.save(patient);
  await logActivity({ action: 'patient.created', userId: req.user?.id ?? null, entityType: 'patient', entityId: patient.id, details: patient.patientUid });
  res.status(201).json({ data: patient });
});

export const updatePatient = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Patient);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Patient not found');
  Object.assign(item, req.body);
  await repo.save(item);
  await logActivity({ action: 'patient.updated', userId: req.user?.id ?? null, entityType: 'patient', entityId: item.id });
  res.json({ data: item });
});

import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Visit } from '../entities/Visit';
import { Patient } from '../entities/Patient';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { VISIT_TRANSITIONS, assertTransition } from '../services/workflow';
import { logActivity } from '../services/activity-log';

async function nextVisitNumber() {
  const repo = AppDataSource.getRepository(Visit);
  const count = await repo.count();
  return `VST-${String(count + 1).padStart(6, '0')}`;
}

export const listVisits = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Visit);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  if (req.query.patientId) where.patientId = String(req.query.patientId);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const getVisit = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Visit);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Visit not found');
  res.json({ data: item });
});

export const createVisit = asyncHandler(async (req: Request, res: Response) => {
  const patient = await AppDataSource.getRepository(Patient).findOne({ where: { id: req.body.patientId } });
  if (!patient) throw AppError.badRequest('Patient not found');
  const repo = AppDataSource.getRepository(Visit);
  const visit: any = repo.create({
    id: genUuid(),
    visitNumber: await nextVisitNumber(),
    patientId: patient.id,
    patientName: `${patient.firstName} ${patient.lastName}`.trim(),
    patientUid: patient.patientUid,
    visitType: req.body.visitType || 'outpatient',
    reason: req.body.reason || null,
    notes: req.body.notes || null,
    status: 'registered',
    createdBy: req.user?.id ?? null,
  });
  await repo.save(visit);
  await logActivity({ action: 'visit.created', userId: req.user?.id ?? null, entityType: 'visit', entityId: visit.id, details: visit.visitNumber });
  res.status(201).json({ data: visit });
});

export const updateVisitStatus = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Visit);
  const visit = await repo.findOne({ where: { id: req.params.id } });
  if (!visit) throw AppError.notFound('Visit not found');
  const status = String(req.body.status);
  assertTransition(VISIT_TRANSITIONS, visit.status, status, 'visit');
  visit.status = status as any;
  if (status === 'completed') visit.completedAt = new Date();
  await repo.save(visit);
  await logActivity({ action: 'visit.status', userId: req.user?.id ?? null, entityType: 'visit', entityId: visit.id, details: status });
  res.json({ data: visit });
});

export const visitQueue = asyncHandler(async (req: Request, res: Response) => {
  const dept = String(req.params.department);
  const map: Record<string, string[]> = {
    records: ['registered'],
    nursing: ['vitals_pending'],
    doctor: ['ready_for_doctor', 'in_consultation'],
  };
  const statuses = map[dept];
  if (!statuses) return res.json({ data: [] });
  const repo = AppDataSource.getRepository(Visit);
  const items = await repo.createQueryBuilder('v').where('v.status IN (:...statuses)', { statuses }).orderBy('v.createdAt', 'ASC').getMany();
  res.json({ data: items });
});

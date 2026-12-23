import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Vital } from '../entities/Vital';
import { Visit } from '../entities/Visit';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, VISIT_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listVitals = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Vital);
  const where: any = {};
  if (req.query.visitId) where.visitId = String(req.query.visitId);
  if (req.query.patientId) where.patientId = String(req.query.patientId);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createVital = asyncHandler(async (req: Request, res: Response) => {
  const visitRepo = AppDataSource.getRepository(Visit);
  const visit = await visitRepo.findOne({ where: { id: req.body.visitId } });
  if (!visit) throw AppError.badRequest('Visit not found');
  const repo = AppDataSource.getRepository(Vital);
  const vital: any = repo.create({ id: genUuid(), ...req.body, recordedBy: req.user?.id ?? null });
  await repo.save(vital);
  // advance visit to vitals_completed / ready_for_doctor
  if (visit.status === 'vitals_pending' || visit.status === 'registered') {
    if (visit.status === 'registered') { visit.status = 'vitals_pending'; }
    assertTransition(VISIT_TRANSITIONS, visit.status, 'vitals_completed', 'visit');
    visit.status = 'vitals_completed';
    await visitRepo.save(visit);
  } else if (visit.status === 'vitals_completed') {
    // keep
  }
  await logActivity({ action: 'vitals.recorded', userId: req.user?.id ?? null, entityType: 'visit', entityId: visit.id });
  res.status(201).json({ data: vital });
});

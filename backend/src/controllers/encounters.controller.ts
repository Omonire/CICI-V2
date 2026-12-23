import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Encounter } from '../entities/Encounter';
import { Visit } from '../entities/Visit';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, VISIT_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listEncounters = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Encounter);
  const where: any = {};
  if (req.query.visitId) where.visitId = String(req.query.visitId);
  if (req.query.patientId) where.patientId = String(req.query.patientId);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createEncounter = asyncHandler(async (req: Request, res: Response) => {
  const visitRepo = AppDataSource.getRepository(Visit);
  const visit = await visitRepo.findOne({ where: { id: req.body.visitId } });
  if (!visit) throw AppError.badRequest('Visit not found');
  const repo = AppDataSource.getRepository(Encounter);
  const enc: any = repo.create({ id: genUuid(), ...req.body, doctorId: req.user?.id ?? null, doctorName: req.user?.name ?? req.user?.email ?? null, status: 'completed' });
  await repo.save(enc);
  // move visit to in_consultation/completed as appropriate
  if (visit.status === 'ready_for_doctor' || visit.status === 'vitals_completed') {
    if (visit.status === 'vitals_completed') { assertTransition(VISIT_TRANSITIONS, visit.status, 'ready_for_doctor', 'visit'); visit.status = 'ready_for_doctor'; }
    assertTransition(VISIT_TRANSITIONS, visit.status, 'in_consultation', 'visit');
    visit.status = 'in_consultation';
  }
  if (visit.status === 'in_consultation') {
    assertTransition(VISIT_TRANSITIONS, visit.status, 'completed', 'visit');
    visit.status = 'completed';
    visit.completedAt = new Date();
  }
  await visitRepo.save(visit);
  await logActivity({ action: 'encounter.created', userId: req.user?.id ?? null, entityType: 'encounter', entityId: enc.id, details: visit.visitNumber });
  res.status(201).json({ data: enc });
});

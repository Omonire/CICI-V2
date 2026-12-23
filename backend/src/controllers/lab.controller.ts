import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { LabRequest } from '../entities/LabRequest';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, LAB_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listLab = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(LabRequest);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createLab = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(LabRequest);
  const item: any = repo.create({ id: genUuid(), ...req.body, status: 'requested', requestedBy: req.user?.id ?? null });
  await repo.save(item);
  await logActivity({ action: 'lab.requested', userId: req.user?.id ?? null, entityType: 'lab_request', entityId: item.id, details: item.testName });
  res.status(201).json({ data: item });
});

export const updateLabStatus = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(LabRequest);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Lab request not found');
  const status = String(req.body.status);
  assertTransition(LAB_TRANSITIONS, item.status, status, 'lab');
  item.status = status as any;
  if (req.body.result !== undefined) item.result = req.body.result;
  if (req.body.resultFlag !== undefined) item.resultFlag = req.body.resultFlag;
  if (status === 'result_ready' || status === 'verified') item.recordedBy = req.user?.id ?? null;
  await repo.save(item);
  await logActivity({ action: 'lab.status', userId: req.user?.id ?? null, entityType: 'lab_request', entityId: item.id, details: status });
  res.json({ data: item });
});

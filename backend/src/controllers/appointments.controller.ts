import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Appointment } from '../entities/Appointment';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, APPOINTMENT_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

export const listAppointments = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Appointment);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  const [items, total] = await repo.findAndCount({ where, order: { appointmentDate: 'DESC', createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createAppointment = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Appointment);
  const item: any = repo.create({ id: genUuid(), ...req.body, status: 'scheduled' });
  await repo.save(item);
  await logActivity({ action: 'appointment.created', userId: req.user?.id ?? null, entityType: 'appointment', entityId: item.id, details: item.patientName });
  res.status(201).json({ data: item });
});

export const updateAppointmentStatus = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Appointment);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Appointment not found');
  const status = String(req.body.status);
  assertTransition(APPOINTMENT_TRANSITIONS, item.status, status, 'appointment');
  item.status = status as any;
  await repo.save(item);
  res.json({ data: item });
});

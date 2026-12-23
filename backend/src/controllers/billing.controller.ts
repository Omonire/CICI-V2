import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Invoice } from '../entities/Invoice';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';
import { getPaging, paged } from '../utils/paging';
import { assertTransition, INVOICE_TRANSITIONS } from '../services/workflow';
import { logActivity } from '../services/activity-log';

async function nextInvoiceNumber() {
  const repo = AppDataSource.getRepository(Invoice);
  const count = await repo.count();
  return `INV-${String(count + 1).padStart(6, '0')}`;
}

export const listInvoices = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(Invoice);
  const where: any = {};
  if (req.query.status) where.status = String(req.query.status);
  if (req.query.patientId) where.patientId = String(req.query.patientId);
  const [items, total] = await repo.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

export const createInvoice = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Invoice);
  const item: any = repo.create({ id: genUuid(), invoiceNumber: await nextInvoiceNumber(), ...req.body, amountPaid: 0, status: 'pending', createdBy: req.user?.id ?? null });
  await repo.save(item);
  await logActivity({ action: 'invoice.created', userId: req.user?.id ?? null, entityType: 'invoice', entityId: item.id, details: item.invoiceNumber });
  res.status(201).json({ data: item });
});

export const payInvoice = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Invoice);
  const item = await repo.findOne({ where: { id: req.params.id } });
  if (!item) throw AppError.notFound('Invoice not found');
  const amount = Number(req.body.amount ?? 0);
  if (!(amount > 0)) throw AppError.badRequest('Amount must be greater than 0');
  const method = String(req.body.paymentMethod || 'cash');
  item.amountPaid = Number(item.amountPaid) + amount;
  item.paymentMethod = method;
  const next = item.amountPaid >= item.totalAmount ? 'paid' : 'partially_paid';
  assertTransition(INVOICE_TRANSITIONS, item.status, next, 'invoice');
  item.status = next as any;
  await repo.save(item);
  await logActivity({ action: 'invoice.payment', userId: req.user?.id ?? null, entityType: 'invoice', entityId: item.id, details: `${method} ${amount}` });
  res.json({ data: item });
});

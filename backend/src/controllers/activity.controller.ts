import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { ActivityLog } from '../entities/ActivityLog';
import { asyncHandler } from '../utils/errors';
import { getPaging, paged } from '../utils/paging';

export const listActivity = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip, take } = getPaging(req.query);
  const repo = AppDataSource.getRepository(ActivityLog);
  const [items, total] = await repo.findAndCount({ order: { createdAt: 'DESC' }, skip, take });
  res.json(paged(items, total, page, pageSize));
});

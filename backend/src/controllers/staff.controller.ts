import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { asyncHandler, AppError } from '../utils/errors';
import { genUuid } from '../utils/ids';

export const listStaff = asyncHandler(async (_req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(User);
  const items = await repo.find({ order: { createdAt: 'DESC' } });
  res.json({ data: items.map(u => u.toSafeJSON()) });
});

export const createStaff = asyncHandler(async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(User);
  const email = String(req.body.email || '').trim().toLowerCase();
  const exists = await repo.findOne({ where: { email } });
  if (exists) throw AppError.conflict('A user with this email already exists');
  const user: any = repo.create({
    id: genUuid(),
    email,
    name: req.body.name || null,
    role: req.body.role || 'receptionist',
    status: 'active',
    password: await bcrypt.hash(String(req.body.password || 'ChangeMe123!'), 10),
  });
  await repo.save(user);
  res.status(201).json({ data: user.toSafeJSON() });
});

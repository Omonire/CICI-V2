import { Router } from 'express';
import { listStaff, createStaff } from '../controllers/staff.controller';
import { requireRole } from '../middleware/role';
const r = Router();
r.get('/', requireRole('superadmin','admin'), listStaff);
r.post('/', requireRole('superadmin','admin'), createStaff);
export default r;

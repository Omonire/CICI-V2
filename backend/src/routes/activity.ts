import { Router } from 'express';
import { listActivity } from '../controllers/activity.controller';
import { requireRole } from '../middleware/role';
import { MANAGEMENT } from '../config/roles';
const r = Router();
r.get('/', requireRole(...MANAGEMENT), listActivity);
export default r;

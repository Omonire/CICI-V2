import { Router } from 'express';
import { overview } from '../controllers/dashboard.controller';
import { requireRole } from '../middleware/role';
import { ALL_ROLES } from '../config/roles';

const router = Router();
router.get('/overview', requireRole(...ALL_ROLES), overview);

export default router;

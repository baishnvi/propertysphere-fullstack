import { Router } from 'express';
import * as uc from '../controllers/unitController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
r.get('/', uc.listUnits);
r.get('/:id', uc.getUnit);
r.put('/:id', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), uc.updateUnit);
r.delete('/:id', authenticate, requireRole('ADMIN', 'OWNER'), uc.deleteUnit);
export default r;
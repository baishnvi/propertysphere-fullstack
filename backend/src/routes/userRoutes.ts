import { Router } from 'express';
import * as uc from '../controllers/userController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
r.get('/', authenticate, requireRole('ADMIN'), uc.listUsers);
r.get('/:id', authenticate, uc.getUser);
r.put('/:id', authenticate, requireRole('ADMIN'), uc.updateUser);
r.delete('/:id', authenticate, requireRole('ADMIN'), uc.deleteUser);
export default r;
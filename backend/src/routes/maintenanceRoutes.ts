import { Router } from 'express';
import * as mc from '../controllers/maintenanceController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.get('/', authenticate, mc.listMaintenance);
r.post('/', authenticate, mc.createMaintenance);
r.put('/:id', authenticate, mc.updateMaintenance);
export default r;
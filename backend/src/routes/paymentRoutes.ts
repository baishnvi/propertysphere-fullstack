import { Router } from 'express';
import * as pc from '../controllers/paymentController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
r.get('/', authenticate, pc.listPayments);
r.post('/', authenticate, pc.createPayment);
r.put('/:id', authenticate, pc.updatePayment);
r.post('/deposits', authenticate, pc.createDeposit);
r.post('/deposits/:id/refund', authenticate, requireRole('ADMIN', 'OWNER'), pc.refundDeposit);
export default r;
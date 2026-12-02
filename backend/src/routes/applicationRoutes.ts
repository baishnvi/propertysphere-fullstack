import { Router } from 'express';
import * as ac from '../controllers/applicationController';
import * as lsc from '../controllers/leaseController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
// leases (specific routes first)
r.get('/leases', lsc.listLeases);
r.get('/leases/:id', lsc.getLease);
r.post('/leases', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lsc.createLease);
r.post('/leases/:id/activate', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lsc.activateLease);
r.post('/leases/:id/terminate', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lsc.terminateLease);
r.post('/leases/:id/renew', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lsc.renewLease);

r.get('/', ac.listApplications);
r.put('/:id', authenticate, ac.updateApplication);

export default r;
import { Router } from 'express';
import * as lc from '../controllers/listingController';
import * as ic from '../controllers/inquiryController';
import * as ac from '../controllers/applicationController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
r.get('/', lc.listListings);
r.get('/:id', lc.getListing);
r.put('/:id', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lc.updateListing);
r.delete('/:id', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lc.deleteListing);

r.get('/:listingId/inquiries', authenticate, ic.listInquiries);
r.post('/:listingId/inquiries', ic.createInquiry);
r.put('/inquiries/:id', authenticate, ic.updateInquiry);
r.post('/inquiries/:id/visit', authenticate, ic.scheduleVisit);

r.get('/:listingId/applications', authenticate, (req, _res, next) => { (req.query as any).listingId = req.params.listingId; next(); }, ac.listApplications);
r.post('/:listingId/applications', authenticate, ac.createApplication);

export default r;
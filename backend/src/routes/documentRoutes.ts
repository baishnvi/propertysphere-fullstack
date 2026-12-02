import { Router } from 'express';
import * as dc from '../controllers/documentController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.get('/', authenticate, dc.listDocuments);
r.post('/', authenticate, dc.createDocument);
r.delete('/:id', authenticate, dc.deleteDocument);

// notifications
r.get('/notifications', authenticate, dc.listNotifications);
r.put('/notifications/:id/read', authenticate, dc.markNotificationRead);
export default r;
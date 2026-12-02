import { Router } from 'express';
import * as pc from '../controllers/propertyController';
import * as uc from '../controllers/unitController';
import * as lc from '../controllers/listingController';
import { authenticate, requireRole } from '../middleware/auth';

const r = Router();
r.get('/', pc.listProperties);
r.get('/:id', pc.getProperty);
r.post('/', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), pc.createProperty);
r.put('/:id', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), pc.updateProperty);
r.delete('/:id', authenticate, requireRole('ADMIN', 'OWNER'), pc.deleteProperty);

// units
r.get('/:propertyId/units', uc.listUnits);
r.post('/:propertyId/units', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), uc.createUnit);

// listings under unit
r.get('/units/:unitId/listings', lc.listListings);
r.post('/units/:unitId/listings', authenticate, requireRole('ADMIN', 'OWNER', 'BROKER'), lc.createListing);

export default r;
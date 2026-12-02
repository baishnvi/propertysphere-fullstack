import { Router } from 'express';
import * as c from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.post('/register', c.register);
r.post('/login', c.login);
r.post('/refresh', c.refresh);
r.post('/logout', authenticate, c.logout);
r.get('/me', authenticate, c.me);
export default r;
import request from 'supertest';
import { app } from '../src/app';

describe('Auth', () => {
  const email = `test_${Date.now()}@example.com`;
  it('registers a user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email, password: 'Password123!', firstName: 'Test', lastName: 'User', role: 'TENANT',
    });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
  });
  it('rejects duplicate registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email, password: 'Password123!', firstName: 'Test', lastName: 'User', role: 'TENANT',
    });
    expect(res.status).toBe(409);
  });
  it('logs in', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'Password123!' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });
  it('rejects bad password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong' });
    expect(res.status).toBe(401);
  });
});
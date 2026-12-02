import request from 'supertest';
import { app } from '../src/app';

describe('Properties', () => {
  let token: string;
  beforeAll(async () => {
    const email = `owner_${Date.now()}@example.com`;
    const res = await request(app).post('/api/auth/register').send({ email, password: 'Password123!', firstName: 'O', lastName: 'W', role: 'OWNER' });
    token = res.body.accessToken;
  });

  it('creates a property', async () => {
    const res = await request(app).post('/api/properties').set('Authorization', `Bearer ${token}`).send({
      name: 'Test Prop', type: 'APARTMENT', address: '1 St', city: 'Bengaluru', state: 'KA',
    });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Test Prop');
  });

  it('lists properties', async () => {
    const res = await request(app).get('/api/properties');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('rejects unauthenticated create', async () => {
    const res = await request(app).post('/api/properties').send({ name: 'X', type: 'APARTMENT', address: 'a', city: 'c', state: 's' });
    expect(res.status).toBe(401);
  });
});

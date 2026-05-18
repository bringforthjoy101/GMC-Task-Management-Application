process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const { startTestDB, stopTestDB, clearTestDB } = require('./setup');

beforeAll(startTestDB);
afterAll(stopTestDB);
afterEach(clearTestDB);

describe('Auth', () => {
  test('signup creates user, sets cookie, returns public user', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Ada', email: 'ada@example.com', password: 'secret1' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
    expect(res.body.user.id).toBeTruthy();
    expect(res.headers['set-cookie'].join(';')).toMatch(/token=/);
  });

  test('signup rejects invalid input', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: '', email: 'no', password: 'x' });
    expect(res.status).toBe(400);
  });

  test('signup rejects duplicate email', async () => {
    const payload = { name: 'A', email: 'dup@example.com', password: 'secret1' };
    await request(app).post('/api/auth/signup').send(payload);
    const res = await request(app).post('/api/auth/signup').send(payload);
    expect(res.status).toBe(409);
  });

  test('login works with valid creds, fails with wrong password', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({ name: 'B', email: 'b@example.com', password: 'secret1' });

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'b@example.com', password: 'secret1' });
    expect(ok.status).toBe(200);
    expect(ok.headers['set-cookie'].join(';')).toMatch(/token=/);

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'b@example.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  test('me requires auth and returns current user', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const agent = request.agent(app);
    await agent
      .post('/api/auth/signup')
      .send({ name: 'C', email: 'c@example.com', password: 'secret1' });
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('c@example.com');
  });

  test('logout clears cookie', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/auth/signup')
      .send({ name: 'D', email: 'd@example.com', password: 'secret1' });
    const out = await agent.post('/api/auth/logout');
    expect(out.status).toBe(200);
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
  });
});

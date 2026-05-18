process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const { startTestDB, stopTestDB, clearTestDB } = require('./setup');

beforeAll(startTestDB);
afterAll(stopTestDB);
afterEach(clearTestDB);

async function signupAgent(email) {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/signup')
    .send({ name: email.split('@')[0], email, password: 'secret1' });
  return { agent, user: res.body.user };
}

describe('Tasks', () => {
  test('list requires auth', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('create + list returns own tasks only', async () => {
    const { agent: a1 } = await signupAgent('a@example.com');
    const { agent: a2 } = await signupAgent('b@example.com');

    await a1.post('/api/tasks').send({ title: 'A1 task' });
    await a2.post('/api/tasks').send({ title: 'B1 task' });

    const l1 = await a1.get('/api/tasks');
    expect(l1.status).toBe(200);
    expect(l1.body.items).toHaveLength(1);
    expect(l1.body.items[0].title).toBe('A1 task');

    const l2 = await a2.get('/api/tasks');
    expect(l2.body.items).toHaveLength(1);
    expect(l2.body.items[0].title).toBe('B1 task');
  });

  test('user cannot read, update, or delete another user\'s task', async () => {
    const { agent: owner } = await signupAgent('owner@example.com');
    const { agent: other } = await signupAgent('other@example.com');

    const created = await owner.post('/api/tasks').send({ title: 'mine' });
    const id = created.body._id;

    const get = await other.get(`/api/tasks/${id}`);
    expect(get.status).toBe(404);

    const patch = await other.patch(`/api/tasks/${id}`).send({ title: 'hacked' });
    expect(patch.status).toBe(404);

    const del = await other.delete(`/api/tasks/${id}`);
    expect(del.status).toBe(404);
  });

  test('update changes fields; delete removes task', async () => {
    const { agent } = await signupAgent('e@example.com');
    const created = await agent
      .post('/api/tasks')
      .send({ title: 'orig', priority: 'low' });
    const id = created.body._id;

    const patched = await agent
      .patch(`/api/tasks/${id}`)
      .send({ title: 'new', status: 'completed', priority: 'high' });
    expect(patched.status).toBe(200);
    expect(patched.body.title).toBe('new');
    expect(patched.body.status).toBe('completed');
    expect(patched.body.priority).toBe('high');

    const del = await agent.delete(`/api/tasks/${id}`);
    expect(del.status).toBe(200);

    const after = await agent.get('/api/tasks');
    expect(after.body.items).toHaveLength(0);
  });

  test('filter by status, search by q, sort by deadline & priority', async () => {
    const { agent } = await signupAgent('f@example.com');
    const t1 = await agent.post('/api/tasks').send({
      title: 'Buy milk',
      status: 'todo',
      priority: 'low',
      deadline: '2030-01-01T00:00:00.000Z',
    });
    const t2 = await agent.post('/api/tasks').send({
      title: 'Write report',
      status: 'completed',
      priority: 'high',
      deadline: '2025-01-01T00:00:00.000Z',
    });
    const t3 = await agent.post('/api/tasks').send({
      title: 'Email boss',
      description: 'about milk delivery',
      status: 'in-progress',
      priority: 'medium',
      deadline: '2027-01-01T00:00:00.000Z',
    });
    expect(t1.status).toBe(201);
    expect(t2.status).toBe(201);
    expect(t3.status).toBe(201);

    const completed = await agent.get('/api/tasks?status=completed');
    expect(completed.body.items.map((x) => x.title)).toEqual(['Write report']);

    const search = await agent.get('/api/tasks?q=milk');
    expect(search.body.items.map((x) => x.title).sort()).toEqual(['Buy milk', 'Email boss']);

    const byDeadlineAsc = await agent.get('/api/tasks?sortBy=deadline&order=asc');
    expect(byDeadlineAsc.body.items.map((x) => x.title)).toEqual([
      'Write report',
      'Email boss',
      'Buy milk',
    ]);

    const byPriorityDesc = await agent.get('/api/tasks?sortBy=priority&order=desc');
    expect(byPriorityDesc.body.items.map((x) => x.title)).toEqual([
      'Write report',
      'Email boss',
      'Buy milk',
    ]);
  });

  test('pagination returns correct totals', async () => {
    const { agent } = await signupAgent('p@example.com');
    for (let i = 0; i < 5; i++) {
      await agent.post('/api/tasks').send({ title: `Task ${i}` });
    }
    const page1 = await agent.get('/api/tasks?page=1&limit=2');
    expect(page1.body.items).toHaveLength(2);
    expect(page1.body.total).toBe(5);
    expect(page1.body.totalPages).toBe(3);

    const page3 = await agent.get('/api/tasks?page=3&limit=2');
    expect(page3.body.items).toHaveLength(1);
  });

  test('subtasks persist on create and update', async () => {
    const { agent } = await signupAgent('s@example.com');
    const created = await agent.post('/api/tasks').send({
      title: 'Has subs',
      subtasks: [{ title: 'one' }, { title: 'two', done: true }],
    });
    expect(created.body.subtasks).toHaveLength(2);
    expect(created.body.subtasks[1].done).toBe(true);

    const updated = await agent.patch(`/api/tasks/${created.body._id}`).send({
      subtasks: [{ title: 'only one', done: false }],
    });
    expect(updated.body.subtasks).toHaveLength(1);
    expect(updated.body.subtasks[0].title).toBe('only one');
  });
});

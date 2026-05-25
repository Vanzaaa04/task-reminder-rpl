/**
 * tests/api.test.js
 * Integration tests for the Task Reminder REST API using supertest.
 */

const request = require('supertest');
const { createApp } = require('../src/server');
const { _resetStore } = require('../src/taskService');

let app;

beforeAll(() => {
  app = createApp();
});

beforeEach(() => {
  _resetStore();
});

// ─── Health & Root ────────────────────────────────────────────────────────────

describe('GET /health', () => {
  test('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('task-reminder-rpl');
  });
});

describe('GET /', () => {
  test('returns API info', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('Task Reminder');
  });
});

describe('404 handler', () => {
  test('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ─── POST /tasks ──────────────────────────────────────────────────────────────

describe('POST /tasks', () => {
  test('creates a task and returns 201', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Learn GitHub Actions' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Learn GitHub Actions');
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.id).toBeDefined();
  });

  test('creates a task with dueDate', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Submit Assignment', dueDate: '2026-06-01' });

    expect(res.status).toBe(201);
    expect(res.body.data.dueDate).toBe('2026-06-01');
  });

  test('returns 400 when title is missing', async () => {
    const res = await request(app).post('/tasks').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBeDefined();
  });

  test('returns 400 for empty title', async () => {
    const res = await request(app).post('/tasks').send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('returns 400 for invalid dueDate', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Bad Date', dueDate: 'not-a-date' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── GET /tasks ───────────────────────────────────────────────────────────────

describe('GET /tasks', () => {
  test('returns empty list initially', async () => {
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.count).toBe(0);
  });

  test('returns all tasks', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2' });

    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test('filters by status=pending', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'P1' });
    const id = createRes.body.data.id;
    await request(app).post('/tasks').send({ title: 'P2' });
    await request(app).patch(`/tasks/${id}/complete`);

    const res = await request(app).get('/tasks?status=pending');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].status).toBe('pending');
  });

  test('filters by status=done', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Done Task' });
    const id = createRes.body.data.id;
    await request(app).patch(`/tasks/${id}/complete`);

    const res = await request(app).get('/tasks?status=done');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  test('returns 400 for invalid status filter', async () => {
    const res = await request(app).get('/tasks?status=invalid');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── GET /tasks/stats ─────────────────────────────────────────────────────────

describe('GET /tasks/stats', () => {
  test('returns zero stats initially', async () => {
    const res = await request(app).get('/tasks/stats');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ total: 0, pending: 0, done: 0 });
  });

  test('returns correct stats after operations', async () => {
    const r1 = await request(app).post('/tasks').send({ title: 'T1' });
    await request(app).post('/tasks').send({ title: 'T2' });
    await request(app).patch(`/tasks/${r1.body.data.id}/complete`);

    const res = await request(app).get('/tasks/stats');
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.done).toBe(1);
    expect(res.body.data.pending).toBe(1);
  });
});

// ─── GET /tasks/:id ───────────────────────────────────────────────────────────

describe('GET /tasks/:id', () => {
  test('returns a task by ID', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Find Me' });
    const id = createRes.body.data.id;

    const res = await request(app).get(`/tasks/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  test('returns 404 for non-existent ID', async () => {
    const res = await request(app).get('/tasks/nonexistent-id');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ─── PATCH /tasks/:id ─────────────────────────────────────────────────────────

describe('PATCH /tasks/:id', () => {
  let taskId;
  beforeEach(async () => {
    const res = await request(app).post('/tasks').send({ title: 'Original' });
    taskId = res.body.data.id;
  });

  test('updates task title', async () => {
    const res = await request(app)
      .patch(`/tasks/${taskId}`)
      .send({ title: 'Updated Title' });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated Title');
  });

  test('returns 404 for non-existent task', async () => {
    const res = await request(app)
      .patch('/tasks/nonexistent')
      .send({ title: 'X' });
    expect(res.status).toBe(404);
  });

  test('returns 400 for invalid update data', async () => {
    const res = await request(app)
      .patch(`/tasks/${taskId}`)
      .send({ title: '' });
    expect(res.status).toBe(400);
  });
});

// ─── PATCH /tasks/:id/complete ────────────────────────────────────────────────

describe('PATCH /tasks/:id/complete', () => {
  let taskId;
  beforeEach(async () => {
    const res = await request(app).post('/tasks').send({ title: 'Complete Me' });
    taskId = res.body.data.id;
  });

  test('marks task as done', async () => {
    const res = await request(app).patch(`/tasks/${taskId}/complete`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('done');
  });

  test('returns 400 when already completed', async () => {
    await request(app).patch(`/tasks/${taskId}/complete`);
    const res = await request(app).patch(`/tasks/${taskId}/complete`);
    expect(res.status).toBe(400);
  });

  test('returns 404 for non-existent task', async () => {
    const res = await request(app).patch('/tasks/nonexistent/complete');
    expect(res.status).toBe(404);
  });
});

// ─── DELETE /tasks/:id ────────────────────────────────────────────────────────

describe('DELETE /tasks/:id', () => {
  let taskId;
  beforeEach(async () => {
    const res = await request(app).post('/tasks').send({ title: 'Delete Me' });
    taskId = res.body.data.id;
  });

  test('deletes an existing task', async () => {
    const res = await request(app).delete(`/tasks/${taskId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('task no longer exists after deletion', async () => {
    await request(app).delete(`/tasks/${taskId}`);
    const res = await request(app).get(`/tasks/${taskId}`);
    expect(res.status).toBe(404);
  });

  test('returns 404 for non-existent task', async () => {
    const res = await request(app).delete('/tasks/nonexistent');
    expect(res.status).toBe(404);
  });
});

import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

function buildTestApp() {
  return createApp({
    config: {
      port: 0,
      appEnv: 'test',
      appVersion: '1.2.3-test',
      gitSha: 'abc1234',
    },
  });
}

describe('Health & version endpoints', () => {
  it('GET /health returns service metadata and ok status', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.version).toBe('1.2.3-test');
    expect(res.body.commit).toBe('abc1234');
    expect(res.body.environment).toBe('test');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  it('GET /api/version returns build metadata', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/version');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      service: 'sprout-up-cicd-demo',
      version: '1.2.3-test',
      commit: 'abc1234',
      environment: 'test',
    });
  });
});

describe('Courses API', () => {
  it('GET /api/courses returns seeded courses', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/courses');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(5);
    expect(Array.isArray(res.body.courses)).toBe(true);
  });

  it('GET /api/courses filters by level, track, and query', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/courses?level=intermediate&track=Backend&q=vitest');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.courses[0].id).toBe('ts-backend-testing');
  });

  it('GET /api/courses/:id returns 404 for unknown course', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/courses/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Course not found.');
  });

  it('POST /api/courses creates a course and rejects duplicates cleanly with unique slug', async () => {
    const app = buildTestApp();
    const payload = {
      title: 'System Design Starter',
      track: 'Architecture',
      level: 'intermediate',
      durationHours: 4,
      summary: 'Learn load balancers, caching, queues, and clean trade-offs.',
    };

    const first = await request(app).post('/api/courses').send(payload);
    expect(first.status).toBe(201);
    expect(first.body.course.id).toBe('system-design-starter');

    const second = await request(app).post('/api/courses').send(payload);
    expect(second.status).toBe(201);
    expect(second.body.course.id).toBe('system-design-starter-2');
  });

  it('POST /api/courses returns 400 on invalid payload', async () => {
    const app = buildTestApp();
    const res = await request(app).post('/api/courses').send({ title: 'A' });

    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
    expect(res.body.error).toContain('/api/unknown');
  });
});

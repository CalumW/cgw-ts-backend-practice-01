import request from 'supertest';
import { createApp } from '../src/app';
import { resetStore } from '../src/data/store';

const API_KEY = 'dev-local-key';
const app = createApp();

beforeEach(() => {
  resetStore();
});

describe('GET /tools', () => {
  it('returns all tools', async () => {
    const res = await request(app).get('/tools');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(11);
  });

  it('filters by category', async () => {
    const res = await request(app).get('/tools?category=garden');

    expect(res.status).toBe(200);
    expect(res.body.map((t: { name: string }) => t.name).sort()).toEqual(['Hedge Trimmer', 'Wheelbarrow']);
  });
});

describe('GET /tools/:id', () => {
  it('returns a single tool', async () => {
    const res = await request(app).get('/tools/1');

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Cordless Drill');
  });

  it('returns 404 for an unknown tool', async () => {
    const res = await request(app).get('/tools/999');

    expect(res.status).toBe(404);
  });
});

describe('POST /tools', () => {
  const validBody = { name: 'Angle Grinder', category: 'Power', condition: 'good' };

  it('rejects requests without an API key', async () => {
    const res = await request(app).post('/tools').send(validBody);

    expect(res.status).toBe(401);
  });

  it('creates a tool', async () => {
    const res = await request(app).post('/tools').set('x-api-key', API_KEY).send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Angle Grinder', category: 'power', available: true });
  });

  it('rejects an invalid condition', async () => {
    const res = await request(app)
      .post('/tools')
      .set('x-api-key', API_KEY)
      .send({ ...validBody, condition: 'shiny' });

    expect(res.status).toBe(400);
  });
});

describe('GET /tools pagination', () => {
  it('still returns a plain array when no pagination parameters are given', async () => {
    const res = await request(app).get('/tools');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(11);
  });

  it('returns the requested page with the total', async () => {
    const res = await request(app).get('/tools?page=1&pageSize=5');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(5);
    expect(res.body).toMatchObject({ total: 11, page: 1, pageSize: 5, totalPages: 3 });
  });

  it('returns the remainder on the last page', async () => {
    const res = await request(app).get('/tools?page=3&pageSize=5');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
  });

  it('returns an empty page beyond the last page', async () => {
    const res = await request(app).get('/tools?page=99&pageSize=5');

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(11);
  });

  it('counts only the matching tools when combined with a category', async () => {
    const res = await request(app).get('/tools?category=power&page=1&pageSize=2');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
    expect(res.body).toMatchObject({ total: 3, totalPages: 2 });
  });

  it('uses defaults when only page is given', async () => {
    const res = await request(app).get('/tools?page=2');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 2, pageSize: 10, total: 11 });
    expect(res.body.items).toHaveLength(1);
  });

  it('rejects invalid values', async () => {
    for (const query of ['page=0', 'page=abc', 'pageSize=0', 'pageSize=-3']) {
      const res = await request(app).get(`/tools?${query}`);
      expect(res.status).toBe(400);
    }
  });
});
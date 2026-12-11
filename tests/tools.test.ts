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

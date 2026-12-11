import request from 'supertest';
import { createApp } from '../src/app';
import { resetStore } from '../src/data/store';

const API_KEY = 'dev-local-key';
const app = createApp();

beforeEach(() => {
  resetStore();
});

describe('POST /loans', () => {
  it('rejects requests without an API key', async () => {
    const res = await request(app).post('/loans').send({ toolId: 9, memberId: 1 });

    expect(res.status).toBe(401);
  });

  it('lends an available tool and marks it unavailable', async () => {
    const res = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 9, memberId: 1 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ toolId: 9, memberId: 1, returnedAt: null });

    const tool = await request(app).get('/tools/9');
    expect(tool.body.available).toBe(false);
  });

  it('refuses a tool that is already out', async () => {
    const res = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 1, memberId: 1 });

    expect(res.status).toBe(409);
  });

  it('returns 404 for an unknown tool', async () => {
    const res = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 999, memberId: 1 });

    expect(res.status).toBe(404);
  });

  it('rejects an invalid body', async () => {
    const res = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 'nine', memberId: 1 });

    expect(res.status).toBe(400);
  });
});

describe('POST /loans/:id/return', () => {
  it('marks the loan as returned', async () => {
    const res = await request(app).post('/loans/1/return').set('x-api-key', API_KEY);

    expect(res.status).toBe(200);
    expect(res.body.returnedAt).not.toBeNull();
  });

  it('refuses to return a loan twice', async () => {
    await request(app).post('/loans/1/return').set('x-api-key', API_KEY);
    const res = await request(app).post('/loans/1/return').set('x-api-key', API_KEY);

    expect(res.status).toBe(409);
  });
});

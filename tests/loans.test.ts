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

  it('makes the tool available again', async () => {
    const loanRequest = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 9, memberId: 1 });

    expect(loanRequest.status).toBe(201);
    expect(loanRequest.body).toMatchObject({ toolId: 9, memberId: 1, returnedAt: null });

    let tool = await request(app).get('/tools/9');
    expect(tool.body.available).toBe(false);

    const returnRequest = await request(app).post(`/loans/${loanRequest.body.id}/return`).set('x-api-key', API_KEY);
    expect(returnRequest.status).toBe(200);
    expect(returnRequest.body.returnedAt).not.toBeNull();
    tool = await request(app).get('/tools/9');
    expect(tool.body.available).toBe(true);

    const secondLoanRequest = await request(app).post('/loans').set('x-api-key', API_KEY).send({ toolId: 9, memberId: 1 });
    expect(secondLoanRequest.status).toBe(201);
  });
});

describe('GET /loans/overdue', () => {
  it('returns all overdue loans, most overdue first', async () => {
    const res = await request(app).get('/loans/overdue');

    expect(res.status).toBe(200);
    expect(res.body.map((l: { loanId: number }) => l.loanId)).toEqual([8, 1, 3]);
    expect(res.body[0]).toMatchObject({
      loanId: 8,
      toolName: 'Tile Cutter',
      memberName: 'Elena Rossi',
      memberEmail: 'elena.rossi@example.com',
    });
  });

  it('returns overdue loans for a specific member', async () => {
    const res = await request(app).get('/loans/overdue?memberId=2');

    expect(res.status).toBe(200);
    expect(res.body.map((l: { loanId: number }) => l.loanId)).toEqual([1]);
    expect(res.body[0]).toMatchObject({
      loanId: 1,
      toolName: "Cordless Drill",
      memberName: "Tom Okafor",
      memberEmail: "tom.okafor@example.com",
    });
    expect(new Date(res.body[0].dueAt).getTime()).toBeLessThan(Date.now());
  });

  it('returns an empty list for a member with no overdue loans', async () => {
    const res = await request(app).get('/loans/overdue?memberId=1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns an empty list for a member that does not exist', async () => {
    const res = await request(app).get('/loans/overdue?memberId=999');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('rejects an invalid memberId', async () => {
    const res = await request(app).get('/loans/overdue?memberId=abc');

    expect(res.status).toBe(400);
  });
});
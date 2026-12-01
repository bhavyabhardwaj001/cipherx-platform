import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

describe('Production Frontend-Backend Integration', () => {
  it('serves client index.html for root path GET /', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain('<!doctype html>');
    expect(response.text).toContain('CIPHER X // Flight VX1998');
  });

  it('serves client index.html for unknown non-API routes (SPA fallback)', async () => {
    const response = await request(app).get('/unknown-client-route');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain('<!doctype html>');
  });

  it('preserves JSON 404 for unknown /api/* routes even with static serving active', async () => {
    const response = await request(app).get('/api/v1/nonexistent-feature');

    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Cannot GET /api/v1/nonexistent-feature',
      },
    });
  });

  it('serves /api/v1/health successfully while static serving is active', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('healthy');
  });
});

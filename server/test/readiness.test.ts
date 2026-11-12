import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../src/app.js';

describe('Database Readiness Endpoint (GET /api/v1/health/ready)', () => {
  const originalReadyState = Object.getOwnPropertyDescriptor(
    mongoose.connection,
    'readyState'
  );

  afterEach(() => {
    if (originalReadyState) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyState);
    }
  });

  it('returns HTTP 503 when MongoDB is disconnected or unavailable', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      value: 0,
      configurable: true,
      writable: true,
    });

    const response = await request(app).get('/api/v1/health/ready');

    expect(response.status).toBe(503);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Database is unavailable',
        details: {
          database: 'disconnected',
        },
      },
    });
  });

  it('returns HTTP 200 when MongoDB is connected', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      value: 1,
      configurable: true,
      writable: true,
    });

    const response = await request(app).get('/api/v1/health/ready');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        status: 'ready',
        database: 'connected',
      },
    });
    expect(typeof response.body.data.timestamp).toBe('string');
  });

  it('preserves process health endpoint GET /api/v1/health returning 200', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('healthy');
  });
});

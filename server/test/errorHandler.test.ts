import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { errorHandler, type AppError } from '../src/middleware/errorHandler.js';

describe('Centralised Error Handler', () => {
  it('handles custom AppError with specified status code and code', async () => {
    const testApp = express();

    testApp.get('/api/v1/test-custom-error', (_req, _res, next) => {
      const customErr: AppError = new Error('Custom validation failure');
      customErr.statusCode = 422;
      customErr.code = 'VALIDATION_FAILED';
      next(customErr);
    });

    testApp.use(errorHandler);

    const response = await request(testApp).get('/api/v1/test-custom-error');

    expect(response.status).toBe(422);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Custom validation failure',
      },
    });
  });

  it('handles generic unhandled errors as 500 INTERNAL_SERVER_ERROR', async () => {
    const testApp = express();

    testApp.get('/api/v1/test-crash', () => {
      throw new Error('Database connection broke unexpectedly');
    });

    testApp.use(errorHandler);

    const response = await request(testApp).get('/api/v1/test-crash');

    expect(response.status).toBe(500);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Database connection broke unexpectedly',
      },
    });
  });
});

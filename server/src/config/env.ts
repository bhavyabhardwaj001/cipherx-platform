import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory first, then root/cwd
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const envSchema = z.object({
  PORT: z
    .string()
    .default('5000')
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0 && val <= 65535, {
      message: 'PORT must be a valid port number (1-65535)',
    }),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  CLIENT_DIST_PATH: z.string().optional(),
  MONGODB_URI: z
    .string()
    .default(
      process.env.NODE_ENV === 'test'
        ? 'mongodb://127.0.0.1:27017/cipherx_test'
        : ''
    )
    .refine(
      (uri) => uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'),
      {
        message:
          'MONGODB_URI must be a valid MongoDB connection string starting with mongodb:// or mongodb+srv://',
      }
    ),
  SESSION_SECRET: z
    .string()
    .default(
      process.env.NODE_ENV === 'test'
        ? 'cipherx-test-session-secret-must-be-at-least-32-chars-long'
        : 'cipherx-development-session-secret-key-32-chars-min'
    ),
  SESSION_TTL_HOURS: z
    .string()
    .default('12')
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0, {
      message: 'SESSION_TTL_HOURS must be a positive integer',
    }),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:', parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;

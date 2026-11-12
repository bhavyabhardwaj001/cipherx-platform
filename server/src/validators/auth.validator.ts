import { z } from 'zod';

export const teamLoginSchema = z.object({
  teamCode: z
    .string({ required_error: 'Team code is required' })
    .trim()
    .min(2, 'Team code must be at least 2 characters')
    .max(30, 'Team code cannot exceed 30 characters'),
  pin: z
    .string({ required_error: 'PIN is required' })
    .trim()
    .min(4, 'PIN must be at least 4 digits/characters')
    .max(10, 'PIN cannot exceed 10 characters'),
});

export const staffLoginSchema = z.object({
  identifier: z
    .string({ required_error: 'Username or email is required' })
    .trim()
    .min(3, 'Identifier must be at least 3 characters')
    .max(100, 'Identifier cannot exceed 100 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password cannot exceed 100 characters'),
});

export type TeamLoginInput = z.infer<typeof teamLoginSchema>;
export type StaffLoginInput = z.infer<typeof staffLoginSchema>;

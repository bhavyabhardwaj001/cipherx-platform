import { z } from 'zod';

export const createTeamSchema = z.object({
  teamCode: z
    .string({ required_error: 'Team code is required' })
    .trim()
    .min(2, 'Team code must be at least 2 characters')
    .max(30, 'Team code cannot exceed 30 characters'),
  teamName: z
    .string({ required_error: 'Team name is required' })
    .trim()
    .min(2, 'Team name must be at least 2 characters')
    .max(100, 'Team name cannot exceed 100 characters'),
  pin: z
    .string({ required_error: 'PIN is required' })
    .trim()
    .min(4, 'PIN must be at least 4 digits/characters')
    .max(10, 'PIN cannot exceed 10 characters'),
  routeGroup: z.enum(['A', 'B', 'C', 'D', 'E', 'F']).nullable().optional(),
});

export const updateTeamSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(2, 'Team name must be at least 2 characters')
    .max(100, 'Team name cannot exceed 100 characters')
    .optional(),
  pin: z
    .string()
    .trim()
    .min(4, 'PIN must be at least 4 digits/characters')
    .max(10, 'PIN cannot exceed 10 characters')
    .optional(),
  status: z.enum(['active', 'disabled']).optional(),
  routeGroup: z.enum(['A', 'B', 'C', 'D', 'E', 'F']).nullable().optional(),
});

export const createStaffSchema = z.object({
  username: z
    .string({ required_error: 'Username is required' })
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username cannot exceed 50 characters'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password cannot exceed 100 characters'),
  role: z.enum(['volunteer', 'admin'], {
    required_error: 'Role must be volunteer or admin',
  }),
});

export const updateStaffSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password cannot exceed 100 characters')
    .optional(),
  role: z.enum(['volunteer', 'admin']).optional(),
  status: z.enum(['active', 'disabled']).optional(),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;

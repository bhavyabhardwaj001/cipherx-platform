import type { Request, Response, NextFunction } from 'express';
import { Team, StaffUser } from '../models/index.js';
import { teamLoginSchema, staffLoginSchema } from '../validators/auth.validator.js';

export async function teamLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parseResult = teamLoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid login parameters',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const { teamCode, pin } = parseResult.data;
    const normalizedCode = teamCode.trim().toUpperCase();

    const team = await Team.findOne({ teamCode: normalizedCode }).select('+pinHash');

    if (!team) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid Team ID or PIN.',
        },
      });
      return;
    }

    if (team.status === 'disabled') {
      res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_DISABLED',
          message: 'This team account has been disabled. Please contact an event admin.',
        },
      });
      return;
    }

    const isMatch = await team.comparePin(pin);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid Team ID or PIN.',
        },
      });
      return;
    }

    // Start the 80-minute (1h 20m) event clock on this team's very first login
    if (!team.eventStartedAt) {
      await Team.updateOne(
        { _id: team._id, eventStartedAt: null },
        { $set: { eventStartedAt: new Date() } }
      );
    }

    // Regenerate session to prevent session fixation attacks
    req.session.regenerate((err) => {
      if (err) {
        return next(err);
      }

      req.session.user = {
        id: team._id.toString(),
        role: 'team',
        identifier: team.teamCode,
        name: team.teamName,
      };

      res.status(200).json({
        success: true,
        data: {
          user: req.session.user,
        },
      });
    });
  } catch (error) {
    next(error);
  }
}

export async function staffLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parseResult = staffLoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid login parameters',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const { identifier, password } = parseResult.data;
    const normalizedIdentifier = identifier.trim().toLowerCase();

    const staff = await StaffUser.findOne({
      $or: [{ username: normalizedIdentifier }, { email: normalizedIdentifier }],
    }).select('+passwordHash');

    if (!staff) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username/email or password.',
        },
      });
      return;
    }

    if (staff.status === 'disabled') {
      res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_DISABLED',
          message: 'This staff account has been disabled. Please contact an event admin.',
        },
      });
      return;
    }

    const isMatch = await staff.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username/email or password.',
        },
      });
      return;
    }

    // Regenerate session to prevent session fixation attacks
    req.session.regenerate((err) => {
      if (err) {
        return next(err);
      }

      req.session.user = {
        id: staff._id.toString(),
        role: staff.role,
        identifier: staff.username,
        name: staff.username,
      };

      res.status(200).json({
        success: true,
        data: {
          user: req.session.user,
        },
      });
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req: Request, res: Response, next: NextFunction): void {
  if (!req.session) {
    res.status(200).json({
      success: true,
      data: { message: 'Logged out successfully.' },
    });
    return;
  }

  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie('cipherx.sid', { path: '/' });
    res.status(200).json({
      success: true,
      data: { message: 'Logged out successfully.' },
    });
  });
}

export function getCurrentUser(req: Request, res: Response): void {
  if (!req.session || !req.session.user) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'No active session found.',
      },
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.session.user,
    },
  });
}

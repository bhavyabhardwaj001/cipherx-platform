import type { Request, Response, NextFunction } from 'express';
import { Team, StaffUser } from '../models/index.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.session || !req.session.user) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please log in.',
      },
    });
    return;
  }

  try {
    const { id, role } = req.session.user;

    if (role === 'team') {
      const team = await Team.findById(id).select('status teamCode teamName');
      if (!team || team.status === 'disabled') {
        req.session.destroy(() => {});
        res.clearCookie('cipherx.sid', { path: '/' });
        res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_DISABLED',
            message: 'This team account has been disabled or no longer exists.',
          },
        });
        return;
      }

      req.session.user.name = team.teamName;
      req.session.user.identifier = team.teamCode;
    } else {
      const staff = await StaffUser.findById(id).select('status role username');
      if (!staff || staff.status === 'disabled') {
        req.session.destroy(() => {});
        res.clearCookie('cipherx.sid', { path: '/' });
        res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_DISABLED',
            message: 'This staff account has been disabled or no longer exists.',
          },
        });
        return;
      }

      // Live synchronize role changes
      req.session.user.role = staff.role;
      req.session.user.name = staff.username;
      req.session.user.identifier = staff.username;
    }

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: Array<'team' | 'volunteer' | 'admin'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session || !req.session.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required. Please log in.',
        },
      });
      return;
    }

    if (!allowedRoles.includes(req.session.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Forbidden: Insufficient permissions for this resource.',
        },
      });
      return;
    }

    next();
  };
}

export const requireTeam = requireRole('team');
export const requireVolunteer = requireRole('volunteer');
export const requireAdmin = requireRole('admin');
export const requireStaff = requireRole('volunteer', 'admin');

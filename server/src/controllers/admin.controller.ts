import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Team, StaffUser, TeamProgress, Checkpoint } from '../models/index.js';
import {
  createTeamSchema,
  updateTeamSchema,
  createStaffSchema,
  updateStaffSchema,
} from '../validators/admin.validator.js';

// --- TEAMS MANAGEMENT ---

export async function listTeams(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const teams = await Team.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: { teams },
    });
  } catch (error) {
    next(error);
  }
}

export async function createTeam(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parseResult = createTeamSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid team data',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const { teamCode, teamName, pin, routeGroup } = parseResult.data;
    const normalizedCode = teamCode.trim().toUpperCase();

    const existing = await Team.findOne({ teamCode: normalizedCode });
    if (existing) {
      res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_TEAM_CODE',
          message: `Team with code '${normalizedCode}' already exists.`,
        },
      });
      return;
    }

    const pinHash = await Team.hashPin(pin);
    const createdBy = req.session?.user?.id ? new Types.ObjectId(req.session.user.id) : null;

    const team = await Team.create({
      teamCode: normalizedCode,
      teamName: teamName.trim(),
      pinHash,
      status: 'active',
      routeGroup: routeGroup ?? null,
      createdBy,
    });

    // If routeGroup A-F is assigned, initialize Latin-square TeamProgress rows automatically
    if (routeGroup) {
      const latinSquare: Record<string, string[]> = {
        A: ['CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK'],
        B: ['MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS'],
        C: ['AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH'],
        D: ['LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT'],
        E: ['OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX'],
        F: ['ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI'],
      };
      const routeCodes = latinSquare[routeGroup] || [];
      const cps = await Checkpoint.find({ code: { $in: routeCodes }, status: 'published' }).lean();
      const cpMap = new Map(cps.map((c) => [c.code, c._id]));

      const records = routeCodes
        .map((code, idx) => {
          const cpId = cpMap.get(code);
          if (!cpId) return null;
          return {
            teamId: team._id,
            checkpointId: cpId,
            routeOrder: idx,
            status: idx === 0 ? ('unlocked' as const) : ('locked' as const),
            unlockedAt: idx === 0 ? new Date() : null,
          };
        })
        .filter((r): r is NonNullable<typeof r> => r !== null);

      if (records.length > 0) {
        await TeamProgress.insertMany(records);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        team: team.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTeam(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    if (!id || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Invalid team ID format.' },
      });
      return;
    }

    const parseResult = updateTeamSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid update parameters',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const team = await Team.findById(id);
    if (!team) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Team not found.' },
      });
      return;
    }

    const { teamName, pin, status } = parseResult.data;

    if (teamName !== undefined) {
      team.teamName = teamName.trim();
    }
    if (status !== undefined) {
      team.status = status;
    }
    if (pin !== undefined) {
      team.pinHash = await Team.hashPin(pin);
    }

    await team.save();

    // If PIN changed or team was disabled, invalidate any stored sessions
    if (pin !== undefined || status === 'disabled') {
      try {
        await team.collection.conn.collection('sessions').deleteMany({
          session: { $regex: team._id.toString() },
        });
      } catch {
        // Non-blocking
      }
    }

    res.status(200).json({
      success: true,
      data: {
        team: team.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
}

// --- STAFF MANAGEMENT ---

export async function listStaff(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffUser.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
}

export async function createStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parseResult = createStaffSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid staff data',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const { username, email, password, role } = parseResult.data;
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email && email.trim() ? email.trim().toLowerCase() : null;

    const existingUsername = await StaffUser.findOne({ username: normalizedUsername });
    if (existingUsername) {
      res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_USERNAME',
          message: `Staff member with username '${normalizedUsername}' already exists.`,
        },
      });
      return;
    }

    if (normalizedEmail) {
      const existingEmail = await StaffUser.findOne({ email: normalizedEmail });
      if (existingEmail) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_EMAIL',
            message: `Staff member with email '${normalizedEmail}' already exists.`,
          },
        });
        return;
      }
    }

    const passwordHash = await StaffUser.hashPassword(password);
    const createdBy = req.session?.user?.id ? new Types.ObjectId(req.session.user.id) : null;

    const staffUser = await StaffUser.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      role,
      status: 'active',
      createdBy,
    });

    res.status(201).json({
      success: true,
      data: {
        staff: staffUser.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    if (!id || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Invalid staff ID format.' },
      });
      return;
    }

    const parseResult = updateStaffSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid update parameters',
          details: parseResult.error.format(),
        },
      });
      return;
    }

    const staff = await StaffUser.findById(id);
    if (!staff) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Staff user not found.' },
      });
      return;
    }

    const { email, password, role, status } = parseResult.data;

    // Safety check: Prevent disabling or demoting the last active administrator
    if (staff.role === 'admin' && staff.status === 'active') {
      const willDisable = status === 'disabled';
      const willDemote = role && role !== 'admin';

      if (willDisable || willDemote) {
        const activeAdminCount = await StaffUser.countDocuments({
          role: 'admin',
          status: 'active',
        });

        if (activeAdminCount <= 1) {
          res.status(400).json({
            success: false,
            error: {
              code: 'LAST_ADMIN_PROTECTED',
              message: 'Action blocked: Cannot disable or demote the last remaining active administrator.',
            },
          });
          return;
        }
      }
    }

    if (email !== undefined) {
      const normalizedEmail = email && email.trim() ? email.trim().toLowerCase() : null;
      if (normalizedEmail && normalizedEmail !== staff.email) {
        const existingEmail = await StaffUser.findOne({ email: normalizedEmail });
        if (existingEmail) {
          res.status(409).json({
            success: false,
            error: {
              code: 'DUPLICATE_EMAIL',
              message: `Staff member with email '${normalizedEmail}' already exists.`,
            },
          });
          return;
        }
      }
      staff.email = normalizedEmail;
    }

    if (role !== undefined) {
      staff.role = role;
    }

    if (status !== undefined) {
      staff.status = status;
    }

    if (password !== undefined) {
      staff.passwordHash = await StaffUser.hashPassword(password);
    }

    await staff.save();

    // If password changed, role changed, or account disabled, invalidate active sessions
    if (password !== undefined || status === 'disabled' || (role !== undefined && role !== staff.role)) {
      try {
        await staff.collection.conn.collection('sessions').deleteMany({
          session: { $regex: staff._id.toString() },
        });
      } catch {
        // Non-blocking
      }
    }

    res.status(200).json({
      success: true,
      data: {
        staff: staff.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
}

// --- LIVE LEADERBOARD ---

export async function getLeaderboard(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [teams, totalPublished, progressList, checkpoints] = await Promise.all([
      Team.find({ status: 'active' }).select('teamCode teamName score').lean(),
      Checkpoint.countDocuments({ status: 'published' }),
      TeamProgress.find().select('teamId checkpointId status completedAt').lean(),
      Checkpoint.find({ status: 'published' }).select('code title').lean(),
    ]);

    const cpTitleMap = new Map(checkpoints.map((c) => [c._id.toString(), c.title]));

    const entries = teams.map((team) => {
      const teamProg = progressList.filter((p) => p.teamId.toString() === team._id.toString());
      const completed = teamProg.filter((p) => p.status === 'completed');
      const unlocked = teamProg.find((p) => p.status === 'unlocked');

      const lastCompletedAt = completed.reduce<Date | null>((latest, p) => {
        if (!p.completedAt) return latest;
        const d = new Date(p.completedAt);
        return !latest || d > latest ? d : latest;
      }, null);

      return {
        _id: team._id,
        teamCode: team.teamCode,
        teamName: team.teamName,
        score: team.score || 0,
        completedCount: completed.length,
        totalCount: totalPublished,
        currentZone: unlocked ? cpTitleMap.get(unlocked.checkpointId.toString()) || 'Active' : completed.length >= totalPublished && totalPublished > 0 ? 'Finished' : 'Not Started',
        lastCompletedAt,
      };
    });

    // Highest score first; tie-breaker = earliest last completion time
    entries.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.lastCompletedAt && b.lastCompletedAt) {
        return a.lastCompletedAt.getTime() - b.lastCompletedAt.getTime();
      }
      if (a.lastCompletedAt) return -1;
      if (b.lastCompletedAt) return 1;
      return a.teamCode.localeCompare(b.teamCode);
    });

    res.status(200).json({
      success: true,
      data: { leaderboard: entries },
    });
  } catch (error) {
    next(error);
  }
}

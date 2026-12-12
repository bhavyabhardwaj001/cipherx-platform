import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { Checkpoint } from '../../types/gameplay';
import { AdminLeaderboardTab } from '../../components/admin/AdminLeaderboardTab';
import { AdminQRPostersTab } from '../../components/admin/AdminQRPostersTab';
import { apiFetch } from '../../utils/api';

interface TeamItem {
  _id: string;
  teamCode: string;
  teamName: string;
  routeGroup?: string | null;
  status: 'active' | 'disabled';
  createdAt: string;
}

interface StaffItem {
  _id: string;
  username: string;
  email?: string | null;
  role: 'volunteer' | 'admin';
  status: 'active' | 'disabled';
  createdAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<'teams' | 'staff' | 'checkpoints' | 'leaderboard' | 'qr-posters'>('teams');

  // Teams state
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [newTeamCode, setNewTeamCode] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamPin, setNewTeamPin] = useState('');
  const [newTeamGroup, setNewTeamGroup] = useState<'A' | 'B' | 'C' | 'D' | 'E' | 'F'>('A');
  const [creatingTeam, setCreatingTeam] = useState(false);

  // Staff state
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'volunteer' | 'admin'>('volunteer');
  const [creatingStaff, setCreatingStaff] = useState(false);

  // Checkpoints state
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loadingCheckpoints, setLoadingCheckpoints] = useState(false);
  const [newCpCode, setNewCpCode] = useState('');
  const [newCpTitle, setNewCpTitle] = useState('');
  const [newCpDescription, setNewCpDescription] = useState('');
  const [newCpLocationClue, setNewCpLocationClue] = useState('');
  const [newCpPoints, setNewCpPoints] = useState(100);
  const [newCpOrderIndex, setNewCpOrderIndex] = useState(0);
  const [newCpStatus, setNewCpStatus] = useState<'draft' | 'published'>('draft');
  const [creatingCp, setCreatingCp] = useState(false);

  // Add Puzzle modal/form state
  const [selectedCpForPuzzle, setSelectedCpForPuzzle] = useState<Checkpoint | null>(null);
  const [newPuzzleTitle, setNewPuzzleTitle] = useState('');
  const [newPuzzlePrompt, setNewPuzzlePrompt] = useState('');
  const [newPuzzleAnswers, setNewPuzzleAnswers] = useState('');
  const [newPuzzleHint, setNewPuzzleHint] = useState('');
  const [creatingPuzzle, setCreatingPuzzle] = useState(false);

  // Feedback notifications
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchTeams = useCallback(async () => {
    try {
      setLoadingTeams(true);
      const res = await apiFetch('/api/v1/admin/teams');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data?.teams) {
          setTeams(data.data.teams);
        }
      }
    } catch {
      setFeedback({ type: 'error', message: 'Failed to fetch teams list.' });
    } finally {
      setLoadingTeams(false);
    }
  }, []);

  const fetchStaff = useCallback(async () => {
    try {
      setLoadingStaff(true);
      const res = await apiFetch('/api/v1/admin/staff');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data?.staff) {
          setStaffList(data.data.staff);
        }
      }
    } catch {
      setFeedback({ type: 'error', message: 'Failed to fetch staff list.' });
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  const fetchCheckpoints = useCallback(async () => {
    try {
      setLoadingCheckpoints(true);
      const res = await apiFetch('/api/v1/admin/checkpoints');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data?.checkpoints) {
          setCheckpoints(data.data.checkpoints);
          setNewCpOrderIndex(data.data.checkpoints.length);
        }
      }
    } catch {
      setFeedback({ type: 'error', message: 'Failed to fetch checkpoints list.' });
    } finally {
      setLoadingCheckpoints(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'teams') {
      void fetchTeams();
    } else if (activeTab === 'staff') {
      void fetchStaff();
    } else if (activeTab === 'checkpoints') {
      void fetchCheckpoints();
    }
  }, [activeTab, fetchTeams, fetchStaff, fetchCheckpoints]);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      setCreatingTeam(true);
      const res = await apiFetch('/api/v1/admin/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamCode: newTeamCode.trim().toUpperCase(),
          teamName: newTeamName.trim(),
          pin: newTeamPin.trim(),
          routeGroup: newTeamGroup,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to create team.');
      }

      setFeedback({ type: 'success', message: `Team '${newTeamCode.toUpperCase()}' created successfully.` });
      setNewTeamCode('');
      setNewTeamName('');
      setNewTeamPin('');
      await fetchTeams();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error creating team' });
    } finally {
      setCreatingTeam(false);
    }
  };

  const handleToggleTeamStatus = async (team: TeamItem) => {
    setFeedback(null);
    const targetStatus = team.status === 'active' ? 'disabled' : 'active';

    try {
      const res = await apiFetch(`/api/v1/admin/teams/${team._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to update team.');
      }

      setFeedback({
        type: 'success',
        message: `Team '${team.teamCode}' is now ${targetStatus}.`,
      });
      await fetchTeams();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error updating team' });
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      setCreatingStaff(true);
      const res = await apiFetch('/api/v1/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newStaffUsername.trim().toLowerCase(),
          email: newStaffEmail.trim() ? newStaffEmail.trim().toLowerCase() : undefined,
          password: newStaffPassword,
          role: newStaffRole,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to create staff user.');
      }

      setFeedback({
        type: 'success',
        message: `Staff member '${newStaffUsername.toLowerCase()}' created successfully.`,
      });
      setNewStaffUsername('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      setNewStaffRole('volunteer');
      await fetchStaff();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error creating staff' });
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleToggleStaffStatus = async (staff: StaffItem) => {
    setFeedback(null);
    const targetStatus = staff.status === 'active' ? 'disabled' : 'active';

    try {
      const res = await apiFetch(`/api/v1/admin/staff/${staff._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to update staff user.');
      }

      setFeedback({
        type: 'success',
        message: `Staff member '${staff.username}' is now ${targetStatus}.`,
      });
      await fetchStaff();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error updating staff' });
    }
  };

  const handleCreateCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      setCreatingCp(true);
      const res = await apiFetch('/api/v1/admin/checkpoints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCpCode.trim().toUpperCase(),
          title: newCpTitle.trim(),
          description: newCpDescription.trim(),
          locationClue: newCpLocationClue.trim() || undefined,
          points: Number(newCpPoints),
          orderIndex: Number(newCpOrderIndex),
          status: newCpStatus,
          type: 'puzzle',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to create checkpoint.');
      }

      setFeedback({
        type: 'success',
        message: `Checkpoint '${newCpCode.toUpperCase()}' created successfully.`,
      });
      setNewCpCode('');
      setNewCpTitle('');
      setNewCpDescription('');
      setNewCpLocationClue('');
      setNewCpPoints(100);
      await fetchCheckpoints();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error creating checkpoint' });
    } finally {
      setCreatingCp(false);
    }
  };

  const handleToggleCheckpointStatus = async (cp: Checkpoint) => {
    setFeedback(null);
    const targetStatus = cp.status === 'published' ? 'draft' : 'published';

    try {
      const res = await apiFetch(`/api/v1/admin/checkpoints/${cp._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to update checkpoint status.');
      }

      setFeedback({
        type: 'success',
        message: `Checkpoint '${cp.code}' is now ${targetStatus}.`,
      });
      await fetchCheckpoints();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error updating checkpoint' });
    }
  };

  const handleAddPuzzle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCpForPuzzle) return;
    setFeedback(null);

    try {
      setCreatingPuzzle(true);
      const answersArray = newPuzzleAnswers
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const hintsArray = newPuzzleHint.trim()
        ? [{ hintNumber: 1, clue: newPuzzleHint.trim(), penaltyPoints: 10 }]
        : [];

      const res = await apiFetch(`/api/v1/admin/checkpoints/${selectedCpForPuzzle._id}/puzzles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newPuzzleTitle.trim(),
          prompt: newPuzzlePrompt.trim(),
          puzzleType: 'text_input',
          acceptedAnswers: answersArray,
          hints: hintsArray,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to attach puzzle to checkpoint.');
      }

      setFeedback({
        type: 'success',
        message: `Puzzle attached to checkpoint '${selectedCpForPuzzle.code}'.`,
      });
      setSelectedCpForPuzzle(null);
      setNewPuzzleTitle('');
      setNewPuzzlePrompt('');
      setNewPuzzleAnswers('');
      setNewPuzzleHint('');
      await fetchCheckpoints();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Error creating puzzle' });
    } finally {
      setCreatingPuzzle(false);
    }
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800/80 text-rose-300 text-xs font-mono font-medium mb-3">
            <span>ADMIN CONSOLE</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Event Administration</h1>
          <p className="text-sm text-slate-400 mt-1">
            Logged in as: <span className="font-mono text-slate-200">{user?.identifier}</span> ({user?.role})
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => void logout()}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/50 border-rose-800 text-rose-300'
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="text-xs uppercase font-mono ml-4 opacity-70 hover:opacity-100 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 print:hidden">
        <button
          onClick={() => setActiveTab('teams')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'teams'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Teams ({teams.length})
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'staff'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Staff ({staffList.length})
        </button>
        <button
          onClick={() => setActiveTab('checkpoints')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'checkpoints'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Checkpoints & Puzzles ({checkpoints.length})
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'border-emerald-400 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Leaderboard
        </button>
        <button
          onClick={() => setActiveTab('qr-posters')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'qr-posters'
              ? 'border-emerald-400 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          QR Posters
        </button>
      </div>

      {/* TEAMS TAB */}
      {activeTab === 'teams' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold text-white mb-4">Register New Team</h2>
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Team Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CYBER-01"
                  value={newTeamCode}
                  onChange={(e) => setNewTeamCode(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Binary Bandits"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Secret PIN (numeric, min 4 digits)
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••"
                  value={newTeamPin}
                  onChange={(e) => setNewTeamPin(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Route Group (Latin Square A–F)
                </label>
                <select
                  value={newTeamGroup}
                  onChange={(e) => setNewTeamGroup(e.target.value as 'A' | 'B' | 'C' | 'D' | 'E' | 'F')}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                >
                  {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map((g) => (
                    <option key={g} value={g}>
                      Group {g}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={creatingTeam}
                className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition disabled:opacity-50 cursor-pointer"
              >
                {creatingTeam ? 'Registering...' : 'Register Team'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Registered Teams</h2>
              <button
                onClick={() => void fetchTeams()}
                className="text-xs text-slate-400 hover:text-white transition font-mono cursor-pointer"
              >
                Refresh
              </button>
            </div>

            {loadingTeams ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading teams...</div>
            ) : teams.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No teams registered yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-xs uppercase text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Team Code</th>
                      <th className="px-6 py-3 font-semibold">Team Name</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {teams.map((t) => (
                      <tr key={t._id} className="hover:bg-slate-800/40 transition">
                        <td className="px-6 py-4 font-mono font-medium text-white">
                          {t.teamCode}
                          {t.routeGroup && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px]">
                              Grp {t.routeGroup}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">{t.teamName}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              t.status === 'active'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => void handleToggleTeamStatus(t)}
                            className={`px-3 py-1 rounded text-xs font-medium transition cursor-pointer ${
                              t.status === 'active'
                                ? 'bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-300'
                                : 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300'
                            }`}
                          >
                            {t.status === 'active' ? 'Disable' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAFF TAB */}
      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold text-white mb-4">Create Staff Account</h2>
            <form onSubmit={handleCreateStaff} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. vol_station1"
                  value={newStaffUsername}
                  onChange={(e) => setNewStaffUsername(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  placeholder="e.g. staff@campus.edu"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newStaffPassword}
                  onChange={(e) => setNewStaffPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Role
                </label>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as 'volunteer' | 'admin')}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="volunteer">Volunteer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={creatingStaff}
                className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition disabled:opacity-50 cursor-pointer"
              >
                {creatingStaff ? 'Creating Staff...' : 'Create Staff Member'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Staff Users</h2>
              <button
                onClick={() => void fetchStaff()}
                className="text-xs text-slate-400 hover:text-white transition font-mono cursor-pointer"
              >
                Refresh
              </button>
            </div>

            {loadingStaff ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading staff...</div>
            ) : staffList.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No staff members created yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-xs uppercase text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Username</th>
                      <th className="px-6 py-3 font-semibold">Email</th>
                      <th className="px-6 py-3 font-semibold">Role</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {staffList.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-800/40 transition">
                        <td className="px-6 py-4 font-mono font-medium text-white">{s.username}</td>
                        <td className="px-6 py-4 text-slate-400 text-xs">{s.email || '—'}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-mono uppercase ${
                              s.role === 'admin'
                                ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                                : 'bg-purple-950 text-purple-300 border border-purple-800'
                            }`}
                          >
                            {s.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              s.status === 'active'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => void handleToggleStaffStatus(s)}
                            disabled={s.username === user?.identifier}
                            className={`px-3 py-1 rounded text-xs font-medium transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                              s.status === 'active'
                                ? 'bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-300'
                                : 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300'
                            }`}
                          >
                            {s.status === 'active' ? 'Disable' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKPOINTS TAB */}
      {activeTab === 'checkpoints' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create Checkpoint Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-4">
              <h2 className="text-lg font-bold text-white">Create Checkpoint</h2>
              <form onSubmit={handleCreateCheckpoint} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Code
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="CP-01"
                      value={newCpCode}
                      onChange={(e) => setNewCpCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Order #
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={newCpOrderIndex}
                      onChange={(e) => setNewCpOrderIndex(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Station Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Science Quad Crypt"
                    value={newCpTitle}
                    onChange={(e) => setNewCpTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Checkpoint details revealed once unlocked."
                    value={newCpDescription}
                    onChange={(e) => setNewCpDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Location Clue (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Look behind the stone sundial"
                    value={newCpLocationClue}
                    onChange={(e) => setNewCpLocationClue(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Points
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={newCpPoints}
                      onChange={(e) => setNewCpPoints(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Status
                    </label>
                    <select
                      value={newCpStatus}
                      onChange={(e) => setNewCpStatus(e.target.value as 'draft' | 'published')}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creatingCp}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition disabled:opacity-50 cursor-pointer"
                >
                  {creatingCp ? 'Creating Checkpoint...' : 'Create Checkpoint'}
                </button>
              </form>
            </div>

            {/* Checkpoints List Table */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h2 className="text-lg font-bold text-white">Event Checkpoint Stations</h2>
                <button
                  onClick={() => void fetchCheckpoints()}
                  className="text-xs text-slate-400 hover:text-white transition font-mono cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              {loadingCheckpoints ? (
                <div className="p-10 text-center text-sm text-slate-500">Loading checkpoints...</div>
              ) : checkpoints.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No checkpoints configured yet. Create the first station using the form.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-950/60 text-xs uppercase text-slate-500 border-b border-slate-800">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Order</th>
                        <th className="px-6 py-3 font-semibold">Code & Title</th>
                        <th className="px-6 py-3 font-semibold">Points</th>
                        <th className="px-6 py-3 font-semibold">Puzzles</th>
                        <th className="px-6 py-3 font-semibold">Status</th>
                        <th className="px-6 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {checkpoints.map((cp) => (
                        <tr key={cp._id} className="hover:bg-slate-800/40 transition">
                          <td className="px-6 py-4 font-mono font-bold text-white">#{cp.orderIndex + 1}</td>
                          <td className="px-6 py-4">
                            <span className="font-mono text-xs text-blue-400 block">{cp.code}</span>
                            <span className="font-medium text-white">{cp.title}</span>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs">{cp.points} pts</td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 rounded text-xs font-mono bg-slate-800 text-slate-300">
                              {cp.puzzleCount ?? 0}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                                cp.status === 'published'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : cp.status === 'draft'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {cp.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <button
                              onClick={() => setSelectedCpForPuzzle(cp)}
                              className="px-2.5 py-1 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
                            >
                              + Puzzle
                            </button>
                            <button
                              onClick={() => void handleToggleCheckpointStatus(cp)}
                              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                                cp.status === 'published'
                                  ? 'bg-slate-800 hover:bg-amber-950 hover:text-amber-300 text-slate-300'
                                  : 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300'
                              }`}
                            >
                              {cp.status === 'published' ? 'Draft' : 'Publish'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Quick Puzzle Creation Modal */}
          {selectedCpForPuzzle && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">Attach Puzzle</h3>
                    <p className="text-xs text-slate-400 font-mono">
                      To Station: {selectedCpForPuzzle.code} ({selectedCpForPuzzle.title})
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCpForPuzzle(null)}
                    className="text-slate-400 hover:text-white font-mono text-sm cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddPuzzle} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Puzzle Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Substitution Cipher"
                      value={newPuzzleTitle}
                      onChange={(e) => setNewPuzzleTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Puzzle Prompt / Clue (Markdown supported)
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Enter the clue, riddle, or encoded message..."
                      value={newPuzzlePrompt}
                      onChange={(e) => setNewPuzzlePrompt(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Accepted Answers (comma-separated, case-insensitive)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ENIGMA, THE ENIGMA"
                      value={newPuzzleAnswers}
                      onChange={(e) => setNewPuzzleAnswers(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Optional Hint (-10 pts penalty upon unlock)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Look at the capital letters"
                      value={newPuzzleHint}
                      onChange={(e) => setNewPuzzleHint(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCpForPuzzle(null)}
                      className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={creatingPuzzle}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition disabled:opacity-50 cursor-pointer"
                    >
                      {creatingPuzzle ? 'Attaching...' : 'Save Puzzle'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LEADERBOARD TAB */}
      {activeTab === 'leaderboard' && <AdminLeaderboardTab />}

      {/* PRINTABLE QR POSTERS TAB */}
      {activeTab === 'qr-posters' && <AdminQRPostersTab checkpoints={checkpoints} />}
    </div>
  );
};

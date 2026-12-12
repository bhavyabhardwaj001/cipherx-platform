import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../utils/api';

interface LeaderboardEntry {
  _id: string;
  teamCode: string;
  teamName: string;
  score: number;
  completedCount: number;
  totalCount: number;
  currentZone: string;
  lastCompletedAt: string | null;
}

export const AdminLeaderboardTab: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/leaderboard');
      const json = (await res.json()) as { success: boolean; data?: { leaderboard: LeaderboardEntry[] } };
      if (res.ok && json.success && json.data) {
        setEntries(json.data.leaderboard);
      }
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Live Flight 12X Leaderboard</h2>
          <p className="text-xs font-mono text-slate-400">
            Ranked by Total Score (Tie-breaker: Earliest Completion Time)
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchLeaderboard()}
          disabled={loading}
          className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh Standings'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 text-[11px] uppercase">
              <th className="py-2.5 px-3">Rank</th>
              <th className="py-2.5 px-3">Team</th>
              <th className="py-2.5 px-3">Score</th>
              <th className="py-2.5 px-3">Progress</th>
              <th className="py-2.5 px-3">Current Zone</th>
              <th className="py-2.5 px-3">Last Solve</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500">
                  No active teams found.
                </td>
              </tr>
            ) : (
              entries.map((entry, idx) => (
                <tr key={entry._id} className="hover:bg-white/5">
                  <td className="py-3 px-3 font-bold text-emerald-400">#{idx + 1}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-white block">{entry.teamName}</span>
                    <span className="text-[11px] text-slate-400">{entry.teamCode}</span>
                  </td>
                  <td className="py-3 px-3 font-black text-emerald-300 tabular-nums">
                    {entry.score} pts
                  </td>
                  <td className="py-3 px-3 text-slate-300 tabular-nums">
                    {entry.completedCount} / {entry.totalCount}
                  </td>
                  <td className="py-3 px-3 text-slate-300 text-xs">{entry.currentZone}</td>
                  <td className="py-3 px-3 text-slate-400 text-xs tabular-nums">
                    {entry.lastCompletedAt
                      ? new Date(entry.lastCompletedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })
                      : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

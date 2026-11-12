import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { TeamCheckpointsResponse, Puzzle } from '../../types/gameplay';

export const TeamDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  const [data, setData] = useState<TeamCheckpointsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active puzzle details state
  const [activePuzzles, setActivePuzzles] = useState<Puzzle[]>([]);
  const [loadingPuzzles, setLoadingPuzzles] = useState(false);

  const fetchCheckpoints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/v1/team/checkpoints');
      if (!res.ok) {
        throw new Error('Failed to load mission progression data.');
      }
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);

        // If there's an active unlocked checkpoint, fetch its puzzle details
        const activeCp = json.data.summary?.currentCheckpoint;
        if (activeCp?._id) {
          fetchActivePuzzles(activeCp._id);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while loading checkpoints.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActivePuzzles = async (cpId: string) => {
    try {
      setLoadingPuzzles(true);
      const res = await fetch(`/api/v1/team/checkpoints/${cpId}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data?.puzzles) {
          setActivePuzzles(json.data.puzzles);
        }
      }
    } catch {
      // Non-fatal, active card will show basic info
    } finally {
      setLoadingPuzzles(false);
    }
  };

  useEffect(() => {
    void fetchCheckpoints();
  }, [fetchCheckpoints]);

  const totalCheckpoints = data?.summary?.totalCheckpoints ?? 0;
  const completedCount = data?.summary?.completedCheckpoints ?? 0;
  const currentCheckpoint = data?.summary?.currentCheckpoint ?? null;
  const completionPercentage =
    totalCheckpoints > 0 ? Math.round((completedCount / totalCheckpoints) * 100) : 0;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800/80 text-blue-300 text-xs font-mono font-medium mb-3">
            <span>TEAM PORTAL</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">{user?.name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            Team ID: <span className="font-mono text-slate-200">{user?.identifier}</span>
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
            Active Team Account
          </span>
          <button
            onClick={() => void logout()}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Mission Progress Metric Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">Event Route Progression</h2>
            <p className="text-sm text-slate-400">
              {totalCheckpoints === 0
                ? 'No checkpoints have been published yet.'
                : `${completedCount} of ${totalCheckpoints} checkpoints completed`}
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black font-mono text-blue-400">{completionPercentage}%</span>
          </div>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center text-slate-400">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-3" />
          <p className="text-sm">Synchronizing mission checkpoints...</p>
        </div>
      ) : error ? (
        <div className="bg-red-950/40 border border-red-800/60 rounded-2xl p-6 text-center text-red-300">
          <p className="font-medium">{error}</p>
          <button
            onClick={() => void fetchCheckpoints()}
            className="mt-3 px-4 py-1.5 bg-red-900/60 hover:bg-red-800 rounded-lg text-xs font-medium text-white transition"
          >
            Retry Connection
          </button>
        </div>
      ) : totalCheckpoints === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center text-2xl mx-auto font-mono">
            CX
          </div>
          <h2 className="text-xl font-bold text-white">Event Route Not Launched Yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            Your team is ready. The event organizers have not yet opened the checkpoint route. Once published, your first objective will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Objective Card */}
          {currentCheckpoint && (
            <div className="bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border-2 border-blue-600/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl shadow-blue-950/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-lg text-xs font-mono font-bold tracking-wider">
                    CURRENT OBJECTIVE &bull; {currentCheckpoint.code}
                  </span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {currentCheckpoint.points} pts
                  </span>
                </div>
                <div className="text-xs text-blue-300/80 font-mono">
                  Station #{currentCheckpoint.orderIndex + 1}
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-white">{currentCheckpoint.title}</h3>
                {currentCheckpoint.locationClue && (
                  <div className="mt-3 p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-start space-x-3">
                    <span className="text-blue-400 font-mono text-sm font-bold">LOC:</span>
                    <p className="text-sm text-slate-300 italic">{currentCheckpoint.locationClue}</p>
                  </div>
                )}
              </div>

              {/* Puzzle Task Briefing */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="text-sm font-semibold text-slate-200 tracking-wide uppercase">
                    Challenge Briefing
                  </h4>
                  <span className="text-xs font-mono text-slate-500">
                    {activePuzzles.length} task{activePuzzles.length === 1 ? '' : 's'} assigned
                  </span>
                </div>

                {loadingPuzzles ? (
                  <p className="text-sm text-slate-500 py-4">Decrypting challenge prompt...</p>
                ) : activePuzzles.length === 0 ? (
                  <p className="text-sm text-slate-400 py-2">
                    Proceed to the checkpoint location. Physical or volunteer verification task.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {activePuzzles.map((puz, idx) => (
                      <div key={puz._id || idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-base font-bold text-white">{puz.title}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                            {puz.puzzleType}
                          </span>
                        </div>
                        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                          {puz.prompt}
                        </div>
                        {puz.hints && puz.hints.length > 0 && (
                          <div className="text-xs text-slate-500 italic">
                            {puz.hints.length} hint{puz.hints.length === 1 ? '' : 's'} available (hint penalty applies upon unlock)
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Checkpoint Sequence Route */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <h3 className="text-lg font-bold text-white">Full Event Checkpoint Route</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.checkpoints.map((cp) => {
                const isCompleted = cp.status === 'completed';
                const isUnlocked = cp.status === 'unlocked';
                const isLocked = cp.status === 'locked';

                return (
                  <div
                    key={cp._id}
                    className={`rounded-xl p-5 border transition flex flex-col justify-between space-y-4 ${
                      isCompleted
                        ? 'bg-emerald-950/20 border-emerald-800/40 text-slate-300'
                        : isUnlocked
                        ? 'bg-blue-950/20 border-blue-700/60 text-white'
                        : 'bg-slate-900/40 border-slate-800/60 opacity-60 text-slate-500'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider">{cp.code}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded font-medium ${
                            isCompleted
                              ? 'bg-emerald-900/60 text-emerald-300'
                              : isUnlocked
                              ? 'bg-blue-900/60 text-blue-300'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isCompleted ? 'Solved' : isUnlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-slate-200">
                        {isLocked ? `Station #${cp.orderIndex + 1}` : cp.title}
                      </h4>
                      {isUnlocked && cp.description && (
                        <p className="text-xs text-slate-400 line-clamp-2">{cp.description}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                      <span>{cp.points} pts</span>
                      <span>Order: #{cp.orderIndex + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

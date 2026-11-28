import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import type {
  TeamCheckpointsResponse,
  Puzzle,
  SubmitAnswerResponse,
  UnlockHintResponse,
} from '../../types/gameplay';

export const TeamDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  const [data, setData] = useState<TeamCheckpointsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active checkpoint puzzle details state
  const [activePuzzles, setActivePuzzles] = useState<Puzzle[]>([]);
  const [loadingPuzzles, setLoadingPuzzles] = useState(false);

  // Form submission state per puzzleId
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittingPuzzleId, setSubmittingPuzzleId] = useState<string | null>(null);
  const [submissionFeedback, setSubmissionFeedback] = useState<
    Record<string, { type: 'success' | 'error'; message: string }>
  >({});

  // Hint unlocking state per puzzleId
  const [unlockingHintKey, setUnlockingHintKey] = useState<string | null>(null);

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

        // If there is an active unlocked checkpoint, fetch its puzzle details
        const activeCp = json.data.summary?.currentCheckpoint;
        if (activeCp?._id) {
          void fetchActivePuzzles(activeCp._id);
        } else {
          setActivePuzzles([]);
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
      // Non-fatal: active card will show basic info
    } finally {
      setLoadingPuzzles(false);
    }
  };

  useEffect(() => {
    void fetchCheckpoints();
  }, [fetchCheckpoints]);

  const handleAnswerChange = (puzzleId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [puzzleId]: val }));
    // Clear feedback when typing
    if (submissionFeedback[puzzleId]) {
      setSubmissionFeedback((prev) => {
        const copy = { ...prev };
        delete copy[puzzleId];
        return copy;
      });
    }
  };

  const handleAnswerSubmit = async (checkpointId: string, puzzleId: string) => {
    const rawAnswer = answers[puzzleId]?.trim();
    if (!rawAnswer) return;

    try {
      setSubmittingPuzzleId(puzzleId);
      setSubmissionFeedback((prev) => {
        const copy = { ...prev };
        delete copy[puzzleId];
        return copy;
      });

      const res = await fetch(`/api/v1/team/checkpoints/${checkpointId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId, answer: rawAnswer }),
      });

      const json = (await res.json()) as SubmitAnswerResponse;

      if (res.ok && json.success && json.data) {
        setSubmissionFeedback((prev) => ({
          ...prev,
          [puzzleId]: {
            type: 'success',
            message: `${json.data?.message} (+${json.data?.pointsAwarded} pts)`,
          },
        }));

        // Clear answered input
        setAnswers((prev) => ({ ...prev, [puzzleId]: '' }));

        // Refresh checkpoints to transition to next checkpoint automatically
        setTimeout(() => {
          void fetchCheckpoints();
        }, 1200);
      } else {
        setSubmissionFeedback((prev) => ({
          ...prev,
          [puzzleId]: {
            type: 'error',
            message: json.error?.message || 'Incorrect answer. Try again!',
          },
        }));
      }
    } catch {
      setSubmissionFeedback((prev) => ({
        ...prev,
        [puzzleId]: {
          type: 'error',
          message: 'Connection error while submitting answer. Please retry.',
        },
      }));
    } finally {
      setSubmittingPuzzleId(null);
    }
  };

  const handleUnlockHint = async (checkpointId: string, puzzleId: string, hintNumber: number) => {
    const hintKey = `${puzzleId}-${hintNumber}`;
    try {
      setUnlockingHintKey(hintKey);
      const res = await fetch(`/api/v1/team/checkpoints/${checkpointId}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId, hintNumber }),
      });

      const json = (await res.json()) as UnlockHintResponse;

      if (res.ok && json.success && json.data) {
        // Update local activePuzzles hint list with revealed clue
        setActivePuzzles((prevPuzzles) =>
          prevPuzzles.map((puz) => {
            if (puz._id !== puzzleId) return puz;
            return {
              ...puz,
              hints: (puz.hints || []).map((h) =>
                h.hintNumber === hintNumber
                  ? { ...h, clue: json.data?.clue, isUnlocked: true }
                  : h
              ),
            };
          })
        );
        // Refresh summary to reflect penalty if newly unlocked
        if (!json.data.alreadyUnlocked) {
          void fetchCheckpoints();
        }
      }
    } catch {
      // Non-fatal
    } finally {
      setUnlockingHintKey(null);
    }
  };

  const totalCheckpoints = data?.summary?.totalCheckpoints ?? 0;
  const completedCount = data?.summary?.completedCheckpoints ?? 0;
  const teamScore = data?.summary?.score ?? 0;
  const currentCheckpoint = data?.summary?.currentCheckpoint ?? null;
  const completionPercentage =
    totalCheckpoints > 0 ? Math.round((completedCount / totalCheckpoints) * 100) : 0;
  const isMissionComplete = totalCheckpoints > 0 && completedCount === totalCheckpoints;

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

        <div className="flex flex-wrap items-center gap-4">
          {/* Score Badge */}
          <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-amber-600/20 border border-amber-500/40 text-amber-300 flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400/80 font-mono">
              Score:
            </span>
            <span className="text-xl font-extrabold font-mono text-amber-300">{teamScore} pts</span>
          </div>

          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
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

      {/* Mission Accomplished Banner */}
      {isMissionComplete && (
        <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border-2 border-emerald-500/50 rounded-2xl p-8 text-center space-y-4 shadow-xl shadow-emerald-950/30">
          <div className="w-16 h-16 rounded-full bg-emerald-900/60 border border-emerald-500 text-emerald-300 flex items-center justify-center text-3xl mx-auto font-mono">
            &#10003;
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Mission Accomplished! All Stations Cleared
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Congratulations, <strong className="text-emerald-400">{user?.name}</strong>! Your team has
            cleared all checkpoints. Report back immediately to{' '}
            <strong className="text-white">AB1 Auditorium 2</strong> for the Final Showdown!
          </p>
          <div className="pt-2">
            <span className="inline-block px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 font-mono font-bold text-sm border border-emerald-500/30">
              Final Score: {teamScore} Points
            </span>
          </div>
        </div>
      )}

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
            Your team is ready. The event organizers have not yet opened the checkpoint route. Once
            published, your first objective will appear here automatically.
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
                  {currentCheckpoint.penaltyPointsIncurred !== undefined &&
                    currentCheckpoint.penaltyPointsIncurred > 0 && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                        -{currentCheckpoint.penaltyPointsIncurred} pts penalty
                      </span>
                    )}
                </div>
                <div className="text-xs text-blue-300/80 font-mono">
                  Station #{currentCheckpoint.orderIndex + 1}
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-white">{currentCheckpoint.title}</h3>
                {currentCheckpoint.locationClue && (
                  <div className="mt-3 p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-start space-x-3">
                    <span className="text-blue-400 font-mono text-sm font-bold">LOCATION:</span>
                    <p className="text-sm text-slate-200 italic font-medium leading-relaxed">
                      {currentCheckpoint.locationClue}
                    </p>
                  </div>
                )}
              </div>

              {/* Puzzle Task Briefing & Interactive Solving Box */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="text-sm font-semibold text-slate-200 tracking-wide uppercase">
                    Station Challenge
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
                  <div className="space-y-6">
                    {activePuzzles.map((puz, idx) => {
                      const puzzleId = puz._id;
                      const currentAnswer = answers[puzzleId] || '';
                      const isSubmitting = submittingPuzzleId === puzzleId;
                      const feedback = submissionFeedback[puzzleId];

                      return (
                        <div
                          key={puzzleId || idx}
                          className="space-y-4 border border-slate-800/80 rounded-xl p-5 bg-slate-900/50"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <span className="text-lg font-bold text-white">{puz.title}</span>
                            <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-blue-300 font-mono w-fit">
                              {puz.puzzleType === 'text_input'
                                ? 'Decryption / Code'
                                : puz.puzzleType === 'multiple_choice'
                                ? 'Multiple Choice'
                                : 'Volunteer Verification'}
                            </span>
                          </div>

                          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                            {puz.prompt}
                          </div>

                          {/* Multiple Choice Options */}
                          {puz.puzzleType === 'multiple_choice' && puz.options && puz.options.length > 0 && (
                            <div className="space-y-2 pt-2">
                              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Select Your Answer:
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {puz.options.map((opt, optIdx) => {
                                  const isSelected = currentAnswer === opt;
                                  return (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      onClick={() => handleAnswerChange(puzzleId, opt)}
                                      className={`p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer flex items-center space-x-3 ${
                                        isSelected
                                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-500/10'
                                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                                      }`}
                                    >
                                      <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                                          isSelected
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-slate-800 text-slate-400'
                                        }`}
                                      >
                                        {String.fromCharCode(65 + optIdx)}
                                      </span>
                                      <span className="flex-1">{opt}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Text Input Interface */}
                          {puz.puzzleType === 'text_input' && (
                            <div className="pt-2 space-y-2">
                              <label
                                htmlFor={`input-${puzzleId}`}
                                className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
                              >
                                Enter Solution:
                              </label>
                              <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                  id={`input-${puzzleId}`}
                                  type="text"
                                  value={currentAnswer}
                                  onChange={(e) => handleAnswerChange(puzzleId, e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      void handleAnswerSubmit(currentCheckpoint._id, puzzleId);
                                    }
                                  }}
                                  placeholder="Type your decrypted string, code, or word..."
                                  disabled={isSubmitting}
                                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleAnswerSubmit(currentCheckpoint._id, puzzleId)
                                  }
                                  disabled={isSubmitting || !currentAnswer.trim()}
                                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shrink-0"
                                >
                                  {isSubmitting ? (
                                    <>
                                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                      <span>Verifying...</span>
                                    </>
                                  ) : (
                                    <span>Submit Answer</span>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Multiple Choice Submit Button */}
                          {puz.puzzleType === 'multiple_choice' && (
                            <div className="pt-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAnswerSubmit(currentCheckpoint._id, puzzleId)
                                }
                                disabled={isSubmitting || !currentAnswer.trim()}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl transition cursor-pointer flex items-center justify-center space-x-2"
                              >
                                {isSubmitting ? (
                                  <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Verifying...</span>
                                  </>
                                ) : (
                                  <span>Submit Choice</span>
                                )}
                              </button>
                            </div>
                          )}

                          {/* Volunteer Verified Notice */}
                          {puz.puzzleType === 'volunteer_verified' && (
                            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/40 text-amber-300 text-sm flex items-start space-x-3">
                              <span className="text-amber-400 font-bold text-lg">&#9888;</span>
                              <div className="space-y-1">
                                <p className="font-semibold">In-Person Verification Required</p>
                                <p className="text-xs text-amber-200/80 leading-relaxed">
                                  Complete this physical challenge at the checkpoint location. The
                                  station volunteer will sign off on your solution to advance your
                                  team.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Instant Feedback Banner */}
                          {feedback && (
                            <div
                              className={`p-3.5 rounded-xl text-sm font-medium border flex items-center space-x-2 ${
                                feedback.type === 'success'
                                  ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                                  : 'bg-red-950/60 border-red-800/60 text-red-200'
                              }`}
                            >
                              <span>{feedback.type === 'success' ? '✓' : '✗'}</span>
                              <span>{feedback.message}</span>
                            </div>
                          )}

                          {/* Hints Component */}
                          {puz.hints && puz.hints.length > 0 && (
                            <div className="pt-3 border-t border-slate-800/60 space-y-3">
                              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                                Tactical Hints:
                              </span>
                              <div className="space-y-2">
                                {puz.hints.map((hint) => {
                                  const hintKey = `${puzzleId}-${hint.hintNumber}`;
                                  const isUnlocking = unlockingHintKey === hintKey;

                                  return (
                                    <div
                                      key={hint.hintNumber}
                                      className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                    >
                                      <div className="space-y-1">
                                        <div className="flex items-center space-x-2">
                                          <span className="font-mono text-xs font-bold text-amber-400">
                                            Hint #{hint.hintNumber}
                                          </span>
                                          <span className="text-xs text-slate-400">
                                            (-{hint.penaltyPoints} pts penalty)
                                          </span>
                                        </div>
                                        {hint.isUnlocked && hint.clue ? (
                                          <p className="text-sm text-amber-200/90 font-medium italic pt-1">
                                            &ldquo;{hint.clue}&rdquo;
                                          </p>
                                        ) : (
                                          <p className="text-xs text-slate-500 italic">
                                            Clue concealed. Unlock to view.
                                          </p>
                                        )}
                                      </div>

                                      {!hint.isUnlocked && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleUnlockHint(
                                              currentCheckpoint._id,
                                              puzzleId,
                                              hint.hintNumber
                                            )
                                          }
                                          disabled={isUnlocking}
                                          className="px-3.5 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 border border-amber-800/80 text-amber-300 text-xs font-medium transition cursor-pointer shrink-0 disabled:opacity-50"
                                        >
                                          {isUnlocking ? 'Unlocking...' : 'Unlock Hint'}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                      <span>
                        {isCompleted && cp.pointsAwarded !== undefined
                          ? `${cp.pointsAwarded} pts earned`
                          : `${cp.points} pts`}
                      </span>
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

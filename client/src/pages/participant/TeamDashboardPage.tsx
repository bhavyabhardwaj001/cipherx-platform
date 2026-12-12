import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import type {
  TeamCheckpointsResponse,
  Puzzle,
  SubmitAnswerResponse,
  UnlockHintResponse,
  CheckinResponse,
  UnlockedShard,
} from '../../types/gameplay';
import { FlightCountdown } from '../../components/FlightCountdown';

const QRScannerModal = lazy(() =>
  import('../../components/QRScannerModal').then((m) => ({ default: m.QRScannerModal }))
);
const BonusQuizModal = lazy(() =>
  import('../../components/BonusQuizModal').then((m) => ({ default: m.BonusQuizModal }))
);
const FinalTerminalPanel = lazy(() =>
  import('../../components/FinalTerminalPanel').then((m) => ({ default: m.FinalTerminalPanel }))
);
const BinaryCaesarPuzzle = lazy(() =>
  import('../../components/puzzles/BinaryCaesarPuzzle').then((m) => ({
    default: m.BinaryCaesarPuzzle,
  }))
);
const MorseRadioPuzzle = lazy(() =>
  import('../../components/puzzles/MorseRadioPuzzle').then((m) => ({
    default: m.MorseRadioPuzzle,
  }))
);
const GalleyReceiptPuzzle = lazy(() =>
  import('../../components/puzzles/GalleyReceiptPuzzle').then((m) => ({
    default: m.GalleyReceiptPuzzle,
  }))
);
const BlueprintChainPuzzle = lazy(() =>
  import('../../components/puzzles/BlueprintChainPuzzle').then((m) => ({
    default: m.BlueprintChainPuzzle,
  }))
);
const PythonDebuggerPuzzle = lazy(() =>
  import('../../components/puzzles/PythonDebuggerPuzzle').then((m) => ({
    default: m.PythonDebuggerPuzzle,
  }))
);
const BusBayLogicPuzzle = lazy(() =>
  import('../../components/puzzles/BusBayLogicPuzzle').then((m) => ({
    default: m.BusBayLogicPuzzle,
  }))
);

export const TeamDashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [data, setData] = useState<TeamCheckpointsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activePuzzles, setActivePuzzles] = useState<Puzzle[]>([]);
  const [loadingPuzzles, setLoadingPuzzles] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittingPuzzleId, setSubmittingPuzzleId] = useState<string | null>(null);
  const [submissionFeedback, setSubmissionFeedback] = useState<
    Record<string, { type: 'success' | 'error'; message: string }>
  >({});

  const [unlockingHintKey, setUnlockingHintKey] = useState<string | null>(null);
  const [confirmingHintKey, setConfirmingHintKey] = useState<string | null>(null);
  const [confirmingDestHint, setConfirmingDestHint] = useState(false);
  const [unlockingDestHint, setUnlockingDestHint] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isVerifyingQR, setIsVerifyingQR] = useState(false);
  const [checkinMessage, setCheckinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // VX1998 Pacing & Rewards state
  const [bonusQuizCp, setBonusQuizCp] = useState<{ id: string; code: string } | null>(null);
  const [selectedShardModal, setSelectedShardModal] = useState<UnlockedShard | null>(null);
  const [recentShardBanner, setRecentShardBanner] = useState<{
    title: string;
    quote: string;
    letter: string;
  } | null>(null);
  const [levelClearedModal, setLevelClearedModal] = useState<{
    pointsAwarded: number;
    shardLetter?: string;
    shardTitle?: string;
    shardQuote?: string;
    pendingBonusQuiz?: { id: string; code: string };
    isEventComplete?: boolean;
  } | null>(null);
  const [showAllClearedCongrats, setShowAllClearedCongrats] = useState(false);
  const [pendingFinalCongrats, setPendingFinalCongrats] = useState(false);
  const [isEventTimeOver, setIsEventTimeOver] = useState(false);

  const fetchCheckpoints = useCallback(async () => {
    setLoading(true);
    setError(null);
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await apiFetch('/api/v1/team/checkpoints', {
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
        });

        if (res.status === 401 || res.status === 403) {
          await refreshUser();
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load Flight VX1998 telemetry.');
        }

        const json = (await res.json()) as { success: boolean; data?: TeamCheckpointsResponse };
        if (json.success && json.data) {
          setData(json.data);
          setLoading(false);
          return;
        }
        throw new Error('Invalid progression data format.');
      } catch (err) {
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, attempt * 400));
          continue;
        }
        setError(err instanceof Error ? err.message : 'Unable to reach server.');
      }
    }
    setLoading(false);
  }, [refreshUser]);

  useEffect(() => {
    void fetchCheckpoints();
  }, [fetchCheckpoints]);

  const activeCheckpointId = data?.summary?.currentCheckpoint?._id;
  useEffect(() => {
    if (!activeCheckpointId) {
      setActivePuzzles([]);
      return;
    }

    let isMounted = true;
    const loadActiveDetails = async () => {
      setLoadingPuzzles(true);
      try {
        const res = await apiFetch(`/api/v1/team/checkpoints/${activeCheckpointId}`);
        if (res.ok) {
          const json = (await res.json()) as {
            success: boolean;
            data?: { puzzles: Puzzle[] };
          };
          if (isMounted && json.success && json.data) {
            setActivePuzzles(json.data.puzzles || []);
          }
        }
      } catch {
        // Non-fatal
      } finally {
        if (isMounted) setLoadingPuzzles(false);
      }
    };

    void loadActiveDetails();
    return () => {
      isMounted = false;
    };
  }, [activeCheckpointId]);

  const handleAnswerChange = (puzzleId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [puzzleId]: val }));
  };

  const handleSubmitAnswer = async (checkpointId: string, puzzleId: string) => {
    const answerVal = answers[puzzleId] || '';
    if (!answerVal.trim()) return;

    setSubmittingPuzzleId(puzzleId);
    setSubmissionFeedback((prev) => {
      const copy = { ...prev };
      delete copy[puzzleId];
      return copy;
    });

    try {
      const res = await apiFetch(`/api/v1/team/checkpoints/${checkpointId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId, answer: answerVal }),
      });

      const json = (await res.json()) as SubmitAnswerResponse;

      if (res.ok && json.success && json.data?.correct) {
        setSubmissionFeedback((prev) => ({
          ...prev,
          [puzzleId]: {
            type: 'success',
            message: `${json.data?.message} (+${json.data?.pointsAwarded} pts)`,
          },
        }));

        setRecentShardBanner(null);
        setCheckinMessage(null);
        const cpCode = data?.summary?.currentCheckpoint?.code || '';
        setLevelClearedModal({
          pointsAwarded: json.data.pointsAwarded ?? 0,
          shardLetter: json.data.rewardShard?.letter,
          shardTitle: json.data.rewardShard?.title,
          shardQuote: json.data.rewardShard?.quote,
          pendingBonusQuiz: json.data.triggerBonusQuiz
            ? { id: checkpointId, code: cpCode }
            : undefined,
          isEventComplete: Boolean(json.data.isEventComplete),
        });
        if (json.data.triggerBonusQuiz && json.data.isEventComplete) {
          setPendingFinalCongrats(true);
        }
        if (!json.data.triggerBonusQuiz) {
          void fetchCheckpoints();
        }
      } else {
        setSubmissionFeedback((prev) => ({
          ...prev,
          [puzzleId]: {
            type: 'error',
            message: json.error?.message || 'Incorrect answer. Please review your clues.',
          },
        }));
        void fetchCheckpoints();
      }
    } catch {
      setSubmissionFeedback((prev) => ({
        ...prev,
        [puzzleId]: {
          type: 'error',
          message: 'Network error during submission. Please retry.',
        },
      }));
    } finally {
      setSubmittingPuzzleId(null);
    }
  };

  const handleUnlockHint = async (checkpointId: string, puzzleId: string, hintNumber: number) => {
    const key = `${puzzleId}-${hintNumber}`;
    setUnlockingHintKey(key);
    try {
      const res = await apiFetch(`/api/v1/team/checkpoints/${checkpointId}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId, hintNumber }),
      });
      const json = (await res.json()) as UnlockHintResponse;

      if (res.ok && json.success && json.data) {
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
        if (!json.data.alreadyUnlocked) {
          void fetchCheckpoints();
        }
      }
    } catch {
      // Non-fatal
    } finally {
      setUnlockingHintKey(null);
      setConfirmingHintKey(null);
    }
  };

  const handleUnlockDestinationHint = async (checkpointId: string) => {
    setUnlockingDestHint(true);
    try {
      const res = await apiFetch(`/api/v1/team/checkpoints/${checkpointId}/destination-hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        await fetchCheckpoints();
      }
    } catch {
      // Non-fatal
    } finally {
      setUnlockingDestHint(false);
      setConfirmingDestHint(false);
    }
  };

  const handleStationQRScan = async (qrPayload: string) => {
    const activeCpId = data?.summary?.currentCheckpoint?._id;
    const isFinalGate = !activeCpId && Boolean(data?.summary?.finalTerminal?.isUnlocked);
    if (!activeCpId && !isFinalGate) return;

    try {
      setIsQRScannerOpen(false);
      setIsVerifyingQR(true);
      setCheckinMessage(null);

      const endpoint = activeCpId
        ? `/api/v1/team/checkpoints/${activeCpId}/checkin`
        : '/api/v1/team/final/checkin';

      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrPayload }),
      });

      const json = (await res.json()) as CheckinResponse;

      if (res.ok && json.success && json.data) {
        setCheckinMessage({
          type: 'success',
          text:
            json.data.message ||
            'Station Plate Verified! You have reached the right location. Presenting your puzzle now...',
        });
        void fetchCheckpoints();
      } else {
        setCheckinMessage({
          type: 'error',
          text:
            json.error?.message ||
            'Wrong Case Plate! This location does not match your current cryptic clue.',
        });
      }
    } catch {
      setCheckinMessage({
        type: 'error',
        text: 'Network error during station verification. Please retry.',
      });
    } finally {
      setIsVerifyingQR(false);
    }
  };

  const totalCheckpoints = data?.summary?.totalCheckpoints ?? 0;
  const completedCount = data?.summary?.completedCheckpoints ?? 0;
  const teamScore = data?.summary?.score ?? 0;
  const routeGroup = data?.summary?.routeGroup;
  const currentCheckpoint = data?.summary?.currentCheckpoint ?? null;
  const unlockedShards = data?.summary?.unlockedNameShards ?? [];
  const finalTerminal = data?.summary?.finalTerminal;
  const completionPercentage =
    totalCheckpoints > 0 ? Math.round((completedCount / totalCheckpoints) * 100) : 0;

  return (
    <div className="flex-1 cipherx-grid-bg">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 w-full space-y-4 sm:space-y-5">
        {/* Flight VX1998 Cockpit Telemetry Banner */}
        {isEventTimeOver && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-950/70 border border-red-500 text-red-200 font-mono text-xs text-center font-bold tracking-wide shadow-[0_0_20px_rgba(239,68,68,0.25)]"
          >
            TIME IS OVER (01:20:00 ELAPSED) &mdash; You may continue finishing, and check your team WhatsApp group for official closing instructions.
          </div>
        )}
        <div className="bg-gradient-to-b from-[#111914] to-[#0b100d] border border-white/10 rounded-lg p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                <span>TEAM PORTAL</span>
                <span> &bull; FLIGHT VX1998 &bull; IN-FLIGHT INVESTIGATION TERMINAL</span>
              </span>
            </div>
            <h1
              aria-label={user?.name}
              className="text-lg sm:text-2xl font-black text-white tracking-tight flex flex-wrap items-center gap-2"
            >
              <span>{user?.name}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-emerald-300 font-mono font-normal">
                TEAM ID: <span>{user?.identifier}</span>
              </span>
              {routeGroup && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono font-bold">
                  GROUP {routeGroup}
                </span>
              )}
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">
              GATE 12, BHOPAL (BHO) &bull; SEAT 12: ELENA ROSS &bull; 6 BLACK-BOX SHARDS
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
            <div className={`px-3 py-2 rounded-md bg-black/50 border text-center ${isEventTimeOver ? 'border-red-500/60' : 'border-white/10'}`}>
              <span className={`text-[9px] font-mono uppercase block tracking-widest ${isEventTimeOver ? 'text-red-400' : 'text-slate-400'}`}>
                EVENT CLOCK
              </span>
              <FlightCountdown
                endsAt={data?.summary?.eventEndsAt}
                onExpire={() => setIsEventTimeOver(true)}
              />
            </div>

            <div className="px-3 py-2 rounded-md bg-black/50 border border-emerald-500/30 text-center">
              <span className="text-[9px] font-mono uppercase text-emerald-400/80 block tracking-widest">
                SCORE
              </span>
              <span className="text-base font-black font-mono text-emerald-400 tabular-nums">
                {teamScore} pts
              </span>
            </div>

            <span className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-md text-[11px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              Active Team Account
            </span>
          </div>
        </div>

        {/* 6 Black-Box Shards Strip (Order-Proof #1..#6) */}
        <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <h2 className="text-xs font-bold font-mono tracking-wider text-emerald-400 uppercase">
              Black-Box Shards &amp; Group Keyword (S1–S6)
            </h2>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {unlockedShards.length} / 6 Shards Recovered
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-w-2xl mx-auto">
            {[1, 2, 3, 4, 5, 6].map((num) => {
              const shard = unlockedShards.find((s) => s.stationNumber === num);
              return (
                <button
                  key={num}
                  type="button"
                  disabled={!shard}
                  onClick={() => shard && setSelectedShardModal(shard)}
                  className={`h-14 rounded-md border flex flex-col items-center justify-center font-mono transition ${
                    shard
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 cursor-pointer hover:bg-emerald-500/25'
                      : 'bg-black/50 border-white/10 text-slate-600 cursor-default'
                  }`}
                >
                  <span className="text-[9px] text-slate-400">SHARD #{num}</span>
                  <span className="text-lg font-black">{shard ? shard.letters : '?'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Story Shard Unlock Banner */}
        {recentShardBanner && (
          <div className="bg-emerald-950/60 border border-emerald-400/60 rounded-lg p-4 space-y-1.5 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 uppercase">
                {recentShardBanner.title} &bull; FRAGMENT LETTER: [{recentShardBanner.letter}]
              </span>
              <button
                type="button"
                onClick={() => setRecentShardBanner(null)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-xs text-slate-200 italic leading-relaxed">{recentShardBanner.quote}</p>
          </div>
        )}

        {/* Flight Progress Telemetry Bar */}
        <div className="bg-[#0c120f] border border-white/10 rounded-lg px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold uppercase tracking-wider text-slate-300">
              Flight VX1998 Campus Route
            </span>
            <span className="font-bold text-emerald-400 tabular-nums">{completionPercentage}% Cleared</span>
          </div>
          <div className="w-full bg-black/60 border border-white/10 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Final Terminal (Email Morse Twist + Vigenère Square) */}
        {finalTerminal?.isUnlocked && (
          <Suspense fallback={<div className="p-4 text-xs font-mono text-emerald-400">Loading Final Terminal...</div>}>
            <FinalTerminalPanel
              finalTerminal={finalTerminal}
              unlockedShards={unlockedShards}
              onRefresh={() => void fetchCheckpoints()}
              onOpenQRScanner={() => setIsQRScannerOpen(true)}
              finalCheckinMessage={checkinMessage}
            />
          </Suspense>
        )}

        {loading ? (
          <div className="bg-[#0c120f] border border-white/10 rounded-lg p-10 text-center text-slate-400">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-emerald-500 mb-3" />
            <p className="text-xs font-mono">Synchronizing Flight VX1998 telemetry...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-800 rounded-lg p-6 text-center text-red-300">
            <p className="font-medium font-mono text-sm">{error}</p>
            <button
              onClick={() => void fetchCheckpoints()}
              className="mt-3 px-4 py-1.5 bg-red-900/60 hover:bg-red-800 rounded text-xs font-mono text-white cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : totalCheckpoints === 0 ? (
          <div className="bg-[#0c120f] border border-white/10 rounded-lg p-10 text-center space-y-3">
            <h2 className="text-lg font-bold text-white font-mono">Flight VX1998 Has Not Departed Yet</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Once Gate 12 pushes back at AB1 Auditorium 2, your first station clue will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {currentCheckpoint && (
              <div className="bg-[#0c120f] border border-emerald-500/40 rounded-lg p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 bg-emerald-500 text-slate-950 rounded text-xs font-mono font-black">
                      CURRENT OBJECTIVE &bull;{' '}
                      {currentCheckpoint.isStationCheckedIn
                        ? currentCheckpoint.code
                        : `STEP #${currentCheckpoint.orderIndex + 1}`}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-black/50 border border-white/10 text-slate-200 font-mono">
                      {currentCheckpoint.points} pts
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-black/50 border border-white/10 text-slate-300 font-mono">
                      Free tries: {Math.max(0, 3 - (currentCheckpoint.wrongAttemptsCount || 0))}/3
                    </span>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono font-bold">
                    STEP #{currentCheckpoint.orderIndex + 1} OF {totalCheckpoints}
                  </span>
                </div>

                {/* Cryptic Destination Clue (Before Check-In) -> Location Confirmed (After Check-In) */}
                <div className="space-y-3">
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {currentCheckpoint.isStationCheckedIn
                      ? currentCheckpoint.title
                      : 'Encrypted Campus Destination'}
                  </h3>

                  {!currentCheckpoint.isStationCheckedIn &&
                    currentCheckpoint.crypticClue && (
                      <div
                        className="p-4 sm:p-6 rounded-lg bg-gradient-to-br from-amber-950/50 via-[#12100a] to-black/80 border border-amber-400/50 shadow-[0_0_24px_rgba(245,158,11,0.14)] space-y-4 select-none"
                        style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
                        onCopy={(e) => e.preventDefault()}
                        onCut={(e) => e.preventDefault()}
                        onContextMenu={(e) => e.preventDefault()}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-amber-300 font-bold uppercase tracking-widest">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                            CASE NOTE // DECODE NEXT LOCATION
                          </span>
                          <span className="text-[10px] font-mono text-amber-400/80 uppercase">
                            ~2 MIN READ · READ WHILE WALKING
                          </span>
                        </div>
                        {(() => {
                          const blocks = currentCheckpoint.crypticClue
                            .split(/\n\n+/)
                            .map((b) => b.trim())
                            .filter(Boolean);
                          const hasHeader =
                            blocks.length > 1 && blocks[0].startsWith('THE NIGHTJAR FILES');
                          const header = hasHeader ? blocks[0] : null;
                          const paragraphs = hasHeader ? blocks.slice(1) : blocks;

                          return (
                            <div className="space-y-3.5">
                              {header && (
                                <p className="text-[11px] sm:text-xs font-mono font-bold tracking-wider text-amber-300/95 uppercase pb-2.5 border-b border-amber-500/25">
                                  {header}
                                </p>
                              )}
                              {paragraphs.map((para, pIdx) => (
                                <p
                                  key={pIdx}
                                  className="text-[15px] sm:text-base text-amber-50/95 font-normal leading-[1.75]"
                                >
                                  {para}
                                </p>
                              ))}
                            </div>
                          );
                        })()}

                        {/* Destination Hint (-30 pts) */}
                        {currentCheckpoint.destinationHintAvailable && (
                        <div className="pt-3 border-t border-amber-500/20">
                          {currentCheckpoint.destinationHintUnlocked &&
                          currentCheckpoint.destinationHintClue ? (
                            <div className="p-3 rounded bg-emerald-950/40 border border-emerald-500/30">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                                DESTINATION CLUE UNLOCKED (-30 PTS)
                              </span>
                              <p className="text-xs font-mono text-emerald-200 leading-relaxed">
                                {currentCheckpoint.destinationHintClue}
                              </p>
                            </div>
                          ) : confirmingDestHint ? (
                            <div className="p-3 rounded bg-red-950/50 border border-red-500/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <p className="text-xs font-mono text-red-200">
                                Warning: This will cost you <strong>30 points</strong>. Unlock destination clue?
                              </p>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={unlockingDestHint}
                                  onClick={() =>
                                    void handleUnlockDestinationHint(currentCheckpoint._id)
                                  }
                                  className="px-3 py-1.5 rounded bg-red-500 hover:bg-red-400 text-white font-mono text-xs font-bold cursor-pointer"
                                >
                                  {unlockingDestHint ? 'Unlocking...' : 'Confirm (-30 pts)'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingDestHint(false)}
                                  className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 font-mono text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono text-slate-400">
                                Stuck finding the location?
                              </span>
                              <button
                                type="button"
                                onClick={() => setConfirmingDestHint(true)}
                                className="px-3 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold cursor-pointer"
                              >
                                Destination Clue (-30 pts)
                              </button>
                            </div>
                          )}
                        </div>
                        )}
                      </div>
                    )}

                  {!currentCheckpoint.crypticClue && currentCheckpoint.locationClue && (
                    <div className="p-3.5 rounded-md bg-black/50 border-l-2 border-emerald-500 text-sm text-slate-200">
                      <span className="text-emerald-400 font-mono text-xs font-bold mr-2">LOCATION:</span>
                      {currentCheckpoint.locationClue}
                    </div>
                  )}
                </div>

                {/* Station Challenge Area */}

                {/* QR Check-In Bar / Verifying Loader / Success Affirmation */}
                {isVerifyingQR ? (
                  <div
                    role="status"
                    className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 flex items-center gap-3"
                  >
                    <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                        VERIFYING CASE PLATE...
                      </p>
                      <p className="text-xs font-mono text-slate-300">
                        Checking your scanned QR against this station.
                      </p>
                    </div>
                  </div>
                ) : checkinMessage?.type === 'success' && currentCheckpoint.isStationCheckedIn ? (
                  <div
                    role="status"
                    className="p-4 rounded-lg border bg-emerald-500/20 border-emerald-400 text-emerald-100 shadow-[0_0_25px_rgba(16,185,129,0.28)] transition-all duration-300"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-mono font-black text-base shrink-0 animate-bounce">
                        ✓
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-mono font-black uppercase tracking-wider text-emerald-300">
                          GOOD! YOU REACHED THE RIGHT LOCATION
                        </p>
                        <p className="text-xs font-mono text-emerald-100 leading-relaxed">
                          {checkinMessage.text}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className={`p-3.5 rounded-md border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-all duration-300 ${
                        currentCheckpoint.isStationCheckedIn
                          ? 'bg-emerald-950/35 border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                          : 'bg-black/50 border-white/10'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">
                          CASE PLATE CHECK-IN:
                        </span>
                        <span
                          className={`text-xs font-mono font-bold flex items-center gap-2 ${
                            currentCheckpoint.isStationCheckedIn ? 'text-emerald-300' : 'text-white'
                          }`}
                        >
                          {currentCheckpoint.isStationCheckedIn ? (
                            <>
                              <span className="inline-flex w-4 h-4 rounded-full bg-emerald-500/25 border border-emerald-400 text-emerald-300 items-center justify-center text-[10px]">
                                ✓
                              </span>
                              STATION PLATE VERIFIED • PUZZLE UNLOCKED
                            </>
                          ) : (
                            'SCAN STATION QR OR ENTER CODE'
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsQRScannerOpen(true)}
                        className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black rounded-md transition cursor-pointer shrink-0"
                      >
                        {currentCheckpoint.isStationCheckedIn ? 'RE-SCAN PLATE' : 'SCAN / ENTER STATION CODE'}
                      </button>
                    </div>

                    {checkinMessage?.type === 'error' && (
                      <div
                        role="status"
                        className="p-4 rounded-lg border bg-red-500/15 border-red-400 text-red-200 transition-all duration-300"
                      >
                        <p className="text-xs font-mono leading-relaxed">{checkinMessage.text}</p>
                      </div>
                    )}
                  </>
                )}

                {/* Station Challenge Area (Gated Behind Case Plate Check-In) */}
                {!currentCheckpoint.isStationCheckedIn ? (
                  <div className="bg-black/40 border border-white/10 rounded-lg p-4 text-center space-y-1.5 font-mono">
                    <p className="text-xs font-bold text-slate-300 uppercase">
                      STATION PUZZLE LOCKED
                    </p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                      Decode the clue above, go to the destination, and scan its QR to unlock the puzzle.
                    </p>
                  </div>
                ) : (
                <div className="bg-black/40 border border-white/10 rounded-lg p-4 sm:p-5 space-y-5">
                  {loadingPuzzles ? (
                    <p className="text-xs font-mono text-slate-400 py-3">Loading station challenge...</p>
                  ) : activePuzzles.length === 0 ? (
                    <p className="text-xs text-slate-400">No puzzle attached to this station.</p>
                  ) : (
                    <div className="space-y-5">
                      {currentCheckpoint.description && (
                        <div className="p-3.5 rounded-md bg-emerald-950/25 border-l-2 border-emerald-400 space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                            CASE FILE // STATION BRIEFING
                          </span>
                          <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                            {currentCheckpoint.description}
                          </p>
                        </div>
                      )}
                      {activePuzzles.map((puz, idx) => {
                        const puzzleId = puz._id;
                        const currentAnswer = answers[puzzleId] || '';
                        const isSubmitting = submittingPuzzleId === puzzleId;
                        const feedback = submissionFeedback[puzzleId];
                        const vType = puz.variantMetadata?.type;

                        return (
                          <div key={puzzleId || idx} className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-base sm:text-lg font-bold text-white">{puz.title}</span>
                              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-emerald-300 font-mono">
                                {puz.puzzleType === 'text_input'
                                  ? 'Decryption / Passcode'
                                  : puz.puzzleType === 'multiple_choice'
                                  ? 'Multiple Choice'
                                  : 'Volunteer Verification'}
                              </span>
                            </div>

                            <div
                              className="space-y-4 select-none"
                              style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
                              onCopy={(e) => e.preventDefault()}
                              onCut={(e) => e.preventDefault()}
                              onContextMenu={(e) => e.preventDefault()}
                            >
                              <div className="p-3.5 rounded bg-black/60 border border-white/10 text-sm text-slate-200 leading-relaxed">
                                {puz.prompt}
                              </div>

                              {/* Dispatch Station Gadget by variantMetadata.type */}
                              <Suspense fallback={<div className="p-3 text-xs font-mono text-emerald-400">Loading Puzzle Module...</div>}>
                                {vType === 'binary_caesar' && (
                                  <BinaryCaesarPuzzle binary={puz.variantMetadata?.binary} />
                                )}
                                {vType === 'morse' && (
                                  <MorseRadioPuzzle morseCode={puz.variantMetadata?.morse} />
                                )}
                                {vType === 'atbash_a1z26' && (
                                  <GalleyReceiptPuzzle receipt={puz.variantMetadata?.receipt} />
                                )}
                                {vType === 'pattern_chain' && (
                                  <BlueprintChainPuzzle
                                    occ={puz.variantMetadata?.occ}
                                    frontMax={puz.variantMetadata?.frontMax}
                                    westMax={puz.variantMetadata?.westMax}
                                    letters={puz.variantMetadata?.letters}
                                  />
                                )}
                                {vType === 'python_debug' && (
                                  <PythonDebuggerPuzzle
                                    matrix={puz.variantMetadata?.matrix}
                                    hops={puz.variantMetadata?.hops}
                                  />
                                )}
                                {vType === 'bus_logic' && (
                                  <BusBayLogicPuzzle
                                    clues={puz.variantMetadata?.clues}
                                    loads={puz.variantMetadata?.loads}
                                  />
                                )}
                              </Suspense>
                            </div>

                            {/* Multiple Choice Options */}
                            {puz.puzzleType === 'multiple_choice' && puz.options && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {puz.options.map((opt, optIdx) => (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() => handleAnswerChange(puzzleId, opt)}
                                    className={`p-3 rounded-md border text-left text-xs font-mono cursor-pointer ${
                                      currentAnswer === opt
                                        ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                                        : 'bg-black/50 border-white/10 text-slate-300'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Text Input */}
                            {puz.puzzleType === 'text_input' && (
                              <div className="space-y-1.5">
                                <label
                                  htmlFor={`input-${puzzleId}`}
                                  className="text-xs font-mono text-slate-400 block"
                                >
                                  Enter Solution / Decrypted Passcode:
                                </label>
                                <input
                                  id={`input-${puzzleId}`}
                                  type="text"
                                  value={currentAnswer}
                                  onChange={(e) => handleAnswerChange(puzzleId, e.target.value)}
                                  placeholder="Type your decrypted string or passcode..."
                                  className="w-full px-3.5 py-2.5 rounded-md bg-black border border-white/15 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono text-sm uppercase"
                                />
                              </div>
                            )}

                            {feedback && (
                              <div
                                className={`p-3 rounded text-xs font-mono border ${
                                  feedback.type === 'success'
                                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                                    : 'bg-red-500/15 border-red-400 text-red-200'
                                }`}
                              >
                                {feedback.message}
                              </div>
                            )}

                            {puz.puzzleType !== 'volunteer_verified' && (
                              <button
                                type="button"
                                disabled={isSubmitting || !currentAnswer.trim()}
                                onClick={() =>
                                  void handleSubmitAnswer(currentCheckpoint._id, puzzleId)
                                }
                                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-black uppercase rounded-md cursor-pointer"
                              >
                                {isSubmitting ? 'Verifying...' : 'Submit Passcode'}
                              </button>
                            )}

                            {/* Paid Hints (-10 / -25) */}
                            {puz.hints && puz.hints.length > 0 && (
                              <div className="pt-3 border-t border-white/10 space-y-2">
                                <span className="text-[11px] font-mono text-slate-400 uppercase block">
                                  Station Hints
                                </span>
                                {puz.hints.map((h) => {
                                  const hintKey = `${puzzleId}-${h.hintNumber}`;
                                  return (
                                    <div
                                      key={h.hintNumber}
                                      className="p-3 rounded bg-black/50 border border-white/10 space-y-2"
                                    >
                                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                        <div>
                                          <span className="text-xs font-mono font-bold text-slate-200">
                                            Puzzle Clue
                                          </span>
                                          {h.isUnlocked && h.clue ? (
                                            <p className="text-xs font-mono whitespace-pre-wrap text-emerald-300 mt-1">
                                              {h.clue}
                                            </p>
                                          ) : (
                                            <span className="text-[11px] font-mono text-amber-400 ml-2">
                                              (-{h.penaltyPoints} pts)
                                            </span>
                                          )}
                                        </div>

                                        {!h.isUnlocked && confirmingHintKey !== hintKey && (
                                          <button
                                            type="button"
                                            disabled={unlockingHintKey === hintKey}
                                            onClick={() => setConfirmingHintKey(hintKey)}
                                            className="px-3 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold cursor-pointer shrink-0"
                                          >
                                            Unlock Clue (-{h.penaltyPoints} pts)
                                          </button>
                                        )}
                                      </div>

                                      {!h.isUnlocked && confirmingHintKey === hintKey && (
                                        <div className="p-2.5 rounded bg-red-950/50 border border-red-500/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                          <p className="text-xs font-mono text-red-200">
                                            Warning: This will cost you <strong>{h.penaltyPoints} points</strong>. Unlock anyway?
                                          </p>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              disabled={unlockingHintKey === hintKey}
                                              onClick={() =>
                                                void handleUnlockHint(
                                                  currentCheckpoint._id,
                                                  puzzleId,
                                                  h.hintNumber
                                                )
                                              }
                                              className="px-3 py-1 rounded bg-red-500 hover:bg-red-400 text-white font-mono text-xs font-bold cursor-pointer"
                                            >
                                              {unlockingHintKey === hintKey
                                                ? 'Unlocking...'
                                                : `Confirm (-${h.penaltyPoints} pts)`}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmingHintKey(null)}
                                              className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 font-mono text-xs cursor-pointer"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}
              </div>
            )}

            {/* Route Progress Overview */}
            <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                Your Assigned Route ({routeGroup ? `Group ${routeGroup}` : 'Sequence'})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data?.checkpoints.map((cp) => (
                  <div
                    key={cp._id}
                    className={`p-3 rounded-md border font-mono text-xs space-y-1 ${
                      cp.status === 'completed'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : cp.status === 'unlocked'
                        ? 'bg-white/5 border-emerald-400 text-white'
                        : 'bg-black/40 border-white/10 text-slate-500'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="font-bold">#{cp.orderIndex + 1}</span>
                      <span className="uppercase text-[10px]">{cp.status}</span>
                    </div>
                    <p className="font-semibold truncate">
                      {cp.status === 'locked' || (cp.status === 'unlocked' && !cp.isStationCheckedIn)
                        ? 'Encrypted Destination'
                        : cp.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Level Cleared Celebration Overlay */}
      {levelClearedModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-sm w-full bg-[#0a1410] border-2 border-emerald-400 rounded-xl p-6 text-center space-y-4 shadow-[0_0_50px_rgba(16,185,129,0.4)] animate-[pulse_1.8s_ease-in-out_1]">
            <div className="w-16 h-16 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center text-3xl font-mono font-black mx-auto shadow-[0_0_25px_rgba(16,185,129,0.6)] animate-bounce">
              ✓
            </div>
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
                LEVEL CLEARED
              </span>
              <h3 className="text-2xl font-black text-white tracking-tight">
                Station Complete!
              </h3>
              <p className="text-sm font-mono font-bold text-emerald-300">
                +{levelClearedModal.pointsAwarded} pts awarded
              </p>
            </div>
            {levelClearedModal.shardLetter && (
              <div className="p-3 rounded-lg bg-black/50 border border-emerald-500/40 font-mono space-y-1.5">
                <span className="text-[10px] uppercase text-slate-400 block">
                  {levelClearedModal.shardTitle || 'BLACK-BOX SHARD RECOVERED'}
                </span>
                <span className="text-xl font-black text-emerald-300 tracking-widest block">
                  [{levelClearedModal.shardLetter}]
                </span>
                {levelClearedModal.shardQuote && (
                  <p className="text-[11px] text-slate-300 italic leading-relaxed pt-1 border-t border-white/10">
                    {levelClearedModal.shardQuote}
                  </p>
                )}
              </div>
            )}
            {levelClearedModal.pendingBonusQuiz && (
              <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-400/60 font-mono space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                  ⚡ FAST SOLVER UNLOCKED
                </span>
                <p className="text-xs text-amber-100 leading-relaxed">
                  You solved the puzzle quickly! Here is a 7-question Bonus Quiz (+35 pts max) for you.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                const pending = levelClearedModal.pendingBonusQuiz;
                const eventDone = levelClearedModal.isEventComplete;
                setLevelClearedModal(null);
                if (pending) {
                  setBonusQuizCp(pending);
                } else if (eventDone) {
                  setShowAllClearedCongrats(true);
                }
              }}
              className="w-full py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              {levelClearedModal.pendingBonusQuiz
                ? 'Continue to Bonus Quiz →'
                : levelClearedModal.isEventComplete
                ? 'Continue →'
                : 'Continue to Next Clue'}
            </button>
          </div>
        </div>
      )}

      {/* All 6 Shards Recovered Congrats -> Final Destination Prompt */}
      {showAllClearedCongrats && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-gradient-to-br from-emerald-950/90 via-[#0a1410] to-amber-950/40 border-2 border-amber-400 rounded-xl p-6 text-center space-y-5 shadow-[0_0_60px_rgba(245,158,11,0.35)]">
            <div className="w-16 h-16 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-3xl font-mono font-black mx-auto shadow-[0_0_25px_rgba(245,158,11,0.6)] animate-bounce">
              ★
            </div>
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded bg-emerald-500/20 border border-emerald-400/60 text-[10px] font-mono font-black uppercase tracking-widest text-emerald-300">
                ALL 6 STATIONS CLEARED!
              </span>
              <h3 className="text-2xl font-black text-white tracking-tight">
                Congratulations, Investigators!
              </h3>
              <p className="text-xs sm:text-sm font-mono text-amber-200 animate-pulse pt-1">
                Are you ready for your final destination clue?
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllClearedCongrats(false)}
              className="w-full py-3 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              Reveal Final Destination Clue &rarr;
            </button>
          </div>
        </div>
      )}

        {/* QR Scanner Modal */}
        {isQRScannerOpen && (
          <Suspense fallback={null}>
            <QRScannerModal
              isOpen={isQRScannerOpen}
              onClose={() => setIsQRScannerOpen(false)}
              onScanSuccess={(payload) => void handleStationQRScan(payload)}
              expectedStationCode={
                currentCheckpoint
                  ? currentCheckpoint.isStationCheckedIn
                    ? currentCheckpoint.code
                    : `STEP #${(currentCheckpoint.orderIndex ?? 0) + 1}`
                  : 'FINAL GATE'
              }
              expectedStationTitle={
                currentCheckpoint
                  ? currentCheckpoint.isStationCheckedIn
                    ? currentCheckpoint.title
                    : 'Scan the Case Plate QR at your destination'
                  : 'Scan the Final Gate QR at your final destination'
              }
            />
          </Suspense>
        )}

        {/* 5-Question Fast-Solver Bonus Quiz Modal */}
        {bonusQuizCp !== null && (
          <Suspense fallback={null}>
            <BonusQuizModal
              isOpen={bonusQuizCp !== null}
              checkpointId={bonusQuizCp?.id ?? null}
              checkpointCode={bonusQuizCp?.code ?? null}
              onClose={() => {
                setBonusQuizCp(null);
                void fetchCheckpoints();
                if (pendingFinalCongrats) {
                  setPendingFinalCongrats(false);
                  setShowAllClearedCongrats(true);
                }
              }}
            />
          </Suspense>
        )}

        {/* Shard Quote Viewer Modal */}
        {selectedShardModal && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-[#0c120f] border border-emerald-500/40 rounded-lg p-5 space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">
                  SHARD #{selectedShardModal.stationNumber} &bull; LETTER [{selectedShardModal.letters}]
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedShardModal(null)}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <p className="text-xs font-bold text-white">{selectedShardModal.title}</p>
              <p className="text-xs text-slate-200 italic leading-relaxed">
                {selectedShardModal.quote}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

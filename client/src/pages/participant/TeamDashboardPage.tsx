import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import type {
  TeamCheckpointsResponse,
  Puzzle,
  SubmitAnswerResponse,
  UnlockHintResponse,
  CheckinResponse,
} from '../../types/gameplay';
import { QRScannerModal } from '../../components/QRScannerModal';
import { AudioMorsePlayer } from '../../components/puzzles/AudioMorsePlayer';
import { RotatingCipherWheel } from '../../components/puzzles/RotatingCipherWheel';
import { CircuitBreakerPuzzle } from '../../components/puzzles/CircuitBreakerPuzzle';
import { CodeDebuggerPuzzle } from '../../components/puzzles/CodeDebuggerPuzzle';
import { ForensicPhotoPuzzle } from '../../components/puzzles/ForensicPhotoPuzzle';
import { BinarySeatMatrixPuzzle } from '../../components/puzzles/BinarySeatMatrixPuzzle';
import { SafetyCardModal } from '../../components/puzzles/SafetyCardModal';

const THE_12TH_PASSENGER_NAME = 'SIDDHARTHRAO'.split('');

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

  // QR Scanner & Safety Card modal state
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isSafetyCardOpen, setIsSafetyCardOpen] = useState(false);
  const [checkinMessage, setCheckinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Countdown to Touchdown (17:45:00 PM)
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 1,
    minutes: 45,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date();
      const target = new Date();
      target.setHours(17, 45, 0, 0);

      const diff = target.getTime() - now.getTime();
      if (diff <= 0) {
        return { hours: 0, minutes: 0, seconds: 0 };
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      return { hours, minutes, seconds };
    };

    setTimeLeft(calculateTimeRemaining());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const fetchCheckpoints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/v1/team/checkpoints');
      if (!res.ok) {
        throw new Error('Failed to load flight progression telemetry.');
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
      setError(err instanceof Error ? err.message : 'Telemetry sync error.');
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
      // Non-fatal
    } finally {
      setLoadingPuzzles(false);
    }
  };

  useEffect(() => {
    void fetchCheckpoints();
  }, [fetchCheckpoints]);

  const handleAnswerChange = (puzzleId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [puzzleId]: val }));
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

        setAnswers((prev) => ({ ...prev, [puzzleId]: '' }));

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
    }
  };

  const handleStationQRScan = async (qrPayload: string) => {
    const activeCpId = currentCheckpoint?._id;
    if (!activeCpId) return;

    try {
      setIsQRScannerOpen(false);
      setCheckinMessage(null);

      const res = await fetch(`/api/v1/team/checkpoints/${activeCpId}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrPayload }),
      });

      const json = (await res.json()) as CheckinResponse;

      if (res.ok && json.success && json.data) {
        setCheckinMessage({
          type: 'success',
          text: json.data.message || 'Boarding Pass Verified! Zone Challenge Unlocked.',
        });
        void fetchCheckpoints();
      } else {
        setCheckinMessage({
          type: 'error',
          text: json.error?.message || 'Invalid Boarding Pass QR for this Zone.',
        });
      }
    } catch {
      setCheckinMessage({
        type: 'error',
        text: 'Network error during station verification. Please retry.',
      });
    }
  };

  const totalCheckpoints = data?.summary?.totalCheckpoints ?? 0;
  const completedCount = data?.summary?.completedCheckpoints ?? 0;
  const teamScore = data?.summary?.score ?? 0;
  const currentCheckpoint = data?.summary?.currentCheckpoint ?? null;
  const completionPercentage =
    totalCheckpoints > 0 ? Math.round((completedCount / totalCheckpoints) * 100) : 0;
  const isMissionComplete = totalCheckpoints > 0 && completedCount === totalCheckpoints;

  // Calculate revealed 12th Passenger name letters based on completed checkpoints
  const lettersPerStation = totalCheckpoints > 0 ? Math.ceil(12 / totalCheckpoints) : 3;
  const revealedLettersCount = Math.min(12, completedCount * lettersPerStation);

  return (
    <div className="flex-1 cipherx-grid-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full space-y-5">
      {/* Flight 12X Cockpit Telemetry Banner */}
      <div className="bg-[#040906] border border-[#00ff66]/35 rounded-md p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-[#00ff66]" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#00ff66]">
              <span>TEAM PORTAL</span>
              <span> &bull; FLIGHT 12X &bull; IN-FLIGHT INVESTIGATION TERMINAL</span>
            </span>
          </div>
          <h1 aria-label={user?.name} className="text-xl sm:text-2xl font-black text-white tracking-tight flex flex-wrap items-center gap-2.5">
            <span>{user?.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-sm bg-black border border-[#00ff66]/30 text-emerald-300 font-mono font-normal">
              PASSENGER ID: <span>{user?.identifier}</span>
            </span>
          </h1>
          <p className="text-[11px] text-slate-400 font-mono">
            AIRBORNE OVER OPEN OCEAN &bull; 11 ON MANIFEST &bull; 12 IN CABIN
          </p>
        </div>

        {/* Flight Telemetry Status Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-sm bg-black border border-[#00ff66]/25 text-center">
            <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-widest">
              TIME TO TOUCHDOWN
            </span>
            <span className="text-base font-black font-mono text-amber-400 tabular-nums">
              {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-sm bg-black border border-[#00ff66]/40 text-center">
            <span className="text-[10px] font-mono uppercase text-[#00ff66]/80 block tracking-widest">
              SCORE
            </span>
            <span className="text-base font-black font-mono text-[#00ff66] tabular-nums">{teamScore} pts</span>
          </div>

          <span className="inline-flex items-center px-2.5 py-1.5 rounded-sm text-[11px] font-mono bg-emerald-950/60 text-emerald-300 border border-[#00ff66]/30">
            Active Team Account
          </span>

          <button
            onClick={() => void logout()}
            className="px-3 py-2 rounded-sm bg-black hover:bg-slate-900 text-slate-400 hover:text-white text-xs font-mono transition cursor-pointer border border-slate-800"
          >
            Logout
          </button>
        </div>
      </div>

      {/* The 12th Passenger Mystery Shards HUD */}
      <div className="bg-[#040906] border border-[#00ff66]/30 rounded-md p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-xs font-bold font-mono tracking-wider text-[#00ff66] uppercase">
            The 12th Passenger Cipher Decryption Shards
          </h2>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {revealedLettersCount} / 12 Letters Decoded
          </span>
        </div>

        {/* 12-Slot Character Grid */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 py-1">
          {THE_12TH_PASSENGER_NAME.map((char, idx) => {
            const isRevealed = idx < revealedLettersCount;
            return (
              <div
                key={idx}
                className={`w-8 h-10 sm:w-10 sm:h-12 rounded-sm border flex flex-col items-center justify-center font-mono font-black text-sm sm:text-lg transition-colors ${
                  isRevealed
                    ? 'bg-[#071a0e] border-[#00ff66] text-[#00ff66]'
                    : 'bg-black border-slate-800 text-slate-700'
                }`}
              >
                <span>{isRevealed ? char : '?'}</span>
                <span className="text-[8px] font-mono text-slate-600 font-normal">#{idx + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Flight Progress Telemetry Bar */}
      <div className="bg-[#040906] border border-[#00ff66]/25 rounded-md px-4 py-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold uppercase tracking-wider text-slate-300">
            Flight 12X Zone Investigation Route
          </span>
          <span className="font-bold text-[#00ff66] tabular-nums">{completionPercentage}% Cleared</span>
        </div>
        <div className="w-full bg-black border border-[#00ff66]/20 rounded-sm h-2 overflow-hidden">
          <div
            className="bg-[#00ff66] h-2 transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Mission Accomplished Victory Banner */}
      {isMissionComplete && (
        <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-cyan-950/70 border-2 border-emerald-500 rounded-2xl p-8 text-center space-y-4 shadow-2xl shadow-emerald-950/50">
          <div className="w-16 h-16 rounded-full bg-emerald-900/80 border border-emerald-400 text-emerald-300 flex items-center justify-center text-3xl mx-auto font-mono">
            &#10003;
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            TOUCHDOWN REACHED &bull; THE 12TH PASSENGER UNMASKED
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            All zone ciphers resolved. You have identified <strong className="text-cyan-300">SIDDHARTH RAO</strong>,
            the former cabin designer. Report immediately to <strong className="text-white">AB1 Auditorium 2 (Gate 12)</strong> for
            the Final Showdown!
          </p>
          <div className="pt-2">
            <span className="inline-block px-5 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 font-mono font-bold text-sm border border-emerald-500/40">
              Total Score: {teamScore} Points
            </span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mb-3" />
          <p className="text-sm font-mono">Synchronizing cabin telemetry...</p>
        </div>
      ) : error ? (
        <div className="bg-red-950/40 border border-red-800 rounded-2xl p-6 text-center text-red-300">
          <p className="font-medium font-mono">{error}</p>
          <button
            onClick={() => void fetchCheckpoints()}
            className="mt-3 px-4 py-1.5 bg-red-900/60 hover:bg-red-800 rounded-lg text-xs font-mono text-white transition cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      ) : totalCheckpoints === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center text-2xl mx-auto font-mono">
            12X
          </div>
          <h2 className="text-xl font-bold text-white">Flight 12X Has Not Departed Yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            The flight crew is preparing the cabin. Once Gate 12 pushes back, your first objective will
            appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Checkpoint Card */}
          {currentCheckpoint && (
            <div className="bg-[#040906] border border-[#00ff66]/45 rounded-md p-5 sm:p-6 space-y-5">
              {/* Header tags */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#00ff66]/20 pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className="px-2.5 py-1 bg-[#00ff66] text-black rounded-sm text-xs font-mono font-black tracking-wider">
                    CURRENT OBJECTIVE &bull; {currentCheckpoint.code}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-black border border-[#00ff66]/30 text-slate-200 font-mono">
                    {currentCheckpoint.points} pts
                  </span>
                  {currentCheckpoint.penaltyPointsIncurred !== undefined &&
                    currentCheckpoint.penaltyPointsIncurred > 0 && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-amber-950 text-amber-300 border border-amber-700 font-mono">
                        -{currentCheckpoint.penaltyPointsIncurred} pts penalty
                      </span>
                    )}
                </div>
                <div className="text-xs text-[#00ff66] font-mono font-bold">
                  CABIN ZONE #{currentCheckpoint.orderIndex + 1}
                </div>
              </div>

              {/* Station Titles & Location Clue */}
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {currentCheckpoint.title}
                </h3>
                {currentCheckpoint.locationClue && (
                  <div className="mt-3 p-3.5 rounded-sm bg-black border-l-2 border-[#00ff66] flex items-start space-x-3">
                    <span className="text-[#00ff66] font-mono text-xs font-bold shrink-0 pt-0.5">
                      LOCATION:
                    </span>
                    <p className="text-sm text-slate-200 font-medium leading-relaxed">
                      {currentCheckpoint.locationClue}
                    </p>
                  </div>
                )}
              </div>

              {/* In-App QR Scanner Verification Action */}
              <div className="p-4 rounded-sm bg-black border border-[#00ff66]/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                    PHYSICAL CHECK-IN STATUS:
                  </span>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-2 h-2 ${
                        currentCheckpoint.isStationCheckedIn ? 'bg-[#00ff66]' : 'bg-amber-400'
                      }`}
                    />
                    <span className="text-xs font-mono font-bold text-white">
                      {currentCheckpoint.isStationCheckedIn
                        ? 'BOARDING PASS VERIFIED • ZONE ACCESSED'
                        : 'PENDING ARRIVAL AT CHECKPOINT LOCATION'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQRScannerOpen(true)}
                  className="px-4 py-2.5 bg-[#00ff66] hover:bg-emerald-400 text-black font-mono text-xs font-black rounded-sm transition cursor-pointer flex items-center justify-center space-x-2 shrink-0"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                    <rect x="7" y="7" width="10" height="10" rx="1" />
                  </svg>
                  <span>{currentCheckpoint.isStationCheckedIn ? 'RE-SCAN ZONE QR' : 'SCAN ZONE BOARDING PASS'}</span>
                </button>
              </div>

              {/* Checkin Alert Banner */}
              {checkinMessage && (
                <div
                  className={`p-3 rounded-sm text-xs font-mono border flex items-center space-x-2 ${
                    checkinMessage.type === 'success'
                      ? 'bg-[#071a0e] border-[#00ff66] text-emerald-200'
                      : 'bg-red-950/80 border-red-500 text-red-200'
                  }`}
                >
                  <span>{checkinMessage.type === 'success' ? '[OK]' : '[ERR]'}</span>
                  <span>{checkinMessage.text}</span>
                </div>
              )}

              {/* Interactive Challenge & Embedded Gadgets */}
              <div className="bg-black border border-[#00ff66]/20 rounded-md p-4 sm:p-5 space-y-5">
                <div className="flex items-center justify-between border-b border-[#00ff66]/15 pb-2.5">
                  <h4 className="text-xs font-mono font-bold text-slate-300 tracking-wider uppercase">
                    Cabin Objective &bull; {activePuzzles.length} Challenge Assigned
                  </h4>
                  <span className="text-xs font-mono text-emerald-400">
                    FLIGHT 12X ENCRYPTED
                  </span>
                </div>

                {loadingPuzzles ? (
                  <p className="text-sm font-mono text-slate-500 py-4">Decrypting cabin challenge...</p>
                ) : activePuzzles.length === 0 ? (
                  <p className="text-sm text-slate-400 py-2">
                    Proceed to the checkpoint zone. Physical passenger task in progress.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {activePuzzles.map((puz, idx) => {
                      const puzzleId = puz._id;
                      const currentAnswer = answers[puzzleId] || '';
                      const isSubmitting = submittingPuzzleId === puzzleId;
                      const feedback = submissionFeedback[puzzleId];

                      const titleLower = puz.title.toLowerCase();
                      const promptLower = puz.prompt.toLowerCase();

                      const isMorse =
                        titleLower.includes('morse') ||
                        promptLower.includes('morse') ||
                        titleLower.includes('radio');

                      const isCipher =
                        titleLower.includes('caesar') ||
                        titleLower.includes('rot') ||
                        titleLower.includes('shift') ||
                        titleLower.includes('cipher') ||
                        promptLower.includes('shift');

                      const isBlackout =
                        titleLower.includes('blackout') ||
                        titleLower.includes('circuit') ||
                        titleLower.includes('power') ||
                        promptLower.includes('voltage');

                      const isDebug =
                        titleLower.includes('debug') ||
                        titleLower.includes('manifest') ||
                        titleLower.includes('pen') ||
                        promptLower.includes('script');

                      const isPhoto =
                        titleLower.includes('photo') ||
                        titleLower.includes('forensic') ||
                        promptLower.includes('exposure');

                      const isBinary =
                        titleLower.includes('binary') ||
                        titleLower.includes('ring') ||
                        titleLower.includes('seat matrix');

                      const isSafety =
                        titleLower.includes('12th passenger') ||
                        titleLower.includes('safety card') ||
                        titleLower.includes('identify');

                      return (
                        <div
                          key={puzzleId || idx}
                          className="space-y-4 border border-emerald-500/25 rounded-xl p-5 bg-[#030a06]"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <span className="text-lg font-bold text-white">{puz.title}</span>
                            <span className="text-xs px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 font-mono w-fit">
                              {puz.puzzleType === 'text_input'
                                ? 'Decryption / Passcode'
                                : puz.puzzleType === 'multiple_choice'
                                ? 'Multiple Choice'
                                : 'Volunteer Verification'}
                            </span>
                          </div>

                          <div className="p-4 rounded-lg bg-black border border-emerald-500/20 text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                            {puz.prompt}
                          </div>

                          {/* Dynamic Interactive Gadget Embeds */}
                          {isMorse && <AudioMorsePlayer title={puz.title} />}
                          {isCipher && (
                            <RotatingCipherWheel
                              onDecryptedTextSelect={(decoded) => handleAnswerChange(puzzleId, decoded)}
                            />
                          )}
                          {isBlackout && (
                            <CircuitBreakerPuzzle
                              onSolutionReveal={(code) => handleAnswerChange(puzzleId, code)}
                            />
                          )}
                          {isDebug && <CodeDebuggerPuzzle />}
                          {isPhoto && <ForensicPhotoPuzzle />}
                          {isBinary && <BinarySeatMatrixPuzzle />}
                          {isSafety && (
                            <div className="p-4 rounded-xl bg-black border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="space-y-1">
                                <span className="text-xs font-mono font-bold text-emerald-400 uppercase block">
                                  FINAL EVIDENCE // SEAT 12 POCKET
                                </span>
                                <p className="text-xs text-slate-300 font-mono">
                                  &ldquo;Nobody reads the safety card either.&rdquo; Inspect the fine print closely.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setIsSafetyCardOpen(true)}
                                className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-black uppercase tracking-wider cursor-pointer shrink-0"
                              >
                                Inspect Safety Card
                              </button>
                            </div>
                          )}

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
                                          ? 'bg-cyan-600/20 border-cyan-500 text-white shadow-md shadow-cyan-500/10'
                                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                                      }`}
                                    >
                                      <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                                          isSelected
                                            ? 'bg-cyan-500 text-white'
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
                                Enter Solution / Decrypted Passcode:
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
                                  placeholder="Type your decrypted string or passcode..."
                                  disabled={isSubmitting}
                                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm font-mono uppercase"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleAnswerSubmit(currentCheckpoint._id, puzzleId)
                                  }
                                  disabled={isSubmitting || !currentAnswer.trim()}
                                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shrink-0 shadow-lg shadow-emerald-950/50"
                                >
                                  {isSubmitting ? (
                                    <>
                                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                      <span>Verifying...</span>
                                    </>
                                  ) : (
                                    <span>Submit Passcode</span>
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
                                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl transition cursor-pointer flex items-center justify-center space-x-2"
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

                          {/* Feedback Banner */}
                          {feedback && (
                            <div
                              className={`p-3.5 rounded-xl text-sm font-medium border flex items-center space-x-2 ${
                                feedback.type === 'success'
                                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                                  : 'bg-red-950/80 border-red-500 text-red-200'
                              }`}
                            >
                              <span>{feedback.type === 'success' ? '✓' : '✗'}</span>
                              <span>{feedback.message}</span>
                            </div>
                          )}

                          {/* Hints Component */}
                          {puz.hints && puz.hints.length > 0 && (
                            <div className="pt-3 border-t border-slate-800 space-y-3">
                              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
                                Flight Manifest Clues:
                              </span>
                              <div className="space-y-2">
                                {puz.hints.map((hint) => {
                                  const hintKey = `${puzzleId}-${hint.hintNumber}`;
                                  const isUnlocking = unlockingHintKey === hintKey;

                                  return (
                                    <div
                                      key={hint.hintNumber}
                                      className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                    >
                                      <div className="space-y-1">
                                        <div className="flex items-center space-x-2">
                                          <span className="font-mono text-xs font-bold text-amber-400">
                                            Clue #{hint.hintNumber}
                                          </span>
                                          <span className="text-xs text-slate-400 font-mono">
                                            (-{hint.penaltyPoints} pts penalty)
                                          </span>
                                        </div>
                                        {hint.isUnlocked && hint.clue ? (
                                          <p className="text-sm text-amber-200/90 font-medium italic pt-1">
                                            &ldquo;{hint.clue}&rdquo;
                                          </p>
                                        ) : (
                                          <p className="text-xs text-slate-500 italic font-mono">
                                            Cipher clue concealed. Unlock to view.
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
                                          className="px-3.5 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-300 text-xs font-mono font-bold transition cursor-pointer shrink-0 disabled:opacity-50"
                                        >
                                          {isUnlocking ? 'Unlocking...' : 'Unlock Clue'}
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

          {/* Full Aircraft Cabin Route */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider">
              Flight 12X Cabin Zone Manifest
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {data?.checkpoints.map((cp) => {
                const isCompleted = cp.status === 'completed';
                const isUnlocked = cp.status === 'unlocked';
                const isLocked = cp.status === 'locked';

                return (
                  <div
                    key={cp._id}
                    className={`rounded-xl p-4 border transition flex flex-col justify-between space-y-3 ${
                      isCompleted
                        ? 'bg-emerald-950/20 border-emerald-500/50 text-slate-300'
                        : isUnlocked
                        ? 'bg-cyan-950/20 border-cyan-500/70 text-white'
                        : 'bg-slate-900/40 border-slate-800/60 opacity-60 text-slate-500'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider">{cp.code}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                            isCompleted
                              ? 'bg-emerald-900/80 text-emerald-300'
                              : isUnlocked
                              ? 'bg-cyan-900/80 text-cyan-300'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isCompleted ? 'Decrypted' : isUnlocked ? 'Active Zone' : 'Locked Zone'}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-200">
                        {isLocked ? `Cabin Zone #${cp.orderIndex + 1}` : cp.title}
                      </h4>
                      {isUnlocked && cp.locationClue && (
                        <p className="text-xs text-slate-400 line-clamp-1 italic">{cp.locationClue}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono">
                      <span>{cp.points} pts</span>
                      <span>Zone #{cp.orderIndex + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Camera QR Scanner Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onScanSuccess={(payload) => void handleStationQRScan(payload)}
        expectedStationCode={currentCheckpoint?.code}
        expectedStationTitle={currentCheckpoint?.title}
      />

      {/* Flight 12X Safety Card Inspector Modal */}
      <SafetyCardModal
        isOpen={isSafetyCardOpen}
        onClose={() => setIsSafetyCardOpen(false)}
      />
      </div>
    </div>
  );
};

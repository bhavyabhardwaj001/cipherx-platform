import React, { useState } from 'react';
import type { FinalTerminalSummary, UnlockedShard } from '../types/gameplay';
import { apiFetch } from '../utils/api';

interface FinalTerminalPanelProps {
  finalTerminal: FinalTerminalSummary;
  unlockedShards: UnlockedShard[];
  onRefresh: () => void;
  onOpenQRScanner?: () => void;
  finalCheckinMessage?: { type: 'success' | 'error'; text: string } | null;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const FinalTerminalPanel: React.FC<FinalTerminalPanelProps> = ({
  finalTerminal,
  unlockedShards,
  onRefresh,
  onOpenQRScanner,
  finalCheckinMessage,
}) => {
  const [keyword, setKeyword] = useState('');
  const [stage2Key, setStage2Key] = useState('');
  const [tapeIndex, setTapeIndex] = useState(0);
  const [finalAnswer, setFinalAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unlockingHint, setUnlockingHint] = useState<number | null>(null);
  const [confirmingHint, setConfirmingHint] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showSquare, setShowSquare] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const handleUnlockLocationHint = async (hintNumber: 1 | 2) => {
    setUnlockingHint(hintNumber);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/v1/team/final/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hintNumber }),
      });
      if (res.ok) {
        onRefresh();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error unlocking location clue.' });
    } finally {
      setUnlockingHint(null);
    }
  };

  const handleUnlockKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/v1/team/final/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message: string };
        error?: { message: string };
      };
      if (res.ok && json.success) {
        setFeedback({ type: 'success', text: json.data?.message || 'Keyword verified!' });
        onRefresh();
      } else {
        setFeedback({ type: 'error', text: json.error?.message || 'Incorrect keyword.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error verifying keyword.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyStage2Key = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stage2Key.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/v1/team/final/stage2-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: stage2Key }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message: string };
        error?: { message: string };
      };
      if (res.ok && json.success) {
        setTapeIndex(0);
        setFeedback({ type: 'success', text: json.data?.message || 'Stage 2 calibrated!' });
        onRefresh();
      } else {
        setFeedback({ type: 'error', text: json.error?.message || 'Invalid calibrated key.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error calibrating key.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalAnswer.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/v1/team/final/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: finalAnswer }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message: string };
        error?: { message: string };
      };
      if (res.ok && json.success) {
        setFeedback({ type: 'success', text: json.data?.message || 'SEAT TWELVE IS YOURS!' });
        onRefresh();
      } else {
        setFeedback({ type: 'error', text: json.error?.message || 'Incorrect decoded phrase.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error submitting final answer.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (finalTerminal.solved) {
    return (
      <div className="bg-gradient-to-br from-emerald-950/80 via-[#0d1511] to-amber-950/30 border-2 border-emerald-400 rounded-lg p-6 sm:p-8 text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-black uppercase tracking-widest">
          BOARDING COMPLETE &bull; RANK #{finalTerminal.finishRank || 1}
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-white font-mono">
          SEAT TWELVE IS YOURS
        </h2>
        <p className="text-sm text-slate-200 max-w-xl mx-auto leading-relaxed">
          Elena Ross was never missing — she reserved Seat 12 for the investigator sharp enough to read the signs.
          Show this screen at the <strong className="text-emerald-300">AB1 Auditorium 2 Final Desk</strong> to get stamped!
        </p>
        <div className="font-mono text-xs text-emerald-300 font-bold">
          Final Terminal Award: +{finalTerminal.pointsAwarded} pts
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0c120f] border border-emerald-500/40 rounded-lg p-5 sm:p-6 space-y-5">
      <div className="border-b border-white/10 pb-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
          ALL 6 SHARDS RECOVERED // FINAL TERMINAL
        </span>
        <h2 className="text-xl font-black text-white">Return to Gate 12: Seat 12</h2>
      </div>

      {/* Final Destination Clue & Check-In Gate */}
      {!finalTerminal.finalCheckedIn ? (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-gradient-to-br from-amber-950/50 via-[#12100a] to-black/80 border border-amber-400/50 shadow-[0_0_24px_rgba(245,158,11,0.14)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-amber-300 font-bold uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                FINAL DESTINATION CLUE // DECODE &amp; REPORT
              </span>
              <span className="text-[10px] font-mono text-amber-400/80 uppercase">
                FINAL GATE
              </span>
            </div>
            <p className="text-sm sm:text-base text-amber-50 font-medium leading-relaxed">
              {finalTerminal.emailTwistPrompt}
            </p>
          </div>

          {/* Scan Final Gate QR */}
          <div className="p-4 rounded-md bg-black/50 border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5 font-mono">
              <span className="text-[10px] uppercase text-slate-400 block">
                FINAL GATE VERIFICATION:
              </span>
              <span className="text-xs font-bold text-white">
                REACH THE FINAL LOCATION &amp; SCAN ITS QR
              </span>
            </div>
            {onOpenQRScanner && (
              <button
                type="button"
                onClick={onOpenQRScanner}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black rounded-md transition cursor-pointer shrink-0"
              >
                SCAN / ENTER FINAL GATE CODE
              </button>
            )}
          </div>

          {finalCheckinMessage && (
            <div
              role="status"
              className={`p-3.5 rounded-lg border font-mono text-xs ${
                finalCheckinMessage.type === 'success'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-red-500/15 border-red-400 text-red-200'
              }`}
            >
              {finalCheckinMessage.text}
            </div>
          )}

          {/* Location Hint (-30 pts) */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">
              Final Location Hint
            </span>

            <div className="p-3 rounded bg-black/50 border border-white/10 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-slate-200">
                    Location Clue
                  </span>
                  {finalTerminal.hint1Unlocked && finalTerminal.hint1Clue ? (
                    <p className="text-xs font-mono text-emerald-300 mt-1">
                      {finalTerminal.hint1Clue}
                    </p>
                  ) : (
                    <span className="text-[11px] font-mono text-amber-400 ml-2">
                      (-30 pts)
                    </span>
                  )}
                </div>
                {!finalTerminal.hint1Unlocked && !confirmingHint && (
                  <button
                    type="button"
                    disabled={unlockingHint === 1}
                    onClick={() => setConfirmingHint(true)}
                    className="px-3 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold cursor-pointer shrink-0"
                  >
                    Unlock Clue (-30 pts)
                  </button>
                )}
              </div>

              {!finalTerminal.hint1Unlocked && confirmingHint && (
                <div className="p-2.5 rounded bg-red-950/50 border border-red-500/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <p className="text-xs font-mono text-red-200">
                    Warning: This will cost you <strong>30 points</strong>. Unlock anyway?
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={unlockingHint === 1}
                      onClick={() => {
                        setConfirmingHint(false);
                        void handleUnlockLocationHint(1);
                      }}
                      className="px-3 py-1 rounded bg-red-500 hover:bg-red-400 text-white font-mono text-xs font-bold cursor-pointer"
                    >
                      {unlockingHint === 1 ? 'Unlocking...' : 'Confirm (-30 pts)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingHint(false)}
                      className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 font-mono text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
      <>
      <div className="p-3.5 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-100 font-mono text-xs flex items-center gap-3">
        <span className="w-7 h-7 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-black shrink-0">
          ✓
        </span>
        <div>
          <p className="font-black uppercase tracking-wider text-emerald-300">
            FINAL LOCATION VERIFIED &mdash; AB1 AUDITORIUM 2
          </p>
          <p className="text-emerald-100">Final Terminal unlocked. Enter your 6-letter Group Keyword below.</p>
        </div>
      </div>

      {/* Sorted 6-Letter Summary */}
      <div className="flex flex-wrap gap-2 justify-center">
        {[1, 2, 3, 4, 5, 6].map((num) => {
          const s = unlockedShards.find((item) => item.stationNumber === num);
          return (
            <div key={num} className="px-3 py-2 rounded bg-black/60 border border-emerald-500/30 text-center font-mono">
              <span className="text-[9px] text-slate-400 block">SHARD #{num}</span>
              <span className="text-base font-black text-emerald-300">{s?.letters || '?'}</span>
            </div>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`p-3 rounded text-xs font-mono border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
              : 'bg-red-500/15 border-red-400 text-red-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!finalTerminal.keywordVerified ? (
        <form onSubmit={(e) => void handleUnlockKeyword(e)} className="space-y-3">
          <label className="text-xs font-mono text-slate-300 leading-relaxed block">
            <span className="text-amber-300 font-bold block mb-1">
              STAGE 1 // UNSEAL BLACK-BOX HATCH:
            </span>
            Before Flight VX1998 ever departed, the Nov 20 CIPHERX invitation email carried a warm-up transmission in 8-bit binary (Clue 1). Enter those two decoded words to unseal Elena Ross&apos;s final transmission:
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value.toUpperCase())}
              placeholder="TWO-WORD BINARY PHRASE..."
              className="flex-1 px-3.5 py-2.5 rounded bg-black border border-white/15 text-white font-mono text-sm uppercase tracking-widest focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submitting || !keyword.trim()}
              className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
            >
              {submitting ? 'Checking...' : 'Unseal Hatch'}
            </button>
          </div>
        </form>
      ) : !finalTerminal.stage2Verified ? (
        <form
          onSubmit={(e) => void handleVerifyStage2Key(e)}
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          className="space-y-3 select-none"
          style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
        >
          <div className="p-4 rounded-md bg-amber-950/25 border border-amber-500/40 font-mono text-xs text-amber-100 space-y-1.5 leading-relaxed">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
              STAGE 2 // CALIBRATE BLACK-BOX KEY
            </span>
            <p>
              Before the tape can be read, calibrate your 6 shards: advance each shard letter forward by its <strong className="text-white">Shard Number</strong> (#1 +1, #2 +2, #3 +3, #4 +4, #5 +5, #6 +6, wrapping Z&rarr;A), then read the 6 letters <span className="text-amber-300 font-bold">from landing back to takeoff (#6 &rarr; #1)</span>.
            </p>
            <p className="text-[11px] text-amber-200/80 pt-1">
              Example: If Shard #1 = B (B+1 = C) and Shard #6 = Z (Z+6 = F), reading #6 &rarr; #1 puts F first and C last.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={stage2Key}
              onChange={(e) => setStage2Key(e.target.value.toUpperCase())}
              placeholder="6-LETTER CALIBRATED KEY..."
              maxLength={6}
              className="flex-1 px-3.5 py-2.5 rounded bg-black border border-white/15 text-white font-mono text-sm uppercase tracking-widest focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submitting || stage2Key.trim().length < 6}
              className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
            >
              {submitting ? 'Calibrating...' : 'Unlock Tape Reel'}
            </button>
          </div>
        </form>
      ) : (
        <div
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          className="space-y-4 select-none"
          style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
        >
          <div className="p-4 rounded-md bg-amber-950/25 border border-amber-500/40 font-mono text-xs text-amber-100 space-y-2 leading-relaxed">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
              STAGE 3 // BLACK-BOX TAPE REEL
            </span>
            <p>
              Elena Ross kept Seat 12 warm for <strong className="text-white">you</strong>. Transcribe all 17 tape positions below, feed them with your <span className="text-amber-300 font-bold">Stage 2 Calibrated Key</span> into the Black-Box Grid, then flip the decrypted letters in a <span className="text-amber-300 font-bold">mirror (A &harr; Z)</span> to claim your seat.
            </p>
            {finalTerminal.stage2Key && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-slate-300 uppercase">Your Stage 2 Key:</span>
                <span className="px-2.5 py-1 rounded bg-black/70 border border-emerald-500/40 text-emerald-300 font-black tracking-[0.2em]">
                  {finalTerminal.stage2Key}
                </span>
              </div>
            )}
          </div>

          {(() => {
            const chars = (finalTerminal.ciphertext || '').split('');
            const safeIdx = Math.min(tapeIndex, Math.max(0, chars.length - 1));
            const currentChar = chars[safeIdx] || '?';
            return (
              <div className="p-4 rounded bg-black/80 border border-emerald-500/40 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400 uppercase">
                  <span>BLACK-BOX TAPE REEL</span>
                  <span>POSITION {safeIdx + 1} / {chars.length || 17}</span>
                </div>
                <div className="py-4 rounded bg-[#0c1511] border border-white/10 text-center">
                  <span className="text-4xl sm:text-5xl font-mono font-black text-white tracking-widest">
                    {currentChar}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => setTapeIndex((i) => Math.max(0, i - 1))}
                    className="px-3.5 py-2 rounded bg-white/5 hover:bg-white/10 disabled:opacity-35 border border-white/15 text-slate-200 font-bold cursor-pointer disabled:cursor-default"
                  >
                    &larr; Prev
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Note each letter by hand
                  </span>
                  <button
                    type="button"
                    disabled={safeIdx >= chars.length - 1}
                    onClick={() => setTapeIndex((i) => Math.min(chars.length - 1, i + 1))}
                    className="px-3.5 py-2 rounded bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-35 border border-emerald-400/50 text-emerald-200 font-bold cursor-pointer disabled:cursor-default"
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="flex flex-wrap justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowExample((v) => !v)}
              className="px-3 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold cursor-pointer"
            >
              {showExample ? 'Hide Example' : 'See Worked Example'}
            </button>
            <button
              type="button"
              onClick={() => setShowSquare((v) => !v)}
              className="px-3 py-1.5 rounded bg-white/5 border border-white/15 text-emerald-300 font-mono text-xs cursor-pointer"
            >
              {showSquare ? 'Hide Black-Box Grid' : 'Open Black-Box Grid'}
            </button>
          </div>

          {showExample && (
            <div className="p-4 rounded-md bg-black/80 border border-amber-500/40 font-mono text-xs text-slate-200 space-y-2 leading-relaxed">
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
                WORKED EXAMPLE (SAMPLE 3-LETTER MESSAGE)
              </span>
              <p className="text-slate-300">
                Suppose your Stage 2 Key is <strong className="text-white">CAT</strong> and the Tape Reel spells <strong className="text-white">XZY</strong>:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-300">
                <li>
                  <strong className="text-emerald-300">Grid Lookup:</strong> Find key letter <strong className="text-amber-300">C</strong> in the left column, move across its row to tape letter <strong className="text-white">X</strong>, and read the column header at the top &rarr; <strong className="text-emerald-300">V</strong>. Repeat for <strong className="text-amber-300">A</strong>&rarr;<strong className="text-white">Z</strong> (<strong className="text-emerald-300">Z</strong>) and <strong className="text-amber-300">T</strong>&rarr;<strong className="text-white">Y</strong> (<strong className="text-emerald-300">F</strong>) &rArr; <strong className="text-white">VZF</strong>.
                </li>
                <li>
                  <strong className="text-emerald-300">Mirror (A &harr; Z):</strong> Swap each letter with its opposite in A–Z (A&harr;Z, B&harr;Y, C&harr;X, ...): <strong className="text-white">V</strong>&rarr;<strong className="text-emerald-300">E</strong>, <strong className="text-white">Z</strong>&rarr;<strong className="text-emerald-300">A</strong>, <strong className="text-white">F</strong>&rarr;<strong className="text-emerald-300">U</strong> &rArr; Final result: <strong className="text-emerald-300">EAU</strong>.
                </li>
              </ol>
            </div>
          )}

          {showSquare && (
            <div className="overflow-x-auto bg-black p-2 rounded border border-white/10">
              <table className="font-mono text-[9px] border-collapse">
                <thead>
                  <tr>
                    <th className="p-1 text-emerald-400">K\P</th>
                    {ALPHABET.map((c) => (
                      <th key={c} className="p-1 text-emerald-400">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ALPHABET.map((rowChar, rIdx) => (
                    <tr
                      key={rowChar}
                      onClick={() => setSelectedRow(selectedRow === rIdx ? null : rIdx)}
                      className={`cursor-pointer ${selectedRow === rIdx ? 'bg-emerald-500/20' : 'hover:bg-white/5'}`}
                    >
                      <td className="p-1 font-bold text-amber-300">{rowChar}</td>
                      {ALPHABET.map((_, cIdx) => (
                        <td key={cIdx} className="p-1 text-slate-300">
                          {ALPHABET[(rIdx + cIdx) % 26]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmitFinal(e)} className="space-y-3">
            <label className="text-xs font-mono text-slate-300 block">
              Stage 3: Enter the unmasked 17-letter final message:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={finalAnswer}
                onChange={(e) => setFinalAnswer(e.target.value.toUpperCase())}
                placeholder="DECODED PHRASE..."
                className="flex-1 px-3.5 py-2.5 rounded bg-black border border-white/15 text-white font-mono text-sm uppercase tracking-wider focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={submitting || !finalAnswer.trim()}
                className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
              >
                {submitting ? 'Verifying...' : 'Claim Seat 12'}
              </button>
            </div>
          </form>
        </div>
      )}
      </>
      )}
    </div>
  );
};

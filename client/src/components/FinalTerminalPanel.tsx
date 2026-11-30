import React, { useState } from 'react';
import type { FinalTerminalSummary, UnlockedShard } from '../types/gameplay';

interface FinalTerminalPanelProps {
  finalTerminal: FinalTerminalSummary;
  unlockedShards: UnlockedShard[];
  onRefresh: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const FinalTerminalPanel: React.FC<FinalTerminalPanelProps> = ({
  finalTerminal,
  unlockedShards,
  onRefresh,
}) => {
  const [keyword, setKeyword] = useState('');
  const [finalAnswer, setFinalAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showSquare, setShowSquare] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const handleUnlockKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/team/final/unlock', {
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

  const handleSubmitFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalAnswer.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/team/final/submit', {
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

      {/* Invitation Email Morse Twist */}
      <div className="p-4 rounded-md bg-black/60 border border-amber-500/30 space-y-2 font-mono text-xs">
        <p className="text-amber-300 font-bold uppercase">CLASSIFIED TRANSMISSION REMINDER:</p>
        <p className="text-slate-200 leading-relaxed">{finalTerminal.emailTwistPrompt}</p>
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
          <label className="text-xs font-mono text-slate-300 block">
            Step 1: Enter your 6-letter Group Keyword (Shards #1 to #6 in order):
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value.toUpperCase())}
              placeholder="6-LETTER KEYWORD..."
              className="flex-1 px-3.5 py-2.5 rounded bg-black border border-white/15 text-white font-mono text-sm uppercase tracking-widest focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submitting || !keyword.trim()}
              className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
            >
              {submitting ? 'Checking...' : 'Unlock Ciphertext'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded bg-black/70 border border-emerald-500/40 text-center space-y-1">
            <span className="text-[10px] font-mono text-emerald-400 uppercase block">
              SEALED VIGENÈRE CIPHERTEXT
            </span>
            <p className="text-lg sm:text-xl font-mono font-black text-white tracking-[0.2em] break-all">
              {finalTerminal.ciphertext}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowSquare((v) => !v)}
              className="px-3 py-1.5 rounded bg-white/5 border border-white/15 text-emerald-300 font-mono text-xs cursor-pointer"
            >
              {showSquare ? 'Hide Vigenère Square' : 'Open Vigenère Square'}
            </button>
          </div>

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
              Step 2: Enter the decoded final message:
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
    </div>
  );
};

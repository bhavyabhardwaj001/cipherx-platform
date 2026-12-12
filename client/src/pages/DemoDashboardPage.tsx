import React, { useState, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { DEMO_STATIONS, DEMO_FINAL_TERMINAL } from '../data/demoMission';
import { FlightCountdown } from '../components/FlightCountdown';

const QRScannerModal = lazy(() =>
  import('../components/QRScannerModal').then((m) => ({ default: m.QRScannerModal }))
);
const BinaryCaesarPuzzle = lazy(() =>
  import('../components/puzzles/BinaryCaesarPuzzle').then((m) => ({
    default: m.BinaryCaesarPuzzle,
  }))
);
const MorseRadioPuzzle = lazy(() =>
  import('../components/puzzles/MorseRadioPuzzle').then((m) => ({
    default: m.MorseRadioPuzzle,
  }))
);
const GalleyReceiptPuzzle = lazy(() =>
  import('../components/puzzles/GalleyReceiptPuzzle').then((m) => ({
    default: m.GalleyReceiptPuzzle,
  }))
);
const BlueprintChainPuzzle = lazy(() =>
  import('../components/puzzles/BlueprintChainPuzzle').then((m) => ({
    default: m.BlueprintChainPuzzle,
  }))
);
const PythonDebuggerPuzzle = lazy(() =>
  import('../components/puzzles/PythonDebuggerPuzzle').then((m) => ({
    default: m.PythonDebuggerPuzzle,
  }))
);
const BusBayLogicPuzzle = lazy(() =>
  import('../components/puzzles/BusBayLogicPuzzle').then((m) => ({
    default: m.BusBayLogicPuzzle,
  }))
);

export const DemoDashboardPage: React.FC = () => {
  const [eventEndsAt] = useState(() => new Date(Date.now() + 80 * 60 * 1000).toISOString());
  const [activeIdx, setActiveIdx] = useState<number>(0); // 0..5 = stations, 6 = Final Terminal
  const [checkedInIds, setCheckedInIds] = useState<Record<string, boolean>>({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [hintUsedIds, setHintUsedIds] = useState<Record<string, boolean>>({});
  const [showAnswerIds, setShowAnswerIds] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { type: 'success' | 'error'; msg: string }>>({});
  const [score, setScore] = useState<number>(0);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  // Final Terminal demo state
  const [finalCheckedIn, setFinalCheckedIn] = useState(false);
  const [stage1Input, setStage1Input] = useState('');
  const [stage1Solved, setStage1Solved] = useState(false);
  const [stage2Input, setStage2Input] = useState('');
  const [stage2Solved, setStage2Solved] = useState(false);
  const [stage3Input, setStage3Input] = useState('');
  const [finalSolved, setFinalSolved] = useState(false);
  const [finalFeedback, setFinalFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [showFinalCheat, setShowFinalCheat] = useState(false);

  const completedCount = Object.values(solvedIds).filter(Boolean).length;
  const isFinalTab = activeIdx === DEMO_STATIONS.length;
  const station = !isFinalTab ? DEMO_STATIONS[activeIdx] : null;

  const handleResetDemo = () => {
    setActiveIdx(0);
    setCheckedInIds({});
    setSolvedIds({});
    setHintUsedIds({});
    setShowAnswerIds({});
    setAnswers({});
    setFeedback({});
    setScore(0);
    setFinalCheckedIn(false);
    setStage1Input('');
    setStage1Solved(false);
    setStage2Input('');
    setStage2Solved(false);
    setStage3Input('');
    setFinalSolved(false);
    setFinalFeedback(null);
    setShowFinalCheat(false);
  };

  const handleSimulateQR = (stationId: string) => {
    setCheckedInIds((prev) => ({ ...prev, [stationId]: true }));
    setFeedback((prev) => ({
      ...prev,
      [stationId]: { type: 'success', msg: 'Virtual QR verified. Station puzzle unlocked.' },
    }));
  };

  const handleQRScan = (payload: string) => {
    setIsQRModalOpen(false);
    if (isFinalTab) {
      setFinalCheckedIn(true);
      setFinalFeedback({ type: 'success', msg: `QR (${payload}) verified. Final Gate unlocked.` });
      return;
    }
    if (!station) return;
    handleSimulateQR(station.id);
  };

  const handleSubmitStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!station) return;
    const raw = (answers[station.id] || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!raw) {
      setFeedback((prev) => ({
        ...prev,
        [station.id]: { type: 'error', msg: 'Enter a passcode before submitting.' },
      }));
      return;
    }
    if (station.acceptedAnswers.includes(raw)) {
      if (!solvedIds[station.id]) {
        const earned = hintUsedIds[station.id] ? Math.max(50, station.points - 25) : station.points;
        setScore((s) => s + earned);
        setSolvedIds((prev) => ({ ...prev, [station.id]: true }));
      }
      setFeedback((prev) => ({
        ...prev,
        [station.id]: {
          type: 'success',
          msg: `Decrypted! Shard "${station.fragmentLetter}" recovered. Proceed to the next stop or preview any module above.`,
        },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [station.id]: {
          type: 'error',
          msg: 'Incorrect passcode. Try again or toggle "Demo: Show Answer" for a quick preview.',
        },
      }));
    }
  };

  const handleStage1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = stage1Input.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (norm === DEMO_FINAL_TERMINAL.stage1Keyword) {
      setStage1Solved(true);
      setFinalFeedback({ type: 'success', msg: 'Stage 1 verified. Stage 2 cipher lock active.' });
    } else {
      setFinalFeedback({ type: 'error', msg: 'Incorrect Stage 1 keyword.' });
    }
  };

  const handleStage2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = stage2Input.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (norm === DEMO_FINAL_TERMINAL.stage2Key) {
      setStage2Solved(true);
      setFinalFeedback({ type: 'success', msg: 'Stage 2 verified. Vigenère Terminal unlocked.' });
    } else {
      setFinalFeedback({ type: 'error', msg: 'Incorrect 6-letter Stage 2 key.' });
    }
  };

  const handleStage3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = stage3Input.trim().toUpperCase().replace(/\s+/g, '');
    if (norm === DEMO_FINAL_TERMINAL.stage3Answer) {
      if (!finalSolved) {
        setScore((s) => s + DEMO_FINAL_TERMINAL.finishBonus);
      }
      setFinalSolved(true);
      setFinalFeedback({
        type: 'success',
        msg: `CASE SOLVED! +${DEMO_FINAL_TERMINAL.finishBonus} Final Terminal Bonus awarded.`,
      });
    } else {
      setFinalFeedback({ type: 'error', msg: 'Incorrect decoded phrase.' });
    }
  };

  const stationCheckedIn = station ? !!checkedInIds[station.id] : false;
  const stationSolved = station ? !!solvedIds[station.id] : false;

  return (
    <div className="flex-1 cipherx-grid-bg text-[#f3ede2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 w-full space-y-5">
        {/* Sandbox Notice Bar */}
        <div className="cipherx-dossier-card rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-[#ff4d1c]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#ff4d1c]" />
              Interactive Demo Sandbox &bull; Client-Side Engine
            </div>
            <p className="text-xs text-[#b8b3aa] mt-0.5">
              Play any station with <strong className="text-[#f3ede2]">Simulate QR Scan</strong> — isolated from production event records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/architecture"
              className="px-3 py-1.5 rounded-md border border-white/15 hover:border-white/30 bg-white/[0.03] text-xs font-mono text-[#f3ede2] transition-colors"
            >
              Architecture
            </Link>
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-3 py-1.5 rounded-md border border-white/15 hover:border-white/30 bg-white/[0.03] text-xs font-mono text-[#f3ede2] transition-colors cursor-pointer"
            >
              Reset Demo
            </button>
            <Link
              to="/"
              className="px-3 py-1.5 rounded-md bg-[#f3ede2] hover:bg-white text-[#111214] text-xs font-mono font-semibold transition-colors"
            >
              &larr; Home
            </Link>
          </div>
        </div>

        {/* Flight Logbook Header */}
        <div className="cipherx-dossier-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#ff4d1c] font-semibold">
              DEMO-VX &bull; ROUTE GROUP A
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#f3ede2] tracking-tight">
              Flight 12X Explorer
            </h1>
            <div className="flex items-center gap-1.5 pt-1">
              {DEMO_STATIONS.map((s) => (
                <span
                  key={s.id}
                  title={s.title}
                  className={`w-8 h-8 rounded-md font-mono text-xs font-bold flex items-center justify-center border transition-colors ${
                    solvedIds[s.id]
                      ? 'bg-[#f3ede2] border-[#f3ede2] text-[#141517]'
                      : 'bg-[#111214] border-white/15 text-[#9a968e]'
                  }`}
                >
                  {solvedIds[s.id] ? s.fragmentLetter : '?'}
                </span>
              ))}
              <span className="text-[11px] font-mono text-[#9a968e] ml-2">
                SHARDS ({completedCount}/6)
              </span>
            </div>
          </div>

          <div className="md:col-span-4">
            <FlightCountdown endsAt={eventEndsAt} />
          </div>

          <div className="md:col-span-3 flex md:justify-end">
            <div className="bg-[#111214] border border-white/15 rounded-lg px-4 py-3 text-left md:text-right w-full md:w-auto">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#9a968e]">
                Demo Score
              </div>
              <div className="text-2xl font-bold font-mono text-[#ff4d1c]">{score} pts</div>
            </div>
          </div>
        </div>

        {/* Station Switcher */}
        <div className="cipherx-dossier-card rounded-xl p-3.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9a968e] mb-2.5">
            Station Logbook (Jump to Any Module)
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_STATIONS.map((s, idx) => {
              const active = activeIdx === idx;
              const solved = solvedIds[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors border cursor-pointer ${
                    active
                      ? 'bg-[#ff4d1c] text-white border-[#ff4d1c]'
                      : solved
                      ? 'bg-[#f3ede2] text-[#141517] border-[#f3ede2]'
                      : 'bg-[#111214] text-[#b8b3aa] border-white/15 hover:border-white/35 hover:text-[#f3ede2]'
                  }`}
                >
                  {idx + 1}. {s.code} {solved ? '✓' : ''}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveIdx(DEMO_STATIONS.length)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors border cursor-pointer ${
                isFinalTab
                  ? 'bg-[#f3ede2] text-[#141517] border-[#f3ede2]'
                  : finalSolved
                  ? 'bg-[#f3ede2]/90 text-[#141517] border-[#f3ede2]'
                  : 'bg-[#111214] text-[#ff4d1c] border-[#ff4d1c]/40 hover:border-[#ff4d1c]'
              }`}
            >
              7. FINAL TERMINAL {finalSolved ? '✓' : ''}
            </button>
          </div>
        </div>

        {/* Active Station View */}
        <AnimatePresence mode="wait">
          {station && (
            <motion.div
              key={station.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="cipherx-dossier-card rounded-xl p-5 sm:p-6 space-y-5"
            >
              {/* Station Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#ff4d1c] font-semibold">
                    {station.zoneName}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-1">
                    {station.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#9a968e] mt-1">
                    <strong className="text-[#f3ede2]">Location:</strong> {station.locationClue}
                  </p>
                </div>
                <div className="text-xs font-mono text-[#f3ede2] bg-[#111214] border border-white/15 px-3 py-1.5 rounded-md font-bold shrink-0 self-start">
                  +{station.points} PTS
                </div>
              </div>

              {/* 3-Step Visual Progress Bar */}
              <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div
                  className={`px-3 py-2 rounded-md border ${
                    stationCheckedIn
                      ? 'border-[#f3ede2]/40 bg-[#f3ede2]/10 text-[#f3ede2]'
                      : 'border-[#ff4d1c]/50 bg-[#ff4d1c]/10 text-[#ff4d1c]'
                  }`}
                >
                  1. Arrive (QR) {stationCheckedIn ? '✓' : ''}
                </div>
                <div
                  className={`px-3 py-2 rounded-md border ${
                    stationSolved
                      ? 'border-[#f3ede2]/40 bg-[#f3ede2]/10 text-[#f3ede2]'
                      : stationCheckedIn
                      ? 'border-[#ff4d1c]/50 bg-[#ff4d1c]/10 text-[#ff4d1c]'
                      : 'border-white/10 text-[#9a968e]'
                  }`}
                >
                  2. Decode {stationSolved ? '✓' : ''}
                </div>
                <div
                  className={`px-3 py-2 rounded-md border ${
                    stationSolved
                      ? 'border-[#f3ede2] bg-[#f3ede2] text-[#141517] font-bold'
                      : 'border-white/10 text-[#9a968e]'
                  }`}
                >
                  3. Recover Shard {stationSolved ? `(${station.fragmentLetter})` : ''}
                </div>
              </div>

              {feedback[station.id] && (
                <div
                  className={`p-3.5 rounded-lg border text-xs font-mono ${
                    feedback[station.id].type === 'success'
                      ? 'bg-[#f3ede2] border-[#f3ede2] text-[#141517]'
                      : 'bg-[#2a1212] border-[#ff4d1c]/50 text-[#ffd4ca]'
                  }`}
                >
                  {feedback[station.id].msg}
                </div>
              )}

              {!stationCheckedIn ? (
                <div className="bg-[#111214] border border-white/15 rounded-xl p-6 text-center space-y-4">
                  <p className="text-xs sm:text-sm text-[#b8b3aa] max-w-xl mx-auto leading-relaxed">
                    In the live campus event, teams scan the physical station plate (
                    <span className="font-mono text-[#f3ede2]">{station.qrToken}</span>) to unlock
                    the puzzle. In Demo Mode, simulate arrival in one click or test the camera scanner.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSimulateQR(station.id)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Simulate QR Scan (Demo) &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsQRModalOpen(true)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-white/20 hover:border-white/40 bg-white/[0.03] text-[#f3ede2] font-mono font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Open Camera QR Scanner
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-mono font-bold text-[#f3ede2] uppercase tracking-wider">
                        {station.puzzleTitle}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setHintUsedIds((p) => ({ ...p, [station.id]: true }))}
                          className="px-2.5 py-1 rounded border border-white/20 bg-white/[0.03] text-[11px] font-mono text-[#f3ede2] hover:border-white/40 transition-colors cursor-pointer"
                        >
                          {hintUsedIds[station.id] ? 'Hint Unlocked' : 'Unlock Hint (-25 pts)'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setShowAnswerIds((p) => ({ ...p, [station.id]: !p[station.id] }))
                          }
                          className="px-2.5 py-1 rounded border border-[#ff4d1c]/40 bg-[#ff4d1c]/10 text-[11px] font-mono text-[#ff4d1c] hover:bg-[#ff4d1c]/20 transition-colors cursor-pointer"
                        >
                          {showAnswerIds[station.id] ? 'Hide Answer' : 'Demo: Show Answer'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#b8b3aa] leading-relaxed bg-[#111214] p-4 rounded-lg border border-white/10">
                      {station.puzzlePrompt}
                    </p>

                    {hintUsedIds[station.id] && (
                      <div className="p-3.5 rounded-lg bg-[#111214] border border-white/20 text-xs text-[#f3ede2]">
                        <strong className="text-[#ff4d1c]">Hint:</strong> {station.hintClue}
                      </div>
                    )}

                    {showAnswerIds[station.id] && (
                      <div className="p-3.5 rounded-lg cipherx-paper-card text-xs font-mono flex items-center justify-between gap-2">
                        <span>
                          Demo Passcode: <strong>{station.acceptedAnswers[0]}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((p) => ({ ...p, [station.id]: station.acceptedAnswers[0] }))
                          }
                          className="px-3 py-1 rounded bg-[#141517] text-[#f3ede2] font-bold text-[11px] cursor-pointer"
                        >
                          Auto-Fill
                        </button>
                      </div>
                    )}

                    <Suspense
                      fallback={
                        <div className="p-4 text-xs font-mono text-[#9a968e]">
                          Loading Puzzle Module...
                        </div>
                      }
                    >
                      {station.variantMetadata.type === 'binary_caesar' && (
                        <BinaryCaesarPuzzle binary={station.variantMetadata.binary} />
                      )}
                      {station.variantMetadata.type === 'morse' && (
                        <MorseRadioPuzzle morseCode={station.variantMetadata.morse} />
                      )}
                      {station.variantMetadata.type === 'atbash_a1z26' && (
                        <GalleyReceiptPuzzle receipt={station.variantMetadata.receipt} />
                      )}
                      {station.variantMetadata.type === 'pattern_chain' && (
                        <BlueprintChainPuzzle
                          occ={station.variantMetadata.occ}
                          frontMax={station.variantMetadata.frontMax}
                          westMax={station.variantMetadata.westMax}
                          letters={station.variantMetadata.letters}
                        />
                      )}
                      {station.variantMetadata.type === 'python_debug' && (
                        <PythonDebuggerPuzzle
                          matrix={station.variantMetadata.matrix}
                          hops={station.variantMetadata.hops}
                        />
                      )}
                      {station.variantMetadata.type === 'bus_logic' && (
                        <BusBayLogicPuzzle
                          clues={station.variantMetadata.clues}
                          loads={station.variantMetadata.loads}
                        />
                      )}
                    </Suspense>
                  </div>

                  {/* Passcode Submit */}
                  <form onSubmit={handleSubmitStation} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={answers[station.id] || ''}
                      onChange={(e) => setAnswers((p) => ({ ...p, [station.id]: e.target.value }))}
                      placeholder="Enter decoded passcode..."
                      className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#111214] border border-white/20 focus:border-[#ff4d1c] text-[#f3ede2] font-mono text-sm uppercase outline-none"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-lg bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Submit Passcode
                    </button>
                  </form>

                  {stationSolved && (
                    <div className="p-4 rounded-xl cipherx-paper-card space-y-2.5">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ff4d1c]">
                        {station.storyShardTitle}
                      </div>
                      <p className="text-xs sm:text-sm text-[#141517] italic leading-relaxed">
                        {station.storyShardQuote}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveIdx((idx) => Math.min(DEMO_STATIONS.length, idx + 1))}
                        className="mt-1 px-4 py-2 rounded-md bg-[#141517] hover:bg-[#24262b] text-[#f3ede2] font-mono font-bold text-xs uppercase cursor-pointer transition-colors"
                      >
                        {activeIdx < DEMO_STATIONS.length - 1
                          ? 'Next Station →'
                          : 'Proceed to Final Terminal →'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Final Terminal Demo View */}
          {isFinalTab && (
            <motion.div
              key="final-terminal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="cipherx-dossier-card rounded-xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#ff4d1c] font-semibold">
                    AB1 AUDITORIUM 2 &bull; FINAL GATE
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-0.5">
                    Flight VX1998 — 3-Stage Final Terminal
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFinalCheat((v) => !v)}
                  className="px-3 py-1.5 rounded-md border border-[#ff4d1c]/40 bg-[#ff4d1c]/10 text-[11px] font-mono text-[#ff4d1c] hover:bg-[#ff4d1c]/20 transition-colors cursor-pointer"
                >
                  {showFinalCheat ? 'Hide Demo Keys' : 'Demo: Show Stage Keys'}
                </button>
              </div>

              {showFinalCheat && (
                <div className="p-4 rounded-lg cipherx-paper-card text-xs font-mono space-y-1">
                  <div>Stage 1 Keyword: <strong>{DEMO_FINAL_TERMINAL.stage1Keyword}</strong></div>
                  <div>Stage 2 Key: <strong>{DEMO_FINAL_TERMINAL.stage2Key}</strong></div>
                  <div>Stage 3 Final Phrase: <strong>{DEMO_FINAL_TERMINAL.stage3Answer}</strong></div>
                </div>
              )}

              {finalFeedback && (
                <div
                  className={`p-3.5 rounded-lg border text-xs font-mono ${
                    finalFeedback.type === 'success'
                      ? 'bg-[#f3ede2] border-[#f3ede2] text-[#141517]'
                      : 'bg-[#2a1212] border-[#ff4d1c]/50 text-[#ffd4ca]'
                  }`}
                >
                  {finalFeedback.msg}
                </div>
              )}

              {!finalCheckedIn ? (
                <div className="bg-[#111214] border border-white/15 rounded-xl p-6 text-center space-y-4">
                  <p className="text-xs sm:text-sm text-[#b8b3aa] max-w-xl mx-auto">
                    Finalists return to AB1 Auditorium 2 and scan the Final Gate QR to boot the 3-stage VX1998 terminal.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFinalCheckedIn(true);
                      setFinalFeedback({ type: 'success', msg: 'Final Gate QR simulated. Stage 1 active.' });
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Simulate Final Gate QR (Demo) &rarr;
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Stage 1 */}
                  <div className="p-4 rounded-lg bg-[#111214] border border-white/15 space-y-2.5">
                    <div className="text-xs font-mono font-bold text-[#f3ede2]">
                      STAGE 1 / 3 — INVITATION KEYWORD {stage1Solved && '✓'}
                    </div>
                    {!stage1Solved && (
                      <form onSubmit={handleStage1Submit} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={stage1Input}
                          onChange={(e) => setStage1Input(e.target.value)}
                          placeholder="Enter Stage 1 keyword (e.g. REGISTERNOW)"
                          className="flex-1 px-3 py-2 rounded-md bg-[#17191c] border border-white/20 text-[#f3ede2] font-mono text-xs uppercase outline-none focus:border-[#ff4d1c]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-md bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase cursor-pointer"
                        >
                          Verify Stage 1
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Stage 2 */}
                  {stage1Solved && (
                    <div className="p-4 rounded-lg bg-[#111214] border border-white/15 space-y-2.5">
                      <div className="text-xs font-mono font-bold text-[#f3ede2]">
                        STAGE 2 / 3 — 6-LETTER ROUTE KEY {stage2Solved && '✓'}
                      </div>
                      {!stage2Solved && (
                        <form onSubmit={handleStage2Submit} className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={stage2Input}
                            onChange={(e) => setStage2Input(e.target.value)}
                            placeholder="Enter 6-letter key (e.g. RFTRJC)"
                            className="flex-1 px-3 py-2 rounded-md bg-[#17191c] border border-white/20 text-[#f3ede2] font-mono text-xs uppercase outline-none focus:border-[#ff4d1c]"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-md bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase cursor-pointer"
                          >
                            Verify Stage 2
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  {/* Stage 3 */}
                  {stage2Solved && (
                    <div className="p-4 rounded-lg bg-[#111214] border border-white/20 space-y-2.5">
                      <div className="text-xs font-mono font-bold text-[#ff4d1c]">
                        STAGE 3 / 3 — VIGENÈRE CIPHERTEXT: {DEMO_FINAL_TERMINAL.ciphertext} {finalSolved && '✓'}
                      </div>
                      {!finalSolved ? (
                        <form onSubmit={handleStage3Submit} className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={stage3Input}
                            onChange={(e) => setStage3Input(e.target.value)}
                            placeholder="Enter decoded final phrase (SEATTWELVEISYOURS)"
                            className="flex-1 px-3 py-2 rounded-md bg-[#17191c] border border-white/20 text-[#f3ede2] font-mono text-xs uppercase outline-none focus:border-[#ff4d1c]"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-md bg-[#ff4d1c] hover:bg-[#e84214] text-white font-mono font-bold text-xs uppercase cursor-pointer"
                          >
                            Crack Final Terminal
                          </button>
                        </form>
                      ) : (
                        <div className="p-4 rounded-lg cipherx-paper-card text-xs font-mono">
                          FLIGHT VX1998 CASE CLOSED — Final Demo Score: <strong>{score} pts</strong>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {isQRModalOpen && (
          <Suspense fallback={null}>
            <QRScannerModal
              isOpen={isQRModalOpen}
              onClose={() => setIsQRModalOpen(false)}
              onScanSuccess={handleQRScan}
              expectedStationCode={station ? station.code : 'FINAL GATE'}
              expectedStationTitle={station ? station.title : 'Final Gate'}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';

interface MorseRadioPuzzleProps {
  morseCode?: string;
}

export const MorseRadioPuzzle: React.FC<MorseRadioPuzzleProps> = ({
  morseCode = '-.-- .- -.. -.-- .- --',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [activeTone, setActiveTone] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeOscRef = useRef<OscillatorNode | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const visualTimersRef = useRef<number[]>([]);

  const clearScheduledTimers = () => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    for (const id of visualTimersRef.current) {
      window.clearTimeout(id);
    }
    visualTimersRef.current = [];
  };

  const stopPlayback = () => {
    clearScheduledTimers();
    try {
      activeOscRef.current?.stop();
    } catch {
      // Ignore if already stopped
    }
    activeOscRef.current = null;
    setActiveTone(false);
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    stopPlayback();
    setIsPlaying(true);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      // Standard PARIS timing: 12 WPM (100ms dot) at 1.0x, 8 WPM (150ms dot) at 0.7x
      const unitSec = speed === 1 ? 0.1 : 0.15;
      const rampSec = 0.004;
      const tokens = morseCode.trim().split(/\s+/);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);

      let t = ctx.currentTime + 0.15;
      const startRef = ctx.currentTime;

      for (let ti = 0; ti < tokens.length; ti++) {
        const token = tokens[ti];
        for (let ci = 0; ci < token.length; ci++) {
          const sym = token[ci];
          const dur = sym === '-' ? unitSec * 3 : unitSec;

          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(0.35, t + rampSec);
          gain.gain.setValueAtTime(0.35, t + dur - rampSec);
          gain.gain.linearRampToValueAtTime(0, t + dur);

          const onDelayMs = Math.max(0, (t - startRef) * 1000);
          const offDelayMs = Math.max(0, (t + dur - startRef) * 1000);
          visualTimersRef.current.push(
            window.setTimeout(() => setActiveTone(true), onDelayMs),
            window.setTimeout(() => setActiveTone(false), offDelayMs)
          );

          t += dur;
          // Exact 1-unit intra-character gap (only between symbols inside a letter)
          if (ci < token.length - 1) {
            t += unitSec;
          }
        }
        // Exact 3-unit inter-character gap between letters
        if (ti < tokens.length - 1) {
          t += unitSec * 3;
        }
      }

      const endDelayMs = Math.max(0, (t + 0.1 - startRef) * 1000);
      activeOscRef.current = osc;
      osc.start(startRef);
      osc.stop(t + 0.05);

      stopTimerRef.current = window.setTimeout(() => {
        stopPlayback();
      }, endDelayMs);
    } catch {
      stopPlayback();
    }
  };

  const letterGroups = morseCode.trim().split(/\s+/);

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 2 // COCKPIT SIGNAL INTERCEPT
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Oscilloscope Pulse Trace + Audio
          </h4>
        </div>
        <span
          className={`px-2.5 py-1 rounded border font-mono text-[10px] font-bold uppercase ${
            isPlaying
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
              : 'bg-black/50 border-white/10 text-slate-400'
          }`}
        >
          {isPlaying ? 'RECEIVING...' : `${letterGroups.length} LETTERS`}
        </span>
      </div>

      {/* Visual Oscilloscope Pulse Trace (No copy-pasteable dots/dashes text!) */}
      <div className="p-3.5 sm:p-4 rounded-md bg-black/80 border border-emerald-500/30 space-y-3 select-none">
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>SIGNAL TRACE // 750 Hz</span>
          <span>SHORT BAR = DOT &bull; WIDE BAR = DASH</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {letterGroups.map((group, idx) => (
            <div
              key={idx}
              className="px-2.5 py-2 rounded bg-[#0c1511] border border-white/10 flex flex-col items-center gap-1.5"
            >
              <span className="text-[9px] font-mono text-slate-500">#{idx + 1}</span>
              <div className="flex items-center gap-1.5 h-5" aria-hidden="true">
                {group.split('').map((sym, sIdx) => (
                  <span
                    key={sIdx}
                    className={`h-3.5 rounded-sm ${
                      sym === '-'
                        ? 'w-6 bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.5)]'
                        : 'w-2 bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.45)]'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs italic text-amber-300 font-mono text-center pt-1">
          ⚠ Tape Reel Notice: The cockpit reel was captured playing backwards (last letter first). Decode the letters, then flip the word.
        </p>
      </div>

      {/* Audio Companion Controls */}
      <div className="p-3 rounded-md bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className={`px-4 py-2 rounded-md font-mono text-xs font-black uppercase cursor-pointer transition ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isPlaying ? 'Stop Audio' : 'Play Audio'}
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.7 : 1))}
            className="px-3 py-2 rounded-md bg-black/50 border border-white/15 text-slate-200 font-mono text-xs cursor-pointer"
          >
            {speed === 1 ? '12 WPM (1.0x)' : '8 WPM (0.7x)'}
          </button>
        </div>

        <div className="flex items-center gap-1 h-6 shrink-0">
          {[12, 20, 24, 18, 10].map((h, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full transition-all duration-75 ${
                activeTone ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-slate-700'
              }`}
              style={{ height: activeTone ? `${h}px` : '5px' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

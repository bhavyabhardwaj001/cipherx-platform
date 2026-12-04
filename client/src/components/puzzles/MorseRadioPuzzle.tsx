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
  const playSessionRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      try {
        activeOscRef.current?.stop();
      } catch {
        // Ignore if already stopped
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const playBeep = async (ctx: AudioContext, durationMs: number, sessionId: number) => {
    if (playSessionRef.current !== sessionId) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(750, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    activeOscRef.current = osc;
    setActiveTone(true);
    osc.start();
    await sleep(durationMs);
    try {
      osc.stop();
    } catch {
      // Ignore if already stopped
    }
    if (activeOscRef.current === osc) {
      activeOscRef.current = null;
    }
    setActiveTone(false);
  };

  const stopPlayback = () => {
    playSessionRef.current += 1;
    try {
      activeOscRef.current?.stop();
    } catch {
      // Ignore if already stopped
    }
    activeOscRef.current = null;
    setActiveTone(false);
    setIsPlaying(false);
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const sessionId = playSessionRef.current + 1;
    playSessionRef.current = sessionId;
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

      const unit = Math.round(125 / speed);
      const tokens = morseCode.trim().split(/\s+/);

      for (let t = 0; t < tokens.length; t++) {
        if (playSessionRef.current !== sessionId) return;
        const token = tokens[t];
        for (let c = 0; c < token.length; c++) {
          if (playSessionRef.current !== sessionId) return;
          const sym = token[c];
          if (sym === '.') await playBeep(audioCtxRef.current, unit, sessionId);
          else if (sym === '-') await playBeep(audioCtxRef.current, unit * 3, sessionId);
          if (playSessionRef.current !== sessionId) return;
          await sleep(unit * 1.2);
        }
        if (playSessionRef.current !== sessionId) return;
        await sleep(unit * 4);
      }
    } catch {
      // Ignore Web Audio autoplay issues; user can tap Play again
    } finally {
      if (playSessionRef.current === sessionId) {
        setActiveTone(false);
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 2 // COCKPIT AUDIO INTERCEPT
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Distress Signal Receiver (Audio Only)
          </h4>
        </div>
        <span
          className={`px-2.5 py-1 rounded border font-mono text-[10px] font-bold uppercase ${
            isPlaying
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
              : 'bg-black/50 border-white/10 text-slate-400'
          }`}
        >
          {isPlaying ? 'RECEIVING...' : 'STANDBY'}
        </span>
      </div>

      {/* Audio Signal Visualizer (No visual dots/dashes!) */}
      <div className="p-4 rounded-md bg-black/70 border border-emerald-500/25 flex items-center justify-between gap-4">
        <div className="space-y-1 font-mono">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 block">
            CARRIER FREQ: 750 Hz
          </span>
          <p className="text-xs text-slate-300">
            Listen carefully. Use headphones or raise volume. Need help? Station Hints below unlock the Morse Chart or written signal.
          </p>
          <p className="text-xs italic text-amber-300 pt-1">
            ⚠ Tape Reel Notice: The cockpit reel was captured playing backwards (last letter first). Decode the letters you hear, then flip the word.
          </p>
        </div>

        <div className="flex items-center gap-1 h-8 shrink-0">
          {[14, 24, 30, 20, 12].map((h, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full transition-all duration-75 ${
                activeTone ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-slate-700'
              }`}
              style={{ height: activeTone ? `${h}px` : '6px' }}
            />
          ))}
        </div>
      </div>

      {/* Audio Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleTogglePlay()}
          className={`px-4 py-2.5 rounded-md font-mono text-xs font-black uppercase cursor-pointer transition ${
            isPlaying
              ? 'bg-red-600 hover:bg-red-500 text-white'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
          }`}
        >
          {isPlaying ? 'Stop Transmission' : 'Play Transmission'}
        </button>

        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 0.7 : 1))}
          className="px-3 py-2.5 rounded-md bg-black/50 border border-white/15 text-slate-200 font-mono text-xs cursor-pointer"
        >
          Speed: {speed === 1 ? '1.0x Normal' : '0.7x Slow'}
        </button>
      </div>
    </div>
  );
};

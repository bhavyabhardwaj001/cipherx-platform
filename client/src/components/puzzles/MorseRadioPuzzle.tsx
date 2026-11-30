import React, { useState, useRef, useEffect } from 'react';

interface MorseRadioPuzzleProps {
  morseCode?: string;
}

const MORSE_CHART: { char: string; code: string }[] = [
  { char: 'A', code: '.-' },   { char: 'B', code: '-...' }, { char: 'C', code: '-.-.' },
  { char: 'D', code: '-..' },  { char: 'E', code: '.' },    { char: 'F', code: '..-.' },
  { char: 'G', code: '--.' },  { char: 'H', code: '....' }, { char: 'I', code: '..' },
  { char: 'J', code: '.---' }, { char: 'K', code: '-.-' },  { char: 'L', code: '.-..' },
  { char: 'M', code: '--' },   { char: 'N', code: '-.' },   { char: 'O', code: '---' },
  { char: 'P', code: '.--.' }, { char: 'Q', code: '--.-' }, { char: 'R', code: '.-.' },
  { char: 'S', code: '...' },  { char: 'T', code: '-' },    { char: 'U', code: '..-' },
  { char: 'V', code: '...-' }, { char: 'W', code: '.--' },  { char: 'X', code: '-..-' },
  { char: 'Y', code: '-.--' }, { char: 'Z', code: '--..' },
];

export const MorseRadioPuzzle: React.FC<MorseRadioPuzzleProps> = ({
  morseCode = '-- .- -.-- -.. .- -.--',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showChart, setShowChart] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopFlagRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      stopFlagRef.current = true;
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const playBeep = async (ctx: AudioContext, durationMs: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(750, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    await sleep(durationMs);
    osc.stop();
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopFlagRef.current = true;
      setIsPlaying(false);
      return;
    }

    stopFlagRef.current = false;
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

      const unit = Math.round(130 / speed);
      const tokens = morseCode.trim().split(/\s+/);

      for (let t = 0; t < tokens.length; t++) {
        if (stopFlagRef.current) break;
        const token = tokens[t];
        for (let c = 0; c < token.length; c++) {
          if (stopFlagRef.current) break;
          const sym = token[c];
          if (sym === '.') await playBeep(audioCtxRef.current, unit);
          else if (sym === '-') await playBeep(audioCtxRef.current, unit * 3);
          await sleep(unit);
        }
        await sleep(unit * 3);
      }
    } catch {
      // Fallback to visual strip if audio is blocked
    } finally {
      setIsPlaying(false);
    }
  };

  const letterGroups = morseCode.trim().split(/\s+/);

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 2 // INCOMING TRANSMISSION
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Morse Audio + Silent Visual Strip
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10 text-slate-300 font-mono text-xs">
          {letterGroups.length} LETTERS
        </span>
      </div>

      {/* Silent Visual Dots & Dashes Strip (Section 5 requirement) */}
      <div className="p-4 rounded-md bg-black/60 border border-emerald-500/25 flex flex-wrap items-center justify-center gap-2.5">
        {letterGroups.map((group, idx) => (
          <div
            key={idx}
            className="px-3 py-2 rounded bg-[#101814] border border-white/10 text-center font-mono"
          >
            <span className="text-[9px] text-slate-500 block">#{idx + 1}</span>
            <span className="text-base sm:text-lg font-black text-emerald-300 tracking-[0.2em]">
              {group}
            </span>
          </div>
        ))}
      </div>

      {/* Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className={`px-4 py-2 rounded-md font-mono text-xs font-bold uppercase cursor-pointer transition ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isPlaying ? 'Stop Audio' : 'Play Audio Beep'}
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.7 : 1))}
            className="px-3 py-2 rounded-md bg-black/50 border border-white/15 text-slate-200 font-mono text-xs cursor-pointer"
          >
            {speed === 1 ? '1.0x' : '0.7x Slow'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowChart((v) => !v)}
          className="px-3 py-2 rounded-md bg-white/5 border border-white/15 text-emerald-300 font-mono text-xs cursor-pointer"
        >
          {showChart ? 'Hide Morse Guide' : 'Show Morse Guide'}
        </button>
      </div>

      {showChart && (
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 p-3 rounded bg-black/60 border border-white/10 font-mono text-xs">
          {MORSE_CHART.map((m) => (
            <div
              key={m.char}
              className="flex items-center justify-between px-2 py-1 rounded bg-[#0c120f] border border-white/10"
            >
              <span className="font-bold text-white">{m.char}</span>
              <span className="text-emerald-400">{m.code}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

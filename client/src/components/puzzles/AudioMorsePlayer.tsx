import React, { useState, useRef, useEffect } from 'react';

interface AudioMorsePlayerProps {
  morseCode?: string;
  title?: string;
}

// Audio-only Morse for "LOCK" (.-.. --- -.-. -.-) — never printed as text on screen!
const DEFAULT_MORSE = '.-.. --- -.-. -.-';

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

export const AudioMorsePlayer: React.FC<AudioMorsePlayerProps> = ({
  morseCode = DEFAULT_MORSE,
  title = 'Flight 12X Emergency Cockpit Frequency',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [activeBeat, setActiveBeat] = useState<boolean>(false);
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
    gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setActiveBeat(true);
    await sleep(durationMs);
    setActiveBeat(false);
    osc.stop();
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopFlagRef.current = true;
      setIsPlaying(false);
      setActiveBeat(false);
      return;
    }

    stopFlagRef.current = false;
    setIsPlaying(true);

    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume();
      }

      const unit = Math.round(130 / speed);
      const tokens = morseCode.split(' ');

      for (let t = 0; t < tokens.length; t++) {
        if (stopFlagRef.current) break;
        const token = tokens[t];
        for (let c = 0; c < token.length; c++) {
          if (stopFlagRef.current) break;
          const sym = token[c];
          if (sym === '.') {
            await playBeep(audioCtxRef.current, unit);
          } else if (sym === '-') {
            await playBeep(audioCtxRef.current, unit * 3);
          }
          await sleep(unit);
        }
        await sleep(unit * 3);
      }
    } catch {
      // AudioContext blocked fallback
    } finally {
      setIsPlaying(false);
      setActiveBeat(false);
    }
  };

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl p-5 space-y-4 shadow-lg select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-emerald-500/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            ITEM #6 &bull; AUDIO-ONLY MORSE (ANTI-AI)
          </span>
          <h4 className="text-sm font-bold text-white font-mono">{title}</h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black border border-emerald-500/30 text-emerald-300 font-mono text-xs">
          121.5 MHz &bull; 4 LETTERS
        </span>
      </div>

      {/* Oscilloscope / Signal Lamp */}
      <div className="h-20 bg-black border border-emerald-500/25 rounded-xl flex items-center justify-center space-x-2 px-4">
        {Array.from({ length: 16 }).map((_, idx) => {
          const height = activeBeat
            ? `${40 + ((idx * 19) % 55)}%`
            : isPlaying
            ? '18%'
            : '10%';
          return (
            <div
              key={idx}
              className={`w-2 rounded-full transition-all duration-75 ${
                activeBeat
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                  : 'bg-emerald-950'
              }`}
              style={{ height }}
            />
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className={`px-5 py-2.5 rounded-lg font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_14px_rgba(34,197,94,0.4)]'
            }`}
          >
            {isPlaying ? 'Stop Audio' : 'Play Transmission'}
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.7 : 1))}
            className="px-3 py-2.5 rounded-lg bg-black border border-emerald-500/30 text-emerald-300 font-mono text-xs hover:border-emerald-400 transition cursor-pointer"
          >
            Speed: {speed === 1 ? 'Normal' : 'Slow (0.7x)'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowChart((v) => !v)}
          className="px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-mono text-xs hover:text-white transition cursor-pointer"
        >
          {showChart ? 'Hide Morse Guide' : 'Show Morse Guide'}
        </button>
      </div>

      {showChart && (
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 p-3 rounded-lg bg-black border border-emerald-500/20 font-mono text-xs">
          {MORSE_CHART.map((m) => (
            <div key={m.char} className="flex items-center justify-between px-2 py-1 rounded bg-[#030a06] border border-emerald-500/15">
              <span className="font-bold text-white">{m.char}</span>
              <span className="text-emerald-400">{m.code}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

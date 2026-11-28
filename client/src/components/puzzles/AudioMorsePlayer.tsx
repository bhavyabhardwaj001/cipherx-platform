import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AudioMorsePlayerProps {
  morseCode?: string; // e.g. "... --- ..." or text
  title?: string;
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---',
  '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.', ' ': '/',
};

export const AudioMorsePlayer: React.FC<AudioMorsePlayerProps> = ({
  morseCode = '... .. -..', // Default SID in Morse
  title = 'Cockpit Emergency Radio Transmission',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTone, setCurrentTone] = useState<'.' | '-' | null>(null);
  const [speed, setSpeed] = useState<1 | 0.7>(1);
  const [showChart, setShowChart] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const isCancelledRef = useRef(false);

  const getAudioContext = useCallback((): AudioContext => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback((durationMs: number): Promise<void> => {
    return new Promise((resolve) => {
      if (isCancelledRef.current) {
        resolve();
        return;
      }

      try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(750, ctx.currentTime);

        // Smooth attack and release to avoid audio click
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.01);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + durationMs / 1000);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);

        setTimeout(() => {
          resolve();
        }, durationMs);
      } catch {
        resolve();
      }
    });
  }, [getAudioContext]);

  const pauseTone = useCallback((durationMs: number): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(resolve, durationMs);
    });
  }, []);

  const playMorseSequence = useCallback(async () => {
    if (isPlaying) {
      isCancelledRef.current = true;
      setIsPlaying(false);
      setCurrentTone(null);
      return;
    }

    isCancelledRef.current = false;
    setIsPlaying(true);

    const baseUnit = 110 / speed; // Dit duration

    for (let i = 0; i < morseCode.length; i++) {
      if (isCancelledRef.current) break;

      const char = morseCode[i];

      if (char === '.') {
        setCurrentTone('.');
        await playTone(baseUnit);
        setCurrentTone(null);
        await pauseTone(baseUnit);
      } else if (char === '-') {
        setCurrentTone('-');
        await playTone(baseUnit * 3);
        setCurrentTone(null);
        await pauseTone(baseUnit);
      } else if (char === ' ') {
        await pauseTone(baseUnit * 3);
      } else if (char === '/') {
        await pauseTone(baseUnit * 7);
      }
    }

    setIsPlaying(false);
    setCurrentTone(null);
  }, [isPlaying, morseCode, pauseTone, playTone, speed]);

  useEffect(() => {
    return () => {
      isCancelledRef.current = true;
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-5 space-y-4 shadow-lg shadow-emerald-950/30">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-bold">
            {title}
          </span>
        </div>
        <span className="text-xs font-mono text-slate-500">FREQ: 750 Hz</span>
      </div>

      {/* Visual Audio Waveform & Tone Indicator */}
      <div className="h-20 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden px-4">
        <div className="flex items-end justify-center space-x-1.5 h-12 w-full">
          {[40, 70, 30, 90, 60, 100, 50, 80, 45, 95, 35, 75, 55, 85, 30, 65].map((height, idx) => (
            <div
              key={idx}
              className={`w-1.5 rounded-full transition-all duration-100 ${
                isPlaying
                  ? currentTone === '-'
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : currentTone === '.'
                    ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                    : 'bg-emerald-950'
                  : 'bg-slate-800'
              }`}
              style={{
                height: isPlaying ? `${height}%` : '15%',
              }}
            />
          ))}
        </div>

        {isPlaying && (
          <div className="absolute top-2 right-3 font-mono text-xs font-bold text-emerald-400 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
            TRANSMITTING: {currentTone === '.' ? 'DIT (•)' : currentTone === '-' ? 'DAH (—)' : 'SPACE'}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => void playMorseSequence()}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center space-x-2 cursor-pointer ${
              isPlaying
                ? 'bg-red-950 hover:bg-red-900 text-red-300 border border-red-800'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950'
            }`}
          >
            <span>{isPlaying ? '■ STOP TRANSMISSION' : '▶ PLAY AUDIO TRANSMISSION'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeed(speed === 1 ? 0.7 : 1)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-300 transition cursor-pointer"
          >
            SPEED: {speed === 1 ? '1.0x' : '0.7x (SLOW)'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowChart(!showChart)}
          className="text-xs font-mono text-emerald-400 hover:underline cursor-pointer"
        >
          {showChart ? 'Hide Morse Chart ▲' : 'Show Morse Chart ▼'}
        </button>
      </div>

      {/* Optional Morse Code Reference Chart */}
      {showChart && (
        <div className="pt-3 border-t border-slate-800 grid grid-cols-4 sm:grid-cols-6 gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/50 p-3 rounded-xl">
          {Object.entries(MORSE_MAP).map(([letter, code]) => (
            <div key={letter} className="flex justify-between px-1.5 py-0.5 rounded bg-slate-950">
              <span className="text-white font-bold">{letter}</span>
              <span className="text-emerald-400 font-bold">{code}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

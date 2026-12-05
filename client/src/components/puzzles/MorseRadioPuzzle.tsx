import React, { useState, useRef, useEffect } from 'react';

interface MorseRadioPuzzleProps {
  morseCode?: string;
}

export const MorseRadioPuzzle: React.FC<MorseRadioPuzzleProps> = ({
  morseCode = '-.-- .- -.. -.-- .- --',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  // Default 8 WPM (150ms dot) for clear ear transcription; optional 6 WPM (200ms dot)
  const [speed, setSpeed] = useState<'standard' | 'slow'>('standard');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeOscRef = useRef<OscillatorNode | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  const clearScheduledTimers = () => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  };

  const stopPlayback = () => {
    clearScheduledTimers();
    try {
      activeOscRef.current?.stop();
    } catch {
      // Ignore if already stopped
    }
    activeOscRef.current = null;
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
      // Standard ITU-R / PARIS Morse timing (1:3:1:3): 8 WPM (150ms dot) or 6 WPM (200ms dot)
      const unitSec = speed === 'standard' ? 0.15 : 0.2;
      const rampSec = 0.005;
      const tokens = morseCode.trim().split(/\s+/);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);

      let t = ctx.currentTime + 0.2;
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

          t += dur;
          // Exact 1-unit intra-character gap (between symbols inside a letter)
          if (ci < token.length - 1) {
            t += unitSec;
          }
        }
        // Exact 3-unit inter-character gap between letters
        if (ti < tokens.length - 1) {
          t += unitSec * 3;
        }
      }

      const endDelayMs = Math.max(0, (t + 0.15 - startRef) * 1000);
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

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 2 // COCKPIT SIGNAL INTERCEPT
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            International Morse Audio Receiver
          </h4>
        </div>
        <span
          className={`px-2.5 py-1 rounded border font-mono text-[10px] font-bold uppercase ${
            isPlaying
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
              : 'bg-black/50 border-white/10 text-slate-400'
          }`}
        >
          {isPlaying ? 'RECEIVING AUDIO...' : '750 Hz · ITU-R'}
        </span>
      </div>

      <div className="p-4 rounded-md bg-black/70 border border-emerald-500/30 space-y-3">
        <p className="text-xs font-mono text-slate-300 leading-relaxed">
          Listen closely to the cockpit audio transmission (750 Hz sine wave, standard 1:3 dot-dash ratio). Note down every dot &amp; dash by ear, decode each letter, then reverse the word.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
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
              {isPlaying ? 'Stop Audio' : 'Play Transmission'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (isPlaying) stopPlayback();
                setSpeed((s) => (s === 'standard' ? 'slow' : 'standard'));
              }}
              className="px-3 py-2 rounded-md bg-black/50 hover:bg-white/5 border border-white/15 text-slate-200 font-mono text-xs cursor-pointer"
            >
              {speed === 'standard' ? '8 WPM (Standard)' : '6 WPM (Slow)'}
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            Earphones recommended
          </span>
        </div>
      </div>
    </div>
  );
};

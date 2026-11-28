import React, { useState } from 'react';

interface RotatingCipherWheelProps {
  onDecryptedTextSelect?: (text: string) => void;
  sampleEncryptedText?: string;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const RotatingCipherWheel: React.FC<RotatingCipherWheelProps> = ({
  onDecryptedTextSelect,
  sampleEncryptedText = '',
}) => {
  const [shift, setShift] = useState(3); // Default Caesar shift
  const [testInput, setTestInput] = useState(sampleEncryptedText);

  const rotateWheel = (delta: number) => {
    setShift((prev) => (prev + delta + 26) % 26);
  };

  // Decode testInput with current shift
  const decodeWithShift = (text: string, currentShift: number): string => {
    return text
      .toUpperCase()
      .split('')
      .map((char) => {
        const idx = ALPHABET.indexOf(char);
        if (idx === -1) return char;
        const newIdx = (idx - currentShift + 26) % 26;
        return ALPHABET[newIdx];
      })
      .join('');
  };

  const decodedResult = decodeWithShift(testInput, shift);

  return (
    <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl p-5 space-y-5 shadow-lg shadow-cyan-950/30">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
            FLIGHT 12X &bull; ROTATING NAVIGATIONAL CIPHER WHEEL
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-white bg-cyan-950 border border-cyan-800 px-2 py-0.5 rounded">
          KEY SHIFT: +{shift}
        </span>
      </div>

      {/* Interactive Concentric Dial Display */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
        {/* Visual Dual Ring Dial */}
        <div className="relative w-48 h-48 rounded-full border-4 border-slate-800 bg-slate-900/90 flex items-center justify-center shadow-inner overflow-hidden select-none">
          {/* Outer Ring Marks (Plaintext) */}
          <div className="absolute inset-1 rounded-full border-2 border-slate-700/60 flex items-center justify-center">
            <span className="absolute top-2 text-[10px] font-mono font-bold text-slate-400">OUTER: A-Z</span>
            <span className="absolute bottom-2 text-[10px] font-mono font-bold text-cyan-400">INNER: +{shift}</span>
          </div>

          {/* Inner Rotating Core */}
          <div
            className="w-28 h-28 rounded-full border-2 border-cyan-400/80 bg-cyan-950/40 flex flex-col items-center justify-center transition-transform duration-300 shadow-[0_0_15px_rgba(34,211,238,0.2)]"
            style={{ transform: `rotate(${shift * (360 / 26)}deg)` }}
          >
            <span className="font-mono text-2xl font-black text-cyan-300">+{shift}</span>
            <span className="text-[9px] font-mono text-cyan-400/70 tracking-widest">ROTATION</span>
          </div>
        </div>

        {/* Dial Stepper Controls */}
        <div className="space-y-3 w-full sm:w-auto text-center sm:text-left">
          <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
            Rotate Compass Dial:
          </label>
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => rotateWheel(-1)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-sm transition cursor-pointer"
            >
              &larr; -1 Shift
            </button>
            <button
              type="button"
              onClick={() => rotateWheel(1)}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-sm font-bold rounded-xl transition cursor-pointer shadow-md shadow-cyan-950"
            >
              +1 Shift &rarr;
            </button>
          </div>

          <div className="pt-1 flex items-center justify-center sm:justify-start gap-2 text-xs font-mono">
            {[1, 3, 5, 12, 13].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setShift(preset)}
                className={`px-2 py-1 rounded border transition cursor-pointer ${
                  shift === preset
                    ? 'bg-cyan-500 text-white border-cyan-400 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {preset === 13 ? 'ROT13' : `+${preset}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Mapping Strip */}
      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
        <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-wider">
          Active Letter Mapping (First 10 Characters):
        </span>
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {ALPHABET.slice(0, 10).map((plain) => {
            const cipher = ALPHABET[(ALPHABET.indexOf(plain) + shift) % 26];
            return (
              <span key={plain} className="px-2 py-1 rounded bg-slate-950 border border-slate-800">
                <strong className="text-white">{plain}</strong> &rarr; <span className="text-cyan-400 font-bold">{cipher}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Live Scratchpad Decrypter */}
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="scratchpad-input" className="text-xs font-mono text-slate-300 uppercase tracking-wider">
            Decryption Scratchpad:
          </label>
          {onDecryptedTextSelect && decodedResult && (
            <button
              type="button"
              onClick={() => onDecryptedTextSelect(decodedResult)}
              className="text-xs font-mono text-cyan-400 hover:underline cursor-pointer text-left"
            >
              Use &ldquo;{decodedResult}&rdquo; as Answer &rarr;
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="text-[10px] font-mono text-slate-500 block mb-1">ENCRYPTED INPUT:</span>
            <input
              id="scratchpad-input"
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Paste encrypted string..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 uppercase"
            />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 block mb-1">DECRYPTED RESULT (SHIFT -{shift}):</span>
            <div className="w-full px-3 py-2 bg-cyan-950/40 border border-cyan-800/60 rounded-lg text-cyan-300 font-mono text-sm font-bold truncate">
              {decodedResult || '---'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';

interface BinaryCaesarPuzzleProps {
  binary?: string;
}

export const BinaryCaesarPuzzle: React.FC<BinaryCaesarPuzzleProps> = ({
  binary = '01010101 01010010 01000100 01010101',
}) => {
  const [shiftBack, setShiftBack] = useState<number>(3);
  const [textInput, setTextInput] = useState<string>('');

  const octets = binary.trim().split(/\s+/);

  const applyCaesarBack = (str: string) => {
    return str
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .split('')
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 - shiftBack + 26) % 26) + 65))
      .join('');
  };

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 1 // GROUND CREW RADIO LOG
          </span>
          <h4 className="text-sm font-bold text-white font-mono">Binary (8-Bit ASCII) + Caesar Shift (-3)</h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10 text-amber-300 font-mono text-xs">
          SHIFT: -{shiftBack}
        </span>
      </div>

      {/* Binary Octet Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {octets.map((octet, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded bg-black/60 border border-emerald-500/25 text-center font-mono"
          >
            <span className="text-[9px] text-slate-500 block">BYTE #{idx + 1}</span>
            <span className="text-xs sm:text-sm font-bold text-emerald-300 tracking-wider">{octet}</span>
          </div>
        ))}
      </div>

      {/* Interactive Scratchpad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/40 border border-white/10 rounded-md p-3.5 font-mono text-xs">
        <div className="space-y-1.5">
          <label className="text-[11px] text-slate-400 block">
            Step 1: Type ASCII Letters (e.g. URDU)
          </label>
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
            placeholder="TYPE ASCII LETTERS..."
            className="w-full px-3 py-2 rounded bg-black border border-white/15 text-white uppercase tracking-widest focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Step 2: Shifted Output (-{shiftBack})</span>
            <div className="flex space-x-1">
              <button
                type="button"
                onClick={() => setShiftBack((s) => (s - 1 + 26) % 26)}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setShiftBack((s) => (s + 1) % 26)}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
          <div className="px-3 py-2 rounded bg-black border border-emerald-500/30 text-emerald-300 font-bold tracking-widest min-h-[34px]">
            {textInput ? applyCaesarBack(textInput) : '---'}
          </div>
        </div>
      </div>
    </div>
  );
};

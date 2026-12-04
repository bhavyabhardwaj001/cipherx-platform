import React, { useState } from 'react';

interface BinaryCaesarPuzzleProps {
  binary?: string;
}

export const BinaryCaesarPuzzle: React.FC<BinaryCaesarPuzzleProps> = ({
  binary = '10101010 01001010 00100010 10101010',
}) => {
  const [showNote, setShowNote] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');

  const octets = binary.trim().split(/\s+/);

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 1 // BLACK-BOX MEMORY DUMP
          </span>
          <h4 className="text-sm font-bold text-white font-mono">The Lion&apos;s Ledger</h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10 text-amber-300 font-mono text-xs">
          {octets.length} BYTES
        </span>
      </div>

      {/* Raw Memory Dump */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {octets.map((octet, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded bg-black/60 border border-emerald-500/25 text-center font-mono select-none"
          >
            <span className="text-[9px] text-slate-500 block">FRAME #{idx + 1}</span>
            <span className="text-xs sm:text-sm font-bold text-emerald-300 tracking-wider">
              {octet.slice(0, 4)}&thinsp;{octet.slice(4)}
            </span>
          </div>
        ))}
      </div>

      {/* Separate Collapsible Pilot's Margin Note (Unmistakably Clickable) */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowNote((v) => !v)}
          className="w-full px-4 py-2.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border-2 border-amber-400/70 text-amber-200 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition flex items-center justify-between gap-2 shadow-[0_0_16px_rgba(245,158,11,0.18)]"
        >
          <span>{showNote ? "Captain's Margin Note (Drift X)" : "Tap to Open Captain's Margin Note (Find X)"}</span>
          <span className="text-amber-300 text-sm leading-none">{showNote ? '▲' : '▼'}</span>
        </button>

        {showNote && (
          <div className="p-3.5 rounded-md bg-amber-950/30 border border-amber-500/50 font-mono text-xs text-amber-100 space-y-1.5 leading-relaxed">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 block">
              CAPTAIN&apos;S MARGIN NOTE // DRIFT KEY X
            </span>
            <p>
              From Flight <span className="text-white font-bold">VX1998</span>&apos;s four-digit number (
              <span className="text-white font-bold">1998</span>), count its{' '}
              <span className="text-amber-300 underline">distinct prime factors</span>.
            </p>
            <p className="text-slate-300 text-[11px]">
              Cross-check: <span className="text-white font-bold">X</span> is also the unique positive whole number equal to the sum of every positive whole number smaller than itself. (The tape pushed every letter ahead by X.)
            </p>
          </div>
        )}
      </div>

      {/* Plain Manual Scratchpad (No Auto-Decoder) */}
      <div className="bg-black/40 border border-white/10 rounded-md p-3 font-mono text-xs space-y-1.5">
        <label className="text-[11px] text-slate-400 block">
          Field Scratchpad (optional notes while decoding)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value.toUpperCase())}
          placeholder="Jot intermediate letters here..."
          className="w-full px-3 py-2 rounded bg-black border border-white/15 text-slate-200 uppercase tracking-widest focus:outline-none focus:border-emerald-500"
        />
      </div>
    </div>
  );
};

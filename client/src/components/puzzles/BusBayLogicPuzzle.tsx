import React, { useState } from 'react';

interface BusBayLogicPuzzleProps {
  clues?: string[];
  onOrderChange?: (order: string) => void;
}

const BUSES = ['A', 'B', 'C', 'D'];

export const BusBayLogicPuzzle: React.FC<BusBayLogicPuzzleProps> = ({
  clues = [
    '1. Bus D is in bay 2.',
    '2. Bus C is in bay 4.',
    '3. Bus B is parked somewhere to the left of Bus A.',
    '4. Bus B is right next to Bus D.',
  ],
  onOrderChange,
}) => {
  const [bays, setBays] = useState<string[]>(['', '', '', '']);
  const [activeBay, setActiveBay] = useState<number>(0);

  const assignBus = (bus: string) => {
    const next = bays.map((b, i) => {
      if (i === activeBay) return bus;
      return b === bus ? '' : b;
    });
    setBays(next);
    if (activeBay < 3) setActiveBay(activeBay + 1);
    if (onOrderChange) {
      onOrderChange(next.join(''));
    }
  };

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="border-b border-white/10 pb-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
          STATION 6 // CONTROL TOWER LOGIC GRID
        </span>
        <h4 className="text-sm font-bold text-white font-mono">
          Bus Bay Shuffle (Bay 1 &rarr; Bay 4)
        </h4>
      </div>

      {/* Group-Specific Clues */}
      <div className="p-3.5 rounded-md bg-black/50 border border-white/10 font-mono text-xs text-slate-200 space-y-1.5">
        {clues.map((c, idx) => (
          <p key={idx}>{c}</p>
        ))}
      </div>

      {/* 4 Bay Slots */}
      <div className="grid grid-cols-4 gap-2 font-mono">
        {bays.map((bus, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveBay(idx)}
            className={`p-3 rounded-md border text-center transition cursor-pointer ${
              activeBay === idx
                ? 'bg-emerald-500/20 border-emerald-400 text-white'
                : 'bg-black/50 border-white/15 text-slate-300'
            }`}
          >
            <span className="text-[9px] text-slate-400 block">BAY {idx + 1}</span>
            <span className="text-lg font-black text-emerald-300">{bus || '?'}</span>
          </button>
        ))}
      </div>

      {/* Bus Selector Buttons */}
      <div className="flex items-center justify-center gap-2 font-mono text-xs">
        <span className="text-slate-400">Assign to Bay {activeBay + 1}:</span>
        {BUSES.map((bus) => (
          <button
            key={bus}
            type="button"
            onClick={() => assignBus(bus)}
            className="w-9 h-9 rounded-md bg-white/5 hover:bg-emerald-500 hover:text-slate-950 border border-white/15 font-bold text-white transition cursor-pointer"
          >
            {bus}
          </button>
        ))}
      </div>
    </div>
  );
};

import React, { useState } from 'react';

interface BusBayLogicPuzzleProps {
  clues?: string[];
  loads?: Record<string, number>;
}

const BUSES = ['A', 'B', 'C', 'D', 'E'];

const DEFAULT_CLUES = [
  '1. Exactly two bays separate Bus A and Bus D.',
  '2. Bus B is parked immediately to the right of Bus E.',
  '3. Bus C is in an odd-numbered bay and is not adjacent to Bus B.',
  '4. Bus E is in an even-numbered bay and is to the left of Bus D.',
];

const DEFAULT_LOADS: Record<string, number> = { A: 4, B: 7, C: 3, D: 8, E: 5 };

export const BusBayLogicPuzzle: React.FC<BusBayLogicPuzzleProps> = ({
  clues = DEFAULT_CLUES,
  loads = DEFAULT_LOADS,
}) => {
  const [stage, setStage] = useState<1 | 2>(1);
  const [openClue, setOpenClue] = useState<number | null>(0);
  const [bays, setBays] = useState<string[]>(['', '', '', '', '']);
  const [activeBay, setActiveBay] = useState<number>(0);

  const assignBus = (bus: string) => {
    const next = bays.map((b, i) => {
      if (i === activeBay) return bus;
      return b === bus ? '' : b;
    });
    setBays(next);
    if (activeBay < 4) setActiveBay(activeBay + 1);
  };

  return (
    <div
      onCopy={(e) => e.preventDefault()}
      className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4 select-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 6 // CONTROL TOWER (2-STAGE)
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            5-Bus Dispatch &amp; Manifest Lock
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10 text-amber-300 font-mono text-xs">
          STAGE {stage} OF 2
        </span>
      </div>

      {/* Stage Switcher */}
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={() => setStage(1)}
          className={`py-2 px-3 rounded-md border font-bold uppercase cursor-pointer transition ${
            stage === 1
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-black/40 border-white/15 text-slate-400 hover:text-white'
          }`}
        >
          Stage 1: 5-Bay Grid
        </button>
        <button
          type="button"
          onClick={() => setStage(2)}
          className={`py-2 px-3 rounded-md border font-bold uppercase cursor-pointer transition ${
            stage === 2
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-black/40 border-white/15 text-slate-400 hover:text-white'
          }`}
        >
          Stage 2: Manifest
        </button>
      </div>

      {stage === 1 ? (
        <div className="space-y-4">
          {/* Tap-to-view Dispatch Cards (Anti-Single-Screenshot) */}
          <div className="space-y-1.5 font-mono text-xs">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 block">
              DISPATCH RULES (TAP EACH RULE TO INSPECT)
            </span>
            {clues.map((c, idx) => {
              const isOpen = openClue === idx;
              return (
                <div
                  key={idx}
                  className="rounded-md bg-black/50 border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenClue(isOpen ? null : idx)}
                    className="w-full px-3 py-2 flex items-center justify-between text-left text-emerald-300 font-bold cursor-pointer hover:bg-white/5"
                  >
                    <span>DISPATCH RULE #{idx + 1}</span>
                    <span>{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-2.5 text-slate-200 leading-relaxed border-t border-white/5 pt-2">
                      {c}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 5 Bay Scratch Slots */}
          <div className="grid grid-cols-5 gap-1.5 font-mono">
            {bays.map((bus, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveBay(idx)}
                className={`p-2.5 rounded-md border text-center transition cursor-pointer ${
                  activeBay === idx
                    ? 'bg-emerald-500/20 border-emerald-400 text-white'
                    : 'bg-black/50 border-white/15 text-slate-300'
                }`}
              >
                <span className="text-[9px] text-slate-400 block">BAY {idx + 1}</span>
                <span className="text-base font-black text-emerald-300">{bus || '?'}</span>
              </button>
            ))}
          </div>

          {/* Bus Selector Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
            <span className="text-slate-400">Bay {activeBay + 1}:</span>
            {BUSES.map((bus) => (
              <button
                key={bus}
                type="button"
                onClick={() => assignBus(bus)}
                className="w-8 h-8 rounded-md bg-white/5 hover:bg-emerald-500 hover:text-slate-950 border border-white/15 font-bold text-white transition cursor-pointer"
              >
                {bus}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-md bg-[#12100a] border border-amber-500/40 font-mono text-xs space-y-3">
            <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold block">
              STAGE 2 // FLIGHT MANIFEST LOADS
            </span>
            <div className="grid grid-cols-5 gap-2">
              {BUSES.map((b) => (
                <div
                  key={b}
                  className="p-2 rounded bg-black/70 border border-white/15 text-center"
                >
                  <span className="text-[9px] text-slate-400 block">BUS {b}</span>
                  <span className="text-base font-black text-amber-300">{loads[b] ?? 0}</span>
                </div>
              ))}
            </div>
            <div className="p-3 rounded bg-black/60 border border-amber-400/30 text-slate-200 leading-relaxed space-y-1">
              <p className="font-bold text-emerald-300">Clearance Code Format:</p>
              <p>
                Join the <span className="text-white font-bold">odd-bay bus letters</span>{' '}
                (<span className="text-amber-300">Bay 1 + Bay 3 + Bay 5</span>), followed directly by{' '}
                <span className="text-white font-bold">(Bay 2 Load &times; Bay 4 Load)</span>.
              </p>
              <p className="text-[11px] text-slate-400">
                Example format: if odd bays are X, Y, Z and even bay loads multiply to 42 &rarr; submit <span className="text-white">XYZ42</span>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

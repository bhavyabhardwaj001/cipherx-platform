import React, { useState } from 'react';

interface PythonDebuggerPuzzleProps {
  matrix?: number[][];
  hops?: [number, number][];
}

const DEFAULT_MATRIX = [
  [7, 3, 9, 2],
  [4, 8, 1, 6],
  [5, 2, 7, 3],
  [9, 6, 4, 8],
];

const DEFAULT_HOPS: [number, number][] = [
  [0, 2],
  [1, 1],
  [2, 3],
  [1, 2],
];

export const PythonDebuggerPuzzle: React.FC<PythonDebuggerPuzzleProps> = ({
  matrix = DEFAULT_MATRIX,
  hops = DEFAULT_HOPS,
}) => {
  const [stage, setStage] = useState<1 | 2>(1);
  const [notes, setNotes] = useState('');

  return (
    <div
      onCopy={(e) => e.preventDefault()}
      className="bg-[#0c120f] border border-white/10 rounded-lg overflow-hidden select-none"
    >
      <div className="px-4 py-2.5 bg-black/60 border-b border-white/10 flex items-center justify-between">
        <span className="text-[11px] font-mono text-emerald-400 font-bold">
          STATION 5 // JET-BRIDGE DIAGNOSTICS (2-STAGE)
        </span>
        <span className="text-[10px] font-mono text-amber-300">STAGE {stage} OF 2</span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Stage Tabs */}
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
            Stage 1: 4&times;4 Matrix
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
            Stage 2: Checksum
          </button>
        </div>

        {stage === 1 ? (
          <div className="space-y-4">
            {/* 4x4 Matrix */}
            <div className="max-w-[230px] mx-auto font-mono">
              <div className="grid grid-cols-[24px_1fr_1fr_1fr_1fr] gap-1.5 text-[10px] text-slate-400 text-center mb-1">
                <span />
                <span>C1</span>
                <span>C2</span>
                <span>C3</span>
                <span>C4</span>
              </div>
              {matrix.map((row, r) => (
                <div
                  key={r}
                  className="grid grid-cols-[24px_1fr_1fr_1fr_1fr] gap-1.5 items-center mb-1.5"
                >
                  <span className="text-[10px] text-slate-400 text-right pr-1">R{r + 1}</span>
                  {row.map((val, c) => (
                    <div
                      key={c}
                      className={`h-10 rounded border flex items-center justify-center text-sm font-black ${
                        r === 0 && c === 0
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-black/60 border-white/15 text-white'
                      }`}
                    >
                      {val}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* 4-Hop Trace Instructions */}
            <div className="p-3.5 rounded-md bg-black/50 border border-white/10 font-mono text-xs space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold block">
                POINTER TRACE (START AT R1, C1 — EDGES WRAP AROUND)
              </span>
              <div className="grid grid-cols-2 gap-2 text-slate-200">
                {hops.map(([dr, dc], idx) => (
                  <div
                    key={idx}
                    className="px-2.5 py-1.5 rounded bg-[#0c1511] border border-white/10"
                  >
                    <span className="text-emerald-300 font-bold">Hop {idx + 1}:</span>{' '}
                    <span>&darr; {dr}, &rarr; {dc}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Record the 4 digits you land on after each hop (<span className="text-white">d₁, d₂, d₃, d₄</span>), then open <span className="text-amber-300 font-bold">Stage 2: Checksum</span>.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-md bg-[#12100a] border border-amber-500/40 font-mono text-xs space-y-2.5">
              <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold block">
                STAGE 2 // BOARDING CHECKSUM TRANSFORM
              </span>
              <p className="text-slate-200 leading-relaxed">
                Using your 4 collected digits <span className="text-white font-bold">[d₁, d₂, d₃, d₄]</span> from Stage 1, compute each output digit <span className="text-amber-300 font-bold">i = 1, 2, 3, 4</span>:
              </p>
              <div className="p-3 rounded bg-black/70 border border-amber-400/30 text-center text-sm font-black text-emerald-300 tracking-wider">
                out[i] = ( d[i] &times; i + d[4] ) mod 10
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Join the 4 output digits <span className="text-white font-bold">out[1] out[2] out[3] out[4]</span> into your 4-digit passcode.
              </p>
            </div>

            <div className="p-3 rounded-md bg-black/40 border border-white/10 font-mono text-xs space-y-1.5">
              <label className="text-[11px] text-slate-400 block">
                Scratchpad (jot your d₁, d₂, d₃, d₄ here)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 9, 6, 4, 7"
                className="w-full px-3 py-2 rounded bg-black border border-white/15 text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

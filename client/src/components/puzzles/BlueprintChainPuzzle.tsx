import React, { useState } from 'react';

interface BlueprintChainPuzzleProps {
  occ?: number[][];
  frontMax?: number[];
  westMax?: number[];
  letters?: string[][];
}

const DEFAULT_OCC = [
  [1, 1, 1],
  [1, 0, 0],
  [1, 0, 0],
];
const DEFAULT_FRONT = [3, 1, 1];
const DEFAULT_WEST = [1, 2, 3];
const DEFAULT_LETTERS = [
  ['U', 'Z', 'T'],
  ['J', 'W', 'P'],
  ['Q', 'X', 'R'],
];

const ElevationSVG: React.FC<{
  title: string;
  subtitle: string;
  heights: number[];
  labels: string[];
}> = ({ title, subtitle, heights, labels }) => {
  const maxH = 3;
  return (
    <div className="p-3 rounded-md bg-[#091422] border border-cyan-500/30 space-y-2">
      <div className="text-center">
        <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider block">
          {title}
        </span>
        <span className="text-[9px] font-mono text-slate-400 block">{subtitle}</span>
      </div>
      <svg viewBox="0 0 120 96" className="w-full max-w-[140px] mx-auto block select-none">
        {/* Horizontal grid lines for heights 1, 2, 3 */}
        {[1, 2, 3].map((lvl) => (
          <line
            key={lvl}
            x1="14"
            x2="110"
            y1={76 - lvl * 20}
            y2={76 - lvl * 20}
            stroke="rgba(34,211,238,0.18)"
            strokeDasharray="2 2"
          />
        ))}
        <line x1="14" x2="110" y1="76" y2="76" stroke="rgba(148,163,184,0.5)" strokeWidth="1.5" />

        {heights.map((h, idx) => {
          const x = 22 + idx * 30;
          return (
            <g key={idx}>
              {Array.from({ length: maxH }, (_, bIdx) => {
                const level = bIdx + 1;
                const filled = level <= h;
                const y = 76 - level * 20;
                return filled ? (
                  <rect
                    key={level}
                    x={x}
                    y={y + 1}
                    width="22"
                    height="18"
                    rx="2"
                    fill="rgba(34,211,238,0.28)"
                    stroke="#22d3ee"
                    strokeWidth="1.5"
                  />
                ) : null;
              })}
              <text
                x={x + 11}
                y="90"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="monospace"
              >
                {labels[idx]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const BlueprintChainPuzzle: React.FC<BlueprintChainPuzzleProps> = ({
  occ = DEFAULT_OCC,
  frontMax = DEFAULT_FRONT,
  westMax = DEFAULT_WEST,
  letters = DEFAULT_LETTERS,
}) => {
  const [stage, setStage] = useState<1 | 2>(1);
  const [scratch, setScratch] = useState<number[][]>([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]);

  const cycleCell = (r: number, c: number) => {
    if (!occ[r]?.[c]) return;
    setScratch((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((val, ci) => (ci === c ? (val % 3) + 1 : val)) : row
      )
    );
  };

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 4 // DRAWING OFFICE (2-STAGE BLUEPRINT)
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            3D Massing &amp; Room Vault Cipher
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-black/50 border border-cyan-500/30 text-cyan-300 font-mono text-xs">
          STAGE {stage} OF 2
        </span>
      </div>

      {/* Stage Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={() => setStage(1)}
          className={`py-2 px-3 rounded-md border font-bold uppercase cursor-pointer transition ${
            stage === 1
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-black/40 border-white/15 text-slate-400 hover:text-white'
          }`}
        >
          Stage 1: Blueprints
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
          Stage 2: Vault Grid
        </button>
      </div>

      {stage === 1 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Top View with explicit R1..R3 and C1..C3 axis labels */}
            <div className="p-3 rounded-md bg-[#091422] border border-cyan-500/30 space-y-2 select-none">
              <div className="text-center">
                <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider block">
                  TOP VIEW (PLAN)
                </span>
                <span className="text-[9px] font-mono text-slate-400 block">
                  Tap ■ to mark height (1, 2, or 3)
                </span>
              </div>
              <div className="max-w-[156px] mx-auto pt-1 font-mono">
                <div className="grid grid-cols-[18px_1fr_1fr_1fr] gap-1 items-center text-[9px] text-slate-400 text-center mb-1">
                  <span />
                  <span>C1</span>
                  <span>C2</span>
                  <span>C3</span>
                </div>
                {occ.map((row, r) => (
                  <div key={r} className="grid grid-cols-[18px_1fr_1fr_1fr] gap-1 items-center mb-1">
                    <span className="text-[9px] text-slate-400 text-right pr-1">R{r + 1}</span>
                    {row.map((built, c) => {
                      const marked = scratch[r]?.[c] || 0;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          disabled={!built}
                          onClick={() => cycleCell(r, c)}
                          className={`h-9 rounded border font-mono text-xs font-black transition ${
                            built
                              ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 cursor-pointer hover:bg-cyan-500/40'
                              : 'bg-black/60 border-white/10 text-slate-600 cursor-default'
                          }`}
                        >
                          {built ? (marked > 0 ? marked : '■') : '0'}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Front Elevation */}
            <ElevationSVG
              title="FRONT VIEW (COLUMNS)"
              subtitle="Tallest block in C1, C2, C3"
              heights={frontMax}
              labels={['C1', 'C2', 'C3']}
            />

            {/* Side Elevation */}
            <ElevationSVG
              title="SIDE VIEW (ROWS)"
              subtitle="Tallest block in R1, R2, R3"
              heights={westMax}
              labels={['R1', 'R2', 'R3']}
            />
          </div>

          <p className="text-[11px] font-mono text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Goal (Stage 1):</strong> Each <span className="text-cyan-300 font-bold">■</span> has height <span className="text-white font-bold">1, 2, or 3</span> (<span className="text-slate-400">0</span> = empty). Use the Front (column max) and Side (row max) views to find every <span className="text-cyan-300 font-bold">■</span>&apos;s exact height, then open <span className="text-amber-300 font-bold">Stage 2: Vault Grid</span>.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-md bg-[#12100a] border border-amber-500/40 space-y-3 select-none">
            <div className="text-center space-y-0.5">
              <span className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-widest block">
                ARCHITECTURAL ROOM VAULT (3×3)
              </span>
              <span className="text-[10px] font-mono text-slate-400 block">
                Rows R1 → R3, Columns C1 → C3 (matches Top View)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
              {letters.map((row, r) =>
                row.map((ch, c) => {
                  const built = Boolean(occ[r]?.[c]);
                  const marked = scratch[r]?.[c] || 0;
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`h-14 rounded-md border flex flex-col items-center justify-center font-mono ${
                        built
                          ? 'bg-black/70 border-amber-400/50 text-white'
                          : 'bg-black/40 border-white/10 text-slate-500'
                      }`}
                    >
                      <span className="text-lg font-black">{ch}</span>
                      {built && marked > 0 && (
                        <span className="text-[9px] text-cyan-300">h={marked}</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <p className="text-[11px] font-mono text-slate-300 leading-relaxed">
            <strong className="text-amber-300">Goal (Stage 2):</strong> Ignore <span className="text-slate-400">0</span> rooms. For each of the 5 built rooms (<span className="text-cyan-300 font-bold">■</span>) in reading order (R1 C1→C3, then R2, then R3), shift its letter <span className="text-white font-bold">forward in A–Z</span> by its Stage 1 cube height <span className="text-cyan-300 font-bold">h</span> (wrapping Z→A).
          </p>
        </div>
      )}
    </div>
  );
};

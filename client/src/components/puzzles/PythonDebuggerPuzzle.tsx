import React, { useState } from 'react';

interface PythonDebuggerPuzzleProps {
  gates?: number[];
}

export const PythonDebuggerPuzzle: React.FC<PythonDebuggerPuzzleProps> = ({
  gates = [4, 9, 16, 25],
}) => {
  const [fixRange, setFixRange] = useState(false);
  const [fixInt, setFixInt] = useState(false);

  const computeOutput = () => {
    const startIdx = fixRange ? 0 : 1;
    let total = '';
    for (let i = startIdx; i < gates.length; i++) {
      const root = Math.sqrt(gates[i]);
      total += fixInt ? String(Math.floor(root)) : root.toFixed(1);
    }
    return total;
  };

  const output = computeOutput();
  const isFixed = fixRange && fixInt;

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg overflow-hidden">
      <div className="px-4 py-2.5 bg-black/60 border-b border-white/10 flex items-center justify-between">
        <span className="text-[11px] font-mono text-emerald-400 font-bold">
          STATION 5 // jet_bridge_gates.py
        </span>
        <span className="text-[10px] font-mono text-slate-400">2 BUGS TO PATCH</span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="bg-black/70 border border-white/10 rounded-md p-3 font-mono text-[11px] sm:text-xs overflow-x-auto space-y-1 text-slate-200">
          <div className="whitespace-nowrap">gates = [{gates.join(', ')}]</div>
          <div className="whitespace-nowrap">total = &quot;&quot;</div>
          <div
            className={`whitespace-nowrap px-1.5 py-0.5 rounded ${
              fixRange ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/15 text-red-300'
            }`}
          >
            {fixRange
              ? 'for i in range(len(gates)):      # PATCHED'
              : 'for i in range(1, len(gates)):   # BUG 1?'}
          </div>
          <div
            className={`whitespace-nowrap px-1.5 py-0.5 rounded ${
              fixInt ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/15 text-red-300'
            }`}
          >
            {fixInt
              ? '    root = int(gates[i] ** 0.5)  # PATCHED'
              : '    root = gates[i] ** 0.5       # BUG 2?'}
          </div>
          <div className="whitespace-nowrap">    total += str(root)</div>
          <div className="whitespace-nowrap">print(total)</div>
        </div>

        {/* Interactive Patch Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setFixRange((v) => !v)}
            className={`px-3 py-2.5 rounded-md border text-left transition cursor-pointer ${
              fixRange
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                : 'bg-black/40 border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            {fixRange ? '[ON] Fix 1: range(len(gates))' : 'Apply Fix 1: Start loop at 0'}
          </button>

          <button
            type="button"
            onClick={() => setFixInt((v) => !v)}
            className={`px-3 py-2.5 rounded-md border text-left transition cursor-pointer ${
              fixInt
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                : 'bg-black/40 border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            {fixInt ? '[ON] Fix 2: int(gates[i] ** 0.5)' : 'Apply Fix 2: Cast root to int()'}
          </button>
        </div>

        <div
          className={`p-3 rounded-md border font-mono text-xs ${
            isFixed
              ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 font-bold'
              : 'bg-black/50 border-white/10 text-amber-300'
          }`}
        >
          &gt; Output: <span className="text-white tracking-wider">{output}</span>
        </div>
      </div>
    </div>
  );
};

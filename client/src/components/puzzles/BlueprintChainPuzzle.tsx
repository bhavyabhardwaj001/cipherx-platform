import React, { useState } from 'react';

interface BlueprintChainPuzzleProps {
  s1?: string;
  s2?: string;
  s3?: string;
  onCombinedChange?: (combined: string) => void;
}

export const BlueprintChainPuzzle: React.FC<BlueprintChainPuzzleProps> = ({
  s1 = '2, 4, 8, 16, ?',
  s2 = '1, 1, 2, 3, 5, ?',
  s3 = '3, 6, 11, 18, ?',
  onCombinedChange,
}) => {
  const [a1, setA1] = useState('');
  const [a2, setA2] = useState('');
  const [a3, setA3] = useState('');

  const updatePart = (idx: 1 | 2 | 3, val: string) => {
    const clean = val.replace(/[^0-9]/g, '');
    const next1 = idx === 1 ? clean : a1;
    const next2 = idx === 2 ? clean : a2;
    const next3 = idx === 3 ? clean : a3;

    if (idx === 1) setA1(clean);
    if (idx === 2) setA2(clean);
    if (idx === 3) setA3(clean);

    if (onCombinedChange) {
      onCombinedChange(`${next1}-${next2}-${next3}`);
    }
  };

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="border-b border-white/10 pb-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
          STATION 4 // DRAWING OFFICE PANELS
        </span>
        <h4 className="text-sm font-bold text-white font-mono">
          The Blueprint Chain (Format: I-II-III)
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
        {[
          { label: 'SHEET I', seq: s1, val: a1, idx: 1 as const },
          { label: 'SHEET II', seq: s2, val: a2, idx: 2 as const },
          { label: 'SHEET III', seq: s3, val: a3, idx: 3 as const },
        ].map((sheet) => (
          <div
            key={sheet.label}
            className="p-3.5 rounded-md bg-[#091422] border border-cyan-500/30 space-y-2.5"
          >
            <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider block">
              {sheet.label}
            </span>
            <p className="text-sm font-bold text-white">{sheet.seq}</p>
            <input
              type="text"
              inputMode="numeric"
              value={sheet.val}
              onChange={(e) => updatePart(sheet.idx, e.target.value)}
              placeholder="? value"
              className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-cyan-500/40 text-cyan-200 text-sm font-bold focus:outline-none focus:border-cyan-400"
            />
          </div>
        ))}
      </div>

      <p className="text-[11px] font-mono text-slate-400">
        Combined code preview:{' '}
        <span className="text-emerald-300 font-bold">
          {a1 || '?'}-{a2 || '?'}-{a3 || '?'}
        </span>
      </p>
    </div>
  );
};

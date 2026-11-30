import React, { useState } from 'react';

interface GalleyReceiptPuzzleProps {
  receipt?: string;
}

export const GalleyReceiptPuzzle: React.FC<GalleyReceiptPuzzleProps> = ({
  receipt = '8-26-14-12-8-26',
}) => {
  const [showTable, setShowTable] = useState(false);
  const nums = receipt.split('-').map((n) => parseInt(n, 10)).filter((n) => !isNaN(n));

  return (
    <div className="bg-[#0c120f] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            STATION 3 // FLIGHT VX1998 GALLEY RECEIPT
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            A1Z26 Numbers + Atbash Mirror (A &harr; Z)
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="px-3 py-1.5 rounded bg-white/5 border border-white/15 text-emerald-300 font-mono text-xs cursor-pointer"
        >
          {showTable ? 'Hide Cipher Key' : 'Show A1Z26 / Mirror Key'}
        </button>
      </div>

      {/* Styled Thermal Galley Receipt */}
      <div className="max-w-sm mx-auto bg-slate-100 text-slate-900 rounded-md p-4 font-mono border-t-4 border-b-4 border-dashed border-slate-400 shadow-lg space-y-3">
        <div className="text-center border-b border-dashed border-slate-400 pb-2">
          <p className="font-black text-sm">CIPHERX AIRLINES // GALLEY</p>
          <p className="text-[10px] text-slate-600">FLIGHT VX1998 &bull; SEAT 12 ORDER</p>
        </div>

        <div className="py-2 text-center">
          <span className="text-[10px] text-slate-500 uppercase block">ENCODED ITEM CODE</span>
          <p className="text-lg sm:text-xl font-black tracking-wider text-slate-950 mt-1">
            {receipt}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
          {nums.map((num, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-xs font-bold"
            >
              {num}
            </span>
          ))}
        </div>

        <div className="border-t border-dashed border-slate-400 pt-2 text-[10px] text-slate-600 text-center">
          Rule: 1=A..26=Z &rarr; Mirror (A&harr;Z, B&harr;Y)
        </div>
      </div>

      {showTable && (
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 p-3 rounded bg-black/60 border border-white/10 font-mono text-[11px]">
          {Array.from({ length: 26 }, (_, i) => {
            const letter = String.fromCharCode(65 + i);
            const mirror = String.fromCharCode(90 - i);
            return (
              <div
                key={letter}
                className="flex items-center justify-between px-2 py-1 rounded bg-[#0c120f] border border-white/10"
              >
                <span className="text-slate-400">{i + 1}={letter}</span>
                <span className="text-emerald-400 font-bold">&harr;{mirror}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

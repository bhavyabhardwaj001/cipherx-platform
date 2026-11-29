import React, { useState } from 'react';

// 4 letters of "BAND" in 8-bit binary (no copyable 0101 text rendered!)
const BINARY_LEDS: { label: string; bits: number[] }[] = [
  { label: 'CHAR #1', bits: [0, 1, 0, 0, 0, 0, 1, 0] }, // B (66)
  { label: 'CHAR #2', bits: [0, 1, 0, 0, 0, 0, 0, 1] }, // A (65)
  { label: 'CHAR #3', bits: [0, 1, 0, 0, 1, 1, 1, 0] }, // N (78)
  { label: 'CHAR #4', bits: [0, 1, 0, 0, 0, 1, 0, 0] }, // D (68)
];

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const TARGET_SEAT = 8;

export const BinarySeatMatrixPuzzle: React.FC = () => {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [activeCharIdx, setActiveCharIdx] = useState<number>(0);

  const isSeatCorrect = selectedSeat === TARGET_SEAT;
  const activeBits = BINARY_LEDS[activeCharIdx].bits;

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl p-5 space-y-5 shadow-lg select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-emerald-500/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            ITEM #4 &bull; CABIN LOGIC &amp; LED BINARY MATRIX
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Flight 12X 12-Seat Cabin Map
          </h4>
        </div>
        <span className="text-xs font-mono text-emerald-300">
          {isSeatCorrect ? 'SEAT 8 UNLOCKED' : 'SELECT TARGET SEAT'}
        </span>
      </div>

      {/* Logic Clues */}
      <div className="p-3.5 rounded-lg bg-black border border-emerald-500/20 font-mono text-xs text-slate-300 space-y-1">
        <p>&bull; Cabin has 4 rows of 3 seats (Row 1: 1–3, Row 2: 4–6, Row 3: 7–9, Row 4: 10–12).</p>
        <p>&bull; Seat 12 was empty. The Ring was tucked into the <span className="text-emerald-400 font-bold">middle seat of Row 3</span>.</p>
      </div>

      {/* 12-Seat Cabin Grid */}
      <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
        {Array.from({ length: 12 }, (_, idx) => {
          const seatNum = idx + 1;
          const isSelected = selectedSeat === seatNum;
          const isTarget = seatNum === TARGET_SEAT;
          return (
            <button
              key={seatNum}
              type="button"
              onClick={() => setSelectedSeat(seatNum)}
              className={`py-2.5 rounded-lg border font-mono text-xs font-bold transition cursor-pointer ${
                isSelected && isTarget
                  ? 'bg-emerald-500 text-black border-emerald-300 shadow-[0_0_15px_rgba(34,197,94,0.6)]'
                  : isSelected
                  ? 'bg-red-950/70 text-red-300 border-red-500'
                  : 'bg-black text-emerald-300 border-emerald-500/30 hover:border-emerald-400'
              }`}
            >
              SEAT {seatNum}
            </button>
          );
        })}
      </div>

      {selectedSeat !== null && !isSeatCorrect && (
        <p className="text-center text-xs font-mono text-red-400">
          No ring found in Seat {selectedSeat}. Check Row 3 middle seat!
        </p>
      )}

      {/* Visual LED Binary Bank (Unlocked on Seat 8) */}
      {isSeatCorrect && (
        <div className="p-4 rounded-xl bg-black border border-emerald-500/40 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
              8-Bit ASCII LED Readout (A=65, B=66 ...)
            </span>
            <div className="flex space-x-1.5">
              {BINARY_LEDS.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveCharIdx(idx)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold cursor-pointer transition ${
                    activeCharIdx === idx
                      ? 'bg-emerald-500 text-black'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* LED Bulbs (Mobile-friendly 4x2 grid -> 8 across on sm+) */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 sm:gap-2">
            {activeBits.map((bit, bIdx) => (
              <div key={bIdx} className="flex flex-col items-center space-y-1.5">
                <div
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border transition-all ${
                    bit === 1
                      ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.75)]'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                />
                <span className="text-[10px] font-mono text-slate-400">{BIT_WEIGHTS[bIdx]}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] font-mono text-slate-400 text-center">
            Sum the lit green LED weights for each of the 4 characters to decode the ASCII passcode.
          </p>
        </div>
      )}
    </div>
  );
};

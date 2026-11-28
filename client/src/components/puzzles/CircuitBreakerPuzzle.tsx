import React, { useState } from 'react';

interface CircuitBreakerPuzzleProps {
  onSolutionReveal?: (code: string) => void;
  solutionCode?: string;
}

interface Breaker {
  id: string;
  name: string;
  voltage: number;
}

const BREAKERS: Breaker[] = [
  { id: 'b1', name: 'AVIONICS BUS', voltage: 25 },
  { id: 'b2', name: 'CABIN MAIN', voltage: 35 },
  { id: 'b3', name: 'GALLEY GRILL', voltage: 20 },
  { id: 'b4', name: 'FLIGHT RECORDER', voltage: 40 },
  { id: 'b5', name: 'EMERGENCY RELAY', voltage: 20 },
];

const TARGET_VOLTAGE = 120;

export const CircuitBreakerPuzzle: React.FC<CircuitBreakerPuzzleProps> = ({
  onSolutionReveal,
  solutionCode = 'POWER_RESTORED_12X',
}) => {
  // Active breaker IDs
  const [activeBreakers, setActiveBreakers] = useState<string[]>(['b1', 'b3']);

  const toggleBreaker = (id: string) => {
    setActiveBreakers((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const currentVoltage = activeBreakers.reduce((sum, id) => {
    const b = BREAKERS.find((item) => item.id === id);
    return sum + (b ? b.voltage : 0);
  }, 0);

  const isBalanced = currentVoltage === TARGET_VOLTAGE;
  const isOverload = currentVoltage > TARGET_VOLTAGE;

  return (
    <div className="bg-slate-950 border border-amber-500/40 rounded-2xl p-5 space-y-5 shadow-lg shadow-amber-950/30">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isBalanced ? 'bg-emerald-400 animate-ping' : isOverload ? 'bg-red-400' : 'bg-amber-400'}`} />
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-bold">
            FLIGHT 12X &bull; 12-SECOND BLACKOUT POWER CONSOLE
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-white bg-slate-900 border border-slate-700 px-2.5 py-0.5 rounded">
          TARGET: {TARGET_VOLTAGE}V
        </span>
      </div>

      {/* Voltage Meter Display */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-wider">
            PRIMARY POWER GRID STATUS:
          </span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span
              className={`text-3xl font-black font-mono ${
                isBalanced
                  ? 'text-emerald-400 drop-shadow-[0_0_12px_#34d399]'
                  : isOverload
                  ? 'text-red-400 drop-shadow-[0_0_12px_#f87171]'
                  : 'text-amber-400'
              }`}
            >
              {currentVoltage}V
            </span>
            <span className="text-xs font-mono text-slate-400">/ {TARGET_VOLTAGE}V REQUIRED</span>
          </div>
        </div>

        <div className="text-right">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border ${
              isBalanced
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500 shadow-md shadow-emerald-950'
                : isOverload
                ? 'bg-red-950 text-red-300 border-red-500'
                : 'bg-amber-950 text-amber-300 border-amber-500'
            }`}
          >
            {isBalanced ? 'GRID BALANCED • UNLOCKED' : isOverload ? 'OVERLOAD TRIP' : 'INSUFFICIENT LOAD'}
          </span>
        </div>
      </div>

      {/* Industrial Breaker Rocker Switches */}
      <div className="space-y-2">
        <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
          Toggle Circuit Breakers:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BREAKERS.map((b) => {
            const isActive = activeBreakers.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleBreaker(b.id)}
                className={`p-3.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 border-amber-500/70 shadow-md shadow-amber-950/40 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div>
                  <span className="block font-mono text-xs font-bold">{b.name}</span>
                  <span className="block text-[11px] font-mono text-amber-400/80">+{b.voltage}V Load</span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                    isActive ? 'bg-amber-500' : 'bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      isActive ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unlocked Solution Reveal */}
      {isBalanced && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/80 space-y-2 animate-fadeIn shadow-lg shadow-emerald-950/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
              &bull; CIRCUIT STABILIZED &bull; TELEMETRY OVERRIDE REVEALED
            </span>
            {onSolutionReveal && (
              <button
                type="button"
                onClick={() => onSolutionReveal(solutionCode)}
                className="text-xs font-mono text-emerald-300 hover:underline cursor-pointer"
              >
                Use Code as Answer &rarr;
              </button>
            )}
          </div>
          <div className="p-2.5 rounded-lg bg-black/60 border border-emerald-500/40 font-mono text-emerald-300 text-sm font-bold text-center tracking-widest">
            {solutionCode}
          </div>
        </div>
      )}
    </div>
  );
};

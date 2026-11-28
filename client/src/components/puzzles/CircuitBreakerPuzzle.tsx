import React, { useState } from 'react';

interface CircuitBreakerPuzzleProps {
  onSolutionReveal?: (code: string) => void;
}

const BREAKERS = [
  { id: 'A', label: 'A: COCKPIT BUS', voltage: 50 },
  { id: 'B', label: 'B: GALLEY AUX', voltage: 30 },
  { id: 'C', label: 'C: SEAT 12 LAMP', voltage: 40 },
  { id: 'D', label: 'D: AVIONICS', voltage: 25 },
  { id: 'E', label: 'E: CARGO BAY', voltage: 15 },
];

export const CircuitBreakerPuzzle: React.FC<CircuitBreakerPuzzleProps> = () => {
  const [switches, setSwitches] = useState<Record<string, boolean>>({
    A: false,
    B: false,
    C: false,
    D: false,
    E: false,
  });

  const toggleSwitch = (id: string) => {
    setSwitches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalVoltage = BREAKERS.reduce(
    (sum, b) => (switches[b.id] ? sum + b.voltage : sum),
    0
  );

  // Logic rules:
  // 1. Total voltage == 120V
  // 2. SEAT 12 LAMP (C) must be ON
  // 3. If GALLEY AUX (B) is ON, CARGO BAY (E) must be OFF
  // Unique solution: A(50) + B(30) + C(40) = 120V
  const ruleSeat12 = switches.C;
  const ruleGalleyCargo = !(switches.B && switches.E);
  const isPowerRestored = totalVoltage === 120 && ruleSeat12 && ruleGalleyCargo;

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl p-5 space-y-5 shadow-lg select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-emerald-500/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            ITEM #5 &bull; 4:12 AM BLACKOUT RECOVERY
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Cabin Circuit Breaker Panel (Target: 120V)
          </h4>
        </div>

        <div
          className={`px-3 py-1 rounded font-mono text-xs font-bold border ${
            isPowerRestored
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
              : totalVoltage > 120
              ? 'bg-red-950/60 text-red-300 border-red-500/60'
              : 'bg-black text-amber-300 border-amber-500/40'
          }`}
        >
          BUS LOAD: {totalVoltage}V / 120V
        </div>
      </div>

      {/* Wiring Constraints */}
      <div className="p-3.5 rounded-lg bg-black border border-emerald-500/20 font-mono text-xs text-slate-300 space-y-1">
        <p className="text-emerald-400 font-bold">FLIGHT 12X WIRING RULES:</p>
        <p>1. Balance total load to exactly <span className="text-white font-bold">120V</span>.</p>
        <p>2. <span className="text-white font-bold">C: SEAT 12 LAMP</span> must stay ON.</p>
        <p>3. If <span className="text-white font-bold">B: GALLEY AUX</span> is ON, <span className="text-white font-bold">E: CARGO BAY</span> must be OFF.</p>
      </div>

      {/* Voltage Bar */}
      <div className="w-full h-3 bg-black rounded-full overflow-hidden border border-emerald-500/25">
        <div
          className={`h-full transition-all duration-300 ${
            isPowerRestored
              ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]'
              : totalVoltage > 120
              ? 'bg-red-500'
              : 'bg-amber-400'
          }`}
          style={{ width: `${Math.min(100, (totalVoltage / 120) * 100)}%` }}
        />
      </div>

      {/* Breaker Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {BREAKERS.map((b) => {
          const isOn = switches[b.id];
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => toggleSwitch(b.id)}
              className={`p-3 rounded-xl border flex flex-col items-center justify-between space-y-2 transition cursor-pointer ${
                isOn
                  ? 'bg-emerald-950/60 border-emerald-400 shadow-[0_0_15px_rgba(34,197,94,0.25)]'
                  : 'bg-black border-slate-800 hover:border-emerald-500/40'
              }`}
            >
              <span className="text-[10px] font-mono font-bold text-slate-300 text-center">
                {b.label}
              </span>
              <span className="text-sm font-mono font-black text-emerald-400">+{b.voltage}V</span>
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-black ${
                  isOn ? 'bg-emerald-500 text-black' : 'bg-slate-900 text-slate-500'
                }`}
              >
                {isOn ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
      </div>

      {/* 7-Segment Cockpit Display Reveal */}
      {isPowerRestored && (
        <div className="p-4 rounded-xl bg-black border-2 border-emerald-400 text-center space-y-1 shadow-[0_0_24px_rgba(34,197,94,0.3)]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            POWER RESTORED &bull; COIN LOCKER OPENED
          </span>
          <p className="text-2xl font-mono font-black tracking-[0.35em] text-white">
            MINT12
          </p>
        </div>
      )}
    </div>
  );
};

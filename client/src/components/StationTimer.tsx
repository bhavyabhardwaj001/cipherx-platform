import React, { useEffect, useState } from 'react';

interface StationTimerProps {
  startIso?: string | null;
  capMinutes?: number;
  onEmergencyDecrypt: () => void;
  decrypting?: boolean;
}

export const StationTimer: React.FC<StationTimerProps> = ({
  startIso,
  capMinutes = 8,
  onEmergencyDecrypt,
  decrypting = false,
}) => {
  const capSeconds = capMinutes * 60;

  const getElapsed = () => {
    if (!startIso) return 0;
    return Math.max(0, Math.floor((Date.now() - new Date(startIso).getTime()) / 1000));
  };

  const [elapsed, setElapsed] = useState<number>(getElapsed);

  useEffect(() => {
    setElapsed(getElapsed());
    const id = setInterval(() => {
      setElapsed(getElapsed());
    }, 1000);
    return () => clearInterval(id);
  }, [startIso]);

  const remaining = Math.max(0, capSeconds - elapsed);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const isCapped = remaining === 0;

  const tierLabel =
    elapsed <= 180
      ? '+50 SPEED BONUS'
      : elapsed <= 300
      ? '+35 SPEED BONUS'
      : elapsed <= capSeconds
      ? '+20 SPEED BONUS'
      : 'TIME CAP REACHED';

  return (
    <div className="p-3.5 rounded-md bg-black/50 border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-mono">
      <div className="flex items-center space-x-3">
        <div className="px-2.5 py-1 rounded bg-[#0c120f] border border-white/15 text-center">
          <span className="text-[9px] text-slate-400 block">STATION CAP</span>
          <span
            className={`text-sm font-black tabular-nums ${
              isCapped ? 'text-red-400' : remaining <= 60 ? 'text-amber-400' : 'text-emerald-300'
            }`}
          >
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block">ACTIVE TIER</span>
          <span
            className={`text-xs font-bold ${
              isCapped ? 'text-amber-300' : 'text-emerald-400'
            }`}
          >
            {tierLabel}
          </span>
        </div>
      </div>

      {isCapped && (
        <button
          type="button"
          onClick={onEmergencyDecrypt}
          disabled={decrypting}
          className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
        >
          {decrypting ? 'Decrypting...' : 'Emergency Decrypt (0 pts)'}
        </button>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';

const EVENT_DURATION_MS = 90 * 60 * 1000; // 90 minutes
const STORAGE_KEY = 'cipherx_flight12x_end_ts';

const getTargetTimestamp = (): number => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed) && parsed > Date.now() - EVENT_DURATION_MS) {
        return parsed;
      }
    }
    const target = Date.now() + EVENT_DURATION_MS;
    localStorage.setItem(STORAGE_KEY, String(target));
    return target;
  } catch {
    return Date.now() + EVENT_DURATION_MS;
  }
};

const calculateTimeRemaining = (targetMs: number) => {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
};

export const FlightCountdown: React.FC = () => {
  const [targetMs] = useState<number>(getTargetTimestamp);
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeRemaining(targetMs));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeRemaining(targetMs));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetMs]);

  return (
    <span className="text-base font-black font-mono text-amber-400 tabular-nums">
      {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
      {String(timeLeft.seconds).padStart(2, '0')}
    </span>
  );
};

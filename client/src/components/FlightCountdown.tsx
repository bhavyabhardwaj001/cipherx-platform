import React, { useEffect, useState } from 'react';

const FALLBACK_DURATION_MS = 80 * 60 * 1000;

interface FlightCountdownProps {
  endsAt?: string;
  onExpire?: () => void;
}

const calculateTimeRemaining = (targetMs: number) => {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    expired: false,
  };
};

export const FlightCountdown: React.FC<FlightCountdownProps> = ({ endsAt, onExpire }) => {
  const [fallbackMs] = useState<number>(() => Date.now() + FALLBACK_DURATION_MS);
  const parsedEndsAt = endsAt ? new Date(endsAt).getTime() : NaN;
  const targetMs = !Number.isNaN(parsedEndsAt) ? parsedEndsAt : fallbackMs;

  const [timeLeft, setTimeLeft] = useState(() => calculateTimeRemaining(targetMs));

  useEffect(() => {
    const next = calculateTimeRemaining(targetMs);
    setTimeLeft(next);
    if (next.expired && onExpire) onExpire();

    const interval = setInterval(() => {
      const updated = calculateTimeRemaining(targetMs);
      setTimeLeft(updated);
      if (updated.expired && onExpire) {
        onExpire();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [targetMs, onExpire]);

  if (timeLeft.expired) {
    return (
      <span className="text-base font-bold font-mono text-[#ff4d1c] tabular-nums">
        TIME OVER
      </span>
    );
  }

  return (
    <span className="text-base font-bold font-mono text-[#f3ede2] tabular-nums tracking-wider">
      {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
      {String(timeLeft.seconds).padStart(2, '0')}
    </span>
  );
};

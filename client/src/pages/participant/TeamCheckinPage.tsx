import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { CheckinResponse, TeamCheckpointsResponse } from '../../types/gameplay';

export const TeamCheckinPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = searchParams.get('code')?.trim() || '';

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState<string>('Verifying Zone Boarding Pass...');
  const [zoneTitle, setZoneTitle] = useState<string>('');

  useEffect(() => {
    let active = true;

    const verifyCheckin = async () => {
      if (!code) {
        if (active) {
          setStatus('error');
          setMessage('No boarding pass code found in URL.');
        }
        return;
      }

      try {
        const cpRes = await fetch('/api/v1/team/checkpoints');
        const cpJson = (await cpRes.json()) as { data?: TeamCheckpointsResponse };
        const currentCp = cpJson.data?.summary?.currentCheckpoint;

        if (!currentCp) {
          if (active) {
            setStatus('error');
            setMessage('No active checkpoint found. Your mission may already be complete.');
          }
          return;
        }

        if (active) setZoneTitle(currentCp.title);

        const res = await fetch(`/api/v1/team/checkpoints/${currentCp._id}/checkin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qrPayload: code }),
        });

        const json = (await res.json()) as CheckinResponse;

        if (!active) return;

        if (res.ok && json.success && json.data) {
          setStatus('success');
          setMessage(json.data.message || 'Boarding Pass Verified! Unlocking zone challenge...');
          setTimeout(() => {
            if (active) navigate('/team/dashboard', { replace: true });
          }, 1400);
        } else {
          setStatus('error');
          setMessage(
            json.error?.message ||
              `Wrong zone! Your current objective is: ${currentCp.title}`
          );
        }
      } catch {
        if (active) {
          setStatus('error');
          setMessage('Network error verifying boarding pass. Please try again.');
        }
      }
    };

    void verifyCheckin();
    return () => {
      active = false;
    };
  }, [code, navigate]);

  return (
    <div className="flex-1 cipherx-grid-bg flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#0c120f] border border-white/15 rounded-lg p-6 sm:p-8 text-center space-y-5 shadow-xl">
        <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 block">
          FLIGHT 12X // ZONE CHECK-IN
        </span>

        {status === 'verifying' && (
          <div className="space-y-3 py-4">
            <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-mono text-slate-200">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-3 py-2">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center text-xl mx-auto font-mono font-bold">
              OK
            </div>
            <h1 className="text-xl font-black text-white">{zoneTitle || 'Zone Unlocked'}</h1>
            <p className="text-xs font-mono text-emerald-300">{message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-400/60 text-red-300 flex items-center justify-center text-sm mx-auto font-mono font-bold">
              ERR
            </div>
            <h1 className="text-lg font-bold text-white">Check-In Rejected</h1>
            <p className="text-xs font-mono text-red-300 leading-relaxed">{message}</p>
            {zoneTitle && (
              <p className="text-xs font-mono text-slate-400">
                Active Zone: <span className="text-white">{zoneTitle}</span>
              </p>
            )}
          </div>
        )}

        <Link
          to="/team/dashboard"
          className="inline-block w-full py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider transition"
        >
          Go to Team Terminal
        </Link>
      </div>
    </div>
  );
};

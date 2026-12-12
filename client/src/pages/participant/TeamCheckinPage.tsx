import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { CheckinResponse, TeamCheckpointsResponse } from '../../types/gameplay';
import { apiFetch } from '../../utils/api';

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
        const cpRes = await apiFetch('/api/v1/team/checkpoints');
        const cpJson = (await cpRes.json()) as { data?: TeamCheckpointsResponse };
        const currentCp = cpJson.data?.summary?.currentCheckpoint;
        const finalUnlocked = cpJson.data?.summary?.finalTerminal?.isUnlocked;

        if (!currentCp && !finalUnlocked) {
          if (active) {
            setStatus('error');
            setMessage('No active checkpoint found. Your mission may already be complete.');
          }
          return;
        }

        const endpoint = currentCp
          ? `/api/v1/team/checkpoints/${currentCp._id}/checkin`
          : '/api/v1/team/final/checkin';

        const res = await apiFetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qrPayload: code }),
        });

        const json = (await res.json()) as CheckinResponse;

        if (!active) return;

        if (res.ok && json.success && json.data) {
          setZoneTitle(json.data.title || 'Location Verified');
          setStatus('success');
          setMessage(
            json.data.message ||
              'Station Plate Verified! You have reached the right location. Presenting your puzzle now...'
          );
          setTimeout(() => {
            if (active) navigate('/team/dashboard', { replace: true });
          }, 1600);
        } else {
          setStatus('error');
          setMessage(
            json.error?.message ||
              'Wrong Case Plate! This location does not match your current cryptic clue. Re-read your clue and try again.'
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
          <div className="space-y-3.5 py-3">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center text-2xl mx-auto font-mono font-bold shadow-[0_0_24px_rgba(16,185,129,0.45)] animate-bounce">
              ✓
            </div>
            <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
              STATION PLATE VERIFIED
            </span>
            <h1 className="text-xl font-black text-white">{zoneTitle || 'Location Verified'}</h1>
            <p className="text-xs font-mono text-emerald-200 leading-relaxed">{message}</p>
            <p className="text-[11px] font-mono text-slate-400 animate-pulse">
              Opening your station puzzle...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-400/60 text-red-300 flex items-center justify-center text-sm mx-auto font-mono font-bold">
              ERR
            </div>
            <h1 className="text-lg font-bold text-white">Wrong Location</h1>
            <p className="text-xs font-mono text-red-300 leading-relaxed">{message}</p>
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

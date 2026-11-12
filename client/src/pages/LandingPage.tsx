import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface HealthData {
  status: string;
  uptime: number;
  environment: string;
  timestamp: string;
}

export const LandingPage: React.FC = () => {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/v1/health')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          if (data && data.success && data.data) {
            setHealth(data.data);
          } else {
            setHealthError('Invalid health response format');
          }
          setLoadingHealth(false);
        }
      })
      .catch((err: Error) => {
        if (isMounted) {
          setHealthError(err.message || 'Failed to reach API');
          setLoadingHealth(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-center">
      {/* Hero section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-medium tracking-wide">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Official Event Platform &bull; Active Route</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          CipherX Platform
        </h1>

        <p className="text-lg text-slate-400 leading-relaxed">
          A high-performance, theme-independent web platform for campus puzzle events.
          Built on React, Express 5, TypeScript, and MongoDB.
        </p>
      </div>

      {/* Backend Integration Status */}
      <div className="mt-10 max-w-md mx-auto w-full bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
          <span>Backend API Integration</span>
          <span className="text-xs font-mono text-slate-500">/api/v1/health</span>
        </h2>

        {loadingHealth ? (
          <div className="flex items-center space-x-3 text-slate-400 text-sm py-2">
            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Checking backend health...</span>
          </div>
        ) : healthError ? (
          <div className="rounded-lg bg-amber-950/40 border border-amber-800/60 p-3 text-amber-300 text-sm">
            <p className="font-medium">Backend Offline or Unreachable</p>
            <p className="text-xs text-amber-400/80 mt-1">{healthError}</p>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
                {health?.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Environment</span>
              <span className="font-mono text-xs text-slate-200">{health?.environment}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Server Uptime</span>
              <span className="font-mono text-xs text-slate-200">
                {health?.uptime !== undefined ? `${Math.round(health.uptime)}s` : 'N/A'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Architecture Roles Overview */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/login/team"
          className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-6 hover:border-blue-600/80 hover:bg-slate-900/90 transition group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-lg bg-blue-950 border border-blue-800 flex items-center justify-center text-blue-400 font-bold mb-4 group-hover:scale-105 transition">
              01
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-300 transition">
              Participant / Team
            </h3>
            <p className="text-sm text-slate-400">
              One account per team. Sign in using Team ID and PIN. Access checkpoints, solve puzzles, and track progress.
            </p>
          </div>
          <div className="mt-6 text-xs text-blue-400 font-medium inline-flex items-center space-x-1">
            <span>Enter Team Portal &rarr;</span>
          </div>
        </Link>

        <Link
          to="/login/staff"
          className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-6 hover:border-purple-600/80 hover:bg-slate-900/90 transition group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-lg bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400 font-bold mb-4 group-hover:scale-105 transition">
              02
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition">
              Volunteer
            </h3>
            <p className="text-sm text-slate-400">
              Sign in using staff credentials. Stationed at checkpoints to verify physical tasks and review submissions.
            </p>
          </div>
          <div className="mt-6 text-xs text-purple-400 font-medium inline-flex items-center space-x-1">
            <span>Volunteer Access &rarr;</span>
          </div>
        </Link>

        <Link
          to="/login/staff"
          className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-6 hover:border-indigo-600/80 hover:bg-slate-900/90 transition group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 font-bold mb-4 group-hover:scale-105 transition">
              03
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-300 transition">
              Admin
            </h3>
            <p className="text-sm text-slate-400">
              Secure management portal to provision teams, manage staff accounts, monitor event metrics, and control settings.
            </p>
          </div>
          <div className="mt-6 text-xs text-indigo-400 font-medium inline-flex items-center space-x-1">
            <span>Admin Console &rarr;</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

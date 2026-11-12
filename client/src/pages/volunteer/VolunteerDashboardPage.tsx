import React from 'react';
import { useAuth } from '../../context/AuthContext';

export const VolunteerDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-800/80 text-purple-300 text-xs font-mono font-medium mb-3">
            <span>VOLUNTEER PORTAL</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">{user?.name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            Staff Username: <span className="font-mono text-slate-200">{user?.identifier}</span>
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
            Active Staff Account
          </span>
          <button
            onClick={() => void logout()}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Volunteer Queue Placeholder */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-10 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-purple-950 border border-purple-800 text-purple-400 flex items-center justify-center text-2xl mx-auto font-mono">
          02
        </div>
        <h2 className="text-xl font-bold text-white">Checkpoint Queue Offline</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
          You are authenticated as an event volunteer. Checkpoint station assignments and incoming participant submission review queues will appear here once gameplay is live.
        </p>
        <div className="pt-2 text-xs font-mono text-slate-500">
          Station Verification Queue &bull; Currently Idle
        </div>
      </div>
    </div>
  );
};

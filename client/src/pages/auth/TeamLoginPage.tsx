import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const TeamLoginPage: React.FC = () => {
  const { loginTeam } = useAuth();
  const navigate = useNavigate();

  const [teamCode, setTeamCode] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await loginTeam(teamCode.trim().toUpperCase(), pin);
      navigate('/team/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 cipherx-grid-bg flex items-center justify-center px-4 py-12 text-[#f3ede2]">
      <div className="max-w-md w-full cipherx-dossier-card rounded-xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div className="px-5 py-3 bg-[#111214] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#ff4d1c]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ff4d1c]" />
            Flight VX1998 &bull; Check-In Gate
          </div>
          <span className="text-[10px] font-mono text-[#9a968e] uppercase tracking-widest">
            Team Portal
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#f3ede2] tracking-tight">
              Participant Sign In
            </h1>
            <p className="text-xs text-[#9a968e] leading-relaxed">
              Enter your assigned Team ID and 4-digit PIN to open the investigation terminal.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-[#2a1212] border border-[#ff4d1c]/50 p-3 text-xs text-[#ffd4ca] font-mono"
            >
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor="teamCode"
                className="block text-[11px] font-mono font-semibold text-[#d6d0c6] uppercase tracking-wider mb-1.5"
              >
                Team ID / Code
              </label>
              <input
                id="teamCode"
                type="text"
                required
                autoComplete="username"
                placeholder="e.g. CX-12"
                value={teamCode}
                onChange={(e) => setTeamCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111214] border border-white/15 text-[#f3ede2] placeholder-[#6a655e] focus:outline-none focus:border-[#ff4d1c] uppercase font-mono text-sm transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="pin"
                className="block text-[11px] font-mono font-semibold text-[#d6d0c6] uppercase tracking-wider mb-1.5"
              >
                Team PIN
              </label>
              <input
                id="pin"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111214] border border-white/15 text-[#f3ede2] placeholder-[#6a655e] focus:outline-none focus:border-[#ff4d1c] font-mono text-sm transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#ff4d1c] hover:bg-[#e84214] disabled:opacity-50 disabled:cursor-not-allowed text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {submitting ? 'Authenticating...' : 'Sign In as Team'}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9a968e]">
            <span>Volunteer or admin?</span>
            <Link to="/login/staff" className="text-[#f3ede2] hover:text-[#ff4d1c] font-semibold transition-colors">
              Staff Sign In &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

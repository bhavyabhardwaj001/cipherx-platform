import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const StaffLoginPage: React.FC = () => {
  const { loginStaff } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await loginStaff(identifier.trim(), password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/volunteer/dashboard', { replace: true });
      }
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
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#f3ede2]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ff4d1c]" />
            Flight Control &bull; Staff Gate
          </div>
          <span className="text-[10px] font-mono text-[#9a968e] uppercase tracking-widest">
            Staff Portal
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#f3ede2] tracking-tight">
              Staff &amp; Admin Sign In
            </h1>
            <p className="text-xs text-[#9a968e] leading-relaxed">
              Sign in with your station marshal or administrator credentials.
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
                htmlFor="identifier"
                className="block text-[11px] font-mono font-semibold text-[#d6d0c6] uppercase tracking-wider mb-1.5"
              >
                Username or Email
              </label>
              <input
                id="identifier"
                type="text"
                required
                autoComplete="username"
                placeholder="admin"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111214] border border-white/15 text-[#f3ede2] placeholder-[#6a655e] focus:outline-none focus:border-[#ff4d1c] font-mono text-sm transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[11px] font-mono font-semibold text-[#d6d0c6] uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111214] border border-white/15 text-[#f3ede2] placeholder-[#6a655e] focus:outline-none focus:border-[#ff4d1c] font-mono text-sm transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#f3ede2] hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-[#111214] font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9a968e]">
            <span>Participating in a team?</span>
            <Link to="/login/team" className="text-[#f3ede2] hover:text-[#ff4d1c] font-semibold transition-colors">
              Team Sign In &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

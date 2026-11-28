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
    <div className="flex-1 cipherx-grid-bg flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full cipherx-terminal-card rounded-2xl overflow-hidden">
        <div className="px-4 py-2.5 bg-black/80 border-b border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="text-[11px] font-mono text-emerald-400/80">
            root@cipherx:~$ ./auth --staff
          </span>
        </div>

        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-medium">
              FLIGHT CONTROL &bull; STAFF PORTAL
            </div>
            <h1 className="text-2xl font-black text-white font-mono">Staff &amp; Admin Sign In</h1>
            <p className="text-xs text-slate-400 font-mono">
              Sign in with your volunteer or administrator credentials.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-950/60 border border-red-700/80 p-3 text-sm text-red-200 font-mono"
            >
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label htmlFor="identifier" className="block text-xs font-mono font-bold text-emerald-400 uppercase mb-1.5">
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
                className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-emerald-500/30 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-mono font-bold text-emerald-400 uppercase mb-1.5">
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
                className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-emerald-500/30 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-mono text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-mono font-black text-sm uppercase tracking-wider shadow-[0_0_16px_rgba(34,197,94,0.35)] transition cursor-pointer"
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-emerald-500/20 text-center text-xs font-mono text-slate-400">
            Participating in a team?{' '}
            <Link to="/login/team" className="text-emerald-400 hover:text-emerald-300 font-bold">
              Team Sign In &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

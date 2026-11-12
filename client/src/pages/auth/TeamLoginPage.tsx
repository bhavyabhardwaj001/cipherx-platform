import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const TeamLoginPage: React.FC = () => {
  const [teamCode, setTeamCode] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { loginTeam } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!teamCode.trim() || !pin.trim()) {
      setErrorMessage('Please enter both Team ID and PIN.');
      return;
    }

    try {
      setLoading(true);
      await loginTeam(teamCode.trim().toUpperCase(), pin.trim());
      navigate('/team/dashboard');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 py-16">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-950 border border-blue-800 text-blue-400 font-bold mb-4">
            01
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Participant Sign In</h1>
          <p className="text-sm text-slate-400 mt-1">
            Enter your Team ID and PIN to access the event portal.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-lg bg-rose-950/40 border border-rose-800/80 p-3.5 text-rose-300 text-sm">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="teamCode" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Team ID / Code
            </label>
            <input
              id="teamCode"
              type="text"
              autoComplete="username"
              placeholder="e.g. ALPHA01"
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-sm uppercase transition"
              required
            />
          </div>

          <div>
            <label htmlFor="pin" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Team PIN
            </label>
            <input
              id="pin"
              type="password"
              autoComplete="current-password"
              placeholder="••••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-sm tracking-widest transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm transition shadow-sm flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In as Team</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          <span>Are you an event staff member or volunteer? </span>
          <Link to="/login/staff" className="text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-2">
            Staff Sign In &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

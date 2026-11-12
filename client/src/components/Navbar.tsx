import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  const getDashboardPath = (): string => {
    if (!user) return '/';
    if (user.role === 'team') return '/team/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    return '/volunteer/dashboard';
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 text-white font-bold text-xl tracking-tight hover:opacity-90 transition">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-mono text-sm font-semibold">
            CX
          </span>
          <span>CipherX</span>
        </Link>

        <nav className="flex items-center space-x-4 sm:space-x-6 text-sm font-medium text-slate-300">
          <Link to="/" className="hover:text-white transition">
            Home
          </Link>

          {user ? (
            <>
              <Link to={getDashboardPath()} className="text-indigo-400 hover:text-indigo-300 transition">
                Dashboard
              </Link>
              <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs">
                <span className="font-mono uppercase text-indigo-400 font-semibold">[{user.role}]</span>
                <span className="text-slate-300">{user.name}</span>
              </div>
              <button
                onClick={() => void logout()}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login/team"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
              >
                Team Sign In
              </Link>
              <Link
                to="/login/staff"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-sm"
              >
                Staff Sign In
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

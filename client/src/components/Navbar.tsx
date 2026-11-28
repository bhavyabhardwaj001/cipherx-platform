import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path ? 'text-emerald-400 font-semibold' : 'text-emerald-100/70 hover:text-emerald-300';

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'team') return '/team/dashboard';
    if (user.role === 'volunteer') return '/volunteer/dashboard';
    return '/admin/dashboard';
  };

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-500/25 bg-[#020503]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/60 flex items-center justify-center font-mono font-black text-emerald-400 text-sm shadow-[0_0_12px_rgba(34,197,94,0.3)] group-hover:shadow-[0_0_18px_rgba(34,197,94,0.5)] transition">
            CX
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-widest text-white font-mono leading-none">
              CIPHER<span className="text-emerald-400">X</span>
            </span>
            <span className="text-[10px] font-mono tracking-widest text-emerald-500/80 uppercase">
              Flight 12X &bull; UX Club
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center space-x-3 sm:space-x-5 text-sm font-mono">
          <Link to="/" className={`transition hidden sm:inline-block ${isActive('/')}`}>
            Home
          </Link>

          {!user ? (
            <>
              <Link
                to="/login/team"
                className="px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 hover:text-white transition text-xs sm:text-sm font-bold tracking-wide"
              >
                Team Sign In
              </Link>
              <Link
                to="/login/staff"
                className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition text-xs sm:text-sm shadow-[0_0_14px_rgba(34,197,94,0.4)]"
              >
                Staff Sign In
              </Link>
            </>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to={getDashboardPath()}
                className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:text-white text-xs sm:text-sm font-medium transition"
              >
                Terminal
              </Link>
              <button
                onClick={() => void logout()}
                className="px-3 py-1.5 rounded-lg border border-emerald-500/20 bg-black hover:border-red-500/50 hover:text-red-400 text-emerald-100/70 text-xs sm:text-sm transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path ? 'text-emerald-400 font-semibold' : 'text-slate-300 hover:text-white';

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'team') return '/team/dashboard';
    if (user.role === 'volunteer') return '/volunteer/dashboard';
    return '/admin/dashboard';
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070a09]/90 backdrop-blur-md print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-2.5 shrink-0">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-emerald-500/25 to-emerald-900/20 border border-emerald-500/40 flex items-center justify-center font-mono font-black text-emerald-400 text-xs">
            CX
          </div>
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-black tracking-wider text-white font-mono leading-none">
              CIPHER<span className="text-emerald-400">X</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono tracking-widest text-slate-400 uppercase hidden xs:block sm:block">
              Flight VX1998 &bull; UX Club
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm font-mono">
          <Link to="/" className={`transition hidden sm:inline-block ${isActive('/')}`}>
            Home
          </Link>

          {!user ? (
            <>
              <Link
                to="/login/team"
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white transition font-semibold whitespace-nowrap"
              >
                Team Sign In
              </Link>
              <Link
                to="/login/staff"
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition whitespace-nowrap"
              >
                Staff Sign In
              </Link>
            </>
          ) : (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link
                to={getDashboardPath()}
                className="px-2.5 sm:px-3 py-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:text-white font-medium transition"
              >
                Terminal
              </Link>
              <button
                onClick={() => void logout()}
                className="px-2.5 sm:px-3 py-1.5 rounded-md border border-white/10 bg-white/5 hover:border-red-500/40 hover:text-red-400 text-slate-300 transition cursor-pointer"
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

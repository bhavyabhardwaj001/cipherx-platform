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
    <header className="sticky top-0 z-50 border-b border-amber-500/20 bg-[#060a08]/95 backdrop-blur-md print:hidden">
      {/* Main Nav Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand + Desktop Partner Logos */}
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-gradient-to-br from-[#122019] to-[#080d0b] border border-amber-500/45 flex items-center justify-center shadow-[0_0_14px_rgba(212,162,76,0.18)]">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="#d4a24c" strokeWidth="1.2" strokeDasharray="3 2" />
                <path d="M8 8L16 16M16 8L8 16" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-black tracking-wider text-white font-mono leading-none">
                CIPHER<span className="text-red-500">X</span>
              </span>
              <span className="text-[8px] sm:text-[9px] font-mono tracking-[0.16em] text-amber-400/90 uppercase leading-tight mt-0.5">
                THE 12TH PASSENGER
              </span>
            </div>
          </Link>

          {/* Desktop-only inline logos (never overlaps mobile nav!) */}
          <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-white/15 shrink-0">
            <img
              src="/ux-club-logo.png"
              alt="UX Design Club"
              className="h-6 w-auto object-contain mix-blend-lighten"
            />
            <img
              src="/samvitya-logo.png"
              alt="samVITya 2026"
              className="h-6 w-auto object-contain mix-blend-lighten"
            />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center space-x-1.5 sm:space-x-3 text-[11px] sm:text-sm font-mono shrink-0">
          <Link to="/" className={`transition hidden md:inline-block ${isActive('/')}`}>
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
            <div className="flex items-center space-x-1.5 sm:space-x-3">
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

      {/* Mobile-only clean partner logo sub-bar */}
      <div className="md:hidden border-t border-white/10 bg-[#050807] px-3 py-1.5 flex items-center justify-center gap-4">
        <img
          src="/ux-club-logo.png"
          alt="UX Design Club"
          className="h-5 w-auto object-contain mix-blend-lighten"
        />
        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
        <img
          src="/samvitya-logo.png"
          alt="samVITya 2026"
          className="h-5 w-auto object-contain mix-blend-lighten"
        />
      </div>
    </header>
  );
};

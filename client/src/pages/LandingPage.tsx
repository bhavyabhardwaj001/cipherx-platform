import React from 'react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg px-4 sm:px-6 lg:px-8 py-6 sm:py-12 flex flex-col justify-center">
      <div className="max-w-6xl mx-auto w-full space-y-8 sm:space-y-10">
        {/* Top Event Metadata Bar */}
        <div className="border-y border-white/10 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-widest">
          <span>UX CLUB &bull; VIT BHOPAL UNIVERSITY</span>
          <span className="text-emerald-400 font-semibold">06 DEC 2026 &bull; AB1 AUDITORIUM 2 &bull; 03:45–05:45 PM</span>
        </div>

        {/* Asymmetric 2-Column Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Title, Backstory & Actions */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <p className="font-mono text-[11px] sm:text-xs tracking-[0.28em] text-emerald-400 uppercase">
                THINK &bull; SOLVE &bull; EXPLORE
              </p>
              <h1
                aria-label="CipherX"
                className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white font-mono leading-none"
              >
                CIPHER<span className="text-emerald-400">X</span>
              </h1>
              <p className="font-mono text-xs sm:text-base text-slate-300 tracking-wide">
                CASE FILE: <span className="text-white font-bold">THE 12TH PASSENGER</span> &mdash; FLIGHT VX1998
              </p>
            </div>

            <div className="border-l-2 border-emerald-500/70 pl-3.5 sm:pl-4 space-y-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              <p>
                Eleven passengers find their seats. The twelfth never does. Seat 12 belongs to Elena Ross, 27 — vanished before takeoff.
              </p>
              <p className="text-slate-400 text-xs sm:text-sm font-mono">
                Recover all 6 black-box shards across campus, rebuild the keyword, and uncover what happened to Seat 12.
              </p>
            </div>

            {/* Key Facts Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 bg-[#0d1410]/80 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-white/10 font-mono">
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">FLIGHT</span>
                <span className="text-sm font-bold text-white">VX1998</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">PASSENGER</span>
                <span className="text-sm font-bold text-white">ELENA ROSS</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">STATIONS</span>
                <span className="text-sm font-bold text-white">6 ZONES</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">TARGET</span>
                <span className="text-sm font-bold text-emerald-400">SEAT 12</span>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                to="/login/team"
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-md transition text-center"
              >
                Enter Investigation &rarr;
              </Link>
              <Link
                to="/login/staff"
                className="px-5 py-3 border border-white/15 hover:border-emerald-500/50 bg-white/5 text-slate-200 font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-md transition text-center"
              >
                Staff / Volunteer
              </Link>
            </div>
          </div>

          {/* Right: Flight VX1998 Boarding Pass #12 Prop */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-[#111b15] via-[#0b110e] to-[#080b09] border border-white/15 rounded-lg overflow-hidden shadow-xl">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 px-4 py-2.5 flex items-center justify-between font-mono text-xs font-black tracking-wider">
                <span>CIPHERX AIRLINES // FLIGHT VX1998</span>
                <span>SEAT 12 ?</span>
              </div>

              <div className="p-4 sm:p-5 space-y-4 font-mono">
                <div className="flex items-center justify-between border-b border-dashed border-white/15 pb-4">
                  <div>
                    <span className="text-[10px] text-slate-400 block">PASSENGER</span>
                    <span className="text-base sm:text-lg font-black text-white tracking-wider">ELENA ROSS</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">GATE</span>
                    <span className="text-base sm:text-lg font-black text-amber-400">12</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">FROM</span>
                    <span className="text-slate-200 font-bold">BHO</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">STATUS</span>
                    <span className="text-amber-300 font-bold">MISSING</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">TO</span>
                    <span className="text-slate-200 font-bold">????</span>
                  </div>
                </div>

                {/* Crisp SVG Barcode */}
                <div className="pt-2 border-t border-dashed border-white/15 flex items-center justify-between">
                  <svg width="140" height="26" viewBox="0 0 160 28" className="text-emerald-400/75">
                    {[0, 5, 8, 14, 17, 22, 27, 30, 36, 42, 45, 51, 56, 60, 67, 71, 78, 84, 88, 95, 100, 106, 112, 117, 124, 130, 136, 142, 149, 154].map(
                      (x, i) => (
                        <rect
                          key={x}
                          x={x}
                          y={0}
                          width={i % 3 === 0 ? 3 : 1.5}
                          height={28}
                          fill="currentColor"
                        />
                      )
                    )}
                  </svg>
                  <span className="text-[10px] text-slate-500">VX1998-SEAT12</span>
                </div>
              </div>
            </div>

            <div className="bg-[#0b100d] border border-white/10 rounded-md p-3.5 font-mono text-xs text-slate-300 space-y-1">
              <p className="text-slate-400">
                <span className="text-emerald-400">$</span> ./blackbox --flight=VX1998
              </p>
              <p>&gt; black box: 6 encrypted shards across campus</p>
              <p className="text-emerald-400">&gt; seat 12 is still empty. will you take it?</p>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Role Index */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-white/10 bg-[#0c120f]/90 rounded-md divide-y md:divide-y-0 md:divide-x divide-white/10">
          <Link
            to="/login/team"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-emerald-400 block">01 // Participant / Team</span>
              <span className="text-sm font-bold text-white">Investigation Terminal</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-emerald-400 transition">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-emerald-400 block">02 // Volunteer</span>
              <span className="text-sm font-bold text-white">Station Marshal Desk</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-emerald-400 transition">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-emerald-400 block">03 // Admin</span>
              <span className="text-sm font-bold text-white">Flight Control</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-emerald-400 transition">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

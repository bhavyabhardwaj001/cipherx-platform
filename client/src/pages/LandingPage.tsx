import React from 'react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col justify-center">
      <div className="max-w-6xl mx-auto w-full space-y-10">
        {/* Top Event Metadata Bar */}
        <div className="border-y border-[#00ff66]/25 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-300/80 uppercase tracking-widest">
          <span>UX CLUB &bull; VIT BHOPAL UNIVERSITY</span>
          <span className="text-[#00ff66] font-bold">06 DEC 2026 &bull; AB1 AUDITORIUM 2 &bull; 1H 45M</span>
        </div>

        {/* Asymmetric 2-Column Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Title, Backstory & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="font-mono text-xs tracking-[0.3em] text-[#00ff66] uppercase">
                THINK &bull; SOLVE &bull; EXPLORE
              </p>
              <h1
                aria-label="CipherX"
                className="text-5xl sm:text-7xl font-black tracking-tight text-white font-mono leading-none"
              >
                CIPHER<span className="text-[#00ff66]">X</span>
              </h1>
              <p className="font-mono text-sm sm:text-base text-emerald-200/90 tracking-wide">
                CASE FILE: <span className="text-white font-bold">THE 12TH PASSENGER</span> (FLIGHT 12X)
              </p>
            </div>

            <div className="border-l-2 border-[#00ff66] pl-4 space-y-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              <p>
                Eleven on the manifest. Twelve in the cabin. Six missing items hidden in plain sight.
              </p>
              <p className="text-slate-400 text-xs sm:text-sm font-mono">
                Find the 6 clues across campus, break the ciphers without AI shortcuts, and name the 12th passenger before touchdown.
              </p>
            </div>

            {/* Key Facts Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#00ff66]/25 bg-[#040906] divide-y sm:divide-y-0 sm:divide-x divide-[#00ff66]/20 font-mono">
              <div className="p-3">
                <span className="text-[10px] text-emerald-400/70 block">MANIFEST</span>
                <span className="text-sm font-bold text-white">11 / 12</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-emerald-400/70 block">BLACKOUT</span>
                <span className="text-sm font-bold text-white">04:12 (12s)</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-emerald-400/70 block">CLUES</span>
                <span className="text-sm font-bold text-white">6 ITEMS</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-emerald-400/70 block">TARGET</span>
                <span className="text-sm font-bold text-[#00ff66]">12 LETTERS</span>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/login/team"
                className="px-6 py-3 bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-sm transition"
              >
                Enter Investigation &rarr;
              </Link>
              <Link
                to="/login/staff"
                className="px-5 py-3 border border-[#00ff66]/40 hover:border-[#00ff66] bg-[#040906] text-emerald-200 font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-sm transition"
              >
                Staff / Volunteer
              </Link>
            </div>
          </div>

          {/* Right: Bespoke Flight 12X Boarding Pass #12 Visual Prop */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#060f0a] border border-[#00ff66]/40 rounded-md overflow-hidden">
              {/* Pass Header */}
              <div className="bg-[#00ff66] text-black px-4 py-2 flex items-center justify-between font-mono text-xs font-black tracking-wider">
                <span>BOARDING PASS // CHARTER 12X</span>
                <span>SEAT 12</span>
              </div>

              {/* Pass Body */}
              <div className="p-5 space-y-4 font-mono">
                <div className="flex items-center justify-between border-b border-dashed border-[#00ff66]/30 pb-4">
                  <div>
                    <span className="text-[10px] text-emerald-400/70 block">PASSENGER</span>
                    <span className="text-lg font-black text-white tracking-wider">[ X ] UNKNOWN</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-emerald-400/70 block">GATE</span>
                    <span className="text-lg font-black text-[#00ff66]">12</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">DEPARTED</span>
                    <span className="text-slate-200 font-bold">12:12 AM</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">STATUS</span>
                    <span className="text-amber-300 font-bold">WARM</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">DESTINATION</span>
                    <span className="text-slate-200 font-bold">---</span>
                  </div>
                </div>

                {/* Crisp SVG Barcode */}
                <div className="pt-2 border-t border-dashed border-[#00ff66]/30 flex items-center justify-between">
                  <svg width="160" height="28" viewBox="0 0 160 28" className="text-[#00ff66]/80">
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
                  <span className="text-[10px] text-slate-500">12X-SEAT12-X</span>
                </div>
              </div>
            </div>

            {/* Compact Terminal Strip */}
            <div className="bg-black border border-[#00ff66]/25 rounded-md p-3.5 font-mono text-xs text-emerald-300/90 space-y-1">
              <p className="text-slate-400">
                <span className="text-[#00ff66]">$</span> ./audit_cabin --flight=12X
              </p>
              <p>&gt; missing: key, photo, ring, coin, tag, pen</p>
              <p className="text-[#00ff66]">&gt; status: airborne // awaiting investigation</p>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Role Index */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#00ff66]/25 bg-[#040906] divide-y md:divide-y-0 md:divide-x divide-[#00ff66]/20">
          <Link
            to="/login/team"
            className="p-4 hover:bg-[#08150e] transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-[#00ff66] block">01 // Participant / Team</span>
              <span className="text-sm font-bold text-white">Investigation Terminal</span>
            </div>
            <span className="font-mono text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-[#08150e] transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-[#00ff66] block">02 // Volunteer</span>
              <span className="text-sm font-bold text-white">Cabin Crew Desk</span>
            </div>
            <span className="font-mono text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-[#08150e] transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-[#00ff66] block">03 // Admin</span>
              <span className="text-sm font-bold text-white">Flight Control</span>
            </div>
            <span className="font-mono text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

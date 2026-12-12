import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const STATION_PREVIEW = [
  { code: '01', name: 'MPH', gadget: 'Binary + Caesar' },
  { code: '02', name: 'LAB-COMPLEX', gadget: 'Morse Audio' },
  { code: '03', name: 'CANTEENS', gadget: 'Mirror Receipt' },
  { code: '04', name: 'ARCH-BLOCK', gadget: '3D Blueprint' },
  { code: '05', name: 'AB-FRONT', gadget: 'Matrix Debug' },
  { code: '06', name: 'OPEN-AUDI', gadget: 'Bus Dispatch' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const LandingPage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg relative overflow-hidden px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9 flex flex-col justify-center">
      {/* Subtle Ambient Radar Ring (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full border border-emerald-500/10"
      >
        <div className="w-full h-full rounded-full animate-radar-slow bg-[conic-gradient(from_0deg,rgba(16,185,129,0.14)_0deg,transparent_55deg,transparent_360deg)]" />
      </div>

      <div className="max-w-6xl mx-auto w-full space-y-6 sm:space-y-8 relative z-10">
        {/* Top Event Metadata Bar */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
          className="border-y border-amber-500/20 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-slate-300 uppercase tracking-widest"
        >
          <span>UX CLUB &bull; VIT BHOPAL UNIVERSITY</span>
          <span className="text-emerald-400 font-semibold">
            06 DEC 2026 &bull; 16 TEAMS LIVE &bull; 100% UPTIME
          </span>
        </motion.div>

        {/* Hero + Immediate Story Brief */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
          {/* Left Column: Title, Story Brief, CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.05}
              className="space-y-2.5"
            >
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-950/50 border border-red-500/40 text-[10px] font-mono font-bold tracking-[0.22em] text-red-300 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                CLASSIFIED CASE FILE // FLIGHT VX1998
              </div>

              <h1
                aria-label="CipherX"
                className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white font-mono leading-none pt-1"
              >
                CIPHER<span className="text-red-500 drop-shadow-[0_0_18px_rgba(239,68,68,0.45)]">X</span>
              </h1>
              <p className="font-mono text-xs sm:text-base text-amber-300 tracking-[0.2em] uppercase font-bold">
                THE 12TH PASSENGER &mdash; SOME MYSTERIES WERE NEVER MEANT TO BE SOLVED
              </p>
            </motion.div>

            {/* Primary Action Buttons */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.12}
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3"
            >
              <Link
                to="/demo"
                className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-mono font-black text-xs sm:text-sm uppercase tracking-wider rounded-md transition-all text-center shadow-[0_0_28px_rgba(16,185,129,0.34)] hover:shadow-[0_0_34px_rgba(16,185,129,0.52)]"
              >
                Launch Interactive Demo &rarr;
              </Link>
              <Link
                to="/login/team"
                className="px-5 py-3.5 border border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/30 text-emerald-300 font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-md transition text-center"
              >
                Team Sign In
              </Link>
              <Link
                to="/login/staff"
                className="px-5 py-3.5 border border-white/15 hover:border-amber-500/50 bg-white/5 text-slate-200 font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-md transition text-center"
              >
                Staff / Volunteer
              </Link>
            </motion.div>

            {/* Story Brief Card */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.18}
              className="cipherx-dossier-card rounded-lg border border-amber-500/35 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300">
                  PROLOGUE // WHAT HAPPENED TO SEAT 12?
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-red-300 font-bold">
                  MISSING
                </span>
              </div>

              <div className="space-y-2.5 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                <p>
                  <strong className="text-white">06 December 2026. Gate 12, Bhopal (BHO).</strong> Flight VX1998 is boarding twelve passengers for a destination that appears on no board.
                </p>
                <p>
                  Eleven passengers find their seats. The twelfth never does. Seat 12 belongs to{' '}
                  <strong className="text-amber-200">Elena Ross, 27</strong>, a systems analyst who flew in three days earlier and told nobody why. By morning her passport is found on a table, her photo is on a MISSING notice, and the airline insists the flight never left.
                </p>
                <p className="text-xs sm:text-sm font-mono text-emerald-300/95 bg-black/45 border-l-2 border-emerald-500 pl-3 py-2 rounded-r">
                  Only one thing survived: the aircraft&apos;s black box, shattered into <strong>6 encrypted shards</strong> across this campus. Decode every station and uncover Seat 12.
                </p>
              </div>
            </motion.div>

            {/* Key Facts Strip */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.24}
              className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 bg-[#0b120e]/90 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-white/10 font-mono"
            >
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">FLIGHT</span>
                <span className="text-sm font-bold text-white">VX1998</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">PASSENGER</span>
                <span className="text-sm font-bold text-white">ELENA ROSS</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">HUNT CLOCK</span>
                <span className="text-sm font-bold text-amber-300">1H 20M</span>
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 block">STRESS TEST</span>
                <span className="text-sm font-bold text-emerald-400">160 USERS</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Boarding Pass #12 Prop + How It Works */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="lg:col-span-5 space-y-4"
          >
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.25 }}
              className="bg-gradient-to-br from-[#121c16] via-[#0b110e] to-[#080b09] border border-amber-500/35 rounded-lg overflow-hidden shadow-[0_18px_45px_-18px_rgba(245,158,11,0.28)]"
            >
              <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 text-slate-950 px-4 py-2.5 flex items-center justify-between font-mono text-xs font-black tracking-wider">
                <span>BOARDING PASS // FLIGHT VX1998</span>
                <span>SEAT 12</span>
              </div>

              <div className="p-4 sm:p-5 space-y-4 font-mono">
                <div className="flex items-center justify-between border-b border-dashed border-white/15 pb-3.5 cipherx-ticket-notch">
                  <div>
                    <span className="text-[10px] text-slate-400 block">PASSENGER</span>
                    <span className="text-base sm:text-lg font-black text-white tracking-wider">
                      ELENA ROSS
                    </span>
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
                    <span className="text-red-400 font-bold inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                      MISSING
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">TO</span>
                    <span className="text-slate-200 font-bold">????</span>
                  </div>
                </div>

                {/* Crisp SVG Barcode */}
                <div className="pt-2 border-t border-dashed border-white/15 flex items-center justify-between">
                  <svg width="140" height="26" viewBox="0 0 160 28" className="text-amber-300/80">
                    {[
                      0, 5, 8, 14, 17, 22, 27, 30, 36, 42, 45, 51, 56, 60, 67, 71, 78, 84, 88, 95,
                      100, 106, 112, 117, 124, 130, 136, 142, 149, 154,
                    ].map((x, i) => (
                      <rect
                        key={x}
                        x={x}
                        y={0}
                        width={i % 3 === 0 ? 3 : 1.5}
                        height={28}
                        fill="currentColor"
                      />
                    ))}
                  </svg>
                  <span className="text-[10px] text-slate-400">VX1998-SEAT12</span>
                </div>
              </div>
            </motion.div>

            {/* 4-Step Mission Guide */}
            <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 space-y-2.5 font-mono">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 block">
                MISSION PROTOCOL // HOW TO PLAY
              </span>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex gap-2.5">
                  <span className="text-amber-400 font-bold shrink-0">01.</span>
                  <span>
                    <strong className="text-white">Launch Demo or Sign In</strong> (80-min cockpit clock &amp; live telemetry).
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-amber-400 font-bold shrink-0">02.</span>
                  <span>
                    <strong className="text-white">Follow 6×6 Latin-Square Route</strong> across 6 campus stations.
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-amber-400 font-bold shrink-0">03.</span>
                  <span>
                    <strong className="text-white">Scan QR &amp; Solve Puzzles</strong> (ciphers, Morse, Python debug, blueprints).
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-amber-400 font-bold shrink-0">04.</span>
                  <span>
                    <strong className="text-white">Crack the 3-Stage Final Terminal</strong> to uncover Seat 12.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive 6-Station Route Preview Strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
          className="cipherx-dossier-card border border-white/10 rounded-lg p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              FLIGHT VX1998 // 6 INTERACTIVE PUZZLE STATIONS
            </span>
            <div className="flex items-center gap-4">
              <Link
                to="/architecture"
                className="text-[10px] font-mono text-emerald-300 hover:text-emerald-200 underline underline-offset-4"
              >
                Engineering Case Study &rarr;
              </Link>
              <Link
                to="/demo"
                className="text-[10px] font-mono text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Preview all in Demo Mode &rarr;
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {STATION_PREVIEW.map((st) => (
              <Link
                key={st.code}
                to="/demo"
                className="group p-2.5 rounded border border-white/10 bg-black/40 hover:border-emerald-500/45 hover:bg-emerald-950/20 transition"
              >
                <div className="text-[9px] font-mono text-slate-400 group-hover:text-emerald-400">
                  STATION {st.code}
                </div>
                <div className="text-xs font-mono font-bold text-white mt-0.5 truncate">
                  {st.name}
                </div>
                <div className="text-[10px] text-amber-300/90 mt-0.5 truncate">{st.gadget}</div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Bottom Hairline Role Index */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.32}
          className="grid grid-cols-1 md:grid-cols-3 border border-white/10 bg-[#0c120f]/90 rounded-md divide-y md:divide-y-0 md:divide-x divide-white/10"
        >
          <Link
            to="/login/team"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-emerald-400 block">
                01 // Participant / Team
              </span>
              <span className="text-sm font-bold text-white">Investigation Terminal</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-amber-400 block">02 // Volunteer</span>
              <span className="text-sm font-bold text-white">Station Verification Desk</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-amber-400 group-hover:translate-x-0.5 transition">
              &rarr;
            </span>
          </Link>

          <Link
            to="/login/staff"
            className="p-4 hover:bg-white/5 transition flex items-center justify-between group"
          >
            <div>
              <span className="text-[10px] font-mono text-slate-400 block">03 // Admin</span>
              <span className="text-sm font-bold text-white">Mission Control</span>
            </div>
            <span className="font-mono text-xs text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition">
              &rarr;
            </span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

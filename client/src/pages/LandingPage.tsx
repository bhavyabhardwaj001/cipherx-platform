import React from 'react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col justify-center">
      <div className="max-w-5xl mx-auto w-full space-y-10">
        {/* Hero Section matching CIPHER X Poster */}
        <div className="text-center space-y-5">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-mono tracking-widest uppercase">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>THINK &bull; SOLVE &bull; EXPLORE</span>
          </div>

          <h1
            aria-label="CipherX"
            className="text-5xl sm:text-7xl font-black tracking-widest text-white font-mono cipherx-neon-text"
          >
            CIPHER<span className="text-emerald-400">X</span>
          </h1>

          <p className="text-xs sm:text-sm font-mono tracking-[0.25em] text-emerald-400 uppercase font-bold">
            THE TECH-INTEGRATED TREASURE HUNT &bull; FLIGHT 12X
          </p>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Eleven on the manifest. Twelve in the cabin. Six missing items hidden in plain sight.
            Crack the ciphers, debug the manifest, and name the 12th passenger before touchdown.
          </p>

          {/* Primary CTA */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/login/team"
              className="px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-black text-sm tracking-wider uppercase shadow-[0_0_24px_rgba(34,197,94,0.45)] transition"
            >
              Enter Investigation &rarr;
            </Link>
            <Link
              to="/login/staff"
              className="px-6 py-3.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 font-mono font-bold text-sm tracking-wider uppercase transition"
            >
              Staff / Volunteer
            </Link>
          </div>
        </div>

        {/* macOS-style Hacker Terminal Window (from Poster) */}
        <div className="max-w-2xl mx-auto w-full cipherx-terminal-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-black/80 border-b border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <span className="text-[11px] font-mono text-emerald-400/70">
              root@cipherx:~/flight-12x
            </span>
            <span className="text-[10px] font-mono text-emerald-500/50">LIVE</span>
          </div>

          <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm space-y-2 text-emerald-300">
            <p className="text-white">
              <span className="text-emerald-400">root@cipherx:~$</span> ./board_flight --flight=12X --case=12th_passenger
            </p>
            <p className="text-emerald-400/80">&gt; manifest count: 11 passengers ........ VERIFIED</p>
            <p className="text-amber-300">&gt; cabin headcount: 12 passengers ....... ANOMALY</p>
            <p className="text-emerald-400/80">&gt; seat 12 boarding pass: [ X ] .......... WARM</p>
            <p className="text-emerald-400/80">&gt; blackout @ 04:12 AM (12 sec) .......... LOGGED</p>
            <p className="text-cyan-300">
              &gt; missing items: 6 (key, photo, ring, coin, tag, pen) <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse align-middle ml-1" />
            </p>
          </div>
        </div>

        {/* Event Telemetry Strip (Date, Venue, Duration, Status) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          <div className="cipherx-terminal-card rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
              FLIGHT / EVENT
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-mono mt-1 block">
              Flight 12X
            </span>
          </div>
          <div className="cipherx-terminal-card rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
              GATE / VENUE
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-mono mt-1 block">
              AB1 Auditorium 2
            </span>
          </div>
          <div className="cipherx-terminal-card rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
              FLIGHT WINDOW
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-mono mt-1 block">
              1h 45m Airborne
            </span>
          </div>
          <div className="cipherx-terminal-card rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
              OBJECTIVE
            </span>
            <span className="text-sm sm:text-base font-bold text-emerald-300 font-mono mt-1 block">
              6 Clues &bull; 12 Letters
            </span>
          </div>
        </div>

        {/* Role Portals */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="cipherx-terminal-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-emerald-400 uppercase tracking-widest">
                01 // Participant / Team
              </div>
              <h2 className="text-lg font-bold text-white">Investigation Terminal</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Sign in with your Team ID and PIN to scan boarding passes, solve anti-AI challenges, and track decoded name shards.
              </p>
            </div>
            <Link
              to="/login/team"
              className="text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider"
            >
              Enter Team Portal &rarr;
            </Link>
          </div>

          <div className="cipherx-terminal-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-emerald-400 uppercase tracking-widest">
                02 // Volunteer
              </div>
              <h2 className="text-lg font-bold text-white">Cabin Crew Desk</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Stationed at campus zones to manage physical props, assist teams, and verify checkpoint arrivals.
              </p>
            </div>
            <Link
              to="/login/staff"
              className="text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider"
            >
              Volunteer Access &rarr;
            </Link>
          </div>

          <div className="cipherx-terminal-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-emerald-400 uppercase tracking-widest">
                03 // Admin
              </div>
              <h2 className="text-lg font-bold text-white">Flight Control</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Provision teams, publish campus zones, monitor live progress, and oversee the 12th Passenger reveal.
              </p>
            </div>
            <Link
              to="/login/staff"
              className="text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider"
            >
              Admin Console &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

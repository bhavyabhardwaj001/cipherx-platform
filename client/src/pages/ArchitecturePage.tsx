import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const LATIN_SQUARE: { group: string; steps: string[] }[] = [
  { group: 'A', steps: ['CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK'] },
  { group: 'B', steps: ['MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS'] },
  { group: 'C', steps: ['AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH'] },
  { group: 'D', steps: ['LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT'] },
  { group: 'E', steps: ['OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX'] },
  { group: 'F', steps: ['ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI'] },
];

const LOAD_TEST_ROWS = [
  { wave: 'Wave 1a: Landing Page (GET /)', load: '160 concurrent', result: '160 / 160 (200 OK)', latency: 'p50 197 ms · max 284 ms' },
  { wave: 'Wave 1b: Static Assets (111.3 MB)', load: '480 concurrent', result: '480 / 480 (200 OK)', latency: '2.43 s total wall time' },
  { wave: 'Wave 2: Team Logins (bcrypt + Mongo)', load: '160 from 1 IP', result: '160 / 160 (200 OK)', latency: '0 rate-limits · 213 MB RAM' },
  { wave: 'Wave 3: Dashboard Checkpoints API', load: '160 concurrent', result: '160 / 160 (200 OK)', latency: 'p50 10.02 s · 0 errors' },
];

export const ArchitecturePage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-6xl mx-auto space-y-7"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-mono font-bold tracking-widest text-emerald-300 uppercase">
              Engineering Case Study &bull; UX Design Club
            </div>
            <h1
              aria-label="CipherX System Architecture"
              className="text-2xl sm:text-4xl font-black text-white font-mono tracking-tight"
            >
              CIPHER<span className="text-red-500">X</span> SYSTEM ARCHITECTURE
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              How we built, secured, and stress-tested an in-house full-stack campus treasure hunt platform for <strong>Flight VX1998</strong> (06 Dec 2026, VIT Bhopal).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/demo"
              className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-black text-xs uppercase tracking-wider transition"
            >
              Launch Demo &rarr;
            </Link>
            <a
              href="https://github.com/bhavyabhardwaj001/cipherx-platform"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-mono font-bold text-xs uppercase tracking-wider transition"
            >
              GitHub Repo &nearr;
            </a>
            <Link
              to="/"
              className="px-4 py-2 rounded-md border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-mono font-bold text-xs uppercase tracking-wider transition"
            >
              &larr; Home
            </Link>
          </div>
        </div>

        {/* Verified Production Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Live Event Uptime', val: '100%', sub: '16 active teams · 0 crashes' },
            { label: 'Stress Test Load', val: '160 Users', sub: '40 teams · 213 MB peak RAM' },
            { label: 'Fastest Full Solve', val: '77m 11s', sub: 'CX-12 NOT FLAT (64m 20s CP)' },
            { label: 'Event Hosting Cost', val: '< $0.15', sub: 'Railway Trial + Atlas M0 ($0)' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="cipherx-dossier-card border border-emerald-500/25 rounded-lg p-4 space-y-1"
            >
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                {kpi.label}
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
                {kpi.val}
              </div>
              <div className="text-[11px] text-slate-300">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Stack & Pipeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              01 // Client Layer
            </div>
            <h2 className="text-sm font-bold text-white">React 19 + Vite + Tailwind v4</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Route &amp; puzzle code-splitting (<span className="font-mono text-emerald-300">React.lazy</span>), Framer Motion transitions, Web Audio Morse synthesizer, HTML5 camera QR scanner, and an instant client-side Demo Engine (<span className="font-mono">/demo</span>).
            </p>
          </div>

          <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
              02 // API &amp; Security Layer
            </div>
            <h2 className="text-sm font-bold text-white">Express 5 + TypeScript + Zod</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Gzip compression, Helmet CSP, exact-origin CSRF validation, <span className="font-mono text-amber-300">bcryptjs</span> credential hashing, role-based guards (<span className="font-mono">team / volunteer / admin</span>), and split-origin CORS support.
            </p>
          </div>

          <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-sky-400">
              03 // Data &amp; Session Store
            </div>
            <h2 className="text-sm font-bold text-white">MongoDB Atlas + connect-mongo</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Mongoose connection pool (<span className="font-mono text-sky-300">maxPoolSize: 50</span>), HTTP-only persistent sessions in MongoDB, atomic first-login clock start, and server-authoritative scoring.
            </p>
          </div>
        </div>

        {/* Engineering Decisions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="cipherx-dossier-card border border-white/10 rounded-lg p-5 space-y-2.5">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-300">
              Campus Wi-Fi NAT-Safe Rate Limiting
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              On university Wi-Fi, 150+ students share a single public NAT IP. A standard IP-only login limiter would lock out the entire campus after 10 wrong PINs. We implemented a composite <span className="font-mono text-white">clientIp:teamCode</span> key for <span className="font-mono">loginLimiter</span> (10 attempts / 5 min per team) paired with a generous <span className="font-mono">5,000 req / 15 min</span> global IP ceiling.
            </p>
          </div>

          <div className="cipherx-dossier-card border border-white/10 rounded-lg p-5 space-y-2.5">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-amber-300">
              Anti-Spoiler Encryption &amp; 3-Stage Final Terminal
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Upcoming station codes are masked as <span className="font-mono text-white">ENCRYPTED</span> in API responses until a team physically scans the station&apos;s QR token. Puzzle answers are never serialized to the client, and the Final Terminal enforces a 3-stage server-verified lock (<span className="font-mono">Keyword &rarr; Group Key &rarr; Vigenère Phrase</span>).
            </p>
          </div>
        </div>

        {/* 6x6 Latin-Square Anti-Crowding Matrix */}
        <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 sm:p-5 space-y-3">
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              Anti-Crowding Algorithm
            </div>
            <h3 className="text-base font-bold text-white">
              6&times;6 Latin-Square Station Rotation (Groups A&ndash;F)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Every route group visits all 6 campus checkpoints in a mutually orthogonal sequence — ensuring no two groups collide at the same station on Step 1–6.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead>
                <tr className="border-b border-white/15 text-slate-400">
                  <th className="py-2 pr-3">GROUP</th>
                  <th className="py-2 px-2">STEP 1</th>
                  <th className="py-2 px-2">STEP 2</th>
                  <th className="py-2 px-2">STEP 3</th>
                  <th className="py-2 px-2">STEP 4</th>
                  <th className="py-2 px-2">STEP 5</th>
                  <th className="py-2 px-2">STEP 6</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {LATIN_SQUARE.map((row) => (
                  <tr key={row.group} className="hover:bg-white/5">
                    <td className="py-2 pr-3 font-black text-amber-300">GRP {row.group}</td>
                    {row.steps.map((st, idx) => (
                      <td key={idx} className="py-2 px-2 text-slate-200 whitespace-nowrap">
                        {st}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Load Test Benchmarks */}
        <div className="cipherx-dossier-card border border-white/10 rounded-lg p-4 sm:p-5 space-y-3">
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
              Verified Stress Test (Pre-Event)
            </div>
            <h3 className="text-base font-bold text-white">
              40 Teams / 160 Concurrent Users Load Benchmark
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/15 text-slate-400 text-[11px]">
                  <th className="py-2 pr-3">SCENARIO</th>
                  <th className="py-2 px-3">CONCURRENCY</th>
                  <th className="py-2 px-3">SUCCESS RATE</th>
                  <th className="py-2 px-3">LATENCY / MEMORY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {LOAD_TEST_ROWS.map((r) => (
                  <tr key={r.wave} className="hover:bg-white/5">
                    <td className="py-2.5 pr-3 text-white font-semibold">{r.wave}</td>
                    <td className="py-2.5 px-3 text-slate-300">{r.load}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">{r.result}</td>
                    <td className="py-2.5 px-3 text-amber-300">{r.latency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

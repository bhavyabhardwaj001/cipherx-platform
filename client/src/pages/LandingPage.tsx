import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const FLIGHT_STOPS = [
  {
    code: '01',
    gate: 'MPH',
    zone: 'Multipurpose Hall',
    puzzle: "The Lion's Ledger (Binary + Caesar Wheel)",
    pts: '100 pts',
    status: 'BOARDING',
  },
  {
    code: '02',
    gate: 'CANTEEN',
    zone: 'Campus Canteens',
    puzzle: 'Galley Receipt (Atbash + A1Z26 Cipher)',
    pts: '125 pts',
    status: 'DELAYED',
  },
  {
    code: '03',
    gate: 'ARCH-BLK',
    zone: 'Architecture Block',
    puzzle: '3D Structural Blueprint Chain',
    pts: '125 pts',
    status: 'ACTIVE',
  },
  {
    code: '04',
    gate: 'LAB-CMPX',
    zone: 'Lab Complex',
    puzzle: 'Morse Radio Beacon (Web Audio Intercept)',
    pts: '150 pts',
    status: 'ACTIVE',
  },
  {
    code: '05',
    gate: 'AB-FRONT',
    zone: 'Academic Block Front',
    puzzle: 'Python Telemetry Matrix Debugger',
    pts: '150 pts',
    status: 'CLEAR',
  },
  {
    code: '06',
    gate: 'OPEN-AUDI',
    zone: 'Open Auditorium',
    puzzle: 'Bus-Bay Dispatch Logic Grid',
    pts: '175 pts',
    status: 'FINAL GATE',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Team Check-In & Clock Start',
    desc: 'Teams sign in with unique CX-01–CX-17 IDs and PINs, starting a server-authoritative 80-minute clock.',
  },
  {
    step: '02',
    title: '6×6 Latin-Square Rotation',
    desc: 'Six route groups (A–F) visit all 6 campus stations in orthogonal order so no two groups collide.',
  },
  {
    step: '03',
    title: 'Physical QR Scan & Tech Puzzles',
    desc: 'Next stations stay ENCRYPTED until teams scan the physical station QR (or use volunteer verification) and decode the puzzle.',
  },
  {
    step: '04',
    title: '3-Stage Final Terminal',
    desc: 'Assemble the 6-letter shard key, return to AB1 Auditorium 2, and crack the Vigenère Final Terminal.',
  },
];

export function LandingPage() {
  const [ticketFlipped, setTicketFlipped] = useState(false);

  return (
    <div className="flex-1 cipherx-grid-bg text-[#f3ede2]">
      {/* Top Event Metadata Strip */}
      <div className="border-b border-white/10 bg-[#141517]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#9a968e]">
          <span>UX Design Club &times; samVITya 2026 &bull; VIT Bhopal University</span>
          <span className="text-[#f3ede2]">
            06 Dec 2026 &bull; AB1 Auditorium 2 &bull; 16 Teams Live &bull;{' '}
            <span className="text-[#ff4d1c] font-semibold">100% Uptime</span>
          </span>
        </div>
      </div>

      {/* Asymmetric Hero + Interactive Boarding Pass + How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 md:pt-12 md:pb-16 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Title, Tactile Cream Paper Case Dossier, CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-[#ff4d1c]/40 bg-[#ff4d1c]/10 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#ff4d1c]">
                Flight VX1998 &bull; Case File #12
              </div>

              <h1
                aria-label="CipherX"
                className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#f3ede2] leading-[0.96]"
              >
                CIPHER<span className="text-[#ff4d1c]">X</span>
              </h1>

              <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.18em] text-[#d6d0c6] font-semibold">
                The 12th Passenger &mdash; Some mysteries were never meant to be solved
              </p>
            </div>

            {/* Tactile Printed Cream Paper Case Dossier */}
            <div className="cipherx-paper-card rounded-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.38)]">
              <div className="bg-[#141517] text-[#f3ede2] px-5 py-2.5 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em]">
                <span className="text-[#ff4d1c] font-semibold">
                  Prologue &bull; Gate 12, Bhopal (BHO)
                </span>
                <span className="border border-[#ff4d1c]/60 text-[#ff4d1c] px-2 py-0.5 rounded text-[10px] font-bold">
                  MISSING PASSENGER
                </span>
              </div>
              <div className="p-5 sm:p-6 space-y-3.5 text-[#141517]">
                <p className="text-sm sm:text-base font-semibold leading-relaxed">
                  Flight VX1998 is boarding twelve passengers for a destination that appears on no
                  departure board. Eleven passengers find their seats. The twelfth never does.
                </p>
                <p className="text-xs sm:text-sm text-[#3f3c37] leading-relaxed">
                  Seat 12 belongs to <strong className="text-[#141517]">Elena Ross, 27</strong>, a
                  systems analyst who flew into Bhopal three days earlier and told nobody why. By
                  morning, her passport is left behind at Gate 12, along with six encrypted
                  fragments scattered across the university campus.
                </p>
                <div className="pt-2 border-t border-dashed border-[#141517]/20 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6a655e]">
                  <span>TIME LIMIT: 80 MINUTES</span>
                  <span>6 CAMPUS STATIONS &bull; 3-STAGE FINAL TERMINAL</span>
                </div>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2.5 bg-[#ff4d1c] hover:bg-[#e84214] text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors shadow-[0_8px_24px_rgba(255,77,28,0.25)]"
              >
                <span>Launch Interactive Demo</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                to="/login/team"
                className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 hover:bg-white/[0.05] text-[#f3ede2] font-medium px-5 py-3.5 rounded-lg text-sm transition-colors"
              >
                Team Sign In
              </Link>
              <Link
                to="/login/staff"
                className="inline-flex items-center justify-center gap-2 border border-white/15 hover:border-white/35 bg-white/[0.03] text-[#d6d0c6] hover:text-[#f3ede2] font-medium px-5 py-3.5 rounded-lg text-sm transition-colors"
              >
                Staff / Volunteer
              </Link>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link
                to="/architecture"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#9a968e] hover:text-[#ff4d1c] transition-colors"
              >
                <span>Read Engineering Case Study &amp; 160-User Load Test</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Interactive Boarding Pass #12 + How the Hunt Works */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 space-y-5"
          >
            <button
              type="button"
              onClick={() => setTicketFlipped((prev) => !prev)}
              aria-pressed={ticketFlipped}
              className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d1c] rounded-xl cursor-pointer"
            >
              {!ticketFlipped ? (
                <div className="cipherx-paper-card rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:-translate-y-0.5">
                  <div className="bg-[#141517] text-[#f3ede2] px-5 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff4d1c]" />
                      <span className="font-mono text-xs font-bold tracking-[0.18em] uppercase">
                        Boarding Pass &bull; VX1998
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#9a968e]">SEAT 12</span>
                  </div>

                  <div className="p-5 space-y-4 relative">
                    <div
                      aria-hidden="true"
                      className="absolute top-5 right-5 border-2 border-[#b91c1c] text-[#b91c1c] px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest uppercase -rotate-6 opacity-85"
                    >
                      NO-SHOW
                    </div>

                    <div className="pr-20">
                      <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#6a655e]">
                        Passenger Name
                      </div>
                      <div className="text-xl font-bold tracking-tight text-[#141517]">
                        ROSS / ELENA
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-3 border-y border-dashed border-[#141517]/20">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#6a655e]">
                          Origin
                        </div>
                        <div className="text-2xl font-bold font-mono text-[#141517]">BHO</div>
                        <div className="text-[11px] text-[#6a655e]">Bhopal</div>
                      </div>

                      <div className="flex-1 px-4 flex items-center gap-2">
                        <div className="h-[1px] flex-1 bg-[#141517]/25" />
                        <span className="font-mono text-xs text-[#ff4d1c] font-bold">&#9992;</span>
                        <div className="h-[1px] flex-1 bg-[#141517]/25" />
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#6a655e]">
                          Destination
                        </div>
                        <div className="text-2xl font-bold font-mono text-[#ff4d1c]">????</div>
                        <div className="text-[11px] text-[#6a655e]">Unlisted</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                      <div>
                        <div className="text-[10px] uppercase text-[#6a655e]">Date</div>
                        <div className="font-bold text-[#141517]">06 DEC 26</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-[#6a655e]">Gate</div>
                        <div className="font-bold text-[#141517]">GATE 12</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-[#6a655e]">Boarding</div>
                        <div className="font-bold text-[#141517]">15:45 IST</div>
                      </div>
                    </div>

                    <div className="relative pt-3.5 border-t border-dashed border-[#141517]/25 flex items-center justify-between gap-4">
                      <div className="cipherx-ticket-notch -left-8 -top-2.5" />
                      <div className="cipherx-ticket-notch -right-8 -top-2.5" />

                      <div className="flex items-end gap-[2px] h-7" aria-hidden="true">
                        {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 1, 4, 1, 2].map(
                          (w, idx) => (
                            <span
                              key={idx}
                              className="bg-[#141517] inline-block h-full"
                              style={{ width: `${w}px`, opacity: idx % 3 === 0 ? 0.9 : 0.75 }}
                            />
                          )
                        )}
                      </div>

                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#6a655e] group-hover:text-[#ff4d1c] transition-colors">
                        Tap pass to flip &#8635;
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="cipherx-paper-card rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-5 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#141517]/15 pb-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d1c]">
                      Back of Pass &bull; Black-Box Note
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6a655e]">
                      Tap to return &#8635;
                    </span>
                  </div>

                  <div className="font-mono text-xs text-[#141517] space-y-2.5 leading-relaxed">
                    <p className="font-semibold">
                      &ldquo;If you find this pass at Gate 12, do not board.&rdquo;
                    </p>
                    <p className="text-[#3f3c37]">
                      Six fragments were split across the terminal before takeoff: a ledger in
                      the hall, a manifest in the canteen, bridge relays, a Morse beacon, a
                      stripped photograph, and the open-air dispatch log.
                    </p>
                    <p className="text-[#3f3c37]">
                      Assemble the 6-letter key from every station, then return to AB1
                      Auditorium 2 before the 80-minute clock expires.
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-dashed border-[#141517]/20 flex items-center justify-between text-[11px] font-mono text-[#6a655e]">
                    <span>REF: VX1998-SEAT12</span>
                    <span className="text-[#141517] font-semibold">STATUS: UNRECOVERED</span>
                  </div>
                </div>
              )}
            </button>

            {/* How the Investigation Works (4-Step Brief) */}
            <div className="cipherx-dossier-card rounded-xl p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#ff4d1c]">
                  Mission Briefing &bull; How It Works
                </span>
                <span className="text-[10px] font-mono text-[#9a968e]">4 STEPS</span>
              </div>
              <div className="space-y-3">
                {HOW_IT_WORKS.map((item) => (
                  <div key={item.step} className="flex gap-3 items-start">
                    <span className="font-mono text-xs font-bold text-[#ff4d1c] bg-[#ff4d1c]/10 border border-[#ff4d1c]/30 rounded px-1.5 py-0.5 shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-[#f3ede2]">
                        {item.title}
                      </div>
                      <p className="text-xs text-[#9a968e] leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Event Verified Results Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#9a968e]">
              06 December 2026 &bull; Post-Event Telemetry
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-0.5">
              Live Event Snapshot
            </h2>
          </div>
          <Link
            to="/architecture"
            className="text-xs font-mono uppercase tracking-wider text-[#ff4d1c] hover:underline"
          >
            View full engineering &amp; load-test report &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="cipherx-dossier-card rounded-xl p-4 sm:p-5 space-y-1 border-t-2 border-t-white/20">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#9a968e]">
              Active Teams
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#f3ede2]">
              16
            </div>
            <div className="text-xs text-[#9a968e]">6 orthogonal route groups (A&ndash;F)</div>
          </div>

          <div className="cipherx-dossier-card rounded-xl p-4 sm:p-5 space-y-1 border-t-2 border-t-white/20">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#9a968e]">
              All 6 Checkpoints
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#f3ede2]">
              8 / 16
            </div>
            <div className="text-xs text-[#9a968e]">Completed full campus circuit</div>
          </div>

          <div className="cipherx-dossier-card rounded-xl p-4 sm:p-5 space-y-1 border-t-2 border-t-[#ff4d1c]">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#9a968e]">
              Fastest Full Solve
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#ff4d1c]">
              77m 11s
            </div>
            <div className="text-xs text-[#9a968e]">1st Place: CX-12 NOT FLAT</div>
          </div>

          <div className="cipherx-dossier-card rounded-xl p-4 sm:p-5 space-y-1 border-t-2 border-t-white/20">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#9a968e]">
              Platform Reliability
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#f3ede2]">
              100%
            </div>
            <div className="text-xs text-[#9a968e]">0 crashes &bull; 160-user stress tested</div>
          </div>
        </div>
      </section>

      {/* Departure Board: 6 Campus Stops & Interactive Puzzles */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14 border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d1c] mb-1">
              Flight Schedule &bull; 6 Interactive Modules
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3ede2]">
              Six Checkpoints Across Campus
            </h2>
          </div>
          <Link
            to="/demo"
            className="text-xs font-mono uppercase tracking-widest text-[#f3ede2] hover:text-[#ff4d1c] transition-colors"
          >
            Try all 6 puzzles in Live Demo &rarr;
          </Link>
        </div>

        <div className="cipherx-dossier-card rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-12 px-5 py-3 bg-[#111214] border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-[#9a968e]">
            <div className="col-span-1">Stop</div>
            <div className="col-span-2">Gate Code</div>
            <div className="col-span-3">Campus Location</div>
            <div className="col-span-4">Interactive Challenge</div>
            <div className="col-span-1 text-right">Points</div>
            <div className="col-span-1 text-right">Status</div>
          </div>
          <div className="divide-y divide-white/10">
            {FLIGHT_STOPS.map((stop, idx) => (
              <Link
                key={stop.code}
                to="/demo"
                className={`grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 px-5 py-3.5 hover:bg-[#ff4d1c]/[0.06] transition-colors items-center group ${
                  idx % 2 === 1 ? 'bg-white/[0.015]' : ''
                }`}
              >
                <div className="md:col-span-1 font-mono text-xs text-[#9a968e] group-hover:text-[#ff4d1c] transition-colors">
                  {stop.code}
                </div>
                <div className="md:col-span-2 font-mono text-sm font-bold text-[#f3ede2]">
                  {stop.gate}
                </div>
                <div className="md:col-span-3 text-sm text-[#f3ede2]/90">{stop.zone}</div>
                <div className="md:col-span-4 text-xs sm:text-sm text-[#b8b3aa]">{stop.puzzle}</div>
                <div className="md:col-span-1 md:text-right font-mono text-xs tabular-nums text-[#ff4d1c] font-semibold">
                  {stop.pts}
                </div>
                <div className="md:col-span-1 md:text-right">
                  <span className="inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border border-white/15 bg-[#111214] text-[#f3ede2]/85">
                    {stop.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Three Platform Roles */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="mb-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9a968e] mb-1">
            Platform Access
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3ede2]">
            Built for Teams, Marshals, and Control
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to="/login/team"
            className="cipherx-dossier-card rounded-xl p-6 space-y-2.5 hover:border-[#ff4d1c]/50 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[#ff4d1c]">
                Participant / Team
              </span>
              <span className="font-mono text-xs text-[#9a968e] group-hover:text-[#ff4d1c] transition-colors">
                &rarr;
              </span>
            </div>
            <div className="text-base font-bold text-[#f3ede2]">Investigation Terminal</div>
            <p className="text-sm text-[#b8b3aa] leading-relaxed">
              Scan station QR codes, decode interactive challenges, collect your 6-letter shard
              key, and unlock the Final Terminal at AB1 Auditorium 2.
            </p>
          </Link>

          <Link
            to="/login/staff"
            className="cipherx-dossier-card rounded-xl p-6 space-y-2.5 hover:border-white/30 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[#f3ede2]">
                Volunteer
              </span>
              <span className="font-mono text-xs text-[#9a968e] group-hover:text-[#f3ede2] transition-colors">
                &rarr;
              </span>
            </div>
            <div className="text-base font-bold text-[#f3ede2]">Station Verification Desk</div>
            <p className="text-sm text-[#b8b3aa] leading-relaxed">
              Verify physical station arrivals, issue manual check-ins when camera scans fail,
              and keep route groups flowing without bottlenecks.
            </p>
          </Link>

          <Link
            to="/login/staff"
            className="cipherx-dossier-card rounded-xl p-6 space-y-2.5 hover:border-white/30 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[#f3ede2]">
                Admin
              </span>
              <span className="font-mono text-xs text-[#9a968e] group-hover:text-[#f3ede2] transition-colors">
                &rarr;
              </span>
            </div>
            <div className="text-base font-bold text-[#f3ede2]">Mission Control</div>
            <p className="text-sm text-[#b8b3aa] leading-relaxed">
              Provision teams on the spot, monitor the live 6&times;6 Latin-square leaderboard, and
              audit every solve timestamp from one control room.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}

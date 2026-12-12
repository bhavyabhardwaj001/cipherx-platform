import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const FLIGHT_STOPS = [
  { code: '01', gate: 'MPH', zone: 'Multipurpose Hall', puzzle: 'Cipher Wheel & Flight Ledger', status: 'BOARDING' },
  { code: '02', gate: 'CANTEEN', zone: 'Campus Canteens', puzzle: 'Corrupted Flight Manifest', status: 'DELAYED' },
  { code: '03', gate: 'AB-FRONT', zone: 'Academic Block Front', puzzle: 'Jet-Bridge Logic Gates', status: 'CLEAR' },
  { code: '04', gate: 'LAB-CMPX', zone: 'Lab Complex', puzzle: 'Morse Beacon Intercept', status: 'ACTIVE' },
  { code: '05', gate: 'ARCH-BLK', zone: 'Architecture Block', puzzle: 'Forensic Photo Inspection', status: 'ACTIVE' },
  { code: '06', gate: 'OPEN-AUDI', zone: 'Open Auditorium', puzzle: 'Telemetry Anomaly Check', status: 'FINAL GATE' },
];

export function LandingPage() {
  const [ticketFlipped, setTicketFlipped] = useState(false);

  return (
    <div className="flex-1 cipherx-grid-bg text-[#f3ede2]">
      <div>
        {/* Asymmetric Hero + Interactive Boarding Pass */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-16 md:pb-20 border-b border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Editorial Story & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#9a968e]">
                <span className="text-[#ff4d1c] font-semibold">Flight VX1998</span>
                <span>•</span>
                <span>06 Dec 2026</span>
                <span>•</span>
                <span>AB1 Auditorium 2, VIT Bhopal</span>
              </div>

              <h1
                aria-label="CipherX"
                className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#f3ede2] leading-[0.98]"
              >
                CIPHER<span className="text-[#ff4d1c]">X</span>
              </h1>

              <p className="text-lg sm:text-xl text-[#f3ede2]/90 font-medium leading-snug max-w-xl">
                The 12th Passenger — an interactive campus-wide mystery built by the UX Design Club.
              </p>

              <div className="border-l-2 border-[#ff4d1c] pl-4 sm:pl-5 py-1 space-y-3 text-sm sm:text-base text-[#b8b3aa] leading-relaxed max-w-xl">
                <p>
                  06 December 2026, Gate 12, Bhopal (BHO). Flight VX1998 is boarding twelve passengers
                  for a destination that appears on no departure board.
                </p>
                <p>
                  <span className="text-[#f3ede2] font-medium">
                    Eleven passengers find their seats. The twelfth never does.
                  </span>{' '}
                  Seat 12 belongs to <span className="text-[#f3ede2]">Elena Ross, 27</span>, a systems
                  analyst who flew in three days earlier and left behind six encrypted fragments across campus.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                <Link
                  to="/demo"
                  className="inline-flex items-center justify-center gap-2.5 bg-[#ff4d1c] hover:bg-[#e84214] text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors"
                >
                  <span>Launch Interactive Demo</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  to="/login/team"
                  className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 hover:bg-white/[0.04] text-[#f3ede2] font-medium px-5 py-3.5 rounded-lg text-sm transition-colors"
                >
                  Team Sign In
                </Link>
                <Link
                  to="/architecture"
                  className="inline-flex items-center justify-center sm:justify-start text-xs font-mono uppercase tracking-widest text-[#9a968e] hover:text-[#f3ede2] px-3 py-2 transition-colors"
                >
                  Case Study &amp; Architecture
                </Link>
              </div>

              {/* Event Quick Telemetry Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-mono text-[#f3ede2]">6</div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#9a968e]">
                    Campus Stops
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-mono text-[#f3ede2]">80m</div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#9a968e]">
                    Live Clock
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-mono text-[#ff4d1c]">100%</div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#9a968e]">
                    Event Uptime
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Tactile Cream Paper Boarding Pass #12 (Click/Tap to Flip) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <button
                type="button"
                onClick={() => setTicketFlipped((prev) => !prev)}
                aria-pressed={ticketFlipped}
                className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d1c] rounded-xl"
              >
                {!ticketFlipped ? (
                  <div className="cipherx-paper-card rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:-translate-y-0.5">
                    {/* Ticket Top Stub */}
                    <div className="bg-[#141517] text-[#f3ede2] px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff4d1c]" />
                        <span className="font-mono text-xs font-bold tracking-[0.18em] uppercase">
                          Boarding Pass • VX1998
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#9a968e]">SEAT 12</span>
                    </div>

                    {/* Main Printed Paper Body */}
                    <div className="p-5 sm:p-6 space-y-5 relative">
                      {/* Angled NO-SHOW Stamp */}
                      <div
                        aria-hidden="true"
                        className="absolute top-5 right-5 border-2 border-[#b91c1c] text-[#b91c1c] px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest uppercase -rotate-6 opacity-85"
                      >
                        NO-SHOW
                      </div>

                      <div className="flex items-baseline justify-between pr-20">
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#6a655e]">
                            Passenger Name
                          </div>
                          <div className="text-xl sm:text-2xl font-bold tracking-tight text-[#141517]">
                            ROSS / ELENA
                          </div>
                        </div>
                      </div>

                      {/* Route Row */}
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
                          <span className="font-mono text-xs text-[#ff4d1c] font-bold">✈</span>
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

                      {/* Gate / Date / Group */}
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

                      {/* Tear-line & Barcode */}
                      <div className="relative pt-4 border-t border-dashed border-[#141517]/25 flex items-center justify-between gap-4">
                        <div className="cipherx-ticket-notch -left-8 -top-2.5" />
                        <div className="cipherx-ticket-notch -right-8 -top-2.5" />

                        {/* Faux Barcode Bars */}
                        <div className="flex items-end gap-[2px] h-8" aria-hidden="true">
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
                          Tap pass to flip ↻
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="cipherx-paper-card rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#141517]/15 pb-3">
                      <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d1c]">
                        Back of Pass • Black-Box Note
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#6a655e]">
                        Tap to return ↻
                      </span>
                    </div>

                    <div className="font-mono text-xs sm:text-sm text-[#141517] space-y-3 leading-relaxed">
                      <p className="font-semibold">
                        &ldquo;If you find this pass at Gate 12, do not board.&rdquo;
                      </p>
                      <p className="text-[#3f3c37]">
                        Six fragments were split across the terminal before takeoff: a ledger in
                        the hall, a manifest in the canteen, bridge relays, a Morse beacon, a
                        stripped photograph, and the open-air telemetry log.
                      </p>
                      <p className="text-[#3f3c37]">
                        Assemble the 6-letter key from every station, then return to AB1
                        Auditorium 2 before the clock runs out.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-dashed border-[#141517]/20 flex items-center justify-between text-[11px] font-mono text-[#6a655e]">
                      <span>REF: VX1998-SEAT12</span>
                      <span className="text-[#141517] font-semibold">STATUS: UNRECOVERED</span>
                    </div>
                  </div>
                )}
              </button>
            </motion.div>
          </div>
        </section>

        {/* Departure Board: 6 Campus Stops */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d1c] mb-1">
                Flight Schedule
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3ede2]">
                Six Checkpoints Across Campus
              </h2>
            </div>
            <Link
              to="/demo"
              className="text-xs font-mono uppercase tracking-widest text-[#f3ede2] hover:text-[#ff4d1c] transition-colors"
            >
              Try all 6 stations in Live Demo →
            </Link>
          </div>

          <div className="cipherx-dossier-card rounded-xl overflow-hidden">
            <div className="hidden md:grid grid-cols-12 px-5 py-3 border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-[#9a968e]">
              <div className="col-span-1">Stop</div>
              <div className="col-span-2">Gate Code</div>
              <div className="col-span-4">Campus Location</div>
              <div className="col-span-3">Challenge Type</div>
              <div className="col-span-2 text-right">Status</div>
            </div>
            <div className="divide-y divide-white/10">
              {FLIGHT_STOPS.map((stop) => (
                <Link
                  key={stop.code}
                  to="/demo"
                  className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 px-5 py-3.5 hover:bg-white/[0.03] transition-colors items-center"
                >
                  <div className="md:col-span-1 font-mono text-xs text-[#9a968e]">{stop.code}</div>
                  <div className="md:col-span-2 font-mono text-sm font-bold text-[#f3ede2]">
                    {stop.gate}
                  </div>
                  <div className="md:col-span-4 text-sm text-[#f3ede2]/90">{stop.zone}</div>
                  <div className="md:col-span-3 text-xs sm:text-sm text-[#9a968e]">{stop.puzzle}</div>
                  <div className="md:col-span-2 md:text-right">
                    <span className="inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border border-white/15 text-[#f3ede2]/80">
                      {stop.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Three Platform Roles */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="mb-8">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9a968e] mb-1">
              Platform Access
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3ede2]">
              Built for Teams, Marshals, and Control
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="cipherx-dossier-card rounded-xl p-6 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-[#ff4d1c]">
                Participant / Team
              </div>
              <p className="text-sm text-[#b8b3aa] leading-relaxed">
                Scan station QR codes, decode interactive challenges, collect your 6-letter shard
                key, and unlock the Final Terminal at AB1 Auditorium 2.
              </p>
            </div>

            <div className="cipherx-dossier-card rounded-xl p-6 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-[#f3ede2]">
                Volunteer
              </div>
              <p className="text-sm text-[#b8b3aa] leading-relaxed">
                Verify physical station arrivals, issue manual check-ins when camera scans fail,
                and keep route groups flowing without bottlenecks.
              </p>
            </div>

            <div className="cipherx-dossier-card rounded-xl p-6 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-[#f3ede2]">
                Admin
              </div>
              <p className="text-sm text-[#b8b3aa] leading-relaxed">
                Provision teams on the spot, monitor the live 6×6 Latin-square leaderboard, and
                audit every solve timestamp from one control room.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

# CipherX: The 12th Passenger (Flight VX1998) — Post-Event Technical Summary

- **Organized By:** UX Design Club × SamVITya 2026, VIT Bhopal University
- **Event Date & Time:** 06 December 2026 · 3:45 PM – 6:10 PM IST
- **Venue:** AB1 Auditorium 2 (Base & Final Terminal) & 6 Campus Checkpoints
- **Prepared By:** Bhavya Bhardwaj, UX Club
- **Repository:** [github.com/bhavyabhardwaj001/cipherx-platform](https://github.com/bhavyabhardwaj001/cipherx-platform)

---

## 1. Technical Overview & How the Platform Worked

**CipherX: The 12th Passenger (Flight VX1998)** was a story-driven, campus-wide technical treasure hunt powered by a custom full-stack web platform designed, built, and deployed completely in-house by the **UX Design Club Technical Team**.

1. **Story & Onboarding:** Teams logged into their Flight VX1998 Investigation Dashboard using unique Team IDs (`CX-01`–`CX-17`) and secret PINs, starting an 80-minute investigation clock.
2. **Anti-Crowding Campus Rotation:** Teams were distributed evenly across **6 Route Groups (`A–F`)** using a **6×6 Latin-square schedule** across 6 campus stations (`Canteens`, `MPH`, `AB Front`, `Lab Complex`, `Open Audi`, `Arch Block`) so no station became overcrowded.
3. **QR Check-In & Interactive Tech Puzzles:** Next station identities stayed `ENCRYPTED` until teams physically reached the checkpoint and scanned the station's QR code (with a volunteer verification fallback). At each station, teams solved an interactive technical/logic puzzle (rotating cipher wheel, Python debugger, circuit breaker, bus-bay logic, forensic photo inspection, Morse audio player, binary seat matrix) plus an optional **Bonus Quiz** for extra points.
4. **Final Terminal (AB1 Auditorium 2):** After completing all **6/6 checkpoints**, teams returned to AB1 Auditorium 2, checked in at the Final Gate, and solved the multi-stage **Flight VX1998 Final Terminal** to crack the mystery.

---

## 2. Winning Criteria & Rules

1. **Primary Win Condition (Official Podium Rank):**
   - Teams must complete all **6 campus checkpoints** and solve the **Final Terminal** at AB1 Auditorium 2.
   - **1st, 2nd, and 3rd Place winners** are determined strictly by **earliest verified Final Terminal completion** (`finishRank` / solve timestamp).
2. **Points System & Tie-Breaker:**
   - Points are earned from the 6 checkpoint puzzles, optional Bonus Quizzes (`+20` to `+35` pts), and a Final Terminal completion bonus (`+250` 1st, `+220` 2nd, `+200` 3rd, `+170` 4th+), minus any deductions for hints, destination hints, or wrong attempts.
   - If two teams finish the Final Terminal simultaneously, **total accumulated score** acts as the tie-breaker.

---

## 3. In-House Platform Architecture

- **Built In-House:** Designed, coded, and deployed completely in-house by the UX Design Club Technical Team.
- **Frontend Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router (mobile-first investigative UI with `RotatingCipherWheel`, `PythonDebuggerPuzzle`, `AudioMorsePlayer`, `CircuitBreakerPuzzle`, `ForensicPhotoPuzzle`, `BusBayLogicPuzzle`, `BinarySeatMatrixPuzzle`, `GalleyReceiptPuzzle`, `BlueprintChainPuzzle`, `QRScannerModal`, and `FinalTerminalPanel`).
- **Backend & Database:** Node.js, Express 5, TypeScript, Zod input validation, MongoDB Atlas + Mongoose (`maxPoolSize: 50`), HTTP-only `express-session` persisted in MongoDB via `connect-mongo`.
- **Security & Fair-Play:** `bcryptjs` credential hashing, Helmet CSP, CSRF exact-origin checks, Campus Wi-Fi NAT rate limiting (`5,000 req/15m` global, `10/5m` login), and server-side `ENCRYPTED` station masking.
- **Deployment:** Single production Node.js container on Railway serving both the static Vite React build and `/api/v1` REST endpoints.

---

## 4. Technical & Operational Highlights (Verified Facts)

- **100% Uptime & Zero Crashes:** Handled all concurrent teams, volunteers, and admin operations continuously with zero downtime or database failures.
- **Pre-Event Stress Verification:** Load-tested at **40 teams / 160 concurrent users** before kickoff (`160/160` page loads, `480/480` static assets, `160/160` simultaneous logins, `213 MB` peak RAM).
- **Participation Funnel:** **16** active teams · **13** actively progressed · **8** completed all `6/6` checkpoints · **7** cracked the Final Terminal.
- **Event Records:**
  - Fastest 6-checkpoint run: `CX-12` **NOT FLAT** (`64m 20s`)
  - Fastest full event solve: `CX-12` **NOT FLAT** (`77m 11s`)
  - Highest total score: `CX-14` **BROSKIES** (`1175 pts`, `4` Bonus Quizzes)
- **Zero Emergency Decrypts Needed:** Every team that solved checkpoints did so legitimately without emergency overrides; `0` Final Terminal Hints were used.
- **Zero-Cost Event Hosting:** Operated within Railway Trial (`~$0.10–$0.15` estimated compute/egress) and MongoDB Atlas Free M0 tier (`$0`).

---

## 5. Official Winners List (Top 3 — Verified Rosters)

### 1st Place — `CX-12` · NOT FLAT (`#1` · `05:40:58 PM IST` · `77m 11s`)
- **6/6 Checkpoints:** `05:28:07 PM` (`64m 20s` — fastest run) | **Score:** `1140 pts` (`785` CP + `105` Bonus + `250` Final · `0` Penalties)
- **Members:** Akhil Kishor Dixit (`24BCY10142`, Lead), Anushka Chaudhary (`24BCY10208`), Shaurya Raghuvanshi (`24BEY10164`), Prashant Kundal (`24BCY10230`)

### 2nd Place — `CX-14` · BROSKIES (`#2` · `05:50:05 PM IST` · `86m 22s`)
- **6/6 Checkpoints:** `05:36:58 PM` (`73m 15s`) | **Score:** `1175 pts` (`820` CP + `135` Bonus + `220` Final · `0` Penalties — Highest Points)
- **Members:** Sali Manisha Mahendra (`26BCE11371`, Lead), Anshika Shukla (`26MIM10198`), Devesh Narkhede (`26BAI10325`), Harsh (`26BAI10893`)

### 3rd Place — `CX-11` · Germa 66 (`#3` · `05:56:39 PM IST` · `92m 51s`)
- **6/6 Checkpoints:** `05:41:10 PM` (`77m 22s`) | **Score:** `960 pts` (`725` CP + `35` Bonus + `200` Final · `0` Penalties)
- **Members:** Hardik Jain (`24BAI10355`, Lead), Aryawart Gupta (`24BCE11138`), Adi Midla (`24BCG10117`), Manav Tiwari (`24BAI10367`)

**4th–7th Final Terminal Solvers:** `#4` `CX-02` Chugalkhor (`06:02:51 PM` · `1075 pts`) · `#5` `CX-03` Cyber-Nova (`06:04:58 PM` · `1045 pts`) · `#6` `CX-10` Daredevils (`06:07:52 PM` · `1090 pts`) · `#7` `CX-08` ZeroTrace (`07:55:05 PM` · `1015 pts`)

---

## 6. Complete Event Leaderboard & Full Team Statistics

*(Excludes internal testing account. `CX-07 Broski` was disabled/merged into `CX-14 BROSKIES`.)*

### Table 6A — Official Standings, Progress & Completion Timeline

| Rank | ID | Team Name | Grp | Prog | Score | Start (IST) | 6/6 Done (Dur) | Final Check-In | Final Solved (IST) | Total Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **#1** | `CX-12` | **NOT FLAT** | F | 6/6 | **1140** | 04:23:46 pm | 05:28:07 pm (64m 20s) | 05:32:48 pm | **05:40:58 pm** | **77m 11s** |
| **#2** | `CX-14` | **BROSKIES** | B | 6/6 | **1175** | 04:23:42 pm | 05:36:58 pm (73m 15s) | 05:40:56 pm | **05:50:05 pm** | **86m 22s** |
| **#3** | `CX-11` | **Germa 66** | E | 6/6 | **960** | 04:23:48 pm | 05:41:10 pm (77m 22s) | 05:44:22 pm | **05:56:39 pm** | **92m 51s** |
| #4 | `CX-02` | Chugalkhor | B | 6/6 | 1075 | 04:24:16 pm | 05:51:48 pm (87m 31s) | 05:55:30 pm | 06:02:51 pm | 98m 35s |
| #5 | `CX-03` | Cyber-Nova | C | 6/6 | 1045 | 04:24:10 pm | 05:45:22 pm (81m 12s) | 05:50:47 pm | 06:04:58 pm | 100m 48s |
| #6 | `CX-10` | Daredevils | D | 6/6 | 1090 | 04:23:47 pm | 05:52:57 pm (89m 09s) | 05:55:55 pm | 06:07:52 pm | 104m 04s |
| #7 | `CX-08` | ZeroTrace | B | 6/6 | 1015 | 04:24:07 pm | 05:49:54 pm (85m 47s) | 05:54:58 pm | 07:55:05 pm | 210m 58s |
| #8 | `CX-17` | CODE BREAKERS | E | 6/6 | 910 | 04:26:26 pm | 06:01:59 pm (95m 32s) | 06:02:27 pm | — | — |
| #9 | `CX-05` | Crypto Knights | E | 4/6 | 580 | 04:24:10 pm | — | — | — | — |
| #10 | `CX-01` | Case Zero | A | 3/6 | 545 | 03:37:30 pm | — | — | — | — |
| #11 | `CX-13` | CJP | A | 3/6 | 445 | 04:23:41 pm | — | — | — | — |
| #12 | `CX-15` | HUNTERS | C | 2/6 | 180 | 04:23:45 pm | — | — | — | — |
| #13 | `CX-04` | The Shadow Seekers | D | 1/6 | 55 | 04:25:24 pm | — | — | — | — |
| #14 | `CX-16` | CLUE HUNTERS | D | 0/6 | 0 | 04:24:14 pm | — | — | — | — |
| — | `CX-06` | Tech Pirates | F | 0/6 | 0 | — | — | — | — | — |
| — | `CX-09` | Team | C | 0/6 | 0 | — | — | — | — | — |
| — | `CX-07` | Broski *(merged)* | A | 0/6 | 0 | — | — | — | — | — |

### Table 6B — Score Breakdown, Bonus Quizzes, Hints & Attempt Analytics

| ID | Team Name | Total Score | CP Pts | Bonus Pts | Final Pts | Penalty | Bonus Q | Hints | Dest Hints | Wrong Att | Emerg. Dec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CX-12` | **NOT FLAT** | **1140** | 785 | 105 | 250 | 0 | 3 | 0 | 0 | 1 | 0 |
| `CX-14` | **BROSKIES** | **1175** | 820 | 135 | 220 | 0 | 4 | 0 | 0 | 2 | 0 |
| `CX-11` | **Germa 66** | **960** | 725 | 35 | 200 | 0 | 1 | 0 | 0 | 7 | 0 |
| `CX-02` | Chugalkhor | 1075 | 805 | 100 | 170 | 0 | 3 | 0 | 0 | 3 | 0 |
| `CX-03` | Cyber-Nova | 1045 | 775 | 100 | 170 | 10 | 3 | 0 | 0 | 9 | 0 |
| `CX-10` | Daredevils | 1090 | 790 | 130 | 170 | 30 | 4 | 0 | 1 | 2 | 0 |
| `CX-08` | ZeroTrace | 1015 | 780 | 65 | 170 | 0 | 2 | 0 | 0 | 1 | 0 |
| `CX-17` | CODE BREAKERS | 910 | 805 | 105 | 0 | 0 | 3 | 0 | 0 | 2 | 0 |
| `CX-05` | Crypto Knights | 580 | 515 | 65 | 0 | 40 | 2 | 0 | 0 | 14 | 0 |
| `CX-01` | Case Zero | 545 | 450 | 95 | 0 | 0 | 3 | 0 | 0 | 1 | 0 |
| `CX-13` | CJP | 445 | 385 | 60 | 0 | 50 | 2 | 1 | 0 | 4 | 0 |
| `CX-15` | HUNTERS | 180 | 180 | 0 | 0 | 20 | 0 | 0 | 0 | 10 | 0 |
| `CX-04` | The Shadow Seekers | 55 | 55 | 0 | 0 | 45 | 0 | 0 | 1 | 6 | 0 |
| `CX-16` | CLUE HUNTERS | 0 | 0 | 0 | 0 | 30 | 0 | 0 | 1 | 0 | 0 |
| `CX-06` | Tech Pirates | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `CX-09` | Team | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `CX-07` | Broski *(merged)* | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

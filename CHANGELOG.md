# Changelog

All notable changes to the CipherX platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.5.0] - 2026-11-28

### Added
- **Flight 12X Aviation Cyber Glow-Up & In-Flight Telemetry:**
  - Implemented the official *CipherX: The 12th Passenger* mystery narrative across the participant interface.
  - Added live "Countdown to Touchdown" aviation timer ticking down to 05:45 PM.
  - Added the **12th Passenger Decryption Shards HUD** (`SIDDHARTH RAO`), dynamically revealing letter shards as stations are cleared.
  - Styled campus stations as aircraft cabin zones (Forward Galley, Avionics Bay, Cargo Bay, Gate 12).
- **In-App Mobile Camera QR Scanner (`QRScannerModal`):**
  - Integrated `html5-qrcode` with rear camera preference (`facingMode: "environment"`).
  - Aviation targeting reticle, crosshair brackets, and animated green laser scan sweep.
  - Full manual fallback code input for camera-restricted environments.
  - Backend station check-in verification endpoint `POST /api/v1/team/checkpoints/:id/checkin`.
- **Interactive Mini-Game Puzzle Gadgets:**
  - **`AudioMorsePlayer`:** Synthesizes authentic 750Hz sine-wave Morse beeps with Web Audio API, animated frequency wave visualizer, speed controls, and reference alphabet chart.
  - **`RotatingCipherWheel`:** Interactive dual-concentric rotary dial with touch/mouse rotation, live letter mapping, and instant decryption scratchpad.
  - **`CircuitBreakerPuzzle`:** 12-second blackout electrical console with 5 interactive toggle switches, power load balancing to 120V, and automatic code reveal.
- **Backend Model & Validation Extensions:**
  - Extended `Checkpoint` model with `zoneName`, `qrToken`, and `nameShardLetters`.
  - Extended `TeamProgress` with `isStationCheckedIn` and `checkedInAt`.
  - Added station QR verification logic supporting checkpoint codes, QR tokens, and flight zone IDs.
- **Automated Verification:**
  - Added check-in validation and rejection integration tests to `server/test/gameplay.test.ts`.
  - Updated client component tests in `client/test/TeamDashboard.test.tsx` (all 77 fullstack tests passing).

## [0.4.0] - 2026-11-23

### Added
- **Answer Evaluation & Submission Engine:**
  - Implemented `POST /api/v1/team/checkpoints/:id/submit` with normalized case-insensitive & trimmed answer checking.
  - Automatically awards net points (`points - penaltyPointsIncurred`) upon correct solve.
  - Automatically advances team progression: marks current checkpoint completed and unlocks next published station in sequence.
  - Increments Team total score upon solve and marks event completion when final station is solved.
  - Comprehensive protection: rejects submissions to locked stations with `403 CHECKPOINT_LOCKED` and duplicate submissions with `400 ALREADY_COMPLETED`.
- **Tactical Hint & Penalty System:**
  - Implemented `POST /api/v1/team/checkpoints/:id/hint` with penalty point deductions recorded on `TeamProgress`.
  - Strict clue concealment: hint clues are withheld from `GET /api/v1/team/checkpoints/:id` until unlocked.
  - Idempotent hint requests: repeat requests return the clue without re-penalizing.
- **Interactive Participant Dashboard UI (`TeamDashboardPage`):**
  - Live Team Score badge in header.
  - Interactive multiple-choice option selector (radio cards with letters A, B, C, D).
  - Code/text input submission with Enter key support and loading states.
  - Real-time inline feedback banners (green success with points gained, red error).
  - Tactical hint drawer with penalty warnings and one-click unlock.
  - Celebratory victory banner when all stations are cleared ("Mission Accomplished!").
- **Automated Gameplay Test Suite:**
  - Added `server/test/gameplay.test.ts` with 12 end-to-end tests covering answer evaluation, hints, penalty calculations, score increments, and anti-cheat constraints.
  - Updated client component tests in `client/test/TeamDashboard.test.tsx` verifying interactive answer submission and hint flows.

## [0.3.0] - 2026-11-12

### Added
- **Checkpoint Data Model (`Checkpoint`):** Implemented schema supporting codes (`CP-01`), title, order index, point values, location clues, type (`puzzle` | `physical_task`), and publication status (`draft` | `published` | `archived`).
- **Puzzle Data Model (`Puzzle`):** Created schema attaching challenges to checkpoints with markdown prompts, puzzle types (`text_input`, `multiple_choice`, `volunteer_verified`), hints with penalty deductions, and solution protection.
- **Team Progress Data Model (`TeamProgress`):** Created compound-indexed progress tracker (`teamId`, `checkpointId`) storing station statuses (`locked`, `unlocked`, `completed`, `skipped`), timestamps, and hint unlocks.
- **Admin Checkpoint APIs:** Added full CRUD routes under `/api/v1/admin/checkpoints` and `/api/v1/admin/checkpoints/:id/puzzles` protected by `requireAuth` and `requireAdmin`.
- **Team Progression Engine:** Implemented `/api/v1/team/checkpoints` and `/api/v1/team/checkpoints/:id` with automatic progression initialization (unlocks starting station, locks future stations).
- **Participant Mission Control UI:** Upgraded `TeamDashboardPage` with route progress percentage, current active objective briefing card, and station roadmap.
- **Admin Checkpoint Console:** Added "Checkpoints & Puzzles" tab to `AdminDashboardPage` for creating stations, toggling publication status, and attaching puzzles.
- **Automated Checkpoint Test Suite:** Added 12 comprehensive integration tests in `server/test/checkpoint.test.ts` and component test in `client/test/TeamDashboard.test.tsx`.

### Security
- **Strict Solution Masking:** `acceptedAnswers` in `Puzzle` model configured with `select: false` and unconditionally stripped in JSON serialization so solutions are never exposed to participants.
- **Station Access Guard:** Rejects participant attempts to view locked future stations with `403 CHECKPOINT_LOCKED`.

---

## [0.2.0] - 2026-11-12

### Added
- **MongoDB Atlas Integration:** Configured Mongoose connection module with automatic reconnection, graceful disconnect hooks, and readiness endpoint (`GET /api/v1/health/ready`).
- **Session Authentication:** Implemented server-side sessions with `connect-mongo` storing sessions in MongoDB Atlas with a 12-hour TTL and HTTP-only cookie (`cipherx.sid`).
- **Team Model (`Team`):** Unique normalized team codes, bcrypt PIN hashing, and sanitized responses.
- **Staff User Model (`StaffUser`):** Unique usernames, optional emails, bcrypt password hashing, and role distinctions (`volunteer` | `admin`).
- **Authentication Endpoints:**
  - `POST /api/v1/auth/team/login`: Team code and PIN authentication with session regeneration.
  - `POST /api/v1/auth/staff/login`: Staff username/email and password authentication.
  - `POST /api/v1/auth/logout`: Server-side session destruction and cookie clearing.
  - `GET /api/v1/auth/me`: Current session identity endpoint.
- **Role-Based Authorization Middleware:** Backend guards for `requireAuth`, `requireTeam`, `requireVolunteer`, and `requireAdmin`.
- **Admin Account Management:**
  - Full CRUD and status toggles for Teams (`/api/v1/admin/teams`).
  - Full CRUD and status toggles for Staff (`/api/v1/admin/staff`).
- **Admin Bootstrap CLI:** Interactive CLI script (`npm run bootstrap:admin`) with masked password entry and one-time initial administrator provisioning.
- **Admin Password Reset Tool:** Added recovery CLI (`npm run reset:admin`) with interactive confirmation.
- **Frontend Authentication & Dashboards:**
  - `AuthProvider` context and `ProtectedRoute` wrapper.
  - `TeamLoginPage` (`/login/team`) and `StaffLoginPage` (`/login/staff`).
  - `TeamDashboardPage` (`/team/dashboard`), `VolunteerDashboardPage` (`/volunteer/dashboard`), and `AdminDashboardPage` (`/admin/dashboard`).
  - Navbar updates with user badges, dashboard shortcuts, and logout action.

### Security
- **CSRF Origin Validation:** Added `validateOrigin` middleware verifying `Origin` and `Referer` headers on all state-changing HTTP requests against allowed development/production hosts (`403 CSRF_BLOCKED`).
- **Campus Wi-Fi Friendly Rate Limiting:** Installed `express-rate-limit` with global IP limits (1000/15m) and composite `${clientIp}:${accountId}` login limits (10/5m).
- **Live Session Revocation:** `requireAuth` validates live database status on each request; disabling an account immediately destroys its session (`403 ACCOUNT_DISABLED`).
- **Admin Self-Lockout Prevention:** Guard preventing disabling or demoting the last active administrator (`400 LAST_ADMIN_PROTECTED`).

---

## [0.1.0] - 2026-11-11

### Added
- **Monorepo Architecture:** Initialized npm workspaces for `client` (React 19 + Vite + Tailwind CSS v4) and `server` (Express 5 + TypeScript).
- **Development Proxy:** Configured Vite dev server to proxy `/api/*` requests to Express on port 5000.
- **Single-Origin Production Server:** Express configured to serve compiled client SPA assets from `client/dist` while isolating REST API routes under `/api/v1`.
- **JSON 404 Route Isolation:** Express configured to return structured JSON errors for unmatched API paths instead of falling back to the HTML SPA index.
- **Security Headers:** Integrated Helmet for Content Security Policy, frame options, and HSTS headers.
- **System Health Endpoints:** Added `GET /api/v1/health` reporting process uptime, environment, and system status.
- **Automated Testing Setup:** Configured Vitest, Supertest, and React Testing Library across client and server workspaces.

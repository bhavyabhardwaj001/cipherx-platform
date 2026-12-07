# CipherX Platform — Flight VX1998

<p align="center">
  <strong>Full-stack, in-house web platform built by the UX Design Club Technical Team (VIT Bhopal) for <em>CipherX: The 12th Passenger</em> — SamVITya 2026.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node Version" />
  <img src="https://img.shields.io/badge/React-19.0.0-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Express-5.0.1-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
</p>

---

## Overview

**CipherX** is a story-driven, campus-wide technical treasure hunt platform engineered for live competitive events. It was designed, developed, stress-tested, and operated in-house by the **UX Design Club Technical Team** for **CipherX: The 12th Passenger (Flight VX1998)** on **06 December 2026** at VIT Bhopal University.

> **Event Technical Summary & Results:** Read the full post-event technical report, architecture highlights, verified winners, and complete 17-team statistics in **[docs/EVENT_TECHNICAL_SUMMARY.md](docs/EVENT_TECHNICAL_SUMMARY.md)**.

### Key Features

- **Unified Monorepo Architecture:** Single npm-workspaces repository (`client/` + `server/`) compiled into one Node.js production server serving both the React SPA and `/api/v1` REST API from the same origin.
- **Three Role-Based Portals:**
  - **Participant / Team Portal (`/dashboard`):** Mission briefing, 80-minute investigation timer, 6-station Latin-square roadmap (`ENCRYPTED` until QR check-in), interactive puzzle gadgets, optional Bonus Quizzes, and the multi-stage **VX1998 Final Terminal**.
  - **Volunteer Portal (`/volunteer`):** Physical checkpoint check-in override and station verification tools.
  - **Administrator Console (`/admin`):** Real-time team provisioning, staff management, checkpoint/puzzle controls, live leaderboard, and printable QR poster generator.
- **Interactive In-Browser Puzzle Modules:**
  - `RotatingCipherWheel`, `AudioMorsePlayer` (Web Audio API 750Hz synthesizer), `CircuitBreakerPuzzle`, `PythonDebuggerPuzzle`, `CodeDebuggerPuzzle`, `ForensicPhotoPuzzle`, `BusBayLogicPuzzle`, `BinarySeatMatrixPuzzle`, `BinaryCaesarPuzzle`, `GalleyReceiptPuzzle`, `BlueprintChainPuzzle`, and `QRScannerModal` (`html5-qrcode`).
- **Anti-Crowding 6×6 Latin-Square Routing:** Distributes teams across Route Groups `A–F` so all 6 campus stations (`Canteens`, `MPH`, `AB Front`, `Lab Complex`, `Open Audi`, `Arch Block`) remain balanced.
- **Security & Fair-Play:** `bcryptjs` credential hashing, `express-session` + `connect-mongo` HTTP-only cookies, Helmet CSP, CSRF exact-origin checks, campus Wi-Fi NAT-friendly rate limiting (`5,000 req/15m` global, `10/5m` per IP+account on login), and server-authoritative scoring/timestamps.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 19 + Vite + Tailwind v4)"]
        SPA["React SPA (Mobile-First Dossier UI)"]
        Puzzles["Interactive Puzzle Gadgets & QR Scanner"]
        SPA --> Puzzles
    end

    subgraph Server ["Server Layer (Express 5 + TypeScript)"]
        Sec["Helmet, CSRF Origin Check & Rate Limiters"]
        RBAC["Session Auth & RBAC (Team / Volunteer / Admin)"]
        API["REST API (/api/v1/*)"]
        Sec --> RBAC --> API
    end

    subgraph Storage ["MongoDB Atlas (Mongoose)"]
        Sessions["Sessions (connect-mongo)"]
        Models["Teams, StaffUsers, Checkpoints, Puzzles, TeamProgress"]
    end

    SPA -->|Same-Origin HTTPS| Sec
    RBAC <-->|Validate Cookie| Sessions
    API <-->|Mongoose Queries| Models
```

---

## Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0`
- **MongoDB Atlas** (or local MongoDB) connection string

### 2. Clone & Install
```bash
git clone https://github.com/bhavyabhardwaj001/cipherx-platform.git
cd cipherx-platform
npm install
```

### 3. Configure Environment Variables
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your MongoDB URI and a random `SESSION_SECRET` (at least 32 characters):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cipherx?retryWrites=true&w=majority
SESSION_SECRET=your_super_secret_session_key_min_32_chars
SESSION_TTL_HOURS=12
```

### 4. Bootstrap Admin & Seed Demo Data (Optional for Local Testing)
```bash
npm run bootstrap:admin
npm run seed:flight12x --workspace=server
```

### 5. Run Development Servers
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend Health:** `http://localhost:5000/api/v1/health`

---

## Repository Structure

```text
cipherx-platform/
├── client/                         # React 19 + Vite + Tailwind v4 Frontend
│   ├── src/
│   │   ├── components/             # Navbar, Footer, QRScannerModal, FinalTerminalPanel
│   │   │   ├── admin/              # AdminLeaderboardTab, AdminQRPostersTab
│   │   │   └── puzzles/            # Interactive puzzle modules (Morse, CipherWheel, etc.)
│   │   ├── context/                # AuthContext
│   │   ├── layouts/                # RootLayout
│   │   ├── pages/                  # Landing, Auth, Participant, Volunteer, Admin pages
│   │   ├── routes/                 # ProtectedRoute & React Router config
│   │   └── types/                  # TypeScript domain types
│   └── test/                       # Frontend unit & UI tests (Vitest + RTL)
├── server/                         # Express 5 + TypeScript Backend
│   ├── src/
│   │   ├── config/                 # Zod env validation
│   │   ├── controllers/            # Auth, Admin, TeamProgress, VX1998Final, Health
│   │   ├── database/               # Mongoose connection lifecycle
│   │   ├── middleware/             # Auth guards, Helmet, CSRF, Rate Limiters
│   │   ├── models/                 # Team, StaffUser, Checkpoint, Puzzle, TeamProgress
│   │   ├── routes/                 # /api/v1/* routers
│   │   ├── scripts/                # seedAdmin, resetAdmin, seedFlight12X
│   │   ├── validators/             # Zod request schemas
│   │   ├── app.ts                  # Express app factory
│   │   └── index.ts                # Production entrypoint & graceful shutdown
│   └── test/                       # Integration & security tests (Vitest + Supertest)
├── docs/
│   ├── EVENT_TECHNICAL_SUMMARY.md  # Full post-event technical report & team statistics
│   ├── ARCHITECTURE.md             # System architecture & security threat model
│   ├── API.md                      # REST API documentation
│   └── BASE_SPEC.md                # Foundational platform specification
├── CHANGELOG.md
├── CONTRIBUTING.md
├── package.json
└── railway.json
```

---

## Command Reference

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Vite (`:5173`) and Express (`:5000`) concurrently |
| `npm run check` | Runs TypeScript checks (`tsc --noEmit`) across `client` and `server` |
| `npm test` | Runs Vitest test suites across both workspaces |
| `npm run build` | Builds `client/dist` and compiles `server/dist` |
| `npm run start` | Starts the compiled single-process production server |
| `npm run bootstrap:admin` | Provisions the initial administrator account |
| `npm run reset:admin` | Resets an administrator password via CLI |

---

## Documentation

- **[docs/EVENT_TECHNICAL_SUMMARY.md](docs/EVENT_TECHNICAL_SUMMARY.md)** — Post-event technical summary, stress-test benchmarks, winners, and full 17-team statistics.
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Architectural design, sequence diagrams, and security threat model.
- **[docs/API.md](docs/API.md)** — REST API reference.
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — Contributor workflow and setup guide.

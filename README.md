# CipherX Platform

<p align="center">
  <strong>A high-performance, theme-independent web platform for campus puzzle hunts, scavenger challenges, and competitive cipher events.</strong>
</p> 

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node Version" />
  <img src="https://img.shields.io/badge/React-19.0.0-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Express-5.0.1-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Tests-62%20Passing-brightgreen?style=flat-square&logo=vitest&logoColor=white" alt="Tests 62 Passing" />
</p>

---

## Overview

CipherX is a modern, responsive web application engineered to run campus-wide scavenger hunts and puzzle competitions. 

The platform is built from the ground up to be **strictly theme-independent**: no storylines, station names, puzzle prompts, or clues are hardcoded into the codebase. Organizers can configure dynamic challenges—ranging from cryptography ciphers and riddles to physical campus tasks—all managed dynamically through MongoDB and an intuitive administrator console.

### Core Highlights

- **Unified Monorepo Architecture:** Single repository using npm workspaces (`client/` and `server/`), compiling into a single Node.js production service where Express serves the React SPA and handles the `/api/v1` REST API on the exact same domain.
- **Three Dedicated Portals:**
  - **Participant/Team Portal:** Mission control dashboard, real-time route progress bar, station briefings, and puzzle challenges.
  - **Volunteer Portal:** Station assignment views and submission verification queues.
  - **Administrator Console:** Central control room to manage teams, staff users, checkpoint stations, and puzzle challenges.
- **Zero-Trust Security & Solution Secrecy:** Puzzle solutions are stripped at the database serialization layer and never transmitted over the wire to participants. Includes strict Origin/Referer CSRF protection, bcrypt credential hashing, and campus Wi-Fi-friendly rate limiting.
- **Session-Based Authentication:** Powered by `express-session` with MongoDB Atlas persistence (`connect-mongo`). No JWT vulnerabilities or localStorage token leakage.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 19 + Tailwind v4)"]
        SPA["React SPA (Vite Dev / Static Dist)"]
        AuthContext["Auth Context & Protected Routes"]
        SPA --> AuthContext
    end

    subgraph Server ["Server Layer (Express 5 + TypeScript)"]
        Proxy["Dev Proxy (Port 5173 -> 5000)"]
        SecMiddleware["Helmet, CSRF & Rate Limiters"]
        AuthMiddleware["RBAC Middleware (Team / Vol / Admin)"]
        API["REST API Router (/api/v1/*)"]
        
        Proxy --> SecMiddleware
        SecMiddleware --> AuthMiddleware
        AuthMiddleware --> API
    end

    subgraph Storage ["Persistent Storage (MongoDB Atlas)"]
        MongoStore["Sessions Collection (TTL: 12h)"]
        DB_Users["Teams & Staff Users"]
        DB_Game["Checkpoints, Puzzles & TeamProgress"]
    end

    SPA -->|Browser Requests| SecMiddleware
    AuthMiddleware <-->|Validate Session Cookie| MongoStore
    API <-->|Mongoose Queries| DB_Users
    API <-->|Mongoose Queries| DB_Game
```

> [!NOTE]
> For an in-depth breakdown of design decisions, sequence diagrams, and schema definitions, explore the [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) guide.

---

## Quick Start (60 Seconds)

### 1. Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0`
- **MongoDB Atlas** connection string with read/write access to the `cipherx` database.

### 2. Clone & Install

```bash
git clone https://github.com/bhavyabhardwaj001/cipherx-platform.git
cd cipherx-platform
npm install
```

### 3. Configure Environment Variables

Create your local environment configuration from the sanitized templates:

```bash
# Server configuration
cp server/.env.example server/.env

# Client configuration
cp client/.env.example client/.env
```

Open `server/.env` and supply your database connection string and session secret:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cipherx?retryWrites=true&w=majority
SESSION_SECRET=your_super_secret_session_key_min_32_chars
SESSION_TTL_HOURS=12
```

### 4. Launch Development Servers

Start both the backend API and frontend Vite server concurrently with a single command:

```bash
npm run dev
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Backend Health Check:** [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

---

## Default Local Credentials

For immediate local testing, you can sign in with the following pre-configured test accounts:

| Portal | URL | Identifier / Code | Secret / Password | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Console** | `/login/staff` | `admin` | `Admin123!` | Administrator |
| **Team Portal** | `/login/team` | `CYBER-01` | `112233` | Participant Team |

> [!TIP]
> If you need to recover or set a new administrator password at any time, run:
> ```bash
> npm run reset:admin
> ```

---

## Repository Structure

```text
cipherx-platform/
├── client/                         # React 19 Frontend Workspace
│   ├── src/
│   │   ├── components/             # Reusable UI components (Navbar, Footer)
│   │   ├── context/                # Authentication context & session state
│   │   ├── layouts/                # RootLayout and responsive containers
│   │   ├── pages/
│   │   │   ├── admin/              # Admin Console (Teams, Staff, Checkpoints)
│   │   │   ├── auth/               # Team & Staff sign-in pages
│   │   │   ├── participant/        # Team Mission Control & route roadmap
│   │   │   └── volunteer/          # Volunteer station dashboard
│   │   ├── routes/                 # ProtectedRoute & React Router 7 config
│   │   ├── types/                  # TypeScript domain models (auth, gameplay)
│   │   └── utils/                  # Frontend formatting & utility helpers
│   └── test/                       # Component & UI flow tests (Vitest + RTL)
├── server/                         # Express 5 Backend Workspace
│   ├── src/
│   │   ├── config/                 # Zod environment variable validation
│   │   ├── controllers/            # Route controllers (auth, admin, checkpoints)
│   │   ├── database/               # MongoDB Atlas Mongoose connection lifecycle
│   │   ├── middleware/             # Auth guards, Helmet, CSRF, and rate limiting
│   │   ├── models/                 # Mongoose schemas (Team, Staff, Checkpoint, etc.)
│   │   ├── routes/                 # Express REST endpoints (/api/v1/*)
│   │   ├── scripts/                # Bootstrap and recovery CLI scripts
│   │   ├── validators/             # Zod input validation schemas
│   │   ├── app.ts                  # Express application factory & middleware stack
│   │   └── index.ts                # Process entry point & graceful shutdown
│   └── test/                       # Integration & API tests (Vitest + Supertest)
├── docs/
│   ├── API.md                      # Exhaustive REST API specification
│   ├── ARCHITECTURE.md             # In-depth architectural & handover guide
│   └── BASE_SPEC.md                # Approved foundational product specification
├── CHANGELOG.md                    # Release history & milestone log
├── CONTRIBUTING.md                 # Contributor guide, branching & PR workflow
├── package.json                    # Root npm workspace configuration
└── README.md
```

---

## Command Reference

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Vite (`:5173`) and Express (`:5000`) concurrently with live reload |
| `npm run dev:client` | Starts Vite frontend development server only |
| `npm run dev:server` | Starts Express backend API server only (`tsx watch`) |
| `npm run check` | Runs TypeScript compilation verification (`tsc --noEmit`) across both workspaces |
| `npm test` | Runs all 62 automated tests across client and server test suites |
| `npm run test:server` | Runs backend API, auth, RBAC, and security integration tests |
| `npm run test:client` | Runs frontend rendering, navigation, and auth flow tests |
| `npm run build` | Compiles client into static assets and server into production JavaScript |
| `npm run start` | Runs the compiled single-process production application |
| `npm run bootstrap:admin` | Provisions the initial administrator account (strictly one-time) |
| `npm run reset:admin` | Resets or recovers an administrator password interactively |

---

## Documentation Links

- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Architectural design, security threat model, RBAC matrix, and Milestone 4 engineering roadmap.
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — Developer onboarding, local environment guidelines, branching rules, and PR workflow.
- **[docs/API.md](docs/API.md)** — Comprehensive REST API documentation including request/response examples and status codes.
- **[CHANGELOG.md](CHANGELOG.md)** — Semantic version history and completed milestone records.

---

## License

This project is private and maintained for campus competitive events.

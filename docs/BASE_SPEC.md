# CipherX Platform — Base Specification

**Status:** Approved baseline  
**Purpose:** Define the initial web-platform foundation. This document is the source of truth for the first implementation milestones.  
**Scope boundary:** The separate registration/ticketing/QR gate-entry application is not part of this repository.

## 1. Product goal

Build one responsive web application for the CipherX campus event. It will eventually support three role-based experiences:

1. **Participant/team:** sign in, access checkpoints, solve puzzles, submit answers and follow progress.
2. **Volunteer:** sign in, work at assigned checkpoints, review submissions and verify physical tasks.
3. **Admin:** manage teams, staff, checkpoints, event settings and results.

The initial base delivers the application foundation, authentication, role protection, basic dashboards and account management. The puzzle/game workflow is added in later milestones.

The platform must remain **theme-independent**. Story, checkpoint names, puzzle text, hints, rewards, assets and visual theme must be configurable data, not hardcoded assumptions.

## 2. Approved technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite + TypeScript | Browser application |
| Styling | Tailwind CSS v4 | Responsive styling |
| Routing | React Router | Client-side navigation and protected page shells |
| Backend | Node.js + Express 5 + TypeScript | REST API and server-side business logic |
| Database | MongoDB Atlas | Persistent application data |
| ODM | Mongoose | Schemas, validation, queries and indexes |
| Authentication | `express-session` + `connect-mongo` | Server-side sessions stored in MongoDB |
| Validation | Zod | Request and environment validation |
| Password/PIN hashing | `bcryptjs` | Hash credentials; never store plaintext |
| Security | Helmet, rate limiting, CSRF protection | HTTP and request protections |
| Testing | Vitest + Supertest + React Testing Library | Unit, API and component tests |
| Version control | Git + private GitHub repository | Source history and collaboration |

Use compatible, maintained package versions at implementation time. Do not introduce extra infrastructure or packages without a concrete requirement.

## 3. Application architecture

Use **one repository** with two npm workspaces (`client` and `server`) and **one deployable Node.js application**.

### Development

- Vite serves the frontend during development (typically `http://localhost:5173`).
- Express serves the API during development (typically `http://localhost:5000`).
- Vite proxies `/api` requests to Express, so browser requests use relative `/api/...` paths.
- MongoDB Atlas is the development database. No Docker, WSL or locally installed MongoDB server is required.

### Production

- Build the React application into static assets.
- Express serves the built frontend and the `/api/*` routes from the same origin/domain.
- Express connects to MongoDB Atlas.
- Select a Node.js hosting provider later; the deployment must support a persistent Node.js process and environment variables.

### Request flow

```mermaid
flowchart TD
  Browser[React browser application] -->|same-origin /api requests| Express[Express application]
  Express --> Session[MongoDB-backed session store]
  Express --> Models[Mongoose models and services]
  Models --> Atlas[(MongoDB Atlas)]
  Express -->|production: serves built assets| Browser
```

The browser handles presentation and navigation only. All authentication, authorization, validation, game rules, scoring and data access must be enforced by the backend.

## 4. User roles

### Participant/team

- One shared account per team for the initial event version.
- Sign in using Team ID and PIN.
- View its own team profile and account status.
- Access only participant pages and its own data.

### Volunteer

- Sign in using username/email and password.
- Access the volunteer area.
- Future checkpoint assignment and submission-review permissions are added with checkpoint functionality.

### Admin

- Sign in using username/email and password.
- Access the admin area.
- Create, list, update and disable/reactivate teams.
- Create, list, update and disable/reactivate staff accounts.
- Manage event functionality added in later milestones.

There is no public signup. Admins create team and staff accounts. The first admin is provisioned through a secure one-time setup command; no predictable default credentials are allowed.

## 5. Authentication and session policy

Use server-side sessions, not JWTs, for the initial platform.

1. Verify credentials on the server.
2. Regenerate the session on successful login to prevent session fixation.
3. Store the session in MongoDB through `connect-mongo`.
4. Send only an opaque session ID in the browser cookie. Never return a session secret or authentication token in JSON.
5. Use an HTTP-only, host-only cookie with `Path=/`, `SameSite=Lax`, and `Secure` in production. Do not set a `Domain` attribute.
6. Use `Secure=false` only for local HTTP development.
7. Use a configurable session lifetime, initially 12 hours, and destroy the session on logout.
8. Protect state-changing requests with CSRF protection and exact-origin validation. SameSite cookies and CORS are additional protections, not substitutes for CSRF validation.
9. Configure credentialed requests and same-origin production hosting. Do not use `localStorage` or `sessionStorage` for authentication credentials.
10. Hash team PINs and staff passwords using bcryptjs. Never log or return plaintext credentials or password hashes.

### Login abuse controls

- Use a generous configurable per-IP request limit suitable for a shared campus NAT.
- Apply failed-login throttling using a normalized account identifier and client IP, with progressive delays/cooldowns rather than permanent account lockout.
- Monitor repeated failures across IPs and record suspicious activity without allowing an unauthenticated attacker to permanently disable a legitimate account.
- Trust proxy headers only according to the actual hosting proxy topology. Never blindly trust arbitrary `X-Forwarded-For` values.
- Initial deployment is one API process. If multiple API instances are introduced, move rate-limit state to a shared store; do not assume in-memory counters are shared.

## 6. Initial database scope

Create only the collections needed for the base:

### `teams`

Minimum fields:

- `_id`
- `teamCode` (normalized and unique)
- `teamName`
- `pinHash`
- `status` (`active` or `disabled`)
- `createdAt`, `updatedAt`
- `createdBy` (admin reference where applicable)

### `staffUsers`

Minimum fields:

- `_id`
- `username` (normalized and unique)
- `email` (optional; if present, normalized and uniquely indexed with an appropriate partial index)
- `passwordHash`
- `role` (`volunteer` or `admin`)
- `status` (`active` or `disabled`)
- `createdAt`, `updatedAt`
- `createdBy` (admin reference where applicable)

### `sessions`

Managed by `connect-mongo`. Do not create a second custom session model unless a documented requirement emerges.

Future collections such as `checkpoints`, `teamProgress`, `submissions`, `auditLogs` and `eventSettings` are added when their corresponding features are implemented.

## 7. Initial pages

### Public/authentication

- `/login/team`
- `/login/staff`
- `/unauthorized`
- not-found page

### Participant

- `/team/dashboard`: team name, Team ID, account status and a placeholder for future progress.

### Volunteer

- `/volunteer/dashboard`: staff profile, role and placeholder for future checkpoint assignments.

### Admin

- `/admin/dashboard`: basic counts and links to account management.
- `/admin/teams`: list, create, update, disable/reactivate teams.
- `/admin/staff`: list, create, update, disable/reactivate staff accounts.

Protected routes improve navigation and user experience, but backend authorization is authoritative.

## 8. Initial API surface

All API routes use `/api/v1`.

### System

- `GET /api/v1/health` — process health; does not falsely imply every dependency is healthy.

### Authentication

- `POST /api/v1/auth/team/login`
- `POST /api/v1/auth/staff/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Admin: teams

- `GET /api/v1/admin/teams`
- `POST /api/v1/admin/teams`
- `PATCH /api/v1/admin/teams/:id`

### Admin: staff

- `GET /api/v1/admin/staff`
- `POST /api/v1/admin/staff`
- `PATCH /api/v1/admin/staff/:id`

Use consistent JSON response and error formats. Validate every request with Zod. Never return credential hashes.

## 9. Initial project structure

```text
cipherx-platform/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       │   ├── auth/
│       │   ├── participant/
│       │   ├── volunteer/
│       │   └── admin/
│       ├── layouts/
│       ├── routes/
│       ├── services/
│       ├── hooks/
│       ├── types/
│       └── utils/
├── server/
│   └── src/
│       ├── config/
│       ├── database/
│       ├── models/
│       ├── controllers/
│       ├── routes/
│       ├── services/
│       ├── middleware/
│       ├── validators/
│       └── utils/
├── docs/
│   ├── BASE_SPEC.md
│   └── IMPLEMENTATION_STATUS.md
├── AGENTS.md
├── .gitignore
├── package.json
└── README.md
```

Add folders only when a feature needs them; avoid empty abstractions and unnecessary boilerplate.

## 10. Definition of done for the base

The base is complete when:

- Frontend and backend run together in development.
- Express serves the production React build from the same origin.
- MongoDB Atlas connection works and data persists.
- The first admin can be securely provisioned.
- Admin can create and disable/reactivate teams and staff accounts.
- Teams can sign in with Team ID and PIN.
- Volunteers/admins can sign in with staff credentials.
- Sessions survive page refresh and are destroyed on logout/expiry.
- Each role reaches the correct protected interface.
- Backend blocks unauthorized role access and cross-team data access.
- Input validation, credential hashing, CSRF protection and login throttling are implemented.
- Tests cover authentication, sessions, role permissions and account management.
- Type checks and production builds pass.

## 11. Explicit non-goals for this base

Do not implement these in the initial base:

- Registration, ticketing or gate-entry QR verification.
- Checkpoint creation or QR scanning.
- Puzzle authoring, puzzle rendering or answer grading.
- Volunteer submission queues or physical verification workflows.
- Evidence Locker, hints, penalties or leaderboard.
- Final challenge.
- GPS tracking, device restrictions or kiosk mode.
- WebSockets, Redis, microservices, Kubernetes or background workers without a demonstrated need.
- Final story/theme, branding, animations or puzzle content.

These are later milestones and must not delay the base.

## 12. Implementation principles

- Implement the smallest working vertical slice first.
- Use TypeScript consistently and keep code modular but not over-abstracted.
- Write tests alongside functionality.
- Run tests, type checks and production builds after each milestone.
- Keep secrets in ignored environment files; commit sanitized `.env.example` files.
- Do not commit or push unless explicitly instructed.
- Do not claim a check passed unless it was actually run.
- Record implemented work and known limitations in `docs/IMPLEMENTATION_STATUS.md`.
- If a decision conflicts with this specification, stop and explain the conflict rather than silently changing the design.

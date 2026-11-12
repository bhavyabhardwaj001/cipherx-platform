# CipherX Platform — System Architecture & Technical Specification

**Author:** Core Engineering Team  
**Approved Source of Truth:** `docs/BASE_SPEC.md`  
**Current Release:** v0.3.0 (Milestones 1–3 Complete)

---

## 1. Architectural Philosophy

CipherX is designed to deliver a rock-solid, production-grade web platform for competitive campus puzzle hunts, mystery trails, and scavenger competitions.

Three core engineering philosophies guide its implementation:

### 1.1 Strict Theme Independence
The application core contains **zero hardcoded storylines, themes, or puzzle content**. Whether the event is a cybersecurity cryptography hunt, a campus orientation mystery, or a historical campus scavenger, the platform operates purely on dynamic configuration stored in MongoDB Atlas and managed via administrator portals.

### 1.2 Single-Process Production Deployment
Rather than managing detached microservices or decoupled frontend/backend hosting, CipherX uses a **unified npm workspace monorepo**:
- **Client Workspace (`client/`):** React 19 single-page application built with Vite.
- **Server Workspace (`server/`):** Express 5 REST API and static asset host built with TypeScript.
In production, Express serves the pre-compiled client bundle and handles `/api/v1/*` routes on the **exact same origin and port**. This eliminates CORS complexity, cookies work seamlessly with host-only scopes, and deployment is a single persistent Node.js process.

### 1.3 Authoritative Backend Boundary
Frontend React route guards exist strictly for UI convenience and user experience. All authentication, role authorization, input validation, solution matching, and rate limiting are authoritatively enforced on the Express backend.

---

## 2. System Topology & Data Flow

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Browser SPA)"]
        direction TB
        UI["React 19 SPA (Tailwind CSS v4)"]
        AuthCtx["AuthContext (Session State)"]
        Routes["React Router 7 (Protected Routes)"]
        UI --- AuthCtx
        AuthCtx --- Routes
    end

    subgraph Gateway ["Express 5 Application Gateway"]
        direction TB
        StaticHost["Static Asset Server (client/dist)"]
        SecHeaders["Helmet Security Headers"]
        CSRF["Origin / Referer CSRF Validator"]
        RateLimit["Campus Wi-Fi Safe Rate Limiter"]
        SessionMgr["express-session (cipherx.sid)"]
        RBAC["RBAC Middleware (requireAuth, requireRole)"]
        API["REST API Controllers (/api/v1/*)"]

        SecHeaders --> CSRF --> RateLimit --> SessionMgr --> RBAC --> API
    end

    subgraph StorageLayer ["Persistence Layer (MongoDB Atlas)"]
        direction TB
        Store_Sessions[("sessions Collection (connect-mongo)")]
        Store_Users[("teams & staffUsers Collections")]
        Store_Game[("checkpoints, puzzles & teamProgress")]
    end

    UI -->|Static Asset Requests| StaticHost
    UI -->|JSON API Requests| SecHeaders
    SessionMgr <-->|Opaque Session Lookup| Store_Sessions
    API <-->|Mongoose Queries| Store_Users
    API <-->|Mongoose Queries| Store_Game
```

---

## 3. Authentication & Session Lifecycle

CipherX deliberately avoids JSON Web Tokens (JWTs) in favor of **server-side sessions backed by MongoDB**. 

### Why Sessions Instead of JWTs?
- **Instant Revocation:** If an administrator disables a rogue team or volunteer, their session is destroyed immediately in MongoDB Atlas. With stateless JWTs, tokens remain valid until expiration unless complex blocklists are built.
- **No Local Storage XSS:** Opaque session cookies with `HttpOnly` and `SameSite=Lax` prevent malicious JavaScript from accessing user credentials.
- **No Refresh Token Churn:** The MongoDB session store (`connect-mongo`) handles sliding or fixed 12-hour session lifetimes natively.

### Authentication Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Participant / Admin
    participant Browser as Browser Client
    participant Express as Express 5 Gateway
    participant MongoStore as MongoDB Session Store
    participant DB as MongoDB Atlas

    User->>Browser: Enters credentials (Team Code + PIN or Staff + Password)
    Browser->>Express: POST /api/v1/auth/{role}/login (Origin header verified)
    Express->>DB: Query user record (select: +passwordHash / +pinHash)
    DB-->>Express: Returns user document with hashed secret
    Express->>Express: bcrypt.compare(providedSecret, storedHash)
    
    alt Invalid Credentials
        Express-->>Browser: 401 UNAUTHORIZED (Generic error, rate-limited)
    else Valid Credentials
        Express->>Express: req.session.regenerate() [Fixation Defense]
        Express->>MongoStore: Save session { id, role, identifier, name }
        MongoStore-->>Express: Session saved (TTL: 12h)
        Express-->>Browser: Set-Cookie: cipherx.sid (HttpOnly, SameSite=Lax, Secure in prod)
        Express-->>Browser: 200 OK { user profile }
    end

    Note over Browser,Express: Subsequent Authenticated Requests
    Browser->>Express: GET /api/v1/team/checkpoints (Cookie: cipherx.sid)
    Express->>MongoStore: Retrieve session by SID
    MongoStore-->>Express: Session data
    Express->>DB: Verify active status in live DB record
    DB-->>Express: Status: active
    Express-->>Browser: 200 OK (Protected Route Data)
```

---

## 4. Checkpoint Progression State Machine

The game progression engine is linear and sequential by default, tracking progress individually for each team:

```mermaid
stateDiagram-v2
    [*] --> Locked: Station Published by Admin
    
    Locked --> Unlocked: Team advances / starting checkpoint initialized
    note right of Unlocked
        Full title, description, and location clues
        are revealed to the team. Challenge briefing
        becomes visible.
    end note

    Unlocked --> InProgress: Team visits station / views challenge
    
    InProgress --> InProgress: Incorrect submission / Retry (throttled)
    InProgress --> InProgress: Hint purchased (penalty incurred)
    
    InProgress --> Completed: Correct answer submitted / Volunteer verified
    note right of Completed
        Completion timestamp recorded.
        Next station in sequence automatically transitions
        from Locked to Unlocked.
    end note

    Completed --> [*]: All stations finished
```

---

## 5. Entity-Relationship Data Model

```mermaid
erDiagram
    TEAM {
        ObjectId _id PK
        string teamCode UK "Uppercase, e.g. CYBER-01"
        string teamName "Display name"
        string pinHash "bcrypt hash (select: false)"
        string status "active | disabled"
        ObjectId createdBy FK "Admin reference"
        date createdAt
        date updatedAt
    }

    STAFF_USER {
        ObjectId _id PK
        string username UK "Lowercase, e.g. vol_station1"
        string email UK "Optional, sparse index"
        string passwordHash "bcrypt hash (select: false)"
        string role "volunteer | admin"
        string status "active | disabled"
        ObjectId createdBy FK "Admin reference"
        date createdAt
        date updatedAt
    }

    CHECKPOINT {
        ObjectId _id PK
        string code UK "Uppercase, e.g. CP-01"
        string title "Station title"
        string description "Revealed upon unlock"
        string locationClue "Physical location hint"
        number orderIndex "Sequencing order"
        number points "Base point reward"
        string status "draft | published | archived"
        string type "puzzle | physical_task"
        ObjectId[] prerequisites FK "Optional prerequisites"
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    PUZZLE {
        ObjectId _id PK
        ObjectId checkpointId FK "Parent checkpoint"
        string title "Puzzle title"
        string prompt "Markdown challenge text"
        string puzzleType "text_input | multiple_choice | volunteer_verified"
        string[] options "For multiple choice"
        string[] acceptedAnswers "Normalized uppercase (select: false, scrubbed in toJSON)"
        Object[] hints "hintNumber, clue, penaltyPoints"
        number orderIndex
        date createdAt
    }

    TEAM_PROGRESS {
        ObjectId _id PK
        ObjectId teamId FK "Compound unique index (teamId + checkpointId)"
        ObjectId checkpointId FK
        string status "locked | unlocked | completed | skipped"
        date unlockedAt
        date completedAt
        number[] hintsUnlocked "Revealed hint numbers"
        number penaltyPointsIncurred "Deducted penalty sum"
        date createdAt
        date updatedAt
    }

    TEAM ||--o{ TEAM_PROGRESS : "tracks"
    CHECKPOINT ||--o{ TEAM_PROGRESS : "recorded_in"
    CHECKPOINT ||--o{ PUZZLE : "contains"
    STAFF_USER ||--o{ TEAM : "creates"
    STAFF_USER ||--o{ CHECKPOINT : "creates"
```

---

## 6. Security & Threat Mitigation Matrix

| Potential Threat | Severity | Defensive Countermeasure Implemented |
| :--- | :---: | :--- |
| **Session Fixation** | High | `req.session.regenerate()` is executed upon every successful login, issuing a fresh session identifier. |
| **Cross-Site Request Forgery (CSRF)** | High | Custom `validateOrigin` middleware verifies `Origin` and `Referer` headers on all state-changing verbs (`POST`, `PUT`, `PATCH`, `DELETE`). Cross-origin requests from untrusted hosts are rejected with `403 CSRF_BLOCKED`. |
| **Credential Brute-Forcing** | High | Composite rate limiting using `${clientIp}:${accountId}` allows 10 attempts per 5 minutes. Protects accounts while preventing denial of service across shared campus NATs. |
| **Client-Side Solution Leaks** | Critical | `acceptedAnswers` in the `Puzzle` model has `select: false` and is unconditionally deleted in Mongoose's `toJSON` transform. Participant endpoints physically cannot serialize answers over the wire. |
| **Tampered State/Elevated Roles** | Critical | Role authorization middleware (`requireRole`) checks the live session stored in MongoDB, not client-supplied request headers or localStorage tokens. |
| **Account Disabling Bypass** | High | `requireAuth` performs live database verification on each authenticated request; disabling a team or staff member immediately purges the session and terminates active access. |
| **Administrator Self-Lockout** | Medium | Admin controller blocks any attempt to disable or demote the last remaining active administrator (`400 LAST_ADMIN_PROTECTED`). |

---

## 7. Milestone 4 Engineering Roadmap (Next Tasks for the Team)

With the foundational base, RBAC, and checkpoint progression models in place, the team can independently pick up the following feature slices:

### Feature Slice 1: Interactive Answer Submission & Auto-Grading
- **Route:** `POST /api/v1/team/checkpoints/:id/submit`
- **Owner:** Backend Developer
- **Requirements:**
  1. Accept `{ answer: string }` from an authenticated team.
  2. Normalize both the submission and stored `acceptedAnswers`: trim whitespace, convert to uppercase, and collapse multiple spaces.
  3. If correct: update `TeamProgress.status = 'completed'`, record `completedAt`, and unlock the next checkpoint station in sequence (`orderIndex + 1`).
  4. If incorrect: return `{ success: false, isCorrect: false }`.
  5. Apply a 5-second rapid-retry cooldown per team per station to prevent scripted guessing.

### Feature Slice 2: Volunteer Verification Queue (Physical Tasks)
- **Routes:** 
  - `GET /api/v1/volunteer/submissions` (List teams waiting at volunteer's assigned station)
  - `POST /api/v1/volunteer/submissions/:id/grade` (Approve or Reject with feedback)
- **Owner:** Full-Stack Developer
- **Requirements:**
  1. For checkpoints with `type: 'physical_task'`, the team triggers "Request Station Check".
  2. Volunteer verifies the task physically on campus and clicks Approve in the Volunteer Portal (`/volunteer/dashboard`).
  3. Approval marks the station `completed` and advances the team.

### Feature Slice 3: Hint Purchase & Penalty System
- **Route:** `POST /api/v1/team/checkpoints/:id/hints/:hintNumber`
- **Owner:** Backend Developer
- **Requirements:**
  1. Verify the checkpoint is currently unlocked.
  2. Deduct the hint's `penaltyPoints` and push `hintNumber` into `teamProgress.hintsUnlocked`.
  3. Return the unlocked hint clue in the response payload.

### Feature Slice 4: Live Event Leaderboard
- **Route:** `GET /api/v1/leaderboard`
- **Owner:** Full-Stack Developer
- **Requirements:**
  1. Compute team score: `Total Points = SUM(Completed Checkpoint Points) - SUM(Hint Penalties)`.
  2. Tie-breaking logic: earliest `completedAt` timestamp of the latest solved station.
  3. Provide cached, read-only public endpoint with cache headers (e.g. 15-second TTL).
  4. Build interactive Leaderboard table in the frontend with ranks, team names, and points.

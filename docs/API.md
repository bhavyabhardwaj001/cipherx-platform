# CipherX Platform — REST API Specification

**Base Path:** `/api/v1`  
**Data Format:** `application/json`  
**Authentication:** Server-side sessions via `express-session` with MongoDB store (`cipherx.sid` cookie).
**Security Protection:** HTTP-only host cookies, SameSite=Lax, strict Origin/Referer CSRF validation, and IP/account rate limiting.

---

## 1. Response Formats

### Standard Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description of error",
    "details": { ... }
  }
}
```

Common error codes:
- `UNAUTHORIZED` (HTTP 401): Session missing or expired.
- `FORBIDDEN` (HTTP 403): User lacks required permissions for the role.
- `ACCOUNT_DISABLED` (HTTP 403): Account has been disabled by an administrator.
- `CSRF_BLOCKED` (HTTP 403): Request origin or referer not recognized or cross-origin forgery detected.
- `TOO_MANY_ATTEMPTS` (HTTP 429): Rate limit exceeded (campus Wi-Fi friendly composite keys).
- `LAST_ADMIN_PROTECTED` (HTTP 400): Action rejected because it would remove the last active administrator.
- `VALIDATION_ERROR` (HTTP 400): Request payload failed Zod schema checks.
- `NOT_FOUND` (HTTP 404): Resource or route not found.
- `DUPLICATE_TEAM_CODE` / `DUPLICATE_USERNAME` / `DUPLICATE_EMAIL` (HTTP 409): Unique constraint violation.
- `SERVICE_UNAVAILABLE` (HTTP 503): Database or dependency connection down.

---

## 2. System Endpoints

### Process Health Check

- **Endpoint:** `GET /api/v1/health`
- **Auth:** Public
- **Description:** Returns the process running state, uptime, and environment.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-11-12T04:00:00.000Z",
    "uptime": 120.45,
    "environment": "development"
  }
}
```

---

### Database Readiness Check

- **Endpoint:** `GET /api/v1/health/ready`
- **Auth:** Public
- **Description:** Verifies that the MongoDB Atlas database connection is active.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "status": "ready",
    "database": "connected",
    "timestamp": "2026-11-12T04:00:00.000Z"
  }
}
```

**Unavailable Response (HTTP 503):**
```json
{
  "success": false,
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "Database is unavailable",
    "details": {
      "database": "disconnected"
    }
  }
}
```

---

## 3. Authentication Endpoints

### Team Login

- **Endpoint:** `POST /api/v1/auth/team/login`
- **Auth:** Public
- **Description:** Authenticates a participant team using Team ID and PIN. Regenerates session on success.

**Request Body:**
```json
{
  "teamCode": "ALPHA01",
  "pin": "123456"
}
```

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6732dc6d0f...",
      "role": "team",
      "identifier": "ALPHA01",
      "name": "Team Alpha"
    }
  }
}
```
*Sets `Set-Cookie: cipherx.sid=...; Path=/; HttpOnly; SameSite=Lax`*

---

### Staff Login

- **Endpoint:** `POST /api/v1/auth/staff/login`
- **Auth:** Public
- **Description:** Authenticates a volunteer or administrator using username or email and password. Regenerates session on success.

**Request Body:**
```json
{
  "identifier": "volunteer_sarah",
  "password": "SecurePassword123!"
}
```

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6732dc6d0f...",
      "role": "volunteer",
      "identifier": "volunteer_sarah",
      "name": "volunteer_sarah"
    }
  }
}
```

---

### Logout

- **Endpoint:** `POST /api/v1/auth/logout`
- **Auth:** Required (Any authenticated user)
- **Description:** Destroys server-side session and clears `cipherx.sid` cookie.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully."
  }
}
```

---

### Current Session Identity

- **Endpoint:** `GET /api/v1/auth/me`
- **Auth:** Required (Any authenticated user)
- **Description:** Returns the active session profile.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6732dc6d0f...",
      "role": "admin",
      "identifier": "admin",
      "name": "admin"
    }
  }
}
```

---

## 4. Admin Management Endpoints

All admin endpoints require an active session with `role === "admin"`.

### List Teams

- **Endpoint:** `GET /api/v1/admin/teams`
- **Auth:** Required (`admin`)
- **Description:** Returns all registered teams. Credential `pinHash` is strictly excluded.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "teams": [
      {
        "_id": "6732dc6d0f...",
        "teamCode": "ALPHA01",
        "teamName": "Team Alpha",
        "status": "active",
        "createdBy": "6732dc6c0e...",
        "createdAt": "2026-11-12T04:00:00.000Z",
        "updatedAt": "2026-11-12T04:00:00.000Z"
      }
    ]
  }
}
```

---

### Create Team

- **Endpoint:** `POST /api/v1/admin/teams`
- **Auth:** Required (`admin`)
- **Description:** Provisions a new team account.

**Request Body:**
```json
{
  "teamCode": "BRAVO02",
  "teamName": "Bravo Detectives",
  "pin": "654321"
}
```

**Success Response (HTTP 201):**
```json
{
  "success": true,
  "data": {
    "team": {
      "_id": "6732dc800f...",
      "teamCode": "BRAVO02",
      "teamName": "Bravo Detectives",
      "status": "active",
      "createdBy": "6732dc6c0e...",
      "createdAt": "2026-11-12T04:01:00.000Z",
      "updatedAt": "2026-11-12T04:01:00.000Z"
    }
  }
}
```

---

### Update or Disable Team

- **Endpoint:** `PATCH /api/v1/admin/teams/:id`
- **Auth:** Required (`admin`)
- **Description:** Updates team name, status (`active` or `disabled`), or changes PIN.

**Request Body:**
```json
{
  "status": "disabled"
}
```

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "team": {
      "_id": "6732dc800f...",
      "teamCode": "BRAVO02",
      "teamName": "Bravo Detectives",
      "status": "disabled",
      "updatedAt": "2026-11-12T04:02:00.000Z"
    }
  }
}
```

---

### List Staff

- **Endpoint:** `GET /api/v1/admin/staff`
- **Auth:** Required (`admin`)
- **Description:** Returns all staff users (volunteers and administrators). Credential `passwordHash` is strictly excluded.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "staff": [
      {
        "_id": "6732dc6c0e...",
        "username": "admin",
        "email": "admin@cipherx.test",
        "role": "admin",
        "status": "active",
        "createdAt": "2026-11-12T03:50:00.000Z",
        "updatedAt": "2026-11-12T03:50:00.000Z"
      }
    ]
  }
}
```

---

### Create Staff Member

- **Endpoint:** `POST /api/v1/admin/staff`
- **Auth:** Required (`admin`)
- **Description:** Provisions a new staff account (`volunteer` or `admin`).

**Request Body:**
```json
{
  "username": "volunteer_alex",
  "email": "alex@campus.edu",
  "password": "SecurePassword123!",
  "role": "volunteer"
}
```

**Success Response (HTTP 201):**
```json
{
  "success": true,
  "data": {
    "staff": {
      "_id": "6732dc900f...",
      "username": "volunteer_alex",
      "email": "alex@campus.edu",
      "role": "volunteer",
      "status": "active",
      "createdAt": "2026-11-12T04:03:00.000Z",
      "updatedAt": "2026-11-12T04:03:00.000Z"
    }
  }
}
```

---

### Update or Disable Staff Member

- **Endpoint:** `PATCH /api/v1/admin/staff/:id`
- **Auth:** Required (`admin`)
- **Description:** Updates staff role, status (`active` or `disabled`), email, or password.

**Request Body:**
```json
{
  "status": "disabled"
}
```

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "staff": {
      "_id": "6732dc900f...",
      "username": "volunteer_alex",
      "role": "volunteer",
      "status": "disabled",
      "updatedAt": "2026-11-12T04:04:00.000Z"
    }
  }
}
```

---

## 5. Admin: Checkpoints & Puzzles

### List All Checkpoints

- **Endpoint:** `GET /api/v1/admin/checkpoints`
- **Auth:** Required (`admin`)
- **Description:** Returns all checkpoints sorted by `orderIndex` and creation timestamp, with associated puzzle counts.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "checkpoints": [
      {
        "_id": "6732f1a...",
        "code": "CP-01",
        "title": "Clocktower Station",
        "description": "Examine the clock mechanism.",
        "locationClue": "Behind the central courtyard fountain.",
        "orderIndex": 0,
        "points": 100,
        "status": "published",
        "type": "puzzle",
        "puzzleCount": 1,
        "prerequisites": [],
        "createdAt": "2026-11-12T05:00:00.000Z"
      }
    ]
  }
}
```

---

### Create Checkpoint

- **Endpoint:** `POST /api/v1/admin/checkpoints`
- **Auth:** Required (`admin`)
- **Description:** Creates a new event checkpoint.

**Request Body:**
```json
{
  "code": "CP-01",
  "title": "Clocktower Station",
  "description": "Examine the clock mechanism.",
  "locationClue": "Behind the central courtyard fountain.",
  "orderIndex": 0,
  "points": 100,
  "status": "published",
  "type": "puzzle"
}
```

**Success Response (HTTP 201):**
```json
{
  "success": true,
  "data": {
    "checkpoint": {
      "_id": "6732f1a...",
      "code": "CP-01",
      "title": "Clocktower Station",
      "status": "published"
    }
  }
}
```

---

### Attach Puzzle to Checkpoint

- **Endpoint:** `POST /api/v1/admin/checkpoints/:id/puzzles`
- **Auth:** Required (`admin`)
- **Description:** Attaches a puzzle challenge with accepted solutions and hints to a checkpoint.

**Request Body:**
```json
{
  "title": "Caesar Cipher",
  "prompt": "Decrypt: **KHOOR ZRUOG**",
  "puzzleType": "text_input",
  "acceptedAnswers": ["HELLO WORLD", "HELLO_WORLD"],
  "hints": [
    { "hintNumber": 1, "clue": "Shift letters backwards by 3", "penaltyPoints": 10 }
  ]
}
```

**Success Response (HTTP 201):**
```json
{
  "success": true,
  "data": {
    "puzzle": {
      "_id": "6732f2b...",
      "checkpointId": "6732f1a...",
      "title": "Caesar Cipher",
      "acceptedAnswers": ["HELLO WORLD", "HELLO_WORLD"]
    }
  }
}
```

---

## 6. Participant: Gameplay & Progression

### Get Team Checkpoint Route & Progress

- **Endpoint:** `GET /api/v1/team/checkpoints`
- **Auth:** Required (`team`)
- **Description:** Returns the team's route, unlocked stations, and progress summary. Answers and unreleased/locked checkpoint details are strictly omitted.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalCheckpoints": 2,
      "completedCheckpoints": 0,
      "currentCheckpoint": {
        "_id": "6732f1a...",
        "code": "CP-01",
        "title": "Clocktower Station",
        "orderIndex": 0,
        "points": 100,
        "type": "puzzle",
        "locationClue": "Behind the central courtyard fountain."
      }
    },
    "checkpoints": [
      {
        "_id": "6732f1a...",
        "code": "CP-01",
        "title": "Clocktower Station",
        "description": "Examine the clock mechanism.",
        "locationClue": "Behind the central courtyard fountain.",
        "orderIndex": 0,
        "points": 100,
        "status": "unlocked"
      },
      {
        "_id": "6732f2c...",
        "code": "CP-02",
        "title": "Station #2",
        "orderIndex": 1,
        "points": 150,
        "status": "locked"
      }
    ]
  }
}
```

---

### Get Checkpoint Challenge Details

- **Endpoint:** `GET /api/v1/team/checkpoints/:id`
- **Auth:** Required (`team`)
- **Description:** Returns challenge instructions and active puzzle prompts for an unlocked or completed checkpoint. If the checkpoint is locked, returns `403 CHECKPOINT_LOCKED`. Never exposes `acceptedAnswers`.

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "checkpoint": {
      "_id": "6732f1a...",
      "code": "CP-01",
      "title": "Clocktower Station",
      "description": "Examine the clock mechanism.",
      "status": "unlocked"
    },
    "puzzles": [
      {
        "_id": "6732f2b...",
        "title": "Caesar Cipher",
        "prompt": "Decrypt: **KHOOR ZRUOG**",
        "puzzleType": "text_input",
        "hints": [
          { "hintNumber": 1, "penaltyPoints": 10 }
        ]
      }
    ]
  }
}
```


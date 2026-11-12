# Contributing to CipherX Platform

Welcome to the **CipherX Platform** repository! We are excited to have you on the team. This guide outlines everything you need to know to set up your local development environment, understand our coding conventions, and contribute effectively.

---

## 1. Quick Onboarding Checklist

Before making your first contribution, ensure your development environment satisfies these requirements:

- [ ] **Node.js**: `>= 20.0.0` (LTS recommended). Check with `node -v`.
- [ ] **npm**: `>= 10.0.0`. Check with `npm -v`.
- [ ] **MongoDB Atlas**: An active MongoDB Atlas URI with read/write privileges on the `cipherx` database.
- [ ] **Git**: Git installed and configured with your name and email.

---

## 2. Setting Up Your Local Environment

### Step 1: Clone the Repository

```bash
git clone https://github.com/bhavyabhardwaj001/cipherx-platform.git
cd cipherx-platform
```

### Step 2: Install Workspace Dependencies

CipherX is structured as an npm workspace monorepo. Installing dependencies from the root directory installs packages for both `client` and `server`:

```bash
npm install
```

### Step 3: Configure Environment Variables

Create your local `.env` files from the provided templates:

```bash
# Backend server configuration
cp server/.env.example server/.env

# Frontend client configuration
cp client/.env.example client/.env
```

Open `server/.env` in your editor and configure the required settings:

| Variable | Description | Example / Default | Required |
| :--- | :--- | :--- | :---: |
| `PORT` | Local port for Express API | `5000` | Yes |
| `NODE_ENV` | Environment mode (`development` \| `production`) | `development` | Yes |
| `MONGODB_URI` | MongoDB Atlas cluster connection string | `mongodb+srv://...` | **Yes** |
| `SESSION_SECRET` | Secret string for signing session cookies | Random string (min 32 chars) | **Yes** |
| `SESSION_TTL_HOURS` | Lifetime of session cookies in hours | `12` | No |

> [!WARNING]
> **Never commit `.env` files or expose connection credentials.**
> All `.env` files are ignored by `.gitignore`. Always keep `.env.example` sanitized and trackable.

### Step 4: Provision Your Local Admin Account

CipherX has no public user registration. Provision your initial administrator account using the interactive CLI tool:

```bash
npm run bootstrap:admin
```

Follow the masked prompts to set your admin username, optional email, and password.

> [!TIP]
> If you already have an admin account in the database and need to reset its password, simply run:
> ```bash
> npm run reset:admin
> ```

---

## 3. Running the Application

### Development Mode

Run both the Vite frontend server (`http://localhost:5173`) and Express backend API (`http://localhost:5000`) concurrently:

```bash
npm run dev
```

In development:
- Vite automatically proxies all `/api/*` requests to the Express server on port `5000`.
- Browser cookies and sessions are preserved seamlessly across the proxy.

### Running Individual Workspaces

If you only need to work on the frontend or backend separately:

```bash
# Frontend only (Vite dev server)
npm run dev:client

# Backend only (Express + tsx file watcher)
npm run dev:server
```

### Production Build & Local Verification

Before submitting changes, verify that the compiled production build succeeds:

```bash
# Builds client into static assets and compiles server TypeScript
npm run build

# Runs the compiled production Node process
npm run start
```

---

## 4. Testing & Code Quality

Quality assurance is paramount. We maintain high test coverage across all layers using Vitest, Supertest, and React Testing Library.

### Running Tests

```bash
# Run all automated test suites across client and server
npm test

# Run backend API and integration tests only
npm run test:server

# Run frontend component and route tests only
npm run test:client
```

### TypeScript Compilation Verification

Always verify that your code compiles cleanly without any TypeScript errors:

```bash
npm run check
```

---

## 5. Git & Collaboration Workflow

### Branch Naming Conventions

Always create a new branch from `main` using standard descriptive prefixes:

- `feature/<feature-name>`: New functionality (e.g. `feature/answer-submissions`)
- `fix/<bug-name>`: Bug fixes (e.g. `fix/session-expiry-edge-case`)
- `docs/<doc-topic>`: Documentation improvements (e.g. `docs/api-specs`)
- `refactor/<target>`: Code cleanup without functional changes (e.g. `refactor/auth-service`)
- `test/<scope>`: Adding or enhancing tests (e.g. `test/checkpoint-progression`)

### Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```text
<type>(<scope>): <short description>
```

**Common types:**
- `feat`: A new user-facing or API feature
- `fix`: A bug fix
- `docs`: Documentation-only updates
- `test`: Adding or correcting tests
- `refactor`: Code reorganization with no behavior changes
- `chore`: Tooling, dependency updates, or configuration changes

**Examples:**
```bash
git commit -m "feat(submissions): implement answer normalization and validation"
git commit -m "fix(auth): prevent session destruction on transient network failures"
git commit -m "docs(api): document volunteer grading endpoints"
```

---

## 6. Engineering Standards & Best Practices

1. **Strict TypeScript:**
   - Keep TypeScript strict mode enabled.
   - Avoid `any` types; prefer explicit interfaces or `unknown` with type guards.
2. **Thin Controllers, Rich Services:**
   - Controllers should only parse request inputs, invoke service logic, and return standardized JSON responses.
   - Core game rules, scoring, and DB access belong in models and service functions.
3. **Input Validation with Zod:**
   - Every external HTTP request body, query parameter, and route parameter must be validated through a Zod schema before processing.
4. **Theme Independence:**
   - Do not hardcode event storylines, clues, or challenge answers into client components. Keep them dynamic in MongoDB.
5. **Security First:**
   - Never log sensitive credentials (passwords, PINs, connection URIs).
   - Ensure solutions are never serialized in API responses to participant teams.
   - Enforce authorization strictly on the backend.

---

## 7. Pull Request Checklist

Before opening a Pull Request (PR), verify that you have completed the following:

- [ ] My code adheres to the project's TypeScript and coding standards.
- [ ] `npm run check` passes with **0 TypeScript errors**.
- [ ] `npm test` passes with **all tests green**.
- [ ] `npm run build` succeeds without build warnings or bundle failures.
- [ ] No `.env` files, credentials, or stray debug logs are included in `git status`.
- [ ] API documentation in `docs/API.md` is updated if new endpoints were introduced.
- [ ] `CHANGELOG.md` reflects the changes under the unreleased or latest version.

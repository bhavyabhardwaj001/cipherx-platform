# CipherX — Agent Instructions

Read `docs/BASE_SPEC.md` before planning or implementing product work. It is the approved source of truth for the initial base.

## Product scope

CipherX is one theme-independent web platform with three roles: participant/team, volunteer and admin. The separate registration/ticketing/gate-entry QR application is out of scope.

Build the base described in `docs/BASE_SPEC.md`. Do not add checkpoint gameplay, puzzle grading, submissions, volunteer queues, hints, penalties, evidence rewards or leaderboard until explicitly requested as a later milestone.

## Approved stack

- Frontend: React, Vite, TypeScript, Tailwind CSS v4, React Router.
- Backend: Node.js, Express 5, TypeScript.
- Database: MongoDB Atlas and Mongoose.
- Authentication: express-session with connect-mongo; no JWT for the initial platform.
- Validation: Zod.
- Credential hashing: bcryptjs.
- Security: Helmet, CSRF protection, exact-origin checks and rate limiting.
- Tests: Vitest, Supertest and React Testing Library.
- One npm-workspace repository (`client`, `server`) and one production Node.js deployment serving both the React build and API.

Use compatible, maintained package versions at implementation time. Do not switch major technologies without explaining why and obtaining approval.

## Autonomous implementation protocol

When the user asks to implement an approved milestone:

1. Inspect the existing code and read relevant sections of `docs/BASE_SPEC.md`.
2. Identify dependencies and a concise implementation sequence internally; do not create another planning document unless asked.
3. Implement the requested milestone end-to-end.
4. Write or update tests alongside the implementation.
5. Run relevant tests, TypeScript checks, linting if configured, and production builds.
6. Investigate and fix failures; do not weaken or delete tests merely to obtain a passing result.
7. Inspect the Git diff for accidental changes, secrets and unrelated files.
8. Update `docs/IMPLEMENTATION_STATUS.md` with completed work, files changed, commands run, actual results, known limitations and next milestone.
9. Report a concise, truthful completion summary.

Do not ask for approval for routine file edits, package installation within the approved stack, normal local commands or implementation details that have a safe default consistent with the specification.

Do not claim tests, builds, runtime checks, security properties or deployments succeeded unless they were actually verified. Clearly distinguish tested behaviour from intended behaviour.

## Stop and ask the user only when

- A decision in `BASE_SPEC.md` must change.
- A destructive or irreversible action is required.
- Production credentials, paid services, external account access or deployment permissions are required.
- A material security design is unresolved.
- A genuine blocker prevents implementation.

For routine ambiguity, choose the simplest safe option consistent with `BASE_SPEC.md`, document the assumption and continue.

## Security and data handling

- Enforce authentication and authorization on the backend; frontend route guards are not security boundaries.
- Never store plaintext PINs/passwords or return credential hashes.
- Never put secrets in frontend code, `VITE_` variables, source control or logs.
- Use HTTP-only host-only session cookies; use `Secure` in production and an appropriate SameSite policy.
- Protect state-changing requests against CSRF and validate request origins.
- Validate external input and use least-privilege database access.
- Do not trust client-supplied role, team identity, timestamps or scoring values.
- Do not blindly trust proxy headers; configure proxy trust for the actual deployment topology.
- Keep `.env` files ignored and `.env.example` files sanitized and trackable.

## Git rules

- Preserve existing user work.
- Do not delete or overwrite unrelated files.
- Do not commit, push, force-push, rewrite branch history or change repository visibility unless explicitly instructed.
- Do not include secrets or local database data in commits.

## Code quality

- Use strict TypeScript where practical.
- Keep controllers thin and place business logic in services.
- Keep database access in appropriate model/service layers.
- Use consistent API response and error formats.
- Avoid unnecessary dependencies, abstractions, microservices, Redis, WebSockets, Kubernetes and background workers.
- Prefer clear, maintainable code over cleverness or premature optimization.

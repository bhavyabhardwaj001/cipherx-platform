# CipherX Platform

A theme-independent, responsive web platform for campus puzzle and scavenger events.

CipherX is structured as a unified npm workspace monorepo (`client`, `server`) and deploys as a single Node.js application serving both the React frontend and the Express REST API.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router
- **Backend:** Node.js, Express 5, TypeScript
- **Database & ODM:** MongoDB Atlas & Mongoose *(Milestone 2+)*
- **Authentication:** `express-session` + `connect-mongo` *(Milestone 2+)*
- **Testing:** Vitest, Supertest, React Testing Library

---

## Repository Structure

```text
cipherx-platform/
├── client/                     # React + Vite + Tailwind v4 frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── layouts/            # Page layouts (RootLayout, etc.)
│   │   ├── pages/              # Role pages (auth, participant, volunteer, admin)
│   │   ├── routes/             # Client-side route declarations
│   │   ├── services/           # API and data services
│   │   ├── hooks/              # Custom React hooks
│   │   ├── types/              # TypeScript definitions
│   │   └── utils/              # Client utility functions
│   └── test/                   # Frontend component and integration tests
├── server/                     # Express 5 backend
│   ├── src/
│   │   ├── config/             # Environment validation with Zod
│   │   ├── controllers/        # Route controllers
│   │   ├── database/           # Mongoose connection & lifecycle
│   │   ├── middleware/         # Error handling, 404, auth, security
│   │   ├── models/             # Mongoose schemas & models
│   │   ├── routes/             # Express 5 route handlers (/api/v1)
│   │   ├── services/           # Business logic
│   │   ├── validators/         # Zod request validators
│   │   ├── utils/              # Helper utilities
│   │   ├── app.ts              # Express application factory & middleware
│   │   └── index.ts            # Server entry point & graceful shutdown
│   └── test/                   # API endpoint & middleware tests
├── docs/
│   ├── BASE_SPEC.md            # Approved platform specification
│   └── IMPLEMENTATION_STATUS.md# Milestone execution records
├── AGENTS.md                   # Autonomous agent instructions & rules
├── package.json                # Root npm workspace configuration
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0

### Installation

Clone the repository and install all workspace dependencies from the root:

```bash
npm install
```

### Environment Configuration

Copy the example environment files:

```bash
# Server configuration
cp server/.env.example server/.env

# Client configuration
cp client/.env.example client/.env
```

Default server configuration:
- `PORT=5000`
- `NODE_ENV=development`

---

## Development

Start both the backend server and frontend development server concurrently:

```bash
npm run dev
```

Or run them individually:

- **Frontend only:** `npm run dev:client` (Vite dev server at `http://localhost:5173`)
- **Backend only:** `npm run dev:server` (Express server at `http://localhost:5000`)

In development, Vite proxies all `/api/*` requests directly to Express at `http://localhost:5000`.

---

## Production Build & Run

To build both client and server:

```bash
npm run build
```

This compiles:
1. Static client assets into `client/dist`
2. Server TypeScript into `server/dist`

To run the production server:

```bash
npm run start
```

Express serves the built React frontend and handles API routes under `/api/v1` on the same origin. Any unmatched `/api/*` route returns a JSON 404 response.

---

## Testing & Quality Checks

Run all test suites across client and server:

```bash
npm test
```

Run test suites individually:

```bash
npm run test:server   # Vitest + Supertest
npm run test:client   # Vitest + React Testing Library
```

Run TypeScript compilation checks:

```bash
npm run check
```

# 🎓 LearnHub Monorepo Backend

A production-grade, highly scalable monorepo setup for LearnHub backend, powered by **Turborepo**, **pnpm Workspaces**, and **TypeScript**. Built to scale to 5+ microservices with shared packages for utility, middleware, types, and logging.

---

## 🏗️ Architecture Overview

The codebase is structured as a monorepo containing services under `apps/` and reusable configurations/utilities under `packages/`.

```mermaid
graph TD
    subgraph apps [Microservices - apps/*]
        auth[auth-service]
        service2[Course Service - Future]
        service3[Payment Service - Future]
    end

    subgraph packages [Shared Packages - packages/*]
        middleware[@learnhub/shared-middleware]
        utils[@learnhub/shared-utils]
        types[@learnhub/shared-types]
        logger[@learnhub/shared-logger]
        tsconfig[@learnhub/typescript-config]
        eslint[@repo/eslint-config]
    end

    auth --> middleware
    auth --> utils
    auth --> types
    auth --> logger
    auth --> tsconfig

    middleware --> utils
    middleware --> types
    utils --> types
```

### 📂 Folder Structure

```
├── apps/
│   └── auth-service/               # Express Auth Service (Port: 3002)
│       ├── prisma/                 # Prisma database schema
│       └── src/
│           ├── config/             # Zod-validated environment config
│           ├── docs/               # OpenAPI Swagger definitions
│           ├── middleware/         # App-specific middleware
│           └── modules/            # Layered domain modules (Controller, Service, Repository)
├── packages/
│   ├── eslint-config/              # Shared ESLint configurations
│   ├── shared-logger/              # Reusable Winston structured logger factory
│   ├── shared-middleware/          # Shared request validate, request logging, and error middleware
│   ├── shared-types/               # Reusable Zod API schemas and Express typings
│   ├── shared-utils/               # Common ApiError, ApiResponse, and asyncHandler utils
│   └── typescript-config/          # Shared tsconfig blueprints
├── docker-compose.yml              # Local database and infrastructure orchestrator
└── turbo.json                      # Turborepo task pipeline config
```

---

## ⚡ Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) v9+
- [Docker](https://www.docker.com/) (optional, for local DB & Redis)

### Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd learnhub
   ```

2. **Install all workspace dependencies:**
   ```bash
   pnpm install
   ```

3. **Start postgres and redis containers:**
   ```bash
   docker compose up -d postgres redis
   ```

4. **Run migrations and generate client:**
   ```bash
   pnpm --filter auth-service db:migrate
   pnpm --filter auth-service db:generate
   ```

5. **Start development server:**
   ```bash
   pnpm dev
   ```

---

## 🛠️ Build & Task Pipeline

This repository uses **Turborepo** to orchestrate build, test, lint, and formatting pipelines with caching support.

- **Start all services in development mode:** `pnpm dev`
- **Build all services and packages:** `pnpm build`
- **Run linter across monorepo:** `pnpm lint`
- **Typecheck codebases:** `pnpm check-types`
- **Run test suites:** `pnpm test`
- **Format code using Prettier:** `pnpm format`

---

## 🔒 Security Hardening

- **Rate Limiting:** Distinct strict limits for auth-sensitive routes (`/register`, `/login`, `/refresh-token`) to prevent brute-force attacks.
- **Helmet:** Automatically configures essential security HTTP headers to defend against clickjacking, script injection, and sniffing.
- **CORS:** Controlled cross-origin access configuration via env configs.
- **Hashed Sessions:** Refresh tokens are never stored plain-text; SHA-256 hashes protect tokens in database storage.
- **HTTP-Only Cookies:** Secure refresh tokens scoped explicitly to the rotation path.

---

## 📦 Copy-Pasting Auth Module (For Freelance Work)

The `auth` module under `apps/auth-service/src/modules/auth` is designed with minimal coupling. To reuse it in another project:
1. Copy the `auth` directory.
2. Port the `User`, `Session`, and `Role` definitions from `apps/auth-service/prisma/schema.prisma`.
3. Configure the environment variables (see `apps/auth-service/.env.sample`).
4. Update imports to your shared libraries or copy the utility helpers.

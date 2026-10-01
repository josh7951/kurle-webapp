# Quickstart Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
   - [System Requirements](#1-system-requirements)
   - [Install Required Tools](#2-install-required-tools)
   - [Install Node.js](#3-install-nodejs-required-for-frontend)
   - [Backend Setup](#4-backend-setup-aspnet-core)
   - [Frontend Setup](#5-frontend-setup-react--vite)
   - [Daily Development Workflow](#6-daily-development-workflow)
     - [Running backend unit tests](#61-running-backend-unit-tests)
     - [Running frontend unit tests](#62-running-frontend-unit-tests)
     - [Deploying behind a reverse proxy](#63-deploying-behind-a-reverse-proxy)
     - [Linting and formatting](#64-linting-and-formatting)
     - [Git line endings](#65-git-line-endings-lfcrlf)
   - [Troubleshooting](#7-troubleshooting)

## Introduction

This quickstart guide explains how to set up the development environment and run the backend and frontend for the **Kurle University Web Application**.

## Project Documents

- Database flow and schema reference: [docs/backend-database-flow.md](docs/backend-database-flow.md)
- User stories: [docs/user-stories.md](docs/user-stories.md)

## One-command setup (recommended)

If you're on Windows with PowerShell 7+, run the bootstrap script instead of the manual
steps below. It verifies or installs the .NET 10 SDK, Node 24 LTS, Docker Desktop, the
`dotnet-ef` tool, restores backend packages, installs frontend dependencies, starts the
local PostgreSQL container from Docker Compose, and applies the EF Core migrations.

**IMPORTANT**: It does not start the backend or frontend dev servers for you; those still need to be run
manually after the bootstrap completes.

```sh
./scripts/bootstrap.ps1
```

> Docker Desktop requires virtualization support to be enabled in BIOS/UEFI on many Windows machines. If Docker fails to start containers, check that virtualization is enabled before continuing.

The manual steps below remain as a reference/fallback.

## Getting Started

### 1. System Requirements

Development is tested using:

- Visual Studio
- VS Code
- Powershell 7+
- Node.js 24 LTS (via NVM for Windows)

### 2. Install Required Tools

#### 2.1 Install Visual Studio OR VS Code

**Option A - Visual Studio**

Install the `ASP.NET and web development` workload

**Option B - VS Code**

Recommended extensions:

- C# Dev Kit
- C#
- IntelliCode
- REST Client (optional)

### 3. Install Node.js (Required for Frontend)

#### 3.1 Install NVM for Windows

Download from the offical GitHub releases page:  
<https://github.com/coreybutler/nvm-windows/releases>

Use the default installation sys env PATHS:

```bash
NVM_HOME     = C:\ProgramData\nvm
NVM_SYMLINK  = C:\Program Files\nodejs
```

#### 3.2 Install Node 24 LTS

Open PowerShell:

```sh
nvm install 24 --latest-npm
nvm use 24
```

Verify Installation:

```sh
node -v
npm -v
```

Expected output:

```sh
v24.x.x
10.x.x or 12.x.x
```

### 4. Backend Setup (ASP.NET Core)

> For EF Core or local database access, Docker Desktop must be running and the PostgreSQL container must be available. If you use the bootstrap script, it starts the container for you. Otherwise, start Docker Desktop and run the database container manually before starting the backend.

#### 4.1 Start the local database container

From the repository root:

```sh
docker compose up -d db
```

This starts the PostgreSQL service defined in the repository's Docker Compose file.

#### 4.2 Connecting to the local database (optional)

The container publishes PostgreSQL on `localhost:5432` with the credentials from `docker-compose.yml`: database `kurle_dev`, username `kurle`, password `kurle_dev_pw`.

**Using Docker Desktop's GUI:**

1. Open Docker Desktop and go to the **Containers** tab.
2. Click the `kurle-postgres` container.
3. Open the **Exec** tab to get a terminal inside the container.
4. Run:
   ```sh
   psql -U kurle -d kurle_dev
   ```

**Using an external client:** any PostgreSQL client (pgAdmin, DBeaver, Azure Data Studio, the VS Code PostgreSQL extension, etc.) can connect directly using the host/port/credentials above, since the container's port is published to the host.

#### 4.3 Apply database migrations

The schema is managed with EF Core migrations checked into `backend/Infrastructure/Persistence/Migrations`. With the database container running, apply them from the backend project folder:

```sh
dotnet ef database update
```

This requires the `dotnet-ef` global tool (installed automatically by the bootstrap script, or manually with `dotnet tool install --global dotnet-ef`).

> **If your local database predates a migration squash, this command will report success while leaving the schema stale.** The squash rewrote the initial migration in place under the same ID, so the recorded history still matches the migration files and EF Core sees nothing to apply. The mismatch only surfaces later as a runtime `500` with a PostgreSQL error such as `42703: column u.FullName does not exist`. Reset the local volume to rebuild from the current migration:
>
> ```sh
> docker compose down -v
> docker compose up -d --wait db
> dotnet ef database update
> ```
>
> `down -v` deletes the `kurle-postgres-data` volume, so any local accounts and test data are lost.

#### 4.4 Restore packages

From the backend project folder:

```sh
dotnet restore
```

#### 4.5 Run the backend

**VS Code**

```sh
dotnet run
```

**Visual Studio**
Press `F5` or click `Run`.  
The backend is currently configured to run on:

```sh
http://localhost:5092
https://localhost:7168
```

#### 4.6 API endpoints

Account endpoints under `/api/users`:

| Method | Route                            | Purpose                                    |
| ------ | -------------------------------- | ------------------------------------------ |
| POST   | `/api/users/register/client`     | Create a client account and email a token  |
| POST   | `/api/users/register/stylist`    | Create a stylist account and email a token |
| POST   | `/api/users/verify-email`        | Redeem an email verification token         |
| POST   | `/api/users/resend-verification` | Request a fresh verification link          |

Session endpoints under `/api/auth`:

| Method | Route              | Purpose                                               |
| ------ | ------------------ | ----------------------------------------------------- |
| POST   | `/api/auth/login`  | Sign in and issue the session cookie                  |
| POST   | `/api/auth/logout` | End the current session                               |
| GET    | `/api/auth/me`     | Return the account behind the current session, or 401 |

Sessions use an HttpOnly cookie (`kurle.session`) rather than a token held by JavaScript. Both
registration endpoints sign the new account in, so a user continues straight into the app after
signing up. Verifying an email address is **not** required to sign in; it gates privileged actions
instead, via the `VerifiedEmail` authorization policy that booking endpoints should carry.

The cookie is marked `Secure` in every environment except Development, where it follows the scheme
of the request instead. Browsers discard a `Secure` cookie delivered over plain HTTP, and the Vite
dev proxy targets `http://localhost:5092`, so requiring it locally would make sign-in return `200`
and then immediately `401`.

In development, the OpenAPI document is served at `/openapi/v1.json`. Sample requests live in
`backend/backend.http` and can be run directly from VS Code with the REST Client extension.

Account and email-token endpoints are rate-limited by client IP; see
[6.3 Deploying behind a reverse proxy](#63-deploying-behind-a-reverse-proxy) before deploying.

### 5. Frontend Setup (React + Vite)

#### 5.1 Install dependencies

From the `frontend` folder:

```sh
npm install
```

#### 5.2 Run the frontend

```sh
npm run dev
```

The frontend dev server runs at:

```sh
http://localhost:5173
```

Requests to `/api/*` are proxied by Vite to the backend at `http://localhost:5092`, so the frontend should call the API through the Vite dev server rather than directly to the backend port.

### 6. Daily development workflow

A simple local workflow is:

1. Make sure Docker Desktop is running.
2. Start the database container from the repository root:
   ```sh
   docker compose up -d db
   ```
3. In one terminal, start the backend from the `backend` folder:
   ```sh
   dotnet run
   ```
4. In a second terminal, start the frontend from the `frontend` folder:
   ```sh
   npm run dev
   ```
5. Open the frontend in your browser at `http://localhost:5173`.

The backend should be available at `http://localhost:5092` (or the HTTPS endpoint shown by `dotnet run`), and the Vite dev server proxies `/api/*` requests to it.

To stop the database container when you're done:

```sh
docker compose down
```

### 6.1 Running backend unit tests

The backend unit tests live in the `backend.Tests` project. From the repository root:

```sh
dotnet test backend.Tests/backend.Tests.csproj
```

This does not require Docker or the PostgreSQL container to be running; the tests use EF Core's in-memory provider.

Coverage includes password hashing, email verification and resend cooldowns, role/profile
constraints, client and stylist registration (age limits, duplicate emails, trimming, and
required-field rules), credential verification, the verified-email authorization policy, and
session revalidation.

### 6.2 Running frontend unit tests

The frontend uses [Vitest](https://vitest.dev/) with React Testing Library and a jsdom
environment. Test files sit next to the code they cover as `*.test.ts`/`*.test.tsx`. From the
`frontend` folder:

```sh
npm test
```

For a watch loop while developing, or a coverage report:

```sh
npm run test:watch
npm run test:coverage
```

These can also be run from the repository root with `npm --prefix frontend test`. No backend or
database is required.

Current coverage focuses on the signup and sign-in logic: the pure validators and sanitizers in
`signupValidation.ts`, the shared `useSignupWizard` phase/navigation hook, the stylist form's
payload shape, the login page, and the route guards that send each role to its own home page.

### 6.3 Deploying behind a reverse proxy

The backend rate-limits account endpoints by client IP. When deploying behind a load balancer or reverse proxy, add only its trusted IP addresses to `ReverseProxy:KnownProxies`; otherwise rate limits will apply to the proxy address instead of the client address. Do not trust forwarded headers from arbitrary clients.

For example, use the `ReverseProxy__KnownProxies__0` environment variable to supply one proxy address:

```sh
ReverseProxy__KnownProxies__0=10.0.0.10
```

### 6.4 Linting and formatting

Before finishing work, run the relevant checks from the repository root:

- Backend formatting check:

```sh
dotnet format backend/backend.csproj --verify-no-changes
```

To apply backend formatting fixes instead of only checking, run:

```sh
dotnet format backend/backend.csproj
```

- Frontend linting and formatting:

```sh
npm --prefix frontend run lint
npm --prefix frontend run format
```

If you want to run the same commands from the `frontend` folder, use:

```sh
npm run lint
npm run format
```

- Tests, from the repository root:

```sh
dotnet test backend.Tests/backend.Tests.csproj
npm --prefix frontend test
```

### 6.5 Git line endings (LF/CRLF)

This repository uses LF line endings for text files to avoid Git warnings on Windows. If you see a warning such as "LF will be replaced by CRLF", run:

```sh
git config core.autocrlf false
git config core.eol lf
```

To apply the new line-ending policy to files already in your working tree, run:

```sh
git add --renormalize .
```

### 7. Troubleshooting

#### Docker Desktop fails to start containers

- Make sure virtualization is enabled in BIOS/UEFI.
- Confirm Docker Desktop is running and the Docker daemon is healthy.
- If the issue persists, restart Docker Desktop and try the bootstrap script again.

#### Node.js is not recognized after installing with nvm

- Open a new PowerShell window after installing or switching Node versions.
- Verify the installation with `node -v` and `npm -v`.
- If needed, run `nvm use 24` again and re-run the bootstrap script.

#### EF Core or the backend cannot connect to PostgreSQL

- Ensure Docker Desktop is running.
- Start the database container with `docker compose up -d db`.
- Check that the PostgreSQL container is healthy and listening on port `5432`.

#### A request fails with 500 and `42703: column ... does not exist`

The database schema is older than the migration files. This happens when the local volume predates
the migration squash: EF Core still reports the migration as applied, so `dotnet ef database update`
exits successfully without changing anything.

Confirm by comparing the table to the entity, for example:

```sh
docker exec kurle-postgres psql -U kurle -d kurle_dev -c '\d "Users"'
```

Then rebuild the database as described in [4.3 Apply database migrations](#43-apply-database-migrations).
This deletes local data.

[Back to Top](#quickstart-guide)

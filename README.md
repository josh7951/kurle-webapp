# Quickstart Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
    - [System Requirements](#1-system-requirements)
    - [Install Required Tools](#2-install-required-tools)
    - [Install Node.js](#3-install-nodejs-required-for-frontend)
    - [Backend Setup](#4-backend-setup-aspnet-core)
    - [Frontend Setup](#5-frontend-setup-react--vite)

## Introduction

This quickstart guide explains how to set up the development environment and run the backend and frontend for the **Kurle University Web Application**.

## One-command setup (recommended)

If you're on Windows with PowerShell 7+, run the bootstrap script instead of the manual
steps below — it installs/verifies the .NET 10 SDK, Node 24 LTS, Docker (for local
PostgreSQL), the `dotnet-ef` tool, and runs `dotnet restore` / `npm install` for you.
It's safe to re-run at any time.

```sh
./scripts/bootstrap.ps1
```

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

#### 4.1 Restore packages

From the backend project folder:

```sh
dotnet restore
```

#### 4.2 Run the backend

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

The API endpoint exposed by the backend is to check if things are working is:

```sh
/api/hello
```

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

### 6. Run Both Services

A simple development workflow is:

1. Start the backend first. In VS Code, this is typically `dotnet run` from the `backend` folder. In Visual Studio, you can start it with `F5`.
2. In a second terminal, start the frontend from the `frontend` folder with `npm run dev`.
3. Open the frontend in your browser at `http://localhost:5173`.

This keeps the Vite dev server and ASP.NET backend running together for local development in either environment.

[Back to Top](#quickstart-guide)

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
https://github.com/coreybutler/nvm-windows/releases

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
Backend typically runs on:
```sh
https://localhost:5001
http://localhost:5000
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

Frontend runs at:
```sh
http://localhost:5173
```

[Back to Top](#quickstart-guide)
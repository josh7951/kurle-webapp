<#
.SYNOPSIS
    One-command dev environment bootstrap for the Kurle web app (Windows/PowerShell only).

.DESCRIPTION
    Installs/verifies the toolchain needed to run this repo locally:
      - .NET 10 SDK (LTS)
      - Node.js 24 (LTS) via nvm-windows
      - Docker Desktop (used to run a local PostgreSQL instance for EF Core)
      - the `dotnet-ef` global CLI tool
    Then restores/installs project dependencies (dotnet restore, npm install), starts
    the local Postgres container via docker-compose, and applies the EF Core migrations.
    Safe to re-run — every step checks the current state first and only installs/changes
    what's missing.

.NOTES
    Requires winget (Windows 10 1809+/Windows 11) and PowerShell 7+.
#>

[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
$script:failures = @()
$script:repoRoot = Split-Path -Parent $PSScriptRoot
$script:backendDir = Join-Path $repoRoot 'backend'
$script:frontendDir = Join-Path $repoRoot 'frontend'
$script:composeFile = Join-Path $repoRoot 'docker-compose.yml'

function Write-Step($message) {
    Write-Host ""
    Write-Host "==> $message" -ForegroundColor Cyan
}

function Write-Ok($message) {
    Write-Host "  [ok] $message" -ForegroundColor Green
}

function Write-Warn($message) {
    Write-Host "  [warn] $message" -ForegroundColor Yellow
}

function Write-Err($message) {
    Write-Host "  [fail] $message" -ForegroundColor Red
    $script:failures += $message
}

function Test-CommandExists($name) {
    return [bool](Get-Command $name -ErrorAction SilentlyContinue)
}

function Refresh-PathForCurrentSession {
    $machinePath = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
    $combinedPath = @()
    if ($machinePath) { $combinedPath += $machinePath }
    if ($userPath) { $combinedPath += $userPath }
    if ($env:Path) { $combinedPath += $env:Path }
    $env:Path = ($combinedPath -join ';')
}

function Get-NodeVersion {
    if (Test-CommandExists 'node') {
        return (& node -v 2>$null | Select-Object -First 1)
    }

    $candidatePaths = @(
        "$env:NVM_HOME\node.exe",
        "$env:NVM_SYMLINK\node.exe",
        "$env:ProgramFiles\nodejs\node.exe",
        "$env:ProgramFiles(x86)\nodejs\node.exe"
    )

    foreach ($candidate in $candidatePaths) {
        if ($candidate -and (Test-Path $candidate)) {
            return (& $candidate -v 2>$null | Select-Object -First 1)
        }
    }

    return $null
}

function Invoke-Winget($id, $friendlyName) {
    if (-not (Test-CommandExists 'winget')) {
        Write-Err "winget is not available - install '$friendlyName' manually (winget id: $id)."
        return $false
    }
    Write-Host "  Installing $friendlyName via winget (id: $id)..."
    winget install --id $id --source winget --accept-package-agreements --accept-source-agreements -e
    if ($LASTEXITCODE -ne 0) {
        Write-Err "winget install failed for $friendlyName (id: $id). Install it manually and re-run this script."
        return $false
    }
    return $true
}

function Test-VirtualizationEnabled {
    if ($IsWindows -or $env:OS -eq 'Windows_NT') {
        try {
            $systemInfo = systeminfo.exe 2>$null
            if ($LASTEXITCODE -eq 0 -and ($systemInfo -match 'Virtualization Enabled In Firmware: Yes')) {
                return $true
            }
            if ($systemInfo -match 'Virtualization Enabled In Firmware: No') {
                return $false
            }
        }
        catch {}
    }

    return $null
}

# --- 1. PowerShell version -----------------------------------------------------------
Write-Step "Checking PowerShell version"
if ($PSVersionTable.PSVersion.Major -ge 7) {
    Write-Ok "PowerShell $($PSVersionTable.PSVersion) detected."
}
else {
    Write-Warn "PowerShell $($PSVersionTable.PSVersion) detected - PowerShell 7+ is recommended. Install from https://aka.ms/powershell."
}

# --- 2. .NET 10 SDK (LTS) -------------------------------------------------------------
Write-Step "Checking .NET SDK (need 10.x LTS)"
$hasDotnet10 = $false
if (Test-CommandExists 'dotnet') {
    $sdks = dotnet --list-sdks 2>$null
    if ($sdks -match '^10\.') {
        Write-Ok "A .NET 10 SDK is already installed."
        $hasDotnet10 = $true
    }
}
if (-not $hasDotnet10) {
    Write-Warn ".NET 10 SDK not found. Installing..."
    if (Invoke-Winget 'Microsoft.DotNet.SDK.10' '.NET 10 SDK') {
        Write-Ok ".NET 10 SDK installed. You may need to open a new shell for PATH changes to apply."
    }
}

# --- 3. Node.js 24 (LTS) via nvm-windows -----------------------------------------------
Write-Step "Checking Node.js (need 24.x LTS via nvm-windows)"
if (-not (Test-CommandExists 'nvm')) {
    Write-Warn "nvm-windows not found. Installing..."
    if (Invoke-Winget 'CoreyButler.NVMforWindows' 'nvm-windows') {
        Write-Warn "nvm-windows was just installed - this requires a NEW shell session to pick up PATH changes."
        Write-Warn "Re-run this script in a new PowerShell window to continue Node.js setup."
    }
}
else {
    Write-Host "  Ensuring Node 24 (latest LTS) is installed and active via nvm..."
    nvm install 24 --latest-npm | Out-Null
    nvm use 24 | Out-Null
    Refresh-PathForCurrentSession

    $nodeVersion = Get-NodeVersion
    if ($nodeVersion -like 'v24*') {
        Write-Ok "Node.js $nodeVersion active."
    }
    else {
        $detail = "Open a new PowerShell window or run 'nvm use 24' manually."
        if ($env:NVM_HOME) { $detail = "$detail Checked $env:NVM_HOME for node.exe." }
        Write-Warn "Node.js is not available in this session after nvm setup. $detail"
        Write-Err "Node.js could not be activated for this session. Re-open PowerShell and re-run bootstrap."
    }
}

# --- 4. Docker Desktop (for local Postgres) --------------------------------------------
Write-Step "Checking Docker (used to run local PostgreSQL for EF Core)"
# Separate flags: the daemon answering says nothing about whether the container actually started.
$dockerReady = $false
$postgresStarted = $false
$virtualizationStatus = Test-VirtualizationEnabled
if ($null -ne $virtualizationStatus) {
    if ($virtualizationStatus) {
        Write-Ok "Virtualization support appears enabled in firmware."
    }
    else {
        Write-Warn "Virtualization support appears disabled in firmware. Docker Desktop may fail to start containers."
        Write-Warn "Enable virtualization in BIOS/UEFI, or disable this check if your machine does not require it."
    }
}
else {
    Write-Warn "Could not determine virtualization status from the current environment."
}

if (-not (Test-CommandExists 'docker')) {
    Write-Warn "Docker not found. Installing Docker Desktop..."
    if (Invoke-Winget 'Docker.DockerDesktop' 'Docker Desktop') {
        Write-Warn "Docker Desktop was just installed. It requires a manual first-run (accept the license, finish setup) and a system restart may be needed."
        Write-Warn "After Docker Desktop is up and running, re-run this script to start the Postgres container."
    }
}
else {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) {
        Write-Ok "Docker is installed and running."
        $dockerReady = $true
    }
    else {
        Write-Err "Docker is installed but the daemon isn't running. Start Docker Desktop, then re-run this script."
    }
}

if ($dockerReady) {
    Write-Host "  Starting local Postgres container (docker compose up -d db)..."
    docker compose -f $composeFile up -d db
    if ($LASTEXITCODE -eq 0) {
        Write-Ok "Postgres container is up (see docker-compose.yml)."
        $postgresStarted = $true
    }
    else {
        Write-Err "Failed to start the Postgres container via docker compose. Check the output above."
    }
}

# --- 5. dotnet-ef global tool -----------------------------------------------------------
Write-Step "Checking dotnet-ef global tool"
if (Test-CommandExists 'dotnet') {
    $globalTools = dotnet tool list --global 2>$null
    if ($globalTools -match 'dotnet-ef') {
        Write-Host "  Updating dotnet-ef to the latest version..."
        dotnet tool update --global dotnet-ef | Out-Null
        Write-Ok "dotnet-ef updated."
    }
    else {
        Write-Host "  Installing dotnet-ef..."
        dotnet tool install --global dotnet-ef | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Ok "dotnet-ef installed."
        }
        else {
            Write-Err "Failed to install the dotnet-ef global tool."
        }
    }
}
else {
    Write-Err "dotnet CLI not found - cannot install dotnet-ef. Install the .NET SDK first and re-run."
}

# --- 6. Project setup: restore/install --------------------------------------------------
Write-Step "Restoring backend packages (dotnet restore)"
if (Test-Path $backendDir) {
    Push-Location $backendDir
    try {
        dotnet restore
        if ($LASTEXITCODE -eq 0) { Write-Ok "Backend packages restored." }
        else { Write-Err "dotnet restore failed in $backendDir." }
    }
    finally {
        Pop-Location
    }
}
else {
    Write-Err "Backend folder not found at $backendDir."
}

Write-Step "Installing frontend dependencies (npm install)"
if (Test-Path $frontendDir) {
    if (-not (Test-CommandExists 'npm')) {
        Write-Err "npm is not available. Install Node.js 24 and re-run bootstrap."
    }
    else {
        Push-Location $frontendDir
        try {
            npm install
            if ($LASTEXITCODE -eq 0) { Write-Ok "Frontend dependencies installed." }
            else { Write-Err "npm install failed in $frontendDir." }
        }
        finally {
            Pop-Location
        }
    }
}
else {
    Write-Err "Frontend folder not found at $frontendDir."
}

# --- 7. Database migrations -------------------------------------------------------------
Write-Step "Applying database migrations (dotnet ef database update)"
$migrationHint = "Run 'dotnet ef database update' from the backend folder once that is resolved."
if (-not $dockerReady) {
    Write-Warn "Skipped: Docker isn't running. $migrationHint"
}
elseif (-not $postgresStarted) {
    # Reported above; polling a container that was never created would only add a misleading timeout.
    Write-Warn "Skipped: the Postgres container did not start. $migrationHint"
}
elseif (-not (Test-CommandExists 'dotnet')) {
    Write-Warn "Skipped: the dotnet CLI is unavailable."
}
elseif (-not (Test-Path $backendDir)) {
    Write-Err "Backend folder not found at $backendDir."
}
else {
    # 'docker compose up -d' returns as soon as the container starts, which is before Postgres
    # accepts connections, so migrations applied immediately would fail on a cold volume.
    $dbReady = $false
    foreach ($attempt in 1..30) {
        docker exec kurle-postgres pg_isready -U kurle -d kurle_dev *> $null
        if ($LASTEXITCODE -eq 0) {
            $dbReady = $true
            break
        }
        Start-Sleep -Seconds 1
    }

    if (-not $dbReady) {
        Write-Err "Postgres did not start accepting connections within 30s. Run 'dotnet ef database update' manually once it is healthy."
    }
    else {
        Push-Location $backendDir
        try {
            dotnet ef database update
            if ($LASTEXITCODE -eq 0) {
                Write-Ok "Database schema is up to date."
            }
            else {
                Write-Err "dotnet ef database update failed. See section 4.3 of README.md."
            }
        }
        finally {
            Pop-Location
        }
    }
}

# --- 8. Summary ---------------------------------------------------------------------------
Write-Step "Summary"
function Show-VersionOf($label, $command) {
    if (Test-CommandExists $command) {
        try {
            $version = & $command --version 2>$null | Select-Object -First 1
            Write-Host ("  {0,-12}: {1}" -f $label, $version)
        }
        catch {
            Write-Host ("  {0,-12}: (found, but --version failed)" -f $label)
        }
    }
    else {
        Write-Host ("  {0,-12}: not found" -f $label) -ForegroundColor Yellow
    }
}

Show-VersionOf 'dotnet' 'dotnet'
if (Test-CommandExists 'node') { Write-Host ("  {0,-12}: {1}" -f 'node', (node -v)) }
if (Test-CommandExists 'npm') { Write-Host ("  {0,-12}: {1}" -f 'npm', (npm -v)) }
Show-VersionOf 'docker' 'docker'
if (Test-CommandExists 'dotnet') {
    $efVersion = dotnet ef --version 2>$null
    Write-Host ("  {0,-12}: {1}" -f 'dotnet-ef', $efVersion)
}
if ($dockerReady) {
    docker ps --filter "name=kurle-postgres" --format "  postgres    : {{.Status}}"
}

if ($script:failures.Count -eq 0) {
    Write-Host ""
    Write-Host "Bootstrap complete. Backend: cd backend; dotnet run  |  Frontend: cd frontend; npm run dev" -ForegroundColor Green
    exit 0
}
else {
    Write-Host ""
    Write-Host "Bootstrap finished with $($script:failures.Count) issue(s) to address:" -ForegroundColor Red
    foreach ($f in $script:failures) { Write-Host "  - $f" -ForegroundColor Red }
    exit 1
}

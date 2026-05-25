# Build a standalone APK (no Metro / PC required on phone).
param(
    [switch]$Debug,
    [switch]$ForceClean
)

$ErrorActionPreference = "Stop"
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $projectRoot

Write-Host "Queen Cobra Zainab - APK Build" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: npm not found. Install Node.js LTS." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

$env:JAVA_HOME = if ($env:JAVA_HOME) { $env:JAVA_HOME } else { "C:\Program Files\Android\Android Studio\jbr" }
$env:ANDROID_HOME = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "D:\DevData\Android\Sdk" }
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path = "C:\Program Files\nodejs;$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;" + $env:Path

function Stop-GradleDaemons {
    $gradlew = Join-Path $projectRoot "android\gradlew.bat"
    if (Test-Path $gradlew) {
        Write-Host "Stopping Gradle daemons..." -ForegroundColor DarkGray
        Push-Location (Join-Path $projectRoot "android")
        try { & .\gradlew.bat --stop 2>$null } catch {}
        Pop-Location
        Start-Sleep -Seconds 2
    }
}

function Test-AndroidProjectReady {
    $gradlew = Join-Path $projectRoot "android\gradlew.bat"
    $appGradle = Join-Path $projectRoot "android\app\build.gradle"
    return (Test-Path $gradlew) -and (Test-Path $appGradle)
}

function Remove-BrokenAndroidFolder {
    $androidDir = Join-Path $projectRoot "android"
    if (-not (Test-Path $androidDir)) { return $true }

    Write-Host "Removing broken android folder..." -ForegroundColor Yellow
    Stop-GradleDaemons

    for ($i = 1; $i -le 3; $i++) {
        try {
            Remove-Item -LiteralPath $androidDir -Recurse -Force -ErrorAction Stop
            return $true
        } catch {
            Write-Host "  Attempt $i failed (folder locked). Close Android Studio / emulator." -ForegroundColor DarkYellow
            Start-Sleep -Seconds 3
        }
    }
    return -not (Test-Path $androidDir)
}

$gradlewPath = Join-Path $projectRoot "android\gradlew.bat"

if ($ForceClean -or -not (Test-AndroidProjectReady)) {
    if (-not (Test-AndroidProjectReady)) {
        Write-Host "Android project missing - running prebuild..." -ForegroundColor Yellow
    }

    Stop-GradleDaemons
    Write-Host "Generating Android project (expo prebuild --clean)..." -ForegroundColor Yellow
    npx expo prebuild --platform android --clean

    if (-not (Test-AndroidProjectReady)) {
        Write-Host "Prebuild --clean failed. Retrying without clean..." -ForegroundColor Yellow
        if (Remove-BrokenAndroidFolder) {
            npx expo prebuild --platform android
        } elseif (-not (Test-AndroidProjectReady)) {
            Write-Host "ERROR: android folder is locked." -ForegroundColor Red
            Write-Host "Close Android Studio, stop java.exe in Task Manager, delete android folder, retry." -ForegroundColor Yellow
            exit 1
        }
    }
} else {
    Write-Host "Android project found - syncing (no clean)..." -ForegroundColor Green
    npx expo prebuild --platform android
}

$wrapper = Join-Path $projectRoot "android\gradle\wrapper\gradle-wrapper.properties"
if (Test-Path $wrapper) {
    (Get-Content $wrapper) -replace 'gradle-9\.[0-9.]+-(bin|all)\.zip', 'gradle-8.13-bin.zip' | Set-Content $wrapper
    Write-Host "Gradle wrapper pinned to 8.13" -ForegroundColor Green
}

Write-Host "JAVA_HOME: $env:JAVA_HOME" -ForegroundColor Cyan
Write-Host "ANDROID_HOME: $env:ANDROID_HOME" -ForegroundColor Cyan

if (-not (Test-Path $gradlewPath)) {
    Write-Host "ERROR: gradlew not found." -ForegroundColor Red
    exit 1
}

if ($Debug) {
    $env:NODE_ENV = "development"
    Write-Host "WARNING: DEBUG APK needs Metro on your PC." -ForegroundColor Yellow
} else {
    $env:NODE_ENV = "production"
    Write-Host "Embedding JavaScript bundle..." -ForegroundColor Yellow
    npx expo export:embed --platform android --dev false --eager
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to embed JS bundle." -ForegroundColor Red
        exit 1
    }
}

Push-Location (Join-Path $projectRoot "android")
try {
    if ($Debug) {
        Write-Host "Building DEBUG APK..." -ForegroundColor Yellow
        & .\gradlew.bat assembleDebug
        $apk = "app\build\outputs\apk\debug\app-debug.apk"
    } else {
        Write-Host "Building RELEASE APK..." -ForegroundColor Yellow
        & .\gradlew.bat assembleRelease
        $apk = "app\build\outputs\apk\release\app-release.apk"
    }

    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed." -ForegroundColor Red
        exit 1
    }

    $fullPath = Join-Path (Get-Location) $apk
    if (-not (Test-Path $fullPath)) {
        Write-Host "ERROR: APK not found." -ForegroundColor Red
        exit 1
    }

    $sizeMb = [math]::Round((Get-Item $fullPath).Length / 1MB, 1)

    Write-Host ""
    Write-Host "SUCCESS! APK ready:" -ForegroundColor Green
    Write-Host $fullPath -ForegroundColor White
    Write-Host "Size: $sizeMb MB" -ForegroundColor White
    Write-Host ""
    Write-Host "Install: adb install -r $fullPath" -ForegroundColor Cyan
} finally {
    Pop-Location
}

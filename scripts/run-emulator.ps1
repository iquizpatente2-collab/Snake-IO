# Run Snake IO on Android emulator (like flutter run)
$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $ProjectRoot

$env:JAVA_HOME = if ($env:JAVA_HOME) { $env:JAVA_HOME } else { "C:\Program Files\Android\Android Studio\jbr" }
$env:ANDROID_HOME = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "D:\DevData\Android\Sdk" }
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path = "C:\Program Files\nodejs;$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;" + $env:Path

$AvdName = "Pixel_7"

function Test-EmulatorBooted {
    param([string]$Serial)
    if (-not $Serial) { return $false }
    $boot = adb -s $Serial shell getprop sys.boot_completed 2>$null
    return ($boot -match "1")
}

function Get-EmulatorSerial {
    $line = adb devices | Select-String "emulator-\d+\s+device" | Select-Object -First 1
    if (-not $line) { return $null }
    return ($line.ToString() -split "\s+")[0]
}

Write-Host "Snake IO - Run on Emulator" -ForegroundColor Cyan

$emulatorSerial = Get-EmulatorSerial
if (-not (Test-EmulatorBooted $emulatorSerial)) {
    Write-Host "Starting emulator: $AvdName ..." -ForegroundColor Yellow
    Write-Host "Tip: If the window is blank, start Pixel_7 from Android Studio > Device Manager." -ForegroundColor DarkGray

    Start-Process -FilePath "emulator" -ArgumentList @(
        "-avd", $AvdName,
        "-gpu", "host",
        "-no-snapshot-save"
    ) -WindowStyle Normal

    $deadline = (Get-Date).AddMinutes(5)
    do {
        Start-Sleep -Seconds 5
        $emulatorSerial = Get-EmulatorSerial
    } while (-not $emulatorSerial -and (Get-Date) -lt $deadline)

    if (-not $emulatorSerial) {
        Write-Host "ERROR: Emulator did not appear in adb devices." -ForegroundColor Red
        Write-Host "Open Android Studio > Device Manager > Play on Pixel_7, then run: npm run android" -ForegroundColor Yellow
        exit 1
    }

    Write-Host "Waiting for Android to finish booting on $emulatorSerial ..." -ForegroundColor Yellow
    $bootDeadline = (Get-Date).AddMinutes(5)
    do {
        Start-Sleep -Seconds 4
    } while (-not (Test-EmulatorBooted $emulatorSerial) -and (Get-Date) -lt $bootDeadline)

    if (-not (Test-EmulatorBooted $emulatorSerial)) {
        Write-Host "ERROR: Emulator started but did not finish booting." -ForegroundColor Red
        Write-Host "Try starting Pixel_7 manually from Android Studio Device Manager." -ForegroundColor Yellow
        exit 1
    }
}

$env:ANDROID_SERIAL = $emulatorSerial
Write-Host "Using device: $emulatorSerial" -ForegroundColor Green

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing npm packages..." -ForegroundColor Yellow
    npm install
}

if (-not (Test-Path "android")) {
    Write-Host "Generating android folder (first time)..." -ForegroundColor Yellow
    npx expo prebuild --platform android
}

Write-Host "Building and launching app on emulator..." -ForegroundColor Yellow
npx expo run:android

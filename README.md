# 🐍 Snake IO — React Native Game

A feature-rich single-player Snake game for **Android & iOS** built with **React Native (Expo)**.

## Features

- Smooth grid-based movement with animated snake sliding
- 3 lives, bonus life (blinks 8 sec), lose life = −200 score + shorter snake
- Food: Apple (10), Banana (20), Grapes (30 — very rare)
- Difficulty stages: Easy → Medium (500 pts) → Hard (1000 pts) → Extreme (1200+ pts)
- Level up every 100 points
- Obstacles, random bombs (vanish after 15 sec)
- Power-ups: Magnet, Speed Compensator, Shield
- Custom snake head — real person photo or cartoon face from gallery/camera
- 6 snake skin color options
- Pause / Resume / Auto-save & resume after closing app
- Rules screen, splash logo, victory animation
- Top 5 high scores (player name for first 5 games)

## Prerequisites

1. Install **Node.js LTS** (includes npm): https://nodejs.org/
2. Install **Expo Go** on your phone (Google Play / App Store)
3. For Android builds: Android Studio (optional, for emulator)

## Setup & Run

```bash
# 1. Open terminal in this folder
cd "c:\Users\Usama\SNAKE GAME"

# 2. Install dependencies
npm install

# 3. Start the dev server
npx expo start

# 4. Scan the QR code with Expo Go (Android) or Camera app (iOS)
```

## Assets

Add these PNG files to the `assets/` folder (or Expo will use defaults):

- `assets/icon.png` — 1024×1024 app icon
- `assets/splash.png` — 1284×2778 splash screen
- `assets/adaptive-icon.png` — 1024×1024 Android adaptive icon

## Controls

- **Swipe** on the game board to change direction
- **D-pad** buttons at the bottom
- **⏸ button** to pause (game auto-saves)

## Project Structure

```
src/
  components/   # Game board, snake, food, HUD, D-pad
  constants/    # Game rules, colors, difficulty values
  game/         # Game engine, reducer, spawn logic
  hooks/        # Game loop, auto-save
  screens/      # Splash, rules, menu, game, settings
  storage/      # AsyncStorage persistence
  types/        # TypeScript types
```

## Build APK (install on phone — like Flutter)

See **[BUILD_APK.md](./BUILD_APK.md)** for full steps.

Quick command (needs Node.js + Android SDK, same as Flutter):

```bash
cd "c:\Users\Usama\SNAKE GAME"
npm install
npm run build:apk
```

APK file:

```
android\app\build\outputs\apk\release\app-release.apk
```

Or run the PowerShell script:

```powershell
.\scripts\build-apk.ps1
```

### Custom face on snake

1. Open **Settings** in the game  
2. **Choose Face from Gallery** — any person or cartoon image  
3. **Take Photo** — use camera for a real face  
4. Crop around the face; it shows as a round cartoon head on the snake  

## Build for Production (cloud)

```bash
npm install -g eas-cli
eas login
npm run build:apk:cloud
```

---

Made with React Native + Expo 🎮

# Build APK (like Flutter `flutter build apk`)

Two ways to get an **APK** file you can install on your phone — same idea as Flutter.

---

## Required environment variables (Windows)

Your Flutter setup already has these — set them once:

| Variable | Value |
|----------|-------|
| **JAVA_HOME** | `C:\Program Files\Android\Android Studio\jbr` |
| **ANDROID_HOME** | `D:\DevData\Android\Sdk` |
| **ANDROID_SDK_ROOT** | `D:\DevData\Android\Sdk` |

### Set via PowerShell (run once):

```powershell
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Android\Android Studio\jbr", "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "D:\DevData\Android\Sdk", "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", "D:\DevData\Android\Sdk", "User")
```

Then **restart Cursor** and verify:

```powershell
java -version
echo $env:JAVA_HOME
```

---

## Option A — Local build (recommended if you use Flutter already)

You already have **Android Studio / SDK** for Flutter. Use the same setup.

### One-time setup

1. Install **Node.js LTS**: https://nodejs.org/
2. Install **JDK 17** (Android Studio usually includes this)
3. Set environment variable **ANDROID_HOME** to your SDK path, e.g.  
   `C:\Users\Usama\AppData\Local\Android\Sdk`
4. Add to PATH: `%ANDROID_HOME%\platform-tools` and `%ANDROID_HOME%\tools`

### Build APK

Open PowerShell in the project folder:

```powershell
cd "c:\Users\Usama\SNAKE GAME"

# Install packages (first time only)
npm install

# Generate native Android project + build release APK
npm run build:apk
```

**APK output location:**

```
android\app\build\outputs\apk\release\app-release.apk
```

Copy this file to your phone and install it (enable “Install unknown apps” if asked).

### Debug APK (faster, for testing)

```powershell
npm run build:apk:debug
```

Output: `android\app\build\outputs\apk\debug\app-debug.apk`

---

## Option B — Cloud build with EAS (no local Android SDK)

```powershell
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

When finished, Expo gives you a **download link** for the APK.

---

## Compare with Flutter

| Flutter | This project (Expo) |
|---------|---------------------|
| `flutter build apk` | `npm run build:apk` |
| `build/app/outputs/flutter-apk/app-release.apk` | `android/app/build/outputs/apk/release/app-release.apk` |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm` not found | Install Node.js LTS and restart terminal |
| `SDK location not found` | Set `ANDROID_HOME` environment variable |
| `gradlew` failed | Open Android Studio once, install SDK Platform 34+ |
| APK won’t install | Uninstall old version or change `version` in `app.json` |

---

## Custom snake face in APK

After installing the APK:

1. Open **Settings** in the game  
2. Tap **Choose Face from Gallery** or **Take Photo**  
3. Crop the face in the square editor  
4. The face is saved inside the app and shows as a round cartoon head on the snake

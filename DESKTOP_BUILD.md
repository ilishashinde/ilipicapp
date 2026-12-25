# Building ilipic Desktop Installers (.exe & .dmg)

Because macOS `.dmg` and Windows `.exe` installers must be compiled with native platform tools, this project includes ready-to-use Electron packaging (`electron/main.cjs`, `electron-builder.json`) and an automated GitHub Actions workflow (`.github/workflows/build-desktop.yml`).

## Option 1: Build Both in the Cloud (Recommended)
1. Push or sync this repository to GitHub.
2. Open the **Actions** tab in your GitHub repository.
3. Select **Build Desktop Installers (.exe & .dmg)** and click **Run workflow**.
4. Download both finished installers from the workflow run's **Artifacts**:
   - `ilipic-windows-exe` → `ilipic-Setup-1.0.0-x64.exe`
   - `ilipic-macos-dmg` → `ilipic-1.0.0-arm64.dmg` (Apple Silicon) & `ilipic-1.0.0-x64.dmg` (Intel)

## Option 2: Build Locally on Your Computer
Make sure Node.js 22+ is installed, then run:

```bash
npm install
npm install --no-save electron electron-builder
npm run build
```

- **Windows (`.exe`)**: `npm run desktop:win`
- **macOS (`.dmg`)**: `npm run desktop:mac`

Finished installers are saved inside the `release/` folder.

# Velavan Steels Desktop

Desktop application built with Electron.

## Quick Start: Clone to Publish

### 1. Clone the repository
```powershell
git clone <your-repo-url>
cd velavan_steels
```

### 2. Install dependencies
```powershell
cd electron-app
npm install
```

### 3. Run locally
```powershell
npm start
```

### 4. Bump version & push tag
Choose the version bump based on your changes (`MAJOR.MINOR.PATCH`):
```powershell
npm version patch   # bug fix: 1.4.1 -> 1.4.2
# OR
npm version minor   # new feature: 1.4.1 -> 1.5.0
# OR
npm version major   # breaking change: 1.4.1 -> 2.0.0
# OR
npm version 1.6.0   # set an exact version

git push origin main --tags
```

### 5. Build & publish release
1. **Via GitHub Actions (Recommended):** Pushing the `v*.*.*` tag automatically triggers the release workflow, which builds the Windows installer and uploads `latest.yml` + `.exe` as a **draft** release on GitHub.
2. **Or locally:**
   ```powershell
   # Load GH_TOKEN from root .env
   cd ..
   $env:GH_TOKEN = (Get-Content .env -ErrorAction SilentlyContinue | Select-String "^GH_TOKEN=").ToString().Split("=")[1]
   cd electron-app
   npx electron-builder --win -p always
   ```

### 6. Publish the draft on GitHub
Go to the repository's **Releases** page on GitHub, review the draft release (confirming `.exe` and `latest.yml` are attached), and click **Publish release**.

### 7. Undo / Delete a version (if bumped by mistake)
1. **Delete local tag & undo the `npm version` commit** (before pushing):
   ```powershell
   git tag -d v1.4.2
   git reset --hard HEAD~1
   ```
2. **Delete the tag from GitHub** (if already pushed):
   ```powershell
   git push origin --delete v1.4.2
   ```
3. **Delete the GitHub Release** (if created):
   Go to **Releases** on GitHub, open the release, and click **Delete**.

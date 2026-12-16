# ZJ19 Android / Windows hybrid offline packages

Both native applications use the same original-first strategy as GitHub Pages:

1. Start with the original multi-file Three.js campus page.
2. Load the JavaScript, CSS, GLB model and twelve campus images from the app's local package.
3. If the original script, stylesheet or GLB model fails, or model loading takes longer than 45 seconds, automatically switch to the packaged `offline.html`.
4. The fallback HTML embeds its JavaScript, CSS, GLB and twelve WebP images. It has no separate runtime asset requests.

## Android

Capacitor packages the original page, local assets and single-file fallback into the APK. After installation, the app does not need GitHub Pages or a CDN.

## Windows

Electron serves the packaged original page and local assets through a secure `campus://` scheme, so the original page can fetch the local GLB model. If it fails, the page automatically navigates to the packaged `offline.html`.

## Local build

Run from this directory:

```bash
npm install
node prepare.mjs
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

For Windows, run on Windows:

```bash
npm install
node prepare.mjs
npm run desktop:package
```

The Android workflow produces a debug APK, not a Play Store production-signed build. The Windows ZIP is not code-signed, so SmartScreen may show an unknown-publisher warning.

# ZJ19 Android / Windows offline packages

This wrapper packages the published `../offline.html` as a local application asset.

- Android: Capacitor APK. The single-file campus guide is copied into the APK.
- Windows: Electron ZIP. The Electron runtime and the single-file campus guide are included.
- Runtime network dependency: none. The GLB model, JavaScript, CSS and twelve WebP images are embedded in the HTML.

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

For Windows desktop, on Windows:

```bash
npm install
node prepare.mjs
npm run desktop:package
```

The Android workflow produces a debug APK. It can be installed for testing; a Play Store production release would need a separately managed signing key. The Windows ZIP is not code-signed, so Windows SmartScreen may show a warning.

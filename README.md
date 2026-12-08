# TYPE IN

A skeuomorphic, tactile typewriter note-taking app with paper-feed physics, 3D top paper fold motion, a moving printhead carriage, synthesized Web Audio mechanics, Desk Lamp spotlight dark mode, 3 font styles, 5 paper tints (including Pure White), and instant JPG export.

## Platforms
- **Web**: Responsive mobile-first PWA/SPA (`npm run build` produces a single self-contained `dist/index.html`).
- **Windows (`.exe`)**: Electron desktop build sized dynamically to fit Windows displays (`workAreaSize` clamped, resizable down to `320×540`).
- **Android (`.apk`)**: Capacitor Android build configured with `adjustResize`, safe-area insets, and fixed `textZoom=100` for crisp display and keyboard fitting.

## Development
```bash
npm install
npm run dev
```

### Build Windows `.exe`
```bash
npm run electron:build
```

### Build Android `.apk`
```bash
npm run android:sync
cd android && ./gradlew assembleRelease
```

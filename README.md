# The Great Christmas Dash

A portrait-mode pixel-art endless runner starring Rudolph.

## Run locally
Open `index.html` in a browser for a quick desktop preview. For full PWA/service-worker testing, serve the folder over localhost (for example with VS Code Live Server).

## Publish with GitHub Pages
1. Push the contents of this folder to the root of your GitHub repository.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then Save.
5. Wait for the Pages URL to appear. Open it in Safari on the iPhone.

## Add to iPhone Home Screen
1. Open the GitHub Pages URL in Safari.
2. Tap Share.
3. Choose **Add to Home Screen**.
4. Give it the name “Christmas Dash” and tap Add.

The service worker caches the core game files after the first successful online load. The first visit needs internet.

## Controls
- iPhone/iPad: swipe or drag left/right.
- Desktop: left/right arrows or A/D.
- Pause: pause button in the top-right corner.

## Current build
Version 0.1 — first playable prototype. Art is drawn in pixel-style canvas primitives so the game runs without external asset downloads. Dedicated sprite sheets, music, richer animation and native iOS packaging can be added in later iterations.

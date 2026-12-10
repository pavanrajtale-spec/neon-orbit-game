# Neon Orbit — HTML5 Game

An original, responsive arcade survival game made with HTML, CSS and vanilla JavaScript.

## Files
- `index.html` — game page and interface
- `style.css` — responsive neon styling
- `game.js` — gameplay, controls, scoring and synthesized audio
- `manifest.json` — installable web app metadata
- `sw.js` — offline caching service worker
- `assets/icon.svg` — app icon

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser to play.
3. For the service worker / installable PWA features, serve the folder over HTTPS or localhost.

## Publish online (free options)
### GitHub Pages
1. Create a GitHub repository.
2. Upload the contents of this folder (not the ZIP itself).
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for the published URL to appear.

### Netlify
1. Open Netlify and sign in.
2. Choose **Add new site → Deploy manually**.
3. Drag the extracted `neon_orbit_game` folder into the deploy area.
4. Netlify will provide a public HTTPS URL.

## Controls
- Desktop: A / D or Left / Right arrow keys
- Mobile: drag on the playfield or use the on-screen arrows
- Collect cyan energy orbs; avoid red shards
- Sound effects and a simple synthesized background loop are generated with the Web Audio API (no audio files required)

## Notes
- Audio starts after the first user interaction because browsers restrict autoplay.
- The Google Fonts import is optional; the game falls back to system fonts if unavailable.
- No external game engine or third-party game assets are required.


## Install on a phone (PWA)
The site is configured as an installable web app.
- Publish it to an HTTPS host first (GitHub Pages or Netlify).
- iPhone: open the published URL in Safari → Share → Add to Home Screen.
- Android: open the URL in Chrome → menu → Install app (or Add to Home screen).
- The app shell is cached for offline reopening after the first successful load.

## Visual upgrade
The ship now has layered metallic-style hull, cockpit, engine flame and a perspective flight-lane grid. This is a lightweight 2.5D canvas treatment, not a full 3D engine scene.

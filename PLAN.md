# SLEEPER — Implementation Plan

## Concept
**SLEEPER** is an interactive, scroll-driven nocturnal train journey from **21:40 to 05:55** seen from a sleeper-class compartment window. As the visitor scrolls down a `700vh` vertical track, the sky shifts from deep midnight indigo (`#0a1020`) to warm dawn amber (`#f3c77a`), passing five stations with quiet, tactile micro-interactions.

## Architecture
1. **Foundation (`src/data/stations.js`, `src/utils/color.js`, `src/index.css`, `index.html`)**
   - `stations.js`: Defines `JOURNEY_START_MINUTES`, `JOURNEY_END_MINUTES`, `formatJourneyClock`, `BRIDGE_RANGE`, `FINALE_RANGE`, and the 5 `STATIONS` (`neemrana`, `dhulkot`, `sarai-pul`, `kuhasa`, `subah`).
   - `color.js`: Numeric interpolation (`clamp`, `lerp`, `mapRange`) and hex color interpolation (`lerpColor`, `getSkyColor`).
   - `index.css`: Nocturnal palette variables, hidden scrollbars, `body.locked-scroll`, fixed `.window-viewport`, compartment `.window-frame`, `.curtain`, `.tea-glass`/`.steam-wisp`, `.mist-blob`, `.fog-canvas`, `.hud-bar`, `.station-card`, `.intro-overlay`, `.ticket-card`, `.finale-overlay`, reduced-motion overrides, and responsive breakpoints (`1440px`, `1024px`, `390px`).
2. **State & Hooks**
   - Scroll progress hook mapping `window.scrollY` across the `700vh` `.scroll-track` to normalized `progress ∈ [0, 1]`.
   - Web Audio ambient soundscape hook (optional rail clack / nocturnal hum / dawn birdsong toggle).
   - Custom cursor tracking & fog-wipe state.
3. **Scene & UI Components**
   - Intro boarding screen (`.intro-overlay` + `.ticket-card`) locking scroll until boarded.
   - Multi-layered exterior sky, stars, parallax terrain, bridge crossing (`BRIDGE_RANGE`), and passing station silhouettes.
   - Interactive station vignettes: chai vendor, lit window, sleeping passenger silhouette, wipeable fogged glass (`<canvas>`), and rising sun.
   - HUD clock/progress bar (`.hud-bar`), station caption cards (`.station-card`), and dawn finale overlay (`.finale-overlay`).
4. **Verification**
   - `npm run build` production bundle verification.
   - Desktop & mobile responsive checks (`1440px`, `1024px`, `390px`) and reduced-motion behavior.

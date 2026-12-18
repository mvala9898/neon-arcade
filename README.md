# NEON ARCADE

An interactive browser mini-game hub built with HTML5, CSS3, JavaScript, and React.js (Vite).

## Games Included
- **Neon Snake** (`/games/neon-snake`): 60fps HTML5 canvas snake with particle effects, bonus orbs, 3 speed modes, keyboard & touch D-pad controls.
- **Cyber 2048** (`/games/cyber-2048`): 4×4 sliding puzzle with 10-step Undo, swipe/keyboard/button controls, and high score persistence.
- **Memory Matrix** (`/games/memory-matrix`): 3D card-flip memory game with `4×4` & `6×4` modes, timer, and streak multipliers.
- **Quantum X/O** (`/games/quantum-xo`): Tic-Tac-Toe with Casual or Unbeatable Minimax AI plus 2-Player local mode.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & SEO Prerendering
```bash
npm run lint
npm run build
```
`vite.config.js` builds the React SPA and automatically generates prerendered static HTML files for each game route (`dist/games/*.html`) and `dist/404.html` with route-specific meta tags, canonical URLs, Open Graph/Twitter tags, and JSON-LD structured data.

# Sugar Road (candy board game)

Owner is new to coding. Keep every change small (one thing per request) and explain results in plain words, no jargon.

## Rules of the game
- 1 player (Pip) vs 1 computer (Bonbon Bot), taking turns.
- Roll a die (1-6) and move that many spaces along the winding road.
- Star spaces: draw a card. Color card = go to the next space of that color (double = twice). Kingdom card = warp to that kingdom (can move backward).
- Arrow spaces: shortcut that jumps ahead.
- Sticky Syrup spaces (dotted): miss your next turn.
- First to reach Sugarcrown Palace (last space) wins. Exact roll not needed.

## Files
- `index.html` page layout
- `css/style.css` colors and look
- `js/config.js` ALL names, pictures, special spaces, number of spaces (change this first)
- `js/board.js` draws the road and spaces (SVG)
- `js/cards.js` card deck
- `js/cpu.js` computer player
- `js/game.js` turns, moving, winning
- `assets/` pictures: `players/`, `kingdoms/`, `cards/`

## Art
- All art is placeholder SVG. To use her own drawing, replace the file and keep the same name, or add a new file (PNG is fine) and update its path in `js/config.js`.
- Square-ish images work best (players about 100x100, kingdoms about 100x100, card back 70x100).

## Style choices
- Plain HTML/CSS/JS, no frameworks, no build step, no modules (scripts load in order from index.html so it also works by double-clicking).
- Must work on phones (board scales to screen width).
- Original names and art only. Never use the Candy Land name, its characters, landmark names or art.

## Hosting
- GitHub Pages via `.github/workflows/pages.yml`, deploys on every push to `main`.
- Live at https://aliciawarddev.github.io/candy-game/

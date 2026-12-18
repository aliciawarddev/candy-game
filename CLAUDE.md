# Sugar Road (candy board game)

Owner is new to coding. Keep every change small (one thing per request) and explain results in plain words, no jargon.

## Rules of the game
- 2 to 4 players, any mix of people (Pip, Fizz, Jelly, Gumbo) and computers (Bonbon Bot, Taffy Bot, Gizmo Bot), shown as smiley face tokens (black, white, pink, blue), chosen in a box at the start. Players taking turns can never share a tile: land on someone and you hop ahead to the next free tile.
- Each turn, tap the candy pile to draw one candy (no die). Color candy = go to the next space of that color (double = twice, triple = three times). Rainbow candy = next rainbow start. Black candy = next black tile. Pink candy = go to that character's pink tile; only characters still ahead of you can be drawn. Nobody ever moves backward. The only punishment is a black tile (miss a turn). Landing on a character's pink tile (by moving there) lets you draw another candy. A badge above a token shows a missed turn. (There is no shield.)


- Rainbow tiles (striped, at both ends of each rainbow): land on the start end and you take the shortcut. There are 2 rainbows.
- Pink tiles: one right next to each character (5), plus the pink finish tile (Cotton Candy, no gift).
- Black tiles (6, spread out): miss your next turn.
- First to reach Sugarcrown Palace (last space) wins. Any color candy lands you on it (exact count not needed).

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
- Pink cards show a symbol from `assets/symbols/` (set by `symbol` in `js/config.js`). The six area pictures are in `assets/areas/` (cotton-candy, candy-canes, gumdrops, rock-candy, licorice, lollipops, PNG, about 465x465), set by the `img` paths in `js/config.js`. They show in the board circles and on the Characters page; if one is missing the colored circle shows. Replace a file with the same name to change it. The player faces, card back and title are still placeholders.
- Square-ish images work best (players about 100x100, kingdoms about 100x100, card back 70x100).

## Style choices
- Plain HTML/CSS/JS, no frameworks, no build step, no modules (scripts load in order from index.html so it also works by double-clicking).
- Must work on phones (board scales to screen width).
- Original names and art only. Never use the Candy Land name, its characters, landmark names or art.

## Hosting
- GitHub Pages via `.github/workflows/pages.yml`, deploys on every push to `main`.
- Live at https://aliciawarddev.github.io/candy-game/

## Extra pages
- `characters.html` shows each character (a place for her drawings), `cards.html` shows every card. Both are linked under the title in `index.html`, along with the "How to play" box.
- Fonts are saved in `assets/fonts` (Fredoka for text, Lilita One for the title), so nothing loads from the internet.
- A "New game" button is under the title. The game is saved in the browser (localStorage) after every turn.
- Setup box also has a Computer speed choice (slow/normal/fast). With two or more people, a "name's turn!" banner shows at each turn. "Play again" restarts with the same players.
- The characters are Rock Candy, Lemon Drop, Peppermint, Grape Gumdrop, Sour Apple and Cotton Candy (finish). Alicia plans to draw her own pictures for them (circles on the board and the Characters page).
- Later (ask her again): sound effects, phone/tablet testing.

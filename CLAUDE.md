# Sugar Road (candy board game)

Owner is new to coding. Keep every change small (one thing per request) and explain results in plain words, no jargon.

## Rules of the game
- 2 to 4 players, any mix of people (Pip, Fizz, Jelly, Gumbo) and computers (Bonbon Bot, Taffy Bot, Gizmo Bot), shown as smiley face tokens (black, white, pink, blue), chosen in a box at the start. Players taking turns can never share a tile: land on someone and you hop ahead to the next free tile.
- Each turn, tap the candy pile to draw one candy (no die). Color candy = go to the next space of that color (double = twice, triple = three times). Rainbow candy = next rainbow start. Black candy = next black tile. Pink candy = go to that character's pink tile; only characters still ahead of you can be drawn. Nobody ever moves backward. The only punishment is a black tile (miss a turn). Landing on a character's pink tile (by moving there) gives that character's gift: draw again (Lemon Drop, Sour Apple), a shield that blocks the next black tile (Rock Candy, Grape Gumdrop), or a hop ahead 3 tiles (Peppermint). A badge above a token shows a shield or a missed turn.
- When the bag runs out, refill it with the color candies only.
- (The rules are based on the 2025 board game rulebook Alicia supplied. We copy the mechanics only, never its names, characters or art. More rules from it are being added one at a time: same-space rule, split paths, 2-4 players, team mode.)
- Rainbow tiles (striped, at both ends of each rainbow): land on the start end and you take the shortcut. There are 2 rainbows.
- Pink tiles: one right next to each character (9). A pink candy sends you to the next pink tile.
- Black tiles (5, spread out): miss your next turn.
- First to reach Sugarcrown Palace (last space) wins. Any color candy lands you on it (exact count not needed).

## Story, characters, places (our own names; planned, being built in small steps)
Story: Queen Truffle's Sugarcrown has vanished. Pip and Bonbon Bot race along Sugar Road to find it.
Board shape, space count and color order follow the 1984 board Alicia chose. Candy themes match it, but every name and picture is our own.

Characters (candy theme: name):
- cotton candy king: King Floss
- frosting queen: Queen Meringue
- lollipop princess: Princess Bonnie Pop
- licorice villain: Count Black Twist
- peppermint lumberjack: Woodsman Wintergreen
- purple gumdrop: Gumbert
- peanut brittle granny: Granny Crackle
- molasses blob: Squelch
- gingerbread plum-tree keeper: Twiggle
- gingerbread mama: Mama Gingersnap
- chocolate swirl duke: Earl Ripple
- gooey chocolate granny: Nana Fondue

Places (candy theme: name). These replace the four old kingdoms.
- castle at the end: Sugarcrown Palace
- gingerbread plum trees: Gingersnap Plum Grove
- gumdrop pass: Gummy Gap
- gumdrop mountains: Gummy Peaks
- ice cream sea: Sorbet Sea
- licorice castle: Black Twist Tower
- lollipop woods: Swirl-Pop Forest
- molasses swamp: Treacle Marsh
- peanut brittle house: Crackle Cottage
- peppermint forest: Wintergreen Woods
- rainbow trail (the shortcut): Ribbon Rise

Perils (replace Sticky Syrup): you stay put until you draw a set color.
- Lost in Swirl-Pop Forest
- Stuck in Treacle Marsh
- Gooey Gummies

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

## Extra pages
- `characters.html` shows each character (a place for her drawings), `cards.html` shows every card. Both are linked under the title in `index.html`, along with the "How to play" box.
- Fonts are saved in `assets/fonts` (Fredoka for text, Lilita One for the title), so nothing loads from the internet.
- A "New game" button is under the title. The game is saved in the browser (localStorage) after every turn.

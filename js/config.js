// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 129, // worked out below: Start + 128 colored tiles + the extra pink, black and rainbow tiles
  // The colors repeat along the road in this order (read from the 1984 board: it starts red and ends purple).
  colors: [
    { name: 'red', hex: '#da545c' },
    { name: 'purple', hex: '#9243bc' },
    { name: 'yellow', hex: '#e4d34b' },
    { name: 'blue', hex: '#0b9ae4' },
    { name: 'orange', hex: '#da8a44' },
    { name: 'green', hex: '#52c393' },
  ],
  players: [
    { name: 'Pip', img: 'assets/players/player.svg', cpu: false },
    { name: 'Bonbon Bot', img: 'assets/players/cpu.svg', cpu: true },
  ],
  kingdoms: [
    { name: 'Orange Jelly', at: [175, 764], color: '#da8a44', space: 22, img: 'assets/kingdoms/plum-grove.svg' },
    { name: 'Rock Candy', at: [175, 1222], color: '#0b9ae4', space: 8, img: 'assets/kingdoms/wintergreen-woods.svg' },
    { name: 'Licorice', at: [514, 1034], color: '#222222', space: 75, img: 'assets/kingdoms/black-twist-tower.svg' },
    { name: 'Lemon Drop', at: [166, 157], color: '#e4d34b', space: 40, img: 'assets/kingdoms/gummy-peaks.svg' },
    { name: 'Chocolate', at: [476, 439], color: '#7b4a2a', space: 56, img: 'assets/kingdoms/crackle-cottage.svg' },
    { name: 'Peppermint', at: [796, 1253], color: '#da545c', space: 97, img: 'assets/kingdoms/swirl-pop-forest.svg' },
    { name: 'Grape Gumdrop', at: [800, 470], color: '#9243bc', space: 117, img: 'assets/kingdoms/sorbet-sea.svg' },
    { name: 'Sour Apple', at: [802, 764], color: '#52c393', space: 109, img: 'assets/kingdoms/treacle-marsh.svg' },
    { name: 'Cotton Candy', at: [752, 157], color: '#ffa6c9', space: 128, img: 'assets/kingdoms/sugarcrown-palace.svg' }, // keep this one last (the final tile)
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { fromId: 'ribbon-a', toId: 'ribbon-b', name: 'Ribbon Rise', rainbow: true },
    { fromId: 'arch-a', toId: 'arch-b', name: 'Candy Arch', rainbow: true },
    { fromId: 'gap-a', toId: 'gap-b', name: 'Gummy Gap', rainbow: true },
  ],
  rainbowColors: ['#9243bc', '#0b9ae4', '#52c393', '#e4d34b', '#da8a44', '#da545c'], // purple, blue, green, yellow, orange, red
  cardBack: 'assets/cards/card-back.svg',

  // Extra tiles that sit BETWEEN the colored tiles. "after: 30" means "right after the 30th colored tile".
  // (The 128 colored tiles are never replaced: these are added in between.)
  pinkColor: { name: 'pink', hex: '#ffc8dd' },   // pink tiles: a pink candy sends you to the next one
  blackColor: { name: 'black', hex: '#222222' }, // black tiles: you miss your next turn
  rainbowTileColor: { name: 'rainbow', hex: '#ffffff' }, // the tile at each end of a rainbow
  blackAfter: [15, 48, 85, 104, 120], // where the black (lose a turn) tiles go
  rainbowTiles: [ // the two ends of each rainbow, each one is its own tile
    { after: 23, id: 'gap-a' }, { after: 65, id: 'gap-b' },
    { after: 76, id: 'ribbon-a' }, { after: 101, id: 'ribbon-b' },
    { after: 51, id: 'arch-a' }, { after: 124, id: 'arch-b' },
  ],
};

// Build the list of every space on the road. Space 0 is Start, then the colored tiles in order,
// with the pink, rainbow and black tiles slipped in where they belong.
(() => {
  const inserts = [];
  // one pink tile by each character (right after them; the last character sits on the finish, so theirs goes just before)
  CONFIG.kingdoms.forEach((k, i) => {
    inserts.push({ after: i === CONFIG.kingdoms.length - 1 ? k.space - 1 : k.space, type: 'pink' });
  });
  CONFIG.blackAfter.forEach(n => inserts.push({ after: n, type: 'black' }));
  CONFIG.rainbowTiles.forEach(r => inserts.push({ after: r.after, type: 'rainbow', id: r.id }));

  const shift = n => n + inserts.filter(x => x.after < n).length; // colored tile number -> real space number
  CONFIG.kingdoms.forEach(k => { k.space = shift(k.space); });

  CONFIG.spaceColors = [null]; // what color is each space? (0 = Start, which is white)
  CONFIG.spaceKinds = ['start']; // what is each space? '', 'pink', 'black' or 'rainbow'
  const ids = {};
  const colorOf = { pink: CONFIG.pinkColor, black: CONFIG.blackColor, rainbow: CONFIG.rainbowTileColor };
  for (let n = 1; n <= 128; n++) {
    CONFIG.spaceColors.push(CONFIG.colors[(n - 1) % CONFIG.colors.length]);
    CONFIG.spaceKinds.push('');
    inserts.filter(x => x.after === n).forEach(x => {
      CONFIG.spaceColors.push(colorOf[x.type]);
      CONFIG.spaceKinds.push(x.type);
      if (x.id) ids[x.id] = CONFIG.spaceColors.length - 1;
    });
  }
  CONFIG.totalSpaces = CONFIG.spaceColors.length;
  CONFIG.shortcuts.forEach(s => { s.from = ids[s.fromId]; s.to = ids[s.toId]; });
})();

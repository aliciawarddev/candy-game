// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 87, // worked out below: Start + the colored tiles + the extra pink, black and rainbow tiles
  coloredTiles: 86, // how many colored tiles there are. 86 starts on red and ends on the 15th purple (it must be 2 more than a multiple of 6)
  // The colors repeat along the road in this order (read from the 1984 board: it starts red and ends purple).
  colors: [
    { name: 'red', hex: '#da545c' },
    { name: 'purple', hex: '#9243bc' },
    { name: 'yellow', hex: '#e4d34b' },
    { name: 'blue', hex: '#0b9ae4' },
    { name: 'orange', hex: '#da8a44' },
    { name: 'green', hex: '#52c393' },
  ],
  // Everyone who can play. The setup box picks how many people and how many computers (2 to 4 players in all).
  // The smiley face tokens, in the order players join (the first player gets the first face, and so on).
  faces: ['assets/players/face-black.svg', 'assets/players/face-white.svg', 'assets/players/face-pink.svg', 'assets/players/face-blue.svg'],
  humans: [
    { name: 'Pip', cpu: false },
    { name: 'Fizz', cpu: false },
    { name: 'Jelly', cpu: false },
    { name: 'Gumbo', cpu: false },
  ],
  bots: [
    { name: 'Bonbon Bot', cpu: true },
    { name: 'Taffy Bot', cpu: true },
    { name: 'Gizmo Bot', cpu: true },
  ],
  // What a character's pink tile gives you when you land on it: 'again' = draw another candy.
  giftText: { again: 'Draw another candy!', hop: 'Hop ahead 3 tiles!' },
  kingdoms: [
    { name: 'Rock Candy', gift: 'again', at: [241, 758], color: '#0b9ae4', space: 39, img: 'assets/areas/rock-candy.png', symbol: 'assets/symbols/rock-candy.png' },
    { name: 'Lemon Drop', gift: 'again', at: [240, 1212], color: '#e4d34b', space: 8, img: 'assets/areas/lollipops.png', symbol: 'assets/symbols/lollipop.png' },
    { name: 'Peppermint', gift: 'again', at: [219, 244], color: '#da545c', space: 70, img: 'assets/areas/candy-canes.png', symbol: 'assets/symbols/candy-cane.png' },
    { name: 'Grape Gumdrop', gift: 'again', at: [727, 495], color: '#9243bc', space: 55, img: 'assets/areas/gumdrops.png', symbol: 'assets/symbols/gumdrop.png' },
    { name: 'Sour Apple', gift: 'again', at: [746, 1015], color: '#52c393', space: 24, img: 'assets/areas/licorice.png', symbol: 'assets/symbols/licorice.png' },
    { name: 'Cotton Candy', at: [860, 185], color: '#ffa6c9', space: 86, img: 'assets/areas/cotton-candy.png', symbol: 'assets/symbols/cotton-candy.png' }, // keep this one last (the final tile)
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { fromId: 'ribbon-a', toId: 'ribbon-b', name: 'Ribbon Rise', rainbow: true },
    { fromId: 'arch-a', toId: 'arch-b', name: 'Candy Arch', rainbow: true },
  ],
  rainbowColors: ['#9243bc', '#0b9ae4', '#52c393', '#e4d34b', '#da8a44', '#da545c'], // purple, blue, green, yellow, orange, red
  cardBack: 'assets/cards/card-back.svg',

  // Extra tiles that sit BETWEEN the colored tiles. "after: 30" means "right after the 30th colored tile".
  // (The colored tiles are never replaced: these are added in between.)
  pinkColor: { name: 'pink', hex: '#ffc8dd' },   // pink tiles: a pink candy sends you to the next one
  blackColor: { name: 'black', hex: '#222222' }, // black tiles: you miss your next turn
  rainbowTileColor: { name: 'rainbow', hex: '#ffffff' }, // the tile at each end of a rainbow
  blackAfter: [12, 25, 37, 49, 61, 73], // where the black (lose a turn) tiles go
  rainbowTiles: [ // the two ends of each rainbow, each one is its own tile
    { after: 22, id: 'ribbon-a' }, { after: 35, id: 'ribbon-b' },
    { after: 52, id: 'arch-a' }, { after: 67, id: 'arch-b' },
  ],
};

// Build the list of every space on the road. Space 0 is Start, then the colored tiles in order,
// with the pink, rainbow and black tiles slipped in where they belong.
(() => {
  const inserts = [];
  // one pink tile by each character (right after them; the last character sits on the finish, so theirs goes just before)
  CONFIG.kingdoms.forEach((k, i) => {
    if (i < CONFIG.kingdoms.length - 1) inserts.push({ after: k.space, type: 'pink' }); // (the last character has no pink tile of their own: the finish tile is pink)
  });
  CONFIG.blackAfter.forEach(n => inserts.push({ after: n, type: 'black' }));
  CONFIG.rainbowTiles.forEach(r => inserts.push({ after: r.after, type: 'rainbow', id: r.id }));

  const shift = n => n + inserts.filter(x => x.after < n).length; // colored tile number -> real space number
  CONFIG.kingdoms.forEach(k => { k.space = shift(k.space); });

  CONFIG.spaceColors = [null]; // what color is each space? (0 = Start, which is white)
  CONFIG.spaceKinds = ['start']; // what is each space? '', 'pink', 'black' or 'rainbow'
  const ids = {};
  const colorOf = { pink: CONFIG.pinkColor, black: CONFIG.blackColor, rainbow: CONFIG.rainbowTileColor };
  for (let n = 1; n <= CONFIG.coloredTiles; n++) {
    CONFIG.spaceColors.push(CONFIG.colors[(n - 1) % CONFIG.colors.length]);
    CONFIG.spaceKinds.push('');
    inserts.filter(x => x.after === n).forEach(x => {
      CONFIG.spaceColors.push(colorOf[x.type]);
      CONFIG.spaceKinds.push(x.type);
      if (x.id) ids[x.id] = CONFIG.spaceColors.length - 1;
    });
  }
  CONFIG.spaceColors.push(CONFIG.pinkColor); CONFIG.spaceKinds.push('pink'); // the finish: one last pink tile after the 22nd purple
  CONFIG.totalSpaces = CONFIG.spaceColors.length;
  CONFIG.kingdoms[CONFIG.kingdoms.length - 1].space = CONFIG.totalSpaces - 1; // Cotton Candy lives at the finish
  CONFIG.shortcuts.forEach(s => { s.from = ids[s.fromId]; s.to = ids[s.toId]; });
})();

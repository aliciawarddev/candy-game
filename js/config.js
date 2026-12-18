// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 129, // space 0 is Start, then 128 colored tiles (22 red ... ends on the 22nd purple); 6 pink event spaces are added below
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
    { name: 'Orange Jelly', color: '#da8a44', space: 1, img: 'assets/kingdoms/plum-grove.svg' },
    { name: 'Rock Candy', color: '#0b9ae4', space: 16, img: 'assets/kingdoms/wintergreen-woods.svg' },
    { name: 'Licorice', color: '#222222', space: 39, img: 'assets/kingdoms/black-twist-tower.svg' },
    { name: 'Lemon Drop', color: '#e4d34b', space: 59, img: 'assets/kingdoms/gummy-peaks.svg' },
    { name: 'Chocolate', color: '#7b4a2a', space: 78, img: 'assets/kingdoms/crackle-cottage.svg' },
    { name: 'Peppermint', color: '#da545c', space: 94, img: 'assets/kingdoms/swirl-pop-forest.svg' },
    { name: 'Grape Gumdrop', color: '#9243bc', space: 102, img: 'assets/kingdoms/sorbet-sea.svg' },
    { name: 'Sour Apple', color: '#52c393', space: 120, img: 'assets/kingdoms/treacle-marsh.svg' },
    { name: 'Cotton Candy', color: '#ffa6c9', space: 128, img: 'assets/kingdoms/sugarcrown-palace.svg' }, // keep this one last (the final tile)
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { from: 54, to: 66, name: 'Ribbon Rise', rainbow: true }, // the rainbow: from the 9th green tile to the 11th green tile
    { from: 90, to: 108, name: 'Candy Arch', rainbow: true }, // a third rainbow: 15th green tile to 18th green tile
    { from: 30, to: 42, name: 'Gummy Gap', rainbow: true }, // same colors as the other rainbow
  ],
  rainbowColors: ['#9243bc', '#0b9ae4', '#52c393', '#e4d34b', '#da8a44', '#da545c'], // purple, blue, green, yellow, orange, red
  sticky: [48, 87, 120], // placed where the 1984 board has its three "stay here" spaces
  cardSpaces: [], // star spaces are not used now: you draw a candy every turn instead
  cardBack: 'assets/cards/card-back.svg',
  // Pastel pink event spaces. Each number is the colored tile it comes right AFTER
  // (counted along the road: 8 = 2nd purple, 16 = 3rd blue, 40 = 7th blue, 71 = 12th orange, 91 = 16th red, 98 = 17th purple).
  eventSpaces: [8, 16, 40, 71, 91, 98],
  eventColor: { name: 'Pink event', hex: '#ffc8dd', event: true },
};

// Add the pink spaces to the road. All the numbers above count only the colored tiles,
// so move every place, shortcut and sticky space along to make room for the new pink ones.
(() => {
  const ev = CONFIG.eventSpaces;
  const shift = n => n + ev.filter(e => e < n).length;
  CONFIG.kingdoms.forEach(k => { k.space = shift(k.space); });
  CONFIG.shortcuts.forEach(s => { s.from = shift(s.from); s.to = shift(s.to); });
  CONFIG.sticky = CONFIG.sticky.map(shift);
  CONFIG.totalSpaces += ev.length;
  // what color is each space? (0 = Start, which is white)
  CONFIG.spaceColors = [null];
  for (let n = 1; n <= 128; n++) {
    CONFIG.spaceColors.push(CONFIG.colors[(n - 1) % CONFIG.colors.length]);
    if (ev.includes(n)) CONFIG.spaceColors.push(CONFIG.eventColor);
  }
})();

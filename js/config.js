// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 135, // space 0 is Start, then 134 colored tiles (counted from the 1984 board); the last tile is the finish
  // The colors repeat along the road in this order (read from the 1984 board: it starts red and ends purple).
  colors: [
    { name: 'red', hex: '#ff5a6e' },
    { name: 'purple', hex: '#a98bff' },
    { name: 'yellow', hex: '#ffd23f' },
    { name: 'blue', hex: '#4fc3f7' },
    { name: 'orange', hex: '#ff9f43' },
    { name: 'green', hex: '#5fd068' },
  ],
  players: [
    { name: 'Pip', img: 'assets/players/player.svg', cpu: false },
    { name: 'Bonbon Bot', img: 'assets/players/cpu.svg', cpu: true },
  ],
  kingdoms: [
    { name: 'Gingersnap Plum Grove', space: 5, img: 'assets/kingdoms/plum-grove.svg' },
    { name: 'Wintergreen Woods', space: 14, img: 'assets/kingdoms/wintergreen-woods.svg' },
    { name: 'Black Twist Tower', space: 30, img: 'assets/kingdoms/black-twist-tower.svg' },
    { name: 'Gummy Peaks', space: 40, img: 'assets/kingdoms/gummy-peaks.svg' },
    { name: 'Crackle Cottage', space: 62, img: 'assets/kingdoms/crackle-cottage.svg' },
    { name: 'Swirl-Pop Forest', space: 79, img: 'assets/kingdoms/swirl-pop-forest.svg' },
    { name: 'Sorbet Sea', space: 100, img: 'assets/kingdoms/sorbet-sea.svg' },
    { name: 'Treacle Marsh', space: 124, img: 'assets/kingdoms/treacle-marsh.svg' },
    { name: 'Sugarcrown Palace', space: 134, img: 'assets/kingdoms/sugarcrown-palace.svg' }, // keep this one last (the final tile)
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { from: 6, to: 59, name: 'Ribbon Rise' }, // near the start, jumps up to the left-middle
    { from: 32, to: 47, name: 'Gummy Gap' }, // skips the loop on the right
  ],
  sticky: [48, 87, 120], // placed where the 1984 board has its three "stay here" spaces
  cardSpaces: [], // star spaces are not used now: you draw a candy every turn instead
  cardBack: 'assets/cards/card-back.svg',
};

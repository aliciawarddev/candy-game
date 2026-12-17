// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 134, // space 0 is Start, the last space is the finish (an estimate; change it if you count differently)
  // The colors repeat along the road in this order (same order as the 1984 board).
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
    { name: 'Gingersnap Plum Grove', space: 12, img: 'assets/kingdoms/plum-grove.svg' },
    { name: 'Wintergreen Woods', space: 24, img: 'assets/kingdoms/wintergreen-woods.svg' },
    { name: 'Black Twist Tower', space: 36, img: 'assets/kingdoms/black-twist-tower.svg' },
    { name: 'Gummy Peaks', space: 52, img: 'assets/kingdoms/gummy-peaks.svg' },
    { name: 'Crackle Cottage', space: 68, img: 'assets/kingdoms/crackle-cottage.svg' },
    { name: 'Swirl-Pop Forest', space: 84, img: 'assets/kingdoms/swirl-pop-forest.svg' },
    { name: 'Sorbet Sea', space: 99, img: 'assets/kingdoms/sorbet-sea.svg' },
    { name: 'Treacle Marsh', space: 112, img: 'assets/kingdoms/treacle-marsh.svg' },
    { name: 'Sugarcrown Palace', space: 133, img: 'assets/kingdoms/sugarcrown-palace.svg' }, // keep this one last
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { from: 8, to: 46, name: 'Ribbon Rise' },
    { from: 80, to: 107, name: 'Gummy Gap' },
  ],
  sticky: [31, 61, 90, 120], // Sticky Syrup: lose your next turn
  cardSpaces: [], // star spaces are not used now: you draw a candy every turn instead
  cardBack: 'assets/cards/card-back.svg',
};

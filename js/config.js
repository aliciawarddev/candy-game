// All names, pictures and board settings live here. Change these to customize the game.
const CONFIG = {
  totalSpaces: 64, // space 0 is Start, the last space is the finish
  dieSides: 6,
  colors: [
    { name: 'red', hex: '#ff5a6e' },
    { name: 'orange', hex: '#ff9f43' },
    { name: 'yellow', hex: '#ffd23f' },
    { name: 'green', hex: '#5fd068' },
    { name: 'blue', hex: '#4fc3f7' },
    { name: 'purple', hex: '#a98bff' },
  ],
  players: [
    { name: 'Pip', img: 'assets/players/player.svg', cpu: false },
    { name: 'Bonbon Bot', img: 'assets/players/cpu.svg', cpu: true },
  ],
  kingdoms: [
    { name: 'Taffy Twist Kingdom', space: 8, img: 'assets/kingdoms/taffy-twist.svg' },
    { name: 'Marshmallow Meadows', space: 20, img: 'assets/kingdoms/marshmallow-meadows.svg' },
    { name: 'Caramel Canyon', space: 33, img: 'assets/kingdoms/caramel-canyon.svg' },
    { name: 'Sprinkle Summit', space: 46, img: 'assets/kingdoms/sprinkle-summit.svg' },
    { name: 'Sugarcrown Palace', space: 63, img: 'assets/kingdoms/sugarcrown-palace.svg' },
  ],
  // Land on "from" and you zoom ahead to "to"
  shortcuts: [
    { from: 4, to: 22, name: 'Lollipop Ladder' },
    { from: 38, to: 51, name: 'Swirl Slide' },
  ],
  sticky: [15, 29, 43, 57], // Sticky Syrup: lose your next turn
  cardSpaces: [2, 11, 18, 26, 36, 49, 55], // land here to draw a card
  cardBack: 'assets/cards/card-back.svg',
};

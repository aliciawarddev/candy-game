// The computer player. It just waits a moment, then draws a candy.
const CPU = {
  thinkTime: 900,
  takeTurn(drawCandy) {
    setTimeout(drawCandy, this.thinkTime);
  },
};

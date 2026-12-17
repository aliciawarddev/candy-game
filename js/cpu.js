// The computer player. It just waits a moment, then rolls.
const CPU = {
  thinkTime: 900,
  takeTurn(roll) {
    setTimeout(roll, this.thinkTime);
  },
};

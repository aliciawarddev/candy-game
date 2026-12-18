// The card deck: color cards, double color cards and kingdom cards.
const Cards = (() => {
  let deck = [];

  // A new game starts with every candy. When the bag runs out mid-game it is refilled
  // with the color candies only, because kingdom candies can be used just once per game.
  function build(withKingdoms = true) {
    deck = [];
    CONFIG.colors.forEach(c => {
      for (let i = 0; i < 4; i++) deck.push({ type: 'color', color: c, times: 1 });
      deck.push({ type: 'color', color: c, times: 2 });
    });
    for (let i = 0; i < 4; i++) deck.push({ type: 'color', color: CONFIG.pinkColor, times: 1 }); // pink candies: go to the next pink tile
    if (withKingdoms) CONFIG.kingdoms.slice(0, -1).forEach(k => deck.push({ type: 'kingdom', kingdom: k }));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  function draw() {
    if (!deck.length) build(false);
    return deck.pop();
  }

  // Where does this card send a player who is on space "pos"?
  function target(card, pos) {
    const last = CONFIG.totalSpaces - 1;
    if (card.type === 'kingdom') return card.kingdom.space;
    let p = pos;
    for (let n = 0; n < card.times; n++) {
      do { p++; } while (p < last && Board.spaces[p].color !== card.color);
    }
    return Math.min(p, last);
  }

  function describe(card) {
    if (card.type === 'kingdom') return 'Warp to ' + card.kingdom.name + '!';
    return (card.times === 2 ? 'Double ' : '') + card.color.name + '! Hop to the next ' +
      (card.times === 2 ? 'two ' + card.color.name + ' spaces' : card.color.name + ' space') + '.';
  }

  return { build, draw, target, describe };
})();

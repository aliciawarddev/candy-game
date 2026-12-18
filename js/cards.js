// The card deck: color cards, double color cards, rainbow, black, and one pink card for each character.
const Cards = (() => {
  let deck = [];

  // The pink tile that belongs to a character (the first pink tile after their spot).
  function pinkTileOf(k) {
    let p = k.space + 1;
    while (p < CONFIG.totalSpaces - 1 && CONFIG.spaceKinds[p] !== 'pink') p++;
    return p;
  }

  function build() {
    deck = [];
    CONFIG.colors.forEach(c => {
      // fewer single cards, more doubles and a triple: this keeps a game to a sensible length
      for (let i = 0; i < 2; i++) deck.push({ type: 'color', color: c, times: 1 });
      for (let i = 0; i < 2; i++) deck.push({ type: 'color', color: c, times: 2 });
      deck.push({ type: 'color', color: c, times: 3 });
    });
    // one pink card per character: it takes you to THEIR pink tile (never the last character, who is the finish)
    CONFIG.kingdoms.slice(0, -1).forEach(k => deck.push({ type: 'color', color: CONFIG.pinkColor, times: 1, kingdom: k }));
    for (let i = 0; i < 3; i++) deck.push({ type: 'color', color: CONFIG.rainbowTileColor, times: 1 }); // rainbow: next rainbow tile (and zoom ahead)
    for (let i = 0; i < 3; i++) deck.push({ type: 'color', color: CONFIG.blackColor, times: 1 }); // black: next black tile, miss a turn
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  // Draw the top card. A pink character card only counts if that character is still ahead of you
  // (nobody ever moves backwards), so a card for a character you have passed goes back in the pile.
  function draw(pos = 0) {
    if (!deck.length) build();
    for (let i = deck.length - 1; i >= 0; i--) {
      const c = deck[i];
      if (!c.kingdom || pinkTileOf(c.kingdom) > pos) return deck.splice(i, 1)[0];
    }
    build();
    return draw(pos);
  }

  // Does space p match the card? (a rainbow candy only counts the START of a rainbow, since the other end does nothing)
  function matches(card, p) {
    if (card.color === CONFIG.rainbowTileColor) return CONFIG.shortcuts.some(s => s.from === p);
    return Board.spaces[p].color === card.color;
  }

  // Where does this card send a player who is on space "pos"? (Always forward, or nowhere.)
  function target(card, pos) {
    const last = CONFIG.totalSpaces - 1;
    if (card.kingdom) return Math.max(pos, pinkTileOf(card.kingdom));
    const special = card.color === CONFIG.pinkColor || card.color === CONFIG.rainbowTileColor || card.color === CONFIG.blackColor;
    let p = pos;
    for (let n = 0; n < card.times; n++) {
      do { p++; } while (p < last && !matches(card, p));
    }
    if (special && p >= last) return pos; // no pink, rainbow or black tile left ahead: stay put
    return Math.min(p, last);
  }

  function describe(card) {
    if (card.kingdom) return 'Pink! Hop to ' + card.kingdom.name + "'s pink space.";
    return (card.times === 3 ? 'Triple ' : card.times === 2 ? 'Double ' : '') + card.color.name + '! Hop to the next ' +
      (card.times > 1 ? (card.times === 3 ? 'three ' : 'two ') + card.color.name + ' spaces' : card.color.name + ' space') + '.';
  }

  return { build, draw, target, describe, pinkTileOf };
})();

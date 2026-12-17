// Turns, rolling, moving and winning.
const Game = (() => {
  const $ = id => document.getElementById(id);
  const last = () => CONFIG.totalSpaces - 1;
  let tokens, pos, skip, turn, busy, over;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function say(text) { $('message').textContent = text; }
  function who() { return CONFIG.players[turn].name; }
  function place(i) { Board.placeToken(tokens[i], pos[i], i === 0 ? -12 : 12); }

  function start() {
    tokens = Board.render($('board'));
    pos = CONFIG.players.map(() => 0);
    skip = CONFIG.players.map(() => false);
    turn = 0; busy = false; over = false;
    Cards.build();
    tokens.forEach((t, i) => place(i));
    $('card').hidden = true;
    $('die').textContent = '?';
    updateTurn();
    say('Press Roll to start your trip to Sugarcrown Palace!');
  }

  function updateTurn() {
    const p = CONFIG.players[turn];
    $('turn-img').src = p.img;
    $('turn-name').textContent = p.cpu ? p.name + "'s turn" : 'Your turn';
    $('roll').disabled = busy || over || p.cpu;
  }

  async function walkTo(target) {
    const step = target > pos[turn] ? 1 : -1;
    while (pos[turn] !== target) {
      pos[turn] += step;
      place(turn);
      await wait(180);
    }
  }

  function showCard(card) {
    const c = $('card');
    c.hidden = false;
    c.style.background = card.type === 'color' ? card.color.hex : '#fff';
    $('card-img').hidden = card.type !== 'kingdom';
    if (card.type === 'kingdom') $('card-img').src = card.kingdom.img;
    $('card-text').textContent = card.type === 'kingdom' ? card.kingdom.name
      : (card.times === 2 ? card.color.name + ' x2' : card.color.name);
  }

  // What happens on the space you land on.
  async function land(canDraw) {
    const i = pos[turn];
    if (i >= last()) return;
    const kingdom = CONFIG.kingdoms.find(k => k.space === i);
    if (kingdom) { say(who() + ' visits ' + kingdom.name + '!'); await wait(900); }
    const kind = Board.kindOf(i);
    if (kind === 'shortcut') {
      const s = CONFIG.shortcuts.find(s => s.from === i);
      say(who() + ' found the ' + s.name + '! Zoom ahead!');
      await wait(700);
      pos[turn] = s.to; place(turn);
      await wait(700);
      return land(true);
    }
    if (kind === 'sticky') {
      skip[turn] = true;
      say('Oh no! ' + who() + ' is stuck in Sticky Syrup and will miss a turn.');
      await wait(1200);
    }
    if (kind === 'card' && canDraw) {
      const card = Cards.draw();
      showCard(card);
      say(who() + ' drew a card: ' + Cards.describe(card));
      await wait(1300);
      await walkTo(Cards.target(card, i));
      return land(false);
    }
  }

  async function roll() {
    if (busy || over) return;
    busy = true; updateTurn();
    $('card').hidden = true;
    const n = 1 + Math.floor(Math.random() * CONFIG.dieSides);
    $('die').textContent = n;
    say(who() + ' rolled a ' + n + '.');
    await walkTo(Math.min(pos[turn] + n, last()));
    await land(true);
    if (pos[turn] >= last()) {
      over = true;
      say(CONFIG.players[turn].cpu ? who() + ' reached Sugarcrown Palace first. Try again!'
        : 'You reached Sugarcrown Palace! You win!');
      $('again').hidden = false;
      busy = false; updateTurn();
      return;
    }
    await nextTurn();
  }

  async function nextTurn() {
    turn = (turn + 1) % CONFIG.players.length;
    if (skip[turn]) {
      skip[turn] = false;
      say(who() + ' is still stuck in syrup and skips this turn.');
      await wait(1300);
      return nextTurn();
    }
    busy = false; updateTurn();
    if (CONFIG.players[turn].cpu) { say(who() + ' is thinking...'); CPU.takeTurn(roll); }
    else say('Your turn! Press Roll.');
  }

  window.addEventListener('DOMContentLoaded', () => {
    $('roll').addEventListener('click', roll);
    $('again').addEventListener('click', () => { $('again').hidden = true; start(); });
    start();
  });
})();

// Turns, drawing candies, moving and winning.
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
    updateTurn();
    say('Tap the candy pile to start your trip to Sugarcrown Palace!');
  }

  function updateTurn() {
    const p = CONFIG.players[turn];
    $('turn-img').src = p.img;
    $('turn-name').textContent = p.cpu ? p.name + "'s turn" : 'Your turn';
    $('deck').classList.toggle('off', busy || over || p.cpu);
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
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip'); // lift off the pile and flip over
    const front = $('card-front');
    front.style.background = card.type !== 'color' ? '#fff' : card.color === CONFIG.rainbowTileColor ? 'linear-gradient(90deg,' + CONFIG.rainbowColors.map((c, i, a) => c + ' ' + (i * 100 / a.length) + '% ' + ((i + 1) * 100 / a.length) + '%').join(',') + ')' : card.color.hex;
    // white writing on dark cards (purple, blue, red), dark writing on light ones
    const hex = card.type === 'color' ? card.color.hex : '#ffffff';
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    front.style.color = 0.299 * r + 0.587 * g + 0.114 * b < 160 ? '#fff' : '';
    $('card-img').hidden = card.type !== 'kingdom';
    if (card.type === 'kingdom') $('card-img').src = card.kingdom.img;
    $('card-text').textContent = card.type === 'kingdom' ? card.kingdom.name
      : (card.kingdom ? 'pink: ' + card.kingdom.name : card.times === 2 ? card.color.name + ' x2' : card.color.name);
  }

  // What happens on the space you land on.
  async function land() {
    const i = pos[turn];
    if (i >= last()) return;
    const kingdom = CONFIG.kingdoms.find(k => k.space === i);
    if (kingdom) { say(who() + ' visits ' + kingdom.name + '!'); await wait(900); }
    const kind = Board.kindOf(i);
    if (kind === 'rainbow') {
      // the start of a rainbow is a shortcut; the other end of it does nothing
      const s = CONFIG.shortcuts.find(s => s.from === i);
      if (s) {
        say(who() + ' landed on a rainbow tile: ' + s.name + '! Zoom ahead!');
        await wait(700);
        pos[turn] = s.to; place(turn);
        await wait(700);
      }
    }
    if (kind === 'black') {
      skip[turn] = true;
      say('Oh no! ' + who() + ' landed on a black tile and will miss a turn.');
      await wait(1200);
    }
  }

  // Your turn: draw one candy from the bag and move to where it sends you.
  async function drawCandy() {
    if (busy || over) return;
    busy = true; updateTurn();
    const card = Cards.draw(pos[turn]);
    showCard(card);
    say(who() + ' drew a candy: ' + Cards.describe(card));
    await wait(1300);
    const dest = Cards.target(card, pos[turn]);
    if (dest === pos[turn]) { say((card.color ? "No " + card.color.name + " space ahead, so " : "") + who() + " stays put."); await wait(900); }
    else { Board.highlight($('board'), dest); await wait(900); await walkTo(dest); Board.highlight($('board'), null); await land(); }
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
      say(who() + ' is stuck on a black tile and skips this turn.');
      await wait(1300);
      return nextTurn();
    }
    busy = false; updateTurn();
    if (CONFIG.players[turn].cpu) { say(who() + ' is thinking...'); CPU.takeTurn(drawCandy); }
    else say('Your turn! Tap the candy pile.');
  }

  window.addEventListener('DOMContentLoaded', () => {
    $('deck').addEventListener('click', () => { if (!$('deck').classList.contains('off')) drawCandy(); });
    $('again').addEventListener('click', () => { $('again').hidden = true; start(); });
    start();
  });
})();

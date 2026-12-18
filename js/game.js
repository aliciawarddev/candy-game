// Turns, drawing candies, moving and winning.
const Game = (() => {
  const $ = id => document.getElementById(id);
  const last = () => CONFIG.totalSpaces - 1;
  let players = [], tokens, pos, skip, turn, busy, over;
  let settings = { humans: 1, bots: 1 }; // how many people and how many computers (2 to 4 players in all)
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Saving: the game is remembered in this browser, so you can visit the Characters or Cards page and come back.
  const SAVE_KEY = 'sugarRoadSave-86'; // (changes when the board changes, so an old saved game is never loaded onto a new board)
  function save() { localStorage.setItem(SAVE_KEY, JSON.stringify({ settings, pos, skip, turn })); }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      const n = s.settings.humans + s.settings.bots;
      return (n >= 2 && n <= 4 && s.pos.length === n && s.skip.length === n && s.pos.every(p => p >= 0 && p < last()) && s.turn >= 0 && s.turn < n) ? s : null;
    } catch (e) { return null; }
  }

  function say(text) { $('message').textContent = text; }
  function who() { return players[turn].name; }
  const OFFSETS = { 2: [-12, 12], 3: [-18, 0, 18], 4: [-21, -7, 7, 21] };
  function place(i) { Board.placeToken(tokens[i], pos[i], OFFSETS[players.length][i]); }
  const onlyOneHuman = () => players.filter(p => !p.cpu).length === 1;

  // Start a new game with the people and computers chosen in the setup box.
  function start(saved) {
    players = CONFIG.humans.slice(0, settings.humans).concat(CONFIG.bots.slice(0, settings.bots));
    tokens = Board.render($('board'), players);
    pos = saved ? saved.pos : players.map(() => 0);
    skip = saved ? saved.skip : players.map(() => false);
    turn = saved ? saved.turn : 0; busy = false; over = false;
    Cards.build();
    tokens.forEach((t, i) => place(i));
    $('card').hidden = true;
    $('again').hidden = true;
    updateTurn();
    save();
    if (!saved) say('Tap the candy pile to start your trip to Sugarcrown Palace!');
    else if (players[turn].cpu) { say('Welcome back! ' + who() + ' is thinking...'); CPU.takeTurn(drawCandy); }
    else say('Welcome back! Your game was saved. ' + (onlyOneHuman() ? 'Tap the candy pile.' : who() + ', tap the candy pile.'));
  }

  function updateTurn() {
    const p = players[turn];
    $('turn-img').src = p.img;
    $('turn-name').textContent = p.cpu ? p.name + "'s turn" : (onlyOneHuman() ? 'Your turn' : p.name + "'s turn");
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
    front.style.background = card.color === CONFIG.rainbowTileColor
      ? 'linear-gradient(90deg,' + CONFIG.rainbowColors.map((c, i, a) => c + ' ' + (i * 100 / a.length) + '% ' + ((i + 1) * 100 / a.length) + '%').join(',') + ')'
      : card.color.hex;
    // white writing on dark cards (purple, blue, red), dark writing on light ones
    const [r, g, b] = [1, 3, 5].map(i => parseInt(card.color.hex.slice(i, i + 2), 16));
    front.style.color = 0.299 * r + 0.587 * g + 0.114 * b < 160 ? '#fff' : '';
    $('card-img').hidden = true;
    $('card-text').textContent = card.kingdom ? 'pink: ' + card.kingdom.name
      : (card.times > 1 ? card.color.name + ' x' + card.times : card.color.name);
  }

  // Two players can't share a tile: if you land on someone, you hop ahead to the next free tile.
  async function bumpAhead() {
    const taken = () => pos.some((p, j) => j !== turn && p === pos[turn]);
    if (!taken() || pos[turn] === 0) return;
    say(who() + ' landed on a tile that is already taken, so hops ahead!');
    await wait(900);
    while (taken() && pos[turn] < last()) { pos[turn]++; place(turn); await wait(250); }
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

  // Your turn: draw one candy from the pile and move to where it sends you.
  async function drawCandy() {
    if (busy || over) return;
    busy = true; updateTurn();
    const card = Cards.draw(pos[turn]);
    showCard(card);
    say(who() + ' drew a candy: ' + Cards.describe(card));
    await wait(1300);
    const start = pos[turn];
    const dest = Cards.target(card, start);
    if (dest === start) { say((card.color ? 'No ' + card.color.name + ' space ahead, so ' : '') + who() + ' stays put.'); await wait(900); }
    else {
      Board.highlight($('board'), dest); await wait(900);
      await walkTo(dest); Board.highlight($('board'), null);
      if (pos[turn] < last()) await bumpAhead();
      await land();
    }
    if (pos[turn] >= last()) {
      over = true; localStorage.removeItem(SAVE_KEY);
      say(players[turn].cpu ? who() + ' reached Sugarcrown Palace first. Try again!'
        : onlyOneHuman() ? 'You reached Sugarcrown Palace! You win!' : who() + ' reached Sugarcrown Palace and wins!');
      $('again').hidden = false;
      busy = false; updateTurn();
      return;
    }
    // A pink tile is a bonus: if you just moved onto one, you draw again.
    if (dest !== start && Board.kindOf(pos[turn]) === 'pink') {
      say(who() + ' landed on a pink tile: draw another candy!');
      await wait(1300);
      busy = false; updateTurn(); save();
      if (players[turn].cpu) CPU.takeTurn(drawCandy);
      else say('Pink tile! Tap the candy pile again.');
      return;
    }
    await nextTurn();
  }

  async function nextTurn() {
    turn = (turn + 1) % players.length;
    if (skip[turn]) {
      skip[turn] = false;
      say(who() + ' is stuck on a black tile and skips this turn.');
      await wait(1300);
      return nextTurn();
    }
    busy = false; updateTurn(); save();
    if (players[turn].cpu) { say(who() + ' is thinking...'); CPU.takeTurn(drawCandy); }
    else say(onlyOneHuman() ? 'Your turn! Tap the candy pile.' : who() + ', tap the candy pile!');
  }

  // The setup box: choose how many people and computers, then start.
  function openSetup() {
    $('humans').value = settings.humans; $('bots').value = settings.bots;
    checkSetup();
    $('setup').showModal();
  }
  function checkSetup() {
    const total = Number($('humans').value) + Number($('bots').value);
    const ok = total >= 2 && total <= 4;
    $('setup-go').disabled = !ok;
    $('setup-hint').textContent = ok ? total + ' players in all.' : 'Pick 2 to 4 players in all.';
  }

  window.addEventListener('DOMContentLoaded', () => {
    $('deck').addEventListener('click', () => { if (!$('deck').classList.contains('off')) drawCandy(); });
    $('again').addEventListener('click', openSetup); // (a finished game is no longer saved)
    $('humans').addEventListener('change', checkSetup);
    $('bots').addEventListener('change', checkSetup);
    $('setup-go').addEventListener('click', e => {
      e.preventDefault();
      settings = { humans: Number($('humans').value), bots: Number($('bots').value) };
      $('setup').close();
      start();
    });
    $('help-open').addEventListener('click', () => $('help').showModal());
    $('help-close').addEventListener('click', () => $('help').close());
    $('setup').addEventListener('cancel', e => e.preventDefault()); // the box can only be closed with Start
    const saved = loadSave(); // a game already in progress? carry on with it
    if (saved) { settings = saved.settings; start(saved); return; }
    Board.render($('board'), []); // show the empty board behind the box
    openSetup(); // ask who is playing before the first game
  });
})();

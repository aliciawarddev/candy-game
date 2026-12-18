// Turns, drawing candies, moving and winning.
const Game = (() => {
  const $ = id => document.getElementById(id);
  const last = () => CONFIG.totalSpaces - 1;
  let players = [], tokens, pos, skip, shield, turn, busy, over;
  let settings = { humans: 1, bots: 1, speed: 'normal' }; // how many people and how many computers (2 to 4 players in all)

  // Every new game gets a new "generation". Waiting steps from an old game stop quietly, so
  // pressing New game in the middle of a move can't mess up the next game.
  let gen = 0;
  const STALE = { stale: true };
  const SPEEDS = { slow: 1.6, normal: 1, fast: 0.5 }; // how long every pause lasts (the Computer speed choice)
  const pace = () => SPEEDS[settings.speed] || 1;
  const wait = ms => { const g = gen; return new Promise((res, rej) => setTimeout(() => (g === gen ? res() : rej(STALE)), ms * pace())); };

  // Saving: the game is remembered in this browser, so you can visit the Characters or Cards page and come back.
  const SAVE_KEY = 'sugarRoadSave-86'; // (changes when the board changes, so an old saved game is never loaded onto a new board)
  function save() { localStorage.setItem(SAVE_KEY, JSON.stringify({ settings, pos, skip, shield, turn })); }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      s.settings.speed = SPEEDS[s.settings.speed] ? s.settings.speed : 'normal';
      const n = s.settings.humans + s.settings.bots;
      if (!s.shield) s.shield = s.pos.map(() => false);
      return (n >= 2 && n <= 4 && s.pos.length === n && s.skip.length === n && s.shield.length === n &&
        s.pos.every(p => p >= 0 && p < last()) && s.turn >= 0 && s.turn < n) ? s : null;
    } catch (e) { return null; }
  }

  // The newest message is shown big; the few before it are listed small underneath.
  let history = [];
  function say(text) {
    $('message').textContent = text;
    if (/thinking|andy pile/.test(text)) return; // (leave out the "tap the pile" reminders)
    history.push(text);
    $('history').innerHTML = '';
    history.slice(-4, -1).reverse().forEach(t => { const li = document.createElement('li'); li.textContent = t; $('history').appendChild(li); });
  }
  function who() { return players[turn].name; }
  const OFFSETS = { 2: [-17, 17], 3: [-26, 0, 26], 4: [-30, -10, 10, 30] };
  function place(i) { Board.placeToken(tokens[i], pos[i], OFFSETS[players.length][i]); renderPlayers(); }
  const onlyOneHuman = () => players.filter(p => !p.cpu).length === 1;

  // A little badge above each token: a shield, or "zzz" for a player who will miss a turn.
  function setBadges() {
    tokens.forEach((t, i) => { t.badge.textContent = (skip[i] ? '💤' : '') + (shield[i] ? '🛡️' : ''); });
  }

  // The computer's turn (it does nothing if the game was restarted while it was thinking).
  function cpuGo() {
    const g = gen;
    CPU.takeTurn(() => { if (g === gen) drawCandy(); }, pace());
  }

  // Start a new game with the people and computers chosen in the setup box.
  function start(saved) {
    gen++;
    players = CONFIG.humans.slice(0, settings.humans).concat(CONFIG.bots.slice(0, settings.bots))
      .map((p, i) => Object.assign({}, p, { img: CONFIG.faces[i] }));
    tokens = Board.render($('board'), players);
    pos = saved ? saved.pos : players.map(() => 0);
    skip = saved ? saved.skip : players.map(() => false);
    shield = saved ? saved.shield : players.map(() => false);
    turn = saved ? saved.turn : 0; busy = false; over = false;
    Cards.build();
    tokens.forEach((t, i) => place(i));
    document.querySelectorAll('.confetti-box').forEach(e => e.remove());
    $('turn-toast').hidden = true;
    history = []; $('history').innerHTML = '';
    $('card').hidden = true;
    $('again').hidden = true; $('winner').hidden = true;
    updateTurn();
    save();
    if (!saved && players[turn].cpu) { say(who() + ' is thinking...'); cpuGo(); } // (a game with only computers plays itself)
    else if (!saved) { say('Tap the candy pile to start your trip to Sugarcrown Palace!'); toast(); }
    else if (players[turn].cpu) { say('Welcome back! ' + who() + ' is thinking...'); cpuGo(); }
    else say('Welcome back! Your game was saved. ' + (onlyOneHuman() ? 'Tap the candy pile.' : who() + ', tap the candy pile.'));
  }

  // The player list in the side panel: face, name, how far along the road, and shield / zzz badges.
  function renderPlayers() {
    const ul = $('players');
    ul.innerHTML = '';
    players.forEach((p, i) => {
      const li = document.createElement('li');
      if (i === turn) li.className = 'current';
      const img = document.createElement('img'); img.src = p.img; img.alt = '';
      const name = document.createElement('span'); name.className = 'pname'; name.textContent = p.name;
      const bar = document.createElement('span'); bar.className = 'bar';
      const fill = document.createElement('i'); fill.style.width = (100 - Math.round(pos[i] / last() * 100)) + '%'; bar.appendChild(fill); // (the cover hides the part of the bar you have not reached yet)
      const bdg = document.createElement('span'); bdg.className = 'bdg'; bdg.textContent = (skip[i] ? '💤' : '') + (shield[i] ? '🛡️' : '');
      li.append(img, name, bar, bdg);
      ul.appendChild(li);
    });
    tokens.forEach((t, i) => t.classList.toggle('current', i === turn && !over));
  }

  function updateTurn() {
    const p = players[turn];
    setBadges();
    renderPlayers();
    $('turn-img').src = p.img;
    $('turn-name').textContent = p.cpu ? p.name + "'s turn" : (onlyOneHuman() ? 'Your turn' : p.name + "'s turn");
    const off = busy || over || p.cpu;
    $('deck').classList.toggle('off', off);
    $('deck').setAttribute('aria-disabled', off);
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
    const dark = 0.299 * r + 0.587 * g + 0.114 * b < 160;
    front.style.color = dark ? '#fff' : '#3a1a2a';
    front.classList.toggle('lightink', dark);
    $('card-img').hidden = true;
    front.classList.toggle('rainbowcard', card.color === CONFIG.rainbowTileColor);
    $('card-text').textContent = card.kingdom ? 'pink: ' + card.kingdom.name
      : (card.times > 1 ? card.color.name + ' x' + card.times : card.color.name);
    // long names (like Peppermint) get a smaller size so they fit on the card
    front.style.fontSize = Math.max(...$('card-text').textContent.split(' ').map(w => w.length)) > 8 ? '1.25rem' : '';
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
      if (shield[turn]) {
        shield[turn] = false; setBadges();
        say(who() + "'s shield blocks the black tile!");
      } else {
        skip[turn] = true; setBadges();
        say('Oh no! ' + who() + ' landed on a black tile and will miss a turn.');
      }
      await wait(1200);
    }
  }

  // Confetti and a hopping token for the winner.
  function celebrate() {
    tokens[turn].classList.add('winner');
    const box = document.createElement('div');
    box.className = 'confetti-box';
    const colors = CONFIG.colors.map(c => c.hex).concat([CONFIG.pinkColor.hex, '#ffffff']);
    for (let i = 0; i < 120; i++) {
      const p = document.createElement('span');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
      p.style.animationDelay = Math.random() * 1.5 + 's';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 8000);
  }

  // Did the player who just moved reach the finish?
  function checkWin() {
    if (pos[turn] < last()) return false;
    over = true; localStorage.removeItem(SAVE_KEY);
    say(players[turn].cpu ? who() + ' reached Sugarcrown Palace first. Try again!'
      : onlyOneHuman() ? 'You reached Sugarcrown Palace! You win!' : who() + ' reached Sugarcrown Palace and wins!');
    $('again').hidden = false;
    busy = false; updateTurn();
    celebrate();
    var w = players[turn], solo = onlyOneHuman();
    $('win-face').src = w.img;
    $('win-title').textContent = (!w.cpu && solo) ? 'You win!' : who() + ' wins!';
    $('win-sub').textContent = w.cpu ? (solo ? 'Sugarcrown Palace was reached by ' + who() + ' first. Try again!' : 'Sugarcrown Palace reached first!') : 'You reached Sugarcrown Palace!';
    $('winner').hidden = false;
    return true;
  }

  // The character whose pink tile is space i (the finish belongs to Cotton Candy, who gives no gift).
  const giftOwner = i => CONFIG.kingdoms.slice(0, -1).find(k => Cards.pinkTileOf(k) === i);

  // Your turn: draw one candy from the pile and move to where it sends you.
  async function drawCandy() {
    try { await playTurn(); } catch (e) { if (e !== STALE) throw e; }
  }
  async function playTurn() {
    if (busy || over) return;
    busy = true; updateTurn();
    const card = Cards.draw(pos[turn]);
    showCard(card);
    say(who() + ' drew a candy: ' + Cards.describe(card));
    await wait(1300);
    const start = pos[turn];
    const dest = Cards.target(card, start);
    if (dest === start) {
      const what = card.kingdom ? card.kingdom.name + "'s pink tile" : card.color.name + ' tile';
      say('There is no ' + what + ' ahead of ' + who() + ', so ' + who() + ' stays put.'); await wait(1800);
    }
    else {
      Board.highlight($('board'), dest); await wait(900);
      await walkTo(dest); Board.highlight($('board'), null);
      if (pos[turn] < last()) await bumpAhead();
      await land();
    }
    if (checkWin()) return;

    // A character's pink tile gives a gift when you move onto it.
    const owner = dest !== start && giftOwner(pos[turn]);
    if (owner) {
      say(who() + ' landed on ' + owner.name + "'s pink tile: " + CONFIG.giftText[owner.gift]);
      await wait(1500);
      if (owner.gift === 'shield') { shield[turn] = true; setBadges(); }
      if (owner.gift === 'hop') {
        await walkTo(Math.min(pos[turn] + 3, last()));
        if (pos[turn] < last()) await bumpAhead();
        await land();
        if (checkWin()) return;
      }
      if (owner.gift === 'again') {
        busy = false; updateTurn(); save();
        if (players[turn].cpu) cpuGo();
        else say('Tap the candy pile again!');
        return;
      }
    }
    await nextTurn();
  }

  // With two or more people at one screen: a short banner saying whose turn it is.
  let toastTimer;
  function toast() {
    if (players.filter(p => !p.cpu).length < 2 || players[turn].cpu) return;
    $('toast-face').src = players[turn].img; $('toast-text').textContent = who() + "'s turn!";
    $('turn-toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('turn-toast').hidden = true; }, 1800 * pace());
  }

  async function nextTurn() {
    turn = (turn + 1) % players.length;
    if (skip[turn]) {
      skip[turn] = false; setBadges();
      say(who() + ' is stuck on a black tile and skips this turn.');
      await wait(1300);
      return nextTurn();
    }
    busy = false; updateTurn(); save();
    if (players[turn].cpu) { say(who() + ' is thinking...'); cpuGo(); }
    else { say(onlyOneHuman() ? 'Your turn! Tap the candy pile.' : who() + ', tap the candy pile!'); toast(); }
  }

  // The setup box: choose how many people and computers, then start.
  function openSetup() {
    $('humans').value = settings.humans; $('bots').value = settings.bots; $('speed').value = settings.speed;
    checkSetup();
    $('setup').showModal();
  }
  function checkSetup() {
    const total = Number($('humans').value) + Number($('bots').value);
    const ok = total >= 2 && total <= 4;
    $('setup-go').disabled = !ok;
    $('setup-hint').textContent = ok ? total + ' players in all.' : 'Pick 2 to 4 players in all.';
  }

  // Pressing New game: stop everything, forget the saved game, and ask who is playing.
  function newGame() {
    if (!over && !confirm('Start a new game? Your current game will be lost.')) return;
    gen++; busy = true; // any move that is still going stops by itself
    localStorage.removeItem(SAVE_KEY);
    openSetup();
  }

  // Tap the pile (or press Enter or Space while it is selected).
  function pressPile() { if (!$('deck').classList.contains('off')) drawCandy(); }

  window.addEventListener('DOMContentLoaded', () => {
    $('deck').addEventListener('click', pressPile);
    $('deck').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pressPile(); } });
    $('again').addEventListener('click', () => start()); // same players again
    $('win-again').addEventListener('click', () => { $('winner').hidden = true; start(); }); // same players again
    $('win-change').addEventListener('click', () => { $('winner').hidden = true; openSetup(); });
    $('win-close').addEventListener('click', () => { $('winner').hidden = true; });
    $('new-open').addEventListener('click', newGame);
    $('humans').addEventListener('change', checkSetup);
    $('bots').addEventListener('change', checkSetup);
    $('setup-go').addEventListener('click', e => {
      e.preventDefault();
      settings = { humans: Number($('humans').value), bots: Number($('bots').value), speed: $('speed').value };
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

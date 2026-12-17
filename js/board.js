// Draws the winding road and works out where each space sits.
const Board = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, ROWS = 5, TOP = 140, GAP = 140, LEFT = 90, RIGHT = 910;
  let spaces = [];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Build a snake-shaped line: rows going left/right joined by U-turns.
  function roadPoints() {
    const pts = [];
    for (let r = 0; r < ROWS; r++) {
      const y = TOP + r * GAP, ltr = r % 2 === 0;
      for (let x = LEFT; x <= RIGHT; x += 4) {
        const px = ltr ? x : LEFT + RIGHT - x;
        pts.push([px, y + Math.sin(px / 70 + r) * 10]);
      }
      if (r < ROWS - 1) {
        const cx = ltr ? RIGHT : LEFT, cy = y + GAP / 2, rad = GAP / 2;
        for (let a = 1; a < 40; a++) {
          const t = -Math.PI / 2 + (Math.PI * a) / 40;
          pts.push([cx + (ltr ? 1 : -1) * Math.cos(t) * rad * 0.8, cy + Math.sin(t) * rad]);
        }
      }
    }
    return pts;
  }

  // Place the spaces evenly along the line.
  function layout() {
    const pts = roadPoints(), lens = [0];
    for (let i = 1; i < pts.length; i++)
      lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1], n = CONFIG.totalSpaces;
    spaces = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const d = (total * i) / (n - 1);
      while (j < pts.length - 2 && lens[j + 1] < d) j++;
      const f = (d - lens[j]) / (lens[j + 1] - lens[j] || 1);
      spaces.push({
        x: pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f,
        y: pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f,
        color: i === 0 || i === n - 1 ? null : CONFIG.colors[(i - 1) % CONFIG.colors.length],
      });
    }
    return pts;
  }

  function kindOf(i) {
    if (CONFIG.cardSpaces.includes(i)) return 'card';
    if (CONFIG.sticky.includes(i)) return 'sticky';
    if (CONFIG.shortcuts.some(s => s.from === i)) return 'shortcut';
    return '';
  }
  const ICONS = { card: '\u2605', sticky: '\u2022\u2022', shortcut: '\u2191' };

  function render(svg) {
    svg.innerHTML = '';
    const pts = layout();
    const H = TOP + (ROWS - 1) * GAP + 70;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const d = 'M' + pts.map(p => p.join(',')).join(' L');
    el('path', { d, class: 'road-edge' }, svg);
    el('path', { d, class: 'road' }, svg);

    CONFIG.shortcuts.forEach(s => {
      const a = spaces[s.from], b = spaces[s.to];
      const mx = (a.x + b.x) / 2 + 60, my = (a.y + b.y) / 2;
      el('path', { d: `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`, class: 'shortcut' }, svg);
    });

    spaces.forEach((s, i) => {
      const g = el('g', { class: 'space ' + kindOf(i) }, svg);
      const fill = s.color ? s.color.hex : '#ffffff';
      el('circle', { cx: s.x, cy: s.y, r: 24, fill }, g);
      const label = i === 0 ? 'GO' : ICONS[kindOf(i)];
      if (label) el('text', { x: s.x, y: s.y + 6 }, g).textContent = label;
    });

    CONFIG.kingdoms.forEach(k => {
      const s = spaces[k.space];
      el('circle', { cx: s.x, cy: s.y, r: 29, class: 'kingdom-ring' }, svg);
      el('image', { href: k.img, x: s.x - 38, y: s.y - 112, width: 76, height: 76 }, svg);
      el('text', { x: s.x, y: s.y - 32, class: 'kingdom-name' }, svg).textContent = k.name;
    });

    return CONFIG.players.map(p => el('image', { href: p.img, width: 44, height: 44, class: 'token' }, svg));
  }

  function placeToken(token, index, offset) {
    const s = spaces[index];
    token.setAttribute('x', s.x - 22 + offset);
    token.setAttribute('y', s.y - 30);
  }

  return { render, placeToken, kindOf, get spaces() { return spaces; } };
})();

// Draws the winding road and works out where each space sits.
const Board = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 1440; // the board is tall (like a phone screen)
  const CIRCLE = 150; // the biggest an area picture can be (radius); each one is made smaller if it would touch the road
  const TOKEN = 68;   // size of each player's face
  const rainbowForward = {}; // for each rainbow end tile: do the stripes run the same way as the road?
  let spaces = [], tile = 36; // tile = how wide the road is
  let roadPts = [], roadLens = [], step = 36; // the road line, distance along it, and distance between spaces

  // Find the point at distance s along the road, and which way the road points there.
  function pointAt(s) {
    let lo = 0, hi = roadLens.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (roadLens[mid] < s) lo = mid; else hi = mid; }
    const a = roadPts[lo], b = roadPts[hi], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const f = (s - roadLens[lo]) / (roadLens[hi] - roadLens[lo] || 1);
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx: (b[0] - a[0]) / len, ty: (b[1] - a[1]) / len };
  }

  // One space of the road: a piece of the road itself, bending the way the road bends.
  // "extra" makes it a little wider on each side (used for the gold ring around places).
  function tileShape(i, extra, attrs, parent, side0 = -1, side1 = 1, f0 = 0, f1 = 1) {
    const half = tile / 2 + extra, total = roadLens[roadLens.length - 1];
    const a = i * step, b = Math.min(total, (i + 1) * step), from = a + (b - a) * f0, to = a + (b - a) * f1;
    const left = [], right = [];
    for (let k = 0; k <= 8; k++) {
      const p = pointAt(from + ((to - from) * k) / 8);
      // side1 / side0 pick which part across the road to cover (1 = one edge, -1 = the other edge)
      left.push([p.x - p.ty * half * side1, p.y + p.tx * half * side1]);
      right.push([p.x - p.ty * half * side0, p.y + p.tx * half * side0]);
    }
    const points = left.concat(right.reverse()).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    return el('polygon', Object.assign({ points }, attrs), parent);
  }

  // The road's shape, traced from Alicia's drawing (the drawing is 1596 wide, so we shrink it to the 1000-wide board).
  // Start is at the bottom right, Finish is at the top. To reshape the road, move these [x, y] points.
  const DRAWING_TO_BOARD = 1000 / 1596;
  const WAYPOINTS = [
    [1235, 2290], [1190, 2190], [1100, 2110], [950, 2090], [800, 2130], [650, 2185], [500, 2232], [340, 2250], [205, 2228],
    [120, 2162], [64, 2062], [45, 1950], [64, 1838], [120, 1738], [205, 1672], [300, 1650], [410, 1658], [520, 1700], [700, 1790], [900, 1860], [1100, 1930],
    [1250, 1950], [1400, 1880], [1480, 1740], [1490, 1590], [1420, 1460], [1300, 1370], [1150, 1345], [980, 1365],
    [780, 1420], [600, 1485], [440, 1510], [290, 1485], [170, 1400], [90, 1280], [70, 1150], [100, 1010], [190, 920],
    [330, 880], [500, 890], [700, 950], [900, 1010], [1100, 1070], [1250, 1100], [1380, 1065], [1470, 960],
    [1505, 810], [1480, 665], [1390, 555], [1260, 490], [1100, 485], [900, 520], [700, 600], [500, 665], [340, 695],
    [210, 665], [115, 570], [65, 430], [70, 280], [130, 160], [250, 95], [400, 80], [550, 105], [650, 175],
    [750, 245], [850, 255], [935, 200], [985, 100], [1010, 20],
  ].map(p => [p[0] * DRAWING_TO_BOARD, p[1] * DRAWING_TO_BOARD]);

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Turn the waypoints into one smooth curvy line (a Catmull-Rom curve).
  function roadPoints() {
    const w = WAYPOINTS, pts = [];
    for (let i = 0; i < w.length - 1; i++) {
      const p0 = w[Math.max(i - 1, 0)], p1 = w[i], p2 = w[i + 1], p3 = w[Math.min(i + 2, w.length - 1)];
      for (let s = 0; s < 20; s++) {
        const t = s / 20, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    pts.push(w[w.length - 1]);
    return smooth(pts);
  }

  // Round off tight bends: replace each point by the average of its neighbors, a few times.
  // Raise SMOOTHNESS for gentler curves, lower it to keep the bends sharper.
  const SMOOTHNESS = 3, REACH = 16;
  function smooth(pts) {
    let cur = pts;
    for (let pass = 0; pass < SMOOTHNESS; pass++) {
      cur = cur.map((p, i) => {
        const r = Math.min(REACH, i, cur.length - 1 - i); // shrink near the ends so Start and the finish stay put
        let x = 0, y = 0;
        for (let k = i - r; k <= i + r; k++) { x += cur[k][0]; y += cur[k][1]; }
        return [x / (2 * r + 1), y / (2 * r + 1)];
      });
    }
    return cur;
  }

  // Place the spaces evenly along the line.
  function layout() {
    const pts = roadPoints(), lens = [0];
    for (let i = 1; i < pts.length; i++)
      lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1], n = CONFIG.totalSpaces;
    step = total / n; // every space, including Start and the finish, gets a full-size tile
    tile = step; // the road is as wide as each space is long
    roadPts = pts; roadLens = lens;
    spaces = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const d = step * (i + 0.5);
      while (j < pts.length - 2 && lens[j + 1] < d) j++;
      const f = (d - lens[j]) / (lens[j + 1] - lens[j] || 1);
      spaces.push({
        x: pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f,
        y: pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f,
        color: CONFIG.spaceColors[i], // Start is white (null); pink event spaces are mixed in
      });
    }
    return pts;
  }

  // What kind of space is this? '' (plain colored), 'pink', 'black' (miss a turn) or 'rainbow' (shortcut end)
  function kindOf(i) {
    return CONFIG.spaceKinds[i] === 'start' ? '' : CONFIG.spaceKinds[i];
  }

  // A rainbow band from space a to space b: stripes side by side, no outline,
  // curving gently like the rainbow trail on the 1984 board.
  const STRIPE = 7; // how wide each stripe is
  function drawRainbow(ai, bi, svg, colors) {
    // Leave each end straight out of the side of its tile (sideways to the road), then curve across the gap.
    const edge = 0; // start from the middle of the tile (the tile is drawn on top) so there is never a gap
    const stripe = tile / colors.length; // the stripes together are as wide as a tile
    const sideways = (i, toward) => {
      const p = spaces[Math.max(i - 1, 0)], q = spaces[Math.min(i + 1, spaces.length - 1)];
      let dx = q.x - p.x, dy = q.y - p.y; const l = Math.hypot(dx, dy) || 1;
      let nx = -dy / l, ny = dx / l;
      if (nx * (toward.x - spaces[i].x) + ny * (toward.y - spaces[i].y) < 0) { nx = -nx; ny = -ny; }
      return { nx, ny };
    };
    const A = spaces[ai], B = spaces[bi];
    const na = sideways(ai, B), nb = sideways(bi, A);
    // which way round the stripes go on each end tile, so they line up with the rainbow's stripes
    const tdir = i => { const p = spaces[Math.max(i - 1, 0)], q = spaces[Math.min(i + 1, spaces.length - 1)], l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return { x: (q.x - p.x) / l, y: (q.y - p.y) / l }; };
    const forward = (i, dx, dy) => { const t = tdir(i); return -dy * t.x + dx * t.y > 0; };
    rainbowForward[ai] = forward(ai, na.nx, na.ny);
    rainbowForward[bi] = forward(bi, -nb.nx, -nb.ny);
    const len = Math.hypot(B.x - A.x, B.y - A.y), k = len * 0.4;
    const P0 = [A.x + na.nx * edge, A.y + na.ny * edge], P3 = [B.x + nb.nx * edge, B.y + nb.ny * edge];
    const P1 = [P0[0] + na.nx * k, P0[1] + na.ny * k], P2 = [P3[0] + nb.nx * k, P3[1] + nb.ny * k];
    colors.forEach((color, c) => {
      const off = (c - (colors.length - 1) / 2) * stripe; // first color is on the inside, last on the outside
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50, u = 1 - t;
        const x = u*u*u*P0[0] + 3*u*u*t*P1[0] + 3*u*t*t*P2[0] + t*t*t*P3[0];
        const y = u*u*u*P0[1] + 3*u*u*t*P1[1] + 3*u*t*t*P2[1] + t*t*t*P3[1];
        let tx = 3*u*u*(P1[0]-P0[0]) + 6*u*t*(P2[0]-P1[0]) + 3*t*t*(P3[0]-P2[0]);
        let ty = 3*u*u*(P1[1]-P0[1]) + 6*u*t*(P2[1]-P1[1]) + 3*t*t*(P3[1]-P2[1]);
        const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        pts.push((x - ty * off).toFixed(1) + ',' + (y + tx * off).toFixed(1));
      }
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: color, 'stroke-width': stripe + 0.6, 'stroke-linecap': 'butt' }, svg);
    });
  }

  function render(svg, players) {
    svg.innerHTML = '';
    const pts = layout();
    // make the area pictures as big as they can be without touching the road or the edge of the board
    const gapTo = (x, y) => {
      let best = Infinity;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / ((dx * dx + dy * dy) || 1)));
        best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
      }
      return best - (tile + 14) / 2; // (the road and its white edge take up some room)
    };
    // the START and FINISH words are in the way too
    const f0 = spaces[0], f1 = spaces[spaces.length - 1], words = [];
    for (let x = 0; x <= 150; x += 15) { words.push([f0.x + 56 + x, f0.y + 10], [f1.x - 40 - x, f1.y + 2]); }
    const wordGap = (x, y) => Math.min(...words.map(([wx, wy]) => Math.hypot(x - wx, y - wy))) - 26;
    // each picture sits where it has the most room (a small nudge from its spot in config.js), and is made as big as fits
    const roomAt = (x, y) => Math.min(gapTo(x, y), wordGap(x, y), x, W - x, y, H - y) - 14;
    CONFIG.kingdoms.forEach(k => {
      let best = { p: k.at, room: roomAt(k.at[0], k.at[1]) };
      for (let dx = -110; dx <= 110; dx += 10) for (let dy = -110; dy <= 110; dy += 10) {
        const x = k.at[0] + dx, y = k.at[1] + dy, room = roomAt(x, y);
        if (room > best.room + 1) best = { p: [x, y], room };
      }
      k.p = best.p; k.r = Math.max(70, Math.min(CIRCLE, Math.floor(best.room)));
    });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // sprinkles scattered over the board (the same pattern every time)
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const SPRINKLES = ['#ff7eb6', '#ffcf06', '#5cc8ff', '#b77cf0', '#f58a1f', '#5fdc9a'];
    for (let n = 0; n < 140; n++) {
      el('rect', { x: -9, y: -3.5, width: 18, height: 7, rx: 3.5, fill: SPRINKLES[Math.floor(rnd() * SPRINKLES.length)], opacity: 0.75,
        transform: `translate(${Math.round(rnd() * W)},${Math.round(rnd() * H)}) rotate(${Math.round(rnd() * 180)})` }, svg);
    }
    // a soft colored circle for each character: the open space where their picture will go
    CONFIG.kingdoms.forEach(k => {
      const [cx, cy] = k.p, R = k.r;
      if (!k.img) { el('circle', { cx, cy, r: R, fill: k.color }, svg); return; }
      // the picture sits in a circle with a dark outline and a thin white edge (like the panel and the cards)
      const defs = el('defs', {}, svg), cp = el('clipPath', { id: 'clip-' + k.space }, defs);
      el('circle', { cx, cy, r: R }, cp);
      const g = el('g', { class: 'area', style: 'animation-delay:-' + (k.space % 7) + 's' }, svg);
      el('circle', { cx, cy, r: R + 9, fill: '#ffffff' }, g);
      el('circle', { cx, cy, r: R + 3, fill: '#2a1a2a' }, g);
      const im = el('image', { href: k.img, x: cx - R, y: cy - R, width: R * 2, height: R * 2, 'clip-path': 'url(#clip-' + k.space + ')', preserveAspectRatio: 'xMidYMid slice' }, g);
      im.addEventListener('error', () => { im.remove(); el('circle', { cx, cy, r: R, fill: k.color }, g); }); // (a plain colored circle if a picture is missing)
    });
    const d = 'M' + pts.map(p => p.join(',')).join(' L');
    el('path', { d, class: 'road-edge', style: 'stroke-width:' + (tile + 14) }, svg); // white outline: 7 wider on each side of the road

    CONFIG.shortcuts.forEach(s => {
      const a = spaces[s.from], b = spaces[s.to];
      if (s.rainbow) {
        // aim a little past the tile so the rainbow visibly lands on the right tile of the road
        const aim = s.rainbowAim || [0, 0];
        drawRainbow(s.from, s.to, svg, s.colors || CONFIG.rainbowColors);
        return;
      }
      const mx = (a.x + b.x) / 2 + 60, my = (a.y + b.y) / 2;
      el('path', { d: `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`, class: 'shortcut' }, svg);
    });

    spaces.forEach((s, i) => {
      const kind = kindOf(i);
      const g = el('g', { class: 'space ' + kind }, svg);
      const fill = (i === 0 || i === spaces.length - 1) ? CONFIG.pinkColor.hex : (s.color ? s.color.hex : '#ffffff'); // the first and last tiles are pink
      tileShape(i, 0, { fill }, g);
      if (kind === 'rainbow') {
        // a rainbow tile: the six rainbow colors side by side across the tile
        const cols = CONFIG.rainbowColors;
        cols.forEach((c, k) => { const j = rainbowForward[i] ? k : cols.length - 1 - k; tileShape(i, 0, { fill: c }, g, -1, 1, j / cols.length, (j + 1) / cols.length); });
      }
    });

    CONFIG.kingdoms.forEach(k => {
      const s = spaces[k.space];
      // a name tag in the character's color, with black or white writing (whichever is easier to read)
      const ty = k.p[1] + k.r * 0.72; // near the bottom of the picture
      const w = k.name.length * 16 + 30;
      const r = parseInt(k.color.slice(1, 3), 16), gr = parseInt(k.color.slice(3, 5), 16), b = parseInt(k.color.slice(5, 7), 16);
      const ink = 0.299 * r + 0.587 * gr + 0.114 * b > 140 ? '#000000' : '#ffffff';
      el('rect', { x: k.p[0] - w / 2, y: ty - 33, width: w, height: 46, rx: 18, fill: k.color, stroke: '#2a1a2a', 'stroke-width': 3.5 }, svg);
      const t = el('text', { x: k.p[0], y: ty, class: 'kingdom-name', style: `fill:${ink};stroke:none` }, svg);
      t.textContent = k.name;
    });

    // the words START and FINISH, next to the first and last tiles
    const first = spaces[0], end = spaces[spaces.length - 1];
    el('text', { x: first.x + 56, y: first.y + 22, class: 'edge-label' }, svg).textContent = 'START';
    el('text', { x: end.x - 40, y: end.y + 12, class: 'edge-label', 'text-anchor': 'end' }, svg).textContent = 'FINISH'; // (to the left of the last tile)

    // one face per player, plus a little badge above it (for a missed turn)
    return players.map(p => {
      const token = el('image', { href: p.img, width: TOKEN, height: TOKEN, class: 'token' }, svg);
      token.badge = el('text', { class: 'badge', 'text-anchor': 'middle' }, svg);
      return token;
    });
  }

  // Draw a pulsing gold ring around a tile (or remove it when index is null).
  function highlight(svg, index) {
    svg.querySelectorAll('.target-ring').forEach(e => e.remove());
    if (index == null) return;
    const ring = tileShape(index, 3, { class: 'target-ring' }, null);
    svg.insertBefore(ring, svg.querySelector('.token'));
  }

  function placeToken(token, index, offset) {
    const s = spaces[index];
    token.setAttribute('x', s.x - TOKEN / 2 + offset);
    token.setAttribute('y', s.y - TOKEN + 12);
    if (token.badge) { token.badge.setAttribute('x', s.x + offset); token.badge.setAttribute('y', s.y - TOKEN - 2); }
  }

  // A little burst of sparkles on a tile (for landing on a pink tile).
  function sparkle(svg, index) {
    const s = spaces[index], g = el('g', {}, svg);
    for (let n = 0; n < 6; n++) {
      const a = n / 6 * Math.PI * 2 + 0.3;
      const holder = el('g', { transform: `translate(${s.x},${s.y})` }, g);
      el('path', { d: 'M0,-11 L3,-3 L11,0 L3,3 L0,11 L-3,3 L-11,0 L-3,-3 Z', class: 'spark', fill: ['#ffffff', '#ffcf06', '#ff7eb6'][n % 3], stroke: '#2a1a2a', 'stroke-width': 1.6, 'stroke-linejoin': 'round', style: `--dx:${Math.round(Math.cos(a) * 42)}px;--dy:${Math.round(Math.sin(a) * 42)}px` }, holder);
    }
    svg.insertBefore(g, svg.querySelector('.token'));
    setTimeout(() => g.remove(), 1000);
  }

  return { render, placeToken, highlight, sparkle, kindOf, get spaces() { return spaces; } };
})();

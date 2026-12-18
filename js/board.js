// Draws the winding road and works out where each space sits.
const Board = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 1000; // the board is a square, like the real game board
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
  function tileShape(i, extra, attrs, parent) {
    const half = tile / 2 + extra, total = roadLens[roadLens.length - 1];
    const from = Math.max(0, (i - 0.5) * step), to = Math.min(total, (i + 0.5) * step);
    const left = [], right = [];
    for (let k = 0; k <= 8; k++) {
      const p = pointAt(from + ((to - from) * k) / 8);
      left.push([p.x - p.ty * half, p.y + p.tx * half]);
      right.push([p.x + p.ty * half, p.y - p.tx * half]);
    }
    const points = left.concat(right.reverse()).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    return el('polygon', Object.assign({ points }, attrs), parent);
  }

  // The road's shape: Start at the bottom left, wind back and forth, finish at the top.
  // To reshape the road, move these [x, y] points (the board is 1000 wide and 1000 tall).
  // (These points were traced from the 1984 board picture, so the bends match it.)
  const WAYPOINTS = [
    [258, 830], [309, 766], [366, 734], [430, 718], [487, 759], [538, 811], [608, 856], [685, 869],
    [749, 843], [787, 798], [774, 740], [723, 701], [647, 708], [570, 714], [522, 675], [538, 624],
    [596, 598], [659, 617], [723, 656], [800, 679], [863, 656], [892, 598], [863, 534], [800, 504],
    [730, 508], [647, 527], [596, 495], [532, 482], [468, 514], [398, 534], [315, 592], [226, 585],
    [162, 559], [117, 527], [124, 488], [175, 475], [239, 482], [302, 491], [366, 490], [406, 470],
    [402, 436], [364, 412], [310, 404], [262, 384], [245, 353], [262, 331], [309, 320], [353, 331], [392, 352],
    [430, 372], [487, 405], [532, 419], [589, 432], [653, 445], [736, 450], [812, 430], [863, 385],
    [832, 340], [774, 295], [723, 254], [679, 205], [636, 174], [596, 202], [589, 243], [570, 295],
    [526, 327], [468, 323], [417, 296], [366, 272], [321, 258], [239, 257], [175, 255], [137, 243],
    [120, 205], [130, 159], [168, 117], [213, 106], [258, 114], [302, 146], [334, 179], [372, 211],
  ];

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
    step = total / (n - 1);
    tile = step; // the road is as wide as each space is long
    roadPts = pts; roadLens = lens;
    spaces = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const d = (total * i) / (n - 1);
      while (j < pts.length - 2 && lens[j + 1] < d) j++;
      const f = (d - lens[j]) / (lens[j + 1] - lens[j] || 1);
      spaces.push({
        x: pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f,
        y: pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f,
        color: i === 0 ? null : CONFIG.colors[(i - 1) % CONFIG.colors.length], // Start is white; every other tile has a color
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

  // A rainbow band from space a to space b: stripes side by side, no outline,
  // curving gently like the rainbow trail on the 1984 board.
  const STRIPE = 7; // how wide each stripe is
  function drawRainbow(a, b, svg, colors) {
    const vx = b.x - a.x, vy = b.y - a.y, len = Math.hypot(vx, vy);
    const nx = -vy / len, ny = vx / len; // which way the rainbow bulges out
    const bulge = len * 0.3;
    const cx = (a.x + b.x) / 2 + nx * bulge, cy = (a.y + b.y) / 2 + ny * bulge;
    colors.forEach((color, k) => {
      const off = (k - (colors.length - 1) / 2) * STRIPE; // first color is on the inside, last on the outside
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, u = 1 - t;
        const x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
        let tx = 2 * u * (cx - a.x) + 2 * t * (b.x - cx), ty = 2 * u * (cy - a.y) + 2 * t * (b.y - cy);
        const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        pts.push((x + -ty * off).toFixed(1) + ',' + (y + tx * off).toFixed(1));
      }
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: color, 'stroke-width': STRIPE + 0.6, 'stroke-linecap': 'butt' }, svg);
    });
  }

  function render(svg) {
    svg.innerHTML = '';
    const pts = layout();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const d = 'M' + pts.map(p => p.join(',')).join(' L');
    el('path', { d, class: 'road-edge' }, svg);

    CONFIG.shortcuts.forEach(s => {
      const a = spaces[s.from], b = spaces[s.to];
      if (s.rainbow) {
        // aim a little past the tile so the rainbow visibly lands on the right tile of the road
        const aim = s.rainbowAim || [0, 0];
        drawRainbow(a, { x: b.x + aim[0], y: b.y + aim[1] }, svg, s.colors || CONFIG.rainbowColors);
        return;
      }
      const mx = (a.x + b.x) / 2 + 60, my = (a.y + b.y) / 2;
      el('path', { d: `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`, class: 'shortcut' }, svg);
    });

    spaces.forEach((s, i) => {
      // the tile where the rainbow starts looks like any other tile (no arrow, no outline)
      const plain = CONFIG.shortcuts.some(sc => sc.rainbow && sc.from === i);
      const kind = plain ? '' : kindOf(i);
      const g = el('g', { class: 'space ' + kind }, svg);
      const fill = s.color ? s.color.hex : '#ffffff';
      tileShape(i, 0, { fill }, g);
      const label = i === 0 ? 'GO' : ICONS[kind];
      if (label) el('text', { x: s.x, y: s.y + 5 }, g).textContent = label;
    });

    CONFIG.kingdoms.forEach(k => {
      const s = spaces[k.space];
      el('image', { href: k.img, x: s.x - 30, y: s.y - 92, width: 60, height: 60 }, svg);
      el('text', { x: s.x, y: s.y - 28, class: 'kingdom-name' }, svg).textContent = k.name;
    });

    return CONFIG.players.map(p => el('image', { href: p.img, width: 34, height: 34, class: 'token' }, svg));
  }

  function placeToken(token, index, offset) {
    const s = spaces[index];
    token.setAttribute('x', s.x - 17 + offset);
    token.setAttribute('y', s.y - 24);
  }

  return { render, placeToken, kindOf, get spaces() { return spaces; } };
})();

// Draws the winding road and works out where each space sits.
const Board = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 1440; // the board is tall (like a phone screen)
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
  function tileShape(i, extra, attrs, parent, side0 = -1, side1 = 1) {
    const half = tile / 2 + extra, total = roadLens[roadLens.length - 1];
    const from = i * step, to = Math.min(total, (i + 1) * step);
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

  // The road's shape: Start at the bottom left, wind back and forth, finish at the top.
  // To reshape the road, move these [x, y] points (the board is 1000 wide and 1000 tall).
  // (These points were traced from the 1984 board picture, so the bends match it.)
  const WAYPOINTS = [
    [95, 1385], [150, 1396], [210, 1396], [262, 1388], [300, 1365], [322, 1325], [361, 1270], [390, 1215],
    [357, 1160], [297, 1105], [257, 1050], [263, 995], [297, 940], [345, 885], [388, 830], [409, 775],
    [402, 720], [374, 665], [332, 610], [288, 555], [254, 500], [240, 445], [257, 390], [291, 335],
    [307, 280], [352, 215], [369, 150], [417, 102], [482, 85], [547, 102], [595, 150], [612, 215],
    [618, 270], [625, 325], [632, 380], [640, 435], [631, 490], [610, 545], [600, 600], [586, 655],
    [558, 710], [545, 765], [572, 820], [614, 875], [629, 930], [676, 985], [700, 1040], [668, 1095],
    [640, 1150], [599, 1205], [565, 1300], [585, 1362], [630, 1393], [705, 1398], [790, 1397], [880, 1388],
    [925, 1350], [948, 1300], [947, 1245], [916, 1190], [871, 1135], [860, 1080], [860, 1025], [864, 970],
    [886, 915], [918, 860], [943, 805], [948, 750], [903, 695], [855, 640], [863, 585], [915, 530],
    [950, 475], [928, 420], [876, 365], [850, 310], [879, 255], [932, 200], [950, 145], [945, 90],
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

  function render(svg) {
    svg.innerHTML = '';
    const pts = layout();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // a soft colored circle for each character: the open space where their picture will go
    CONFIG.kingdoms.forEach(k => {
      el('circle', { cx: k.at[0], cy: k.at[1], r: 80, fill: k.color, opacity: 0.3 }, svg);
    });
    const d = 'M' + pts.map(p => p.join(',')).join(' L');
    el('path', { d, class: 'road-edge' }, svg);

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
      const fill = s.color ? s.color.hex : '#ffffff';
      tileShape(i, 0, { fill }, g);
      if (kind === 'rainbow') {
        // a rainbow tile: the six rainbow colors side by side across the tile
        const cols = CONFIG.rainbowColors;
        cols.forEach((c, k) => tileShape(i, 0, { fill: c }, g, 1 - (2 * (k + 1)) / cols.length, 1 - (2 * k) / cols.length));
      }
      if (i === 0) el('text', { x: s.x, y: s.y + 5 }, g).textContent = 'GO';
    });

    CONFIG.kingdoms.forEach(k => {
      const s = spaces[k.space];
      // a name tag in the character's color, with black or white writing (whichever is easier to read)
      const ty = k.at[1] + 80 + 16; // just under the character's circle
      const w = k.name.length * 8.6 + 16;
      const r = parseInt(k.color.slice(1, 3), 16), gr = parseInt(k.color.slice(3, 5), 16), b = parseInt(k.color.slice(5, 7), 16);
      const ink = 0.299 * r + 0.587 * gr + 0.114 * b > 140 ? '#000000' : '#ffffff';
      el('rect', { x: k.at[0] - w / 2, y: ty - 16, width: w, height: 22, rx: 8, fill: k.color, stroke: '#ffffff', 'stroke-width': 2 }, svg);
      const t = el('text', { x: k.at[0], y: ty, class: 'kingdom-name', style: `fill:${ink};stroke:none` }, svg);
      t.textContent = k.name;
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

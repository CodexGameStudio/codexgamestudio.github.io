// Everything is local. A fixed seed keeps the art stable across screenshot checks.
(() => {
  const { map, total, initial, step } = globalThis.Driftlight;
  const get = id => document.getElementById(id);
  const cols = map[0].length, rows = map.length;
  const px = x => 90 + x * 130, py = y => 211 + y * 83;
  let seed = 8745;
  function rand(n) {
    seed = (seed * 48271) % 2147483647;
    return Math.floor(seed / 2147483647 * n);
  }
  function add(parent, kind, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', kind);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    get(parent).append(element);
    return element;
  }
  for (let i = 0; i < 125; i++) {
    const cx = rand(960), cy = rand(101);
    if (Math.hypot(cx - 625, cy - 67) < 42) continue;
    add('stars', 'circle', { cx, cy, r: .5 + rand(17) / 10, fill: '#ffe8dd', opacity: .4 + rand(60) / 100 });
  }
  for (let i = 0; i < 110; i++) {
    const x = 9 * i, width = .38 + rand(58) / 100;
    const height = width * (.6 + Math.abs(x - 540) / 365);
    add('trees', 'use', { href: '#pine', transform: 'translate(' + x + ' 151) scale(' + width + ' ' + height + ')' });
  }
  for (let i = 0; i < 330; i++) {
    const x = rand(960), y = rand(470) + 150;
    const warm = Math.abs(x - 625) < 70 && y < 315;
    add('ripples', 'path', {
      d: 'M' + x + ' ' + y + 'h' + (5 + rand(36)),
      stroke: warm ? '#ffdea8' : '#89d9df',
      'stroke-width': 1 + rand(18) / 10, opacity: warm ? .32 : .06 + rand(12) / 100
    });
  }

  const prizes = new Map();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const tile = map[y][x];
      const cx = px(x), cy = py(y);
      if (tile === '#') {
        add('cells', 'use', { href: '#island', x: cx, y: cy });
      } else {
        for (const [nx, ny] of [[x+1,y],[x,y+1]]) {
          if (nx < cols && ny < rows && map[ny][nx] !== '#') {
            add('routes', 'line', { x1: cx, y1: cy, x2: px(nx), y2: py(ny) });
          }
        }
        add('cells', 'ellipse', { cx, cy, rx: 6.5, ry: 5, fill: '#173e58', stroke: '#8bcfd4', 'stroke-width': 2 });
        if (tile === '*') prizes.set(y * cols + x, add('prizes', 'use', { href: '#orb', x: cx, y: cy }));
      }
      const zone = add('targets', 'rect', { x: cx - 65, y: cy - 41, width: 130, height: 83, 'data-id': y * cols + x });
      zone.addEventListener('click', () => {
        const dx = x - state.x, dy = y - state.y;
        if (Math.abs(dx) + Math.abs(dy) !== 1) return;
        move(dx ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'));
      });
    }
  }

  let state = initial();
  function render() {
    const { x, y, moves, lights, won, event } = state;
    const ready = lights.length === total;
    get('ship').style.transform = 'translate(' + px(x) + 'px,' + py(y) + 'px)';
    get('beacon').setAttribute('visibility', ready ? 'visible' : 'hidden');
    for (const [id, node] of prizes) node.setAttribute('visibility', lights.includes(id) ? 'hidden' : 'visible');
    for (const zone of get('targets').children) {
      const id = Number(zone.dataset.id);
      const near = Math.abs((id % cols) - x) + Math.abs(Math.floor(id / cols) - y) === 1;
      zone.classList.toggle('touch', near);
    }
    get('lights').textContent = lights.length + ' / ' + total;
    get('moves').textContent = moves + (moves === 1 ? ' move' : ' moves');
    get('win').hidden = !won;
    get('result').textContent = moves + ' moves · ' + (moves === 18 ? 'A perfect voyage!' : 'Best possible route: 18');
    const messages = {
      start: 'Follow the dotted paths or tap a nearby point.',
      blocked: 'No passage. Try another direction.',
      locked: 'The beacon needs all three stars.',
      win: 'All three stars delivered.',
      pickup: 'Star collected!',
      move: 'Follow the dotted paths.'
    };
    get('notice').textContent = ready && !won && event !== 'blocked' ? 'Beacon lit! Sail to the lighthouse.' : messages[event];
    get('lake').setAttribute('aria-label', 'Boat in column ' + (x+1) + ', row ' + (y+1) + '. ' + lights.length + ' stars.');
    // Small, read-only snapshot for external testing, never an input shortcut.
    get('lake').dataset.state = JSON.stringify(state);
  }
  function move(key) {
    state = step(state, key);
    render();
  }
  const aliases = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight', r: 'r' };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = aliases[e.key.toLowerCase()] || e.key;
    if (key === 'r' || /^Arrow(Up|Down|Left|Right)$/.test(key)) {
      e.preventDefault();
      move(key);
    }
  });
  for (const button of document.querySelectorAll('button')) {
    button.addEventListener('click', () => move(button.dataset.key || 'r'));
  }
  render();
})();

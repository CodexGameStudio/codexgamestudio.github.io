// Plain script so the game runs directly from disk. Coordinates start at the top left.
globalThis.Driftlight = (() => {
  const map = ['......H', '.*#.#..', '.#.*#..', '..#..#.', 'S..#..*'];
  const keys = {
    ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0]
  };
  const total = map.join('').split('*').length - 1;

  function initial() {
    const y = map.findIndex(row => row.includes('S'));
    return { x: map[y].indexOf('S'), y, moves: 0, lights: [], won: false, event: 'start' };
  }

  function step(state, key) {
    if (key === 'r') return initial();
    if (state.won || !Object.hasOwn(keys, key)) return state;
    const [dx, dy] = keys[key];
    const x = state.x + dx, y = state.y + dy;
    const tile = map[y]?.[x];
    if (!tile || tile === '#') return { ...state, event: 'blocked' };
    if (tile === 'H' && state.lights.length < total) return { ...state, event: 'locked' };

    const id = y * map[0].length + x;
    const pickup = tile === '*' && !state.lights.includes(id);
    return {
      x, y, moves: state.moves + 1,
      lights: pickup ? [...state.lights, id] : state.lights,
      won: tile === 'H', event: tile === 'H' ? 'win' : pickup ? 'pickup' : 'move'
    };
  }

  return { map, total, initial, step };
})();

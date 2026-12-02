// Keyboard + mouse input. Movement answers in the same frame: the game loop
// reads this state directly instead of waiting for events.
export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: null, y: null, active: false };
  function keyName(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }
  window.addEventListener('keydown', (e) => {
    keys.add(keyName(e));
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    mouse.active = true;
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    mouse.active = true;
  });
  window.addEventListener('blur', () => keys.clear());
  return {
    keys, mouse,
    pressed(name) { return keys.has(name); },
    // Normalised direction from arrows/WASD; mouse steers when it moved last.
    moveVector() {
      let x = 0, y = 0;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('d')) x += 1;
      if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('s')) y += 1;
      if (x !== 0 || y !== 0) { mouse.active = false; return { x, y, kind: 'keys' }; }
      return { x: 0, y: 0, kind: mouse.active ? 'mouse' : 'none' };
    },
  };
}

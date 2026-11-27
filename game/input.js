export function createInput(canvas) {
  const input = {
    throttleUp: false,
    throttleDown: false,
    left: false,
    right: false,
    climb: false,
    descend: false,
    mouseSteer: 0,
    mouseY: 0,
    anyKey: false,
  };
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    input.anyKey = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    sync();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    sync();
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    input.mouseSteer = Math.max(-1, Math.min(1, nx * 1.6));
    input.mouseY = Math.max(-1, Math.min(1, ny * 1.6));
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseSteer = 0;
    input.mouseY = 0;
  });
  function sync() {
    input.throttleUp = !!keys.KeyW;
    input.throttleDown = !!keys.KeyS;
    input.left = !!keys.KeyA || !!keys.ArrowLeft;
    input.right = !!keys.KeyD || !!keys.ArrowRight;
    input.climb = !!keys.ArrowUp;
    input.descend = !!keys.ArrowDown;
    if (input.mouseY < -0.25) input.climb = true;
    if (input.mouseY > 0.25) input.descend = true;
  }
  input.resetKeys = () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    input.mouseSteer = 0;
    input.mouseY = 0;
    sync();
  };
  return input;
}

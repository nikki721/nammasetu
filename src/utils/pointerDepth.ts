const active = new WeakSet<HTMLElement>();

export function follow(surface: HTMLElement, x: number, y: number) {
  if (active.has(surface)) return;
  active.add(surface);
  let frame = 0;
  const normalized = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1)).toFixed(3);

  function draw() {
    frame = 0;
    const box = surface.getBoundingClientRect();
    if (!box.width || !box.height) return;
    surface.style.setProperty('--depth-x', normalized((x - box.left) / box.width));
    surface.style.setProperty('--depth-y', normalized((y - box.top) / box.height));
  }

  function move(event: PointerEvent) {
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    surface.style.removeProperty('--depth-x');
    surface.style.removeProperty('--depth-y');
    surface.removeEventListener('pointermove', move);
    surface.removeEventListener('pointerleave', stop);
    surface.removeEventListener('pointercancel', stop);
    active.delete(surface);
  }

  surface.addEventListener('pointermove', move, { passive: true });
  surface.addEventListener('pointerleave', stop);
  surface.addEventListener('pointercancel', stop);
  draw();
}

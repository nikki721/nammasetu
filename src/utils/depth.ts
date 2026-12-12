import type { PointerEvent } from 'react';

export function enterDepth(event: PointerEvent<HTMLElement>) {
  const { currentTarget, pointerType, clientX, clientY } = event;
  if (pointerType === 'touch' || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  void import('./pointerDepth').then(({ follow }) => {
    if (currentTarget.matches(':hover')) follow(currentTarget, clientX, clientY);
  }).catch(() => { /* Keep the static surface if the optional chunk is unavailable. */ });
}

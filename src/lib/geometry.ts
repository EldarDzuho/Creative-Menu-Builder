/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Snap a value to the nearest grid increment */
export function snapToGrid(value: number, gridSize: number): number {
  if (gridSize <= 0) return value;
  return Math.round(value / gridSize) * gridSize;
}

/** Ensure an element stays mostly visible within the canvas */
export function bringIntoView(
  x: number,
  y: number,
  w: number,
  h: number,
  canvasW: number,
  canvasH: number,
  margin = 40,
): { x: number; y: number } {
  // At least `margin` px of the element must be visible
  const nx = clamp(x, -w + margin, canvasW - margin);
  const ny = clamp(y, -h + margin, canvasH - margin);
  return { x: nx, y: ny };
}

/** Normalise zIndex values for a list of elements so they are sequential 0,1,2,… */
export function normalizeZIndex<T extends { zIndex: number }>(elements: T[]): T[] {
  const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
  return sorted.map((el, i) => ({ ...el, zIndex: i }));
}

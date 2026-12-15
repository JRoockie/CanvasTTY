export interface CanvasEscapeEvent {
  key: string;
  repeat: boolean;
  target: EventTarget | null;
}

/**
 * Escape drops the canvas selection (active card, marquee group, widget focus) when nothing else owns
 * the key: an open overlay keeps its own Escape, and a text field keeps its own editing key. The event
 * is not swallowed, so a focused terminal still receives it after the selection clears.
 */
export function clearsCanvasSelectionOnEscape(
  event: CanvasEscapeEvent,
  overlayOpen: boolean,
  selectionActive: boolean
): boolean {
  if (event.key !== "Escape" || event.repeat || overlayOpen || !selectionActive) return false;
  const target = event.target;
  if (!(target instanceof Element)) return true;
  return target.closest('input, textarea, select, [contenteditable="true"], [data-terminal-rename="true"], [data-shortcut-capture="true"]') === null;
}

export function stickyNoteWheelAttributes(noteId: string) {
  return {
    // The editor takes the wheel only while it has text focus (after a click); until then the
    // wheel keeps panning the canvas even with the cursor over the note's text.
    card: { "data-canvas-widget-id": `note:${noteId}` },
    editor: { "data-canvas-wheel-priority": "focused-local" }
  } as const;
}

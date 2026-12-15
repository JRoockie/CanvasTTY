import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { clearsCanvasSelectionOnEscape } from "../src/renderer/src/features/workspace/escapeSelection.ts";

class TestElement {
  constructor(attributes = {}, parent = null) {
    this.attributes = attributes;
    this.parent = parent;
  }

  closest(selector) {
    const names = selector.split(",").map((part) => part.trim().replace(/^\[/, "").replace(/\]$/, "").split("=")[0]);
    for (let element = this; element; element = element.parent) {
      for (const name of names) {
        if (name in element.attributes) return element;
      }
    }
    return null;
  }
}

function escape(target, { overlayOpen = false, selectionActive = true, repeat = false, key = "Escape" } = {}) {
  return clearsCanvasSelectionOnEscape({ key, repeat, target }, overlayOpen, selectionActive);
}

test("Escape clears an active canvas selection on the background", () => {
  const priorElement = globalThis.Element;
  globalThis.Element = TestElement;
  try {
    const background = new TestElement();
    assert.equal(escape(background), true);
    assert.equal(escape(background, { selectionActive: false }), false);
    assert.equal(escape(background, { overlayOpen: true }), false);
    assert.equal(escape(background, { key: "Enter" }), false);
    assert.equal(escape(background, { repeat: true }), false);
  } finally {
    if (priorElement === undefined) delete globalThis.Element;
    else globalThis.Element = priorElement;
  }
});

test("Escape leaves text fields, rename inputs and shortcut recorders alone", () => {
  const priorElement = globalThis.Element;
  globalThis.Element = TestElement;
  try {
    for (const attribute of ["input", "textarea", "select", "contenteditable", "data-terminal-rename", "data-shortcut-capture"]) {
      const target = new TestElement({ [attribute]: "true" });
      assert.equal(escape(target), false, `${attribute} must keep its own Escape`);
    }
    // A terminal surface is not a text field: its Escape key still arrives, but the selection clears.
    const terminal = new TestElement({ class: "xterm" });
    assert.equal(escape(terminal), true);
  } finally {
    if (priorElement === undefined) delete globalThis.Element;
    else globalThis.Element = priorElement;
  }
});

test("WorkspaceCanvas wires Escape to clearing every kind of canvas selection", () => {
  const source = readFileSync(new URL("../src/renderer/src/features/workspace/WorkspaceCanvas.tsx", import.meta.url), "utf8");
  assert.match(source, /clearsCanvasSelectionOnEscape\(/);
  assert.match(source, /setMarqueeSelection\(EMPTY_MARQUEE_SELECTION\)/);
  assert.match(source, /focusController\.focus\(null, "explicit"\)/);
  assert.match(source, /onClearCanvasSelection\(\)/);
});

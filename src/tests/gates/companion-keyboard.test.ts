// Run: node tests/gates/companion-keyboard.test.js
// The visual companion's keyboard access (skills/fx-brainstorm/scripts/helper.js):
// a non-native [data-choice] element becomes a focusable button, Enter and Space
// activate it, and toggleSelect keeps aria-pressed in step with the selection.
// The helper runs in a happy-dom window (a devDependency; nothing shipped loads
// it). It is required as trusted Node code with the window's globals set, so
// happy-dom's own script evaluation stays off.
import * as assert from 'assert';
import * as path from 'path';
import { Window } from 'happy-dom';

const HELPER = path.join(__dirname, '..', '..', 'skills', 'fx-brainstorm', 'scripts', 'helper.js');

const win = new Window({ url: 'http://localhost/' });
const doc = win.document;
doc.body.innerHTML = '<div class="options">'
  + '<div id="a" class="option" data-choice="a">A</div>'
  + '<div id="b" class="option" data-choice="b">B</div>'
  + '<button id="n" data-choice="n">N</button>'
  + '</div>';

// The helper opens a WebSocket on load; a closed stub keeps every event queued.
class StubSocket {
  static OPEN = 1;
  readyState = 0;
  send(): void {}
  close(): void {}
}
Object.assign(win, { WebSocket: StubSocket });
Object.assign(globalThis, { window: win, document: doc, HTMLElement: win.HTMLElement, Element: win.Element, WebSocket: StubSocket });
require(HELPER); // ts-gate-ok: loads the built browser helper into the window set up above

const el = (id: string) => {
  const found = doc.getElementById(id);
  assert.ok(found, `#${id} exists`);
  return found;
};
const a = el('a'), b = el('b'), n = el('n');

// Setup: non-native choices become focusable buttons; a native button is left alone.
assert.strictEqual(a.getAttribute('role'), 'button', 'a non-native choice gets role=button');
assert.strictEqual(a.getAttribute('tabindex'), '0', 'a non-native choice is focusable');
assert.strictEqual(a.getAttribute('aria-pressed'), 'false', 'a non-native choice starts unpressed');
assert.strictEqual(n.getAttribute('role'), null, 'a native button gets no role');

// Keyboard: Enter and Space activate; Space does not scroll; modifiers and repeats do nothing.
let clicks = 0;
a.addEventListener('click', () => { clicks++; });
const key = (target: typeof a, init: { key: string; ctrlKey?: boolean; repeat?: boolean }) => {
  const e = new win.KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e;
};
key(a, { key: 'Enter' });
assert.strictEqual(clicks, 1, 'Enter on a non-native choice clicks it');
const space = key(a, { key: ' ' });
assert.strictEqual(clicks, 2, 'Space on a non-native choice clicks it');
assert.strictEqual(space.defaultPrevented, true, 'Space does not scroll the page');
key(a, { key: 'Enter', ctrlKey: true });
assert.strictEqual(clicks, 2, 'Ctrl+Enter is left to the browser');
key(a, { key: 'Enter', repeat: true });
assert.strictEqual(clicks, 2, 'a held key does not click again');
key(a, { key: 'a' });
assert.strictEqual(clicks, 2, 'other keys do nothing');

// aria-pressed follows the selection in a single-select group.
const toggle = Reflect.get(win, 'toggleSelect');
assert.strictEqual(typeof toggle, 'function', 'the helper exposes toggleSelect');
toggle(a);
assert.deepStrictEqual([a.getAttribute('aria-pressed'), b.getAttribute('aria-pressed')], ['true', 'false'], 'selecting A presses A');
toggle(b);
assert.deepStrictEqual([a.getAttribute('aria-pressed'), b.getAttribute('aria-pressed')], ['false', 'true'], 'selecting B releases A');

win.happyDOM.close();
console.log('companion-keyboard.test: OK');

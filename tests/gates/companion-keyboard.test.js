// generated from src/tests/gates/companion-keyboard.test.ts by scripts/build: edit there, not here
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var assert = __toESM(require("assert"));
var path = __toESM(require("path"));
var import_happy_dom = require("happy-dom");
const HELPER = path.join(__dirname, "..", "..", "skills", "fx-brainstorm", "scripts", "helper.js");
const win = new import_happy_dom.Window({ url: "http://localhost/" });
const doc = win.document;
doc.body.innerHTML = '<div class="options"><div id="a" class="option" data-choice="a">A</div><div id="b" class="option" data-choice="b">B</div><button id="n" data-choice="n">N</button></div>';
class StubSocket {
  static OPEN = 1;
  readyState = 0;
  send() {
  }
  close() {
  }
}
Object.assign(win, { WebSocket: StubSocket });
Object.assign(globalThis, { window: win, document: doc, HTMLElement: win.HTMLElement, Element: win.Element, WebSocket: StubSocket });
require(HELPER);
const el = (id) => {
  const found = doc.getElementById(id);
  assert.ok(found, `#${id} exists`);
  return found;
};
const a = el("a"), b = el("b"), n = el("n");
assert.strictEqual(a.getAttribute("role"), "button", "a non-native choice gets role=button");
assert.strictEqual(a.getAttribute("tabindex"), "0", "a non-native choice is focusable");
assert.strictEqual(a.getAttribute("aria-pressed"), "false", "a non-native choice starts unpressed");
assert.strictEqual(n.getAttribute("role"), null, "a native button gets no role");
let clicks = 0;
a.addEventListener("click", () => {
  clicks++;
});
const key = (target, init) => {
  const e = new win.KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e;
};
key(a, { key: "Enter" });
assert.strictEqual(clicks, 1, "Enter on a non-native choice clicks it");
const space = key(a, { key: " " });
assert.strictEqual(clicks, 2, "Space on a non-native choice clicks it");
assert.strictEqual(space.defaultPrevented, true, "Space does not scroll the page");
key(a, { key: "Enter", ctrlKey: true });
assert.strictEqual(clicks, 2, "Ctrl+Enter is left to the browser");
key(a, { key: "Enter", repeat: true });
assert.strictEqual(clicks, 2, "a held key does not click again");
key(a, { key: "a" });
assert.strictEqual(clicks, 2, "other keys do nothing");
const toggle = Reflect.get(win, "toggleSelect");
assert.strictEqual(typeof toggle, "function", "the helper exposes toggleSelect");
toggle(a);
assert.deepStrictEqual([a.getAttribute("aria-pressed"), b.getAttribute("aria-pressed")], ["true", "false"], "selecting A presses A");
toggle(b);
assert.deepStrictEqual([a.getAttribute("aria-pressed"), b.getAttribute("aria-pressed")], ["false", "true"], "selecting B releases A");
win.happyDOM.close();
console.log("companion-keyboard.test: OK");

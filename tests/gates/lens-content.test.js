// generated from src/tests/gates/lens-content.test.ts by scripts/build: edit there, not here
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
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
var assert = __toESM(require("node:assert"));
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
const root = path.join(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8").replace(/\s+/g, " ");
const sec = read("agents/fx-lens-security.md");
for (const phrase of [
  "search, filter, sort or export path",
  "export or import path with no authorization of its own",
  "soft delete or revoke that a cache, search index or background job still honours",
  "webhook or callback URL a user saves",
  "log, analytics or ClickHouse reader that ignores the tenant",
  'differs between "missing" and "forbidden"',
  "not bound to its audience or issuer",
  "session fixation",
  "**Branch review only**",
  "mode: branch",
  "second-order",
  "restore, rollback or undelete"
]) {
  assert.ok(sec.includes(phrase), `security lens hunts: ${phrase}`);
}
for (const a of ["security", "database", "silent-failure"]) {
  assert.ok(
    read(`agents/fx-lens-${a}.md`).includes("With `mode: task`, report only findings in the tripwire class your brief quotes"),
    `${a} lens: per-task scope paragraph`
  );
}
const review = read("skills/fx-review/SKILL.md");
assert.ok(review.includes("Per task the brief carries `mode: task` and the text of the lens's tripwire cell"), "fx-review brief sends mode: task with the tripwire text");
assert.ok(review.includes("a record fetched by a request parameter, or a change to a query's tenant or ownership scope"), "security tripwire covers IDOR and tenant scope");
assert.ok(review.includes("`mode: branch`"), "fx-review tells each lens its mode");
const a11y = read("agents/fx-lens-a11y.md");
assert.ok(a11y.includes("A state change signalled only by animation"), "a11y: animation is never the only signal");
assert.ok(a11y.includes("| Mirror in RTL | Never mirror |"), "a11y: the RTL icon table exists");
for (const [needle, why] of [
  ["2.4.11", "a11y: focus hidden by sticky chrome"],
  ["2.5.7", "a11y: drag has a single-pointer alternative"],
  ["user-scalable=no", "a11y: zoom is never disabled"],
  ["2.5.3", "a11y: visible label is in the accessible name"],
  ["Two flips on one icon", "a11y: RTL double flip"],
  ["composite icon", "a11y: composite icons part by part"],
  ["spinners", "a11y: spinners and fades are exempt from the reduced-motion check"]
]) assert.ok(a11y.includes(needle), why);
const polish = read("references/stacks/web-polish.md");
for (const phrase of [
  "scale(0.97)",
  "Never `ease-in`",
  "under 300 ms",
  "transition: all",
  "(hover: hover) and (pointer: fine)",
  "outer radius = inner radius + padding",
  "transition: none !important"
]) {
  assert.ok(polish.includes(phrase), `web-polish: ${phrase}`);
}
assert.ok(polish.includes("heuristics"), "web-polish says its rules are heuristics");
assert.ok(polish.includes("up to about 500 ms"), "web-polish: modals, drawers and sheets may run longer than 300 ms");
assert.ok(polish.includes("forced-colors"), "web-polish: forced-colors keeps an edge under a shadow");
const webRef = read("references/stacks/web.md");
for (const phrase of ["100dvh", "safe-area-inset", "16px"]) assert.ok(webRef.includes(phrase), `web.md: ${phrase}`);
const design = read("skills/fx-design/SKILL.md");
const s5 = design.slice(design.indexOf("## 5. Structure, motion, background"), design.indexOf("## 6. Restraint"));
const s7 = design.slice(design.indexOf("## 7. The quality floor"), design.indexOf("## 8. Writing is design content"));
assert.ok(s5.includes("references/stacks/web-polish.md"), "fx-design \xA75 loads web-polish for motion");
assert.ok(s7.includes("references/stacks/web-polish.md"), "fx-design \xA77 loads web-polish");
assert.ok(
  design.includes("a layered shadow that separates one surface from another is not this tell"),
  "the card-kit tell is narrowed"
);
const adr12 = read("docs/adr/0012-what-fx-deliberately-does-not-cover.md");
assert.ok(adr12.includes("Superseded in part by ADR-0034"), "ADR-0012 motion paragraph is marked");
assert.ok(
  adr12.includes("**No SEO or marketing audit.**") && adr12.includes("**No paid web search backend.**"),
  "ADR-0012 records the new no's"
);
assert.ok(
  fs.existsSync(path.join(root, "docs/adr/0034-external-review-security-and-design-content-absorbed.md")),
  "ADR-0034 exists"
);
console.log("lens-content.test.js: OK");

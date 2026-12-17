// generated from src/tests/gates/start-server-args.test.ts by scripts/build: edit there, not here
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
var assert = __toESM(require("assert"));
var path = __toESM(require("path"));
var import_child_process = require("child_process");
const script = path.join(__dirname, "..", "..", "skills", "fx-brainstorm", "scripts", "start-server.sh");
for (const flag of ["--project-dir", "--slug", "--host", "--url-host", "--idle-timeout-minutes"]) {
  for (const args of [[flag], [flag, "--open"]]) {
    const r = (0, import_child_process.spawnSync)("bash", [script, ...args], { encoding: "utf8", timeout: 5e3 });
    assert.strictEqual(r.signal, null, `${args.join(" ")}: start-server.sh hung and was killed`);
    assert.strictEqual(r.status, 1, `${args.join(" ")}: exits 1`);
    assert.ok(r.stdout.includes(`Missing value for ${flag}`), `${args.join(" ")}: names the flag: ${r.stdout}`);
  }
}
console.log("start-server-args.test: OK");

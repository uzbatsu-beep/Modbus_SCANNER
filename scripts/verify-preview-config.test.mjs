import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const stable = read("../src-tauri/tauri.conf.json");
const preview = read("../src-tauri/tauri.preview.conf.json");
test("preview has separate identity, visible title and no bundling", () => {
  assert.equal(stable.identifier, "com.modbus-scanner.app");
  assert.equal(preview.identifier, "com.modbus-scanner.preview");
  assert.notEqual(preview.identifier, stable.identifier);
  assert.equal(preview.productName, "Modbus Scanner Preview");
  assert.equal(preview.bundle.active, false);
  assert.equal(stable.bundle.active, true);
  assert.equal(preview.app.windows.length, stable.app.windows.length);
  for (const w of preview.app.windows) assert.match(w.title, /PREVIEW/);
});
test("preview overlay changes only display identity and bundling; no version, IPC or security drift", () => {
  assert.deepEqual(Object.keys(preview).sort(), ["app", "bundle", "identifier", "productName"]);
  assert.deepEqual(Object.keys(preview.app), ["windows"]);
  assert.deepEqual(preview.bundle, {active:false});
  assert.deepEqual(preview.app.windows.map((w,i) => ({...w,title:stable.app.windows[i].title})), stable.app.windows);
});

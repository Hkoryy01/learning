import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const storyboard = fileURLToPath(new URL("../storyboard-toolkit/cli.mjs", import.meta.url));
const checker = fileURLToPath(new URL("../subtitle-quality-checker/cli.mjs", import.meta.url));
function run(script, ...args) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  if (result.error) throw result.error;
  return result;
}
function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), "creative-lab-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("storyboard exports consistent JSON and SRT", t => {
  const dir = sandbox(t), input = join(dir, "input.txt"), prefix = join(dir, "output");
  writeFileSync(input, "One two. Three four.");
  assert.equal(run(storyboard, input, prefix, "2", "60").status, 0);
  const scenes = JSON.parse(readFileSync(prefix + ".json", "utf8"));
  assert.equal(scenes.length, 2);
  assert.equal(scenes[0].endMs, scenes[1].startMs);
  assert.match(readFileSync(prefix + ".srt", "utf8"), /00:00:02,000 --> 00:00:04,000/);
  const checked = run(checker, prefix + ".srt");
  assert.equal(checked.status, 0);
  assert.equal(JSON.parse(checked.stdout).cueCount, 2);
});
test("existing JSON is preserved", t => {
  const dir = sandbox(t), input = join(dir, "input.txt"), prefix = join(dir, "output");
  writeFileSync(input, "Hello.");
  writeFileSync(prefix + ".json", "original");
  assert.equal(run(storyboard, input, prefix).status, 1);
  assert.equal(readFileSync(prefix + ".json", "utf8"), "original");
  assert.equal(existsSync(prefix + ".srt"), false);
});
test("existing SRT is preserved and newly created JSON is rolled back", t => {
  const dir = sandbox(t), input = join(dir, "input.txt"), prefix = join(dir, "output");
  writeFileSync(input, "Hello.");
  writeFileSync(prefix + ".srt", "original");
  assert.equal(run(storyboard, input, prefix).status, 1);
  assert.equal(readFileSync(prefix + ".srt", "utf8"), "original");
  assert.equal(existsSync(prefix + ".json"), false);
});
test("invalid storyboard options produce no output", t => {
  const dir = sandbox(t), input = join(dir, "input.txt"), prefix = join(dir, "output");
  writeFileSync(input, "Hello.");
  assert.equal(run(storyboard, input, prefix, "0").status, 1);
  assert.equal(existsSync(prefix + ".json"), false);
  assert.equal(existsSync(prefix + ".srt"), false);
});
test("checker distinguishes quality problems from usage errors", t => {
  const dir = sandbox(t), path = join(dir, "bad.srt");
  writeFileSync(path, "1\n00:00:03,000 --> 00:00:01,000\nHello\n");
  const result = run(checker, path);
  assert.equal(result.status, 1);
  assert.equal(JSON.parse(result.stdout).issues[0].code, "duration");
  assert.equal(run(checker).status, 2);
  assert.equal(run(checker, join(dir, "missing.srt")).status, 2);
});

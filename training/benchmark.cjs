// Run from the site root with a local directory of 240px PNGs and a
// trusted reference copy of aicoach.js. Compares in-memory detection only.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const [dir, reference, roundsArg = "3"] = process.argv.slice(2);
const rounds = Number(roundsArg);
assert(
  dir && reference && Number.isInteger(rounds) && rounds > 0,
  "Usage: node training/benchmark.cjs frames reference.js [rounds]",
);
function load(file) {
  return Function(
    fs.readFileSync("public/aimodel.js", "utf8") +
      "\n" +
      fs.readFileSync(file, "utf8") +
      "\nreturn AICoach",
  )();
}
const engines = [load(reference), load("public/aicoach.js")];
const names = ["boxes", "unseen", "crowd", "fresh"].flatMap((split) => {
  const labels = JSON.parse(fs.readFileSync("training/" + split + ".json"));
  return Object.keys(labels.test || labels);
});
const frames = names.map((name) => {
  const gray = execFileSync("python3", [
    "-c",
    `
from PIL import Image
import sys
with Image.open(sys.argv[1]) as im:
    assert im.width == 240
    sys.stdout.buffer.write(im.convert("L").tobytes())`,
    path.join(dir, name + ".png"),
  ]);
  return { name, gray: new Uint8Array(gray) };
});
for (const crowd of [false, true]) {
  const times = [[], []];
  let boxes = 0;
  // Warm up both implementations, then alternate the order for each frame.
  for (let r = 0; r <= rounds; r++) {
    for (const [index, { name, gray }] of frames.entries()) {
      const results = [];
      for (const i of (r + index) % 2 ? [1, 0] : [0, 1]) {
        const start = performance.now();
        results[i] = engines[i].detect(gray, gray.length / 240, [], crowd);
        const ms = performance.now() - start;
        if (r) times[i].push(ms);
      }
      assert.deepEqual(results[1], results[0], name + " crowd=" + crowd);
      if (!r) boxes += results[0].length;
    }
  }
  console.log({
    crowd,
    frames: frames.length,
    boxes,
    rounds,
    node: process.version,
  });
  for (const [i, t] of times.entries()) {
    t.sort((a, b) => a - b);
    console.log(i ? "current" : "reference", {
      medianMs: t[Math.floor(t.length / 2)].toFixed(1),
      p90Ms: t[Math.ceil(t.length * 0.9) - 1].toFixed(1),
    });
  }
}

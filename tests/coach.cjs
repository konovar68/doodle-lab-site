const fs = require("fs"),
  assert = require("node:assert/strict");
const { A, Sim } = Function(
  ["catalog", "gemdata", "simulation", "aicoach"]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn {A:AICoach,Sim}",
)();
const rgba = new Uint8Array(100 * 10 * 4);
assert.equal(A.band(rgba, 100, 10), null);
for (let x = 0; x < 90; x++) rgba[4 * x + 1] = 171;
assert.deepEqual(
  A.health(
    [
      { at: 0, bar: A.band(rgba, 100, 10) },
      { at: 1, bar: null },
    ],
    100,
  ),
  [
    [0, 90],
    [1, null],
  ],
);

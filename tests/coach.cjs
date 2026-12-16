const fs = require("fs"),
  assert = require("node:assert/strict");
const { A, Sim } = Function(
  ["catalog", "gemdata", "simulation", "aimodel", "aicoach"]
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

assert.equal(A.hud(rgba, 100, 10), null);
const obs = [1, 1, 7, 2, 2].map((wave, at) => ({
  at,
  hud: { wave, time: at + 34 },
}));
assert.deepEqual(A.consensus(obs).marks, [
  [0, 1],
  [3, 2],
]);
assert.equal(A.consensus(obs).clocks.length, 4);

assert.equal(A.pick([2, 58, 18]), 1);
assert.equal(A.pick([53, 58, 49]), -1);
assert.equal(A.identify("Plasma\nBlast"), "1.2");
assert.equal(A.identify("???"), "");

assert.deepEqual(A.region(-2, 230, 30, 100, 200, 0.1236, 3), {
  at: 0.124,
  x: 0,
  y: 170,
  side: 30,
  w: 100,
  h: 200,
  foe: 3,
});
assert.equal(A.region(2, 2, 7, 30, 30, 0, 99), null);

assert.deepEqual(A.detect(new Uint8Array(240 * 480).fill(210), 480), []);

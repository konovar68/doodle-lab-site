const assert = require("node:assert/strict");
const fs = require("node:fs");
const Sim = Function(
  ["catalog", "simulation"]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn Sim;",
)();
const c = { skills: [10, 13, 15], seed: 42, stage: 9 };
const battle = Sim.run(c, { capture: true });
assert.deepEqual(
  Sim.run(c, { manual: true, choices: battle.chosen, capture: true }),
  battle,
);
const first = Sim.run(c, { manual: true, capture: true });
assert.equal(first.offers.length, 3);
assert.deepEqual(first.frames, battle.frames.slice(0, first.frames.length));
assert.deepEqual(Sim.run(c, { manual: true, choices: ["19.1"] }).chosen, []);
assert.equal(Sim.run({ ...c, hm: true, limit: 0 }).chosen.length, 0);
assert.deepEqual(Sim.config({ skills: [16, 3, 3, 99] }).skills, [3]);
assert.equal(Sim.params(4, Sim.config(c), ["4.9"]).STUN, 15);
assert(!Sim.available(Sim.config(c), []).includes("10.2"));
for (let i = 1; i <= 23; i++) {
  const r = Sim.run({ skills: [i], hm: true });
  assert(r.tick > 0 && r.damage > 0 && r.wall >= 0);
  assert.equal(
    Object.values(r.stats).reduce((a, v) => a + v.damage, 0),
    r.damage,
  );
}
console.log("Deterministic battles, choices, stats and Hard Mode passed");

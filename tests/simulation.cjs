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
const equipped = Sim.config({
  ...c,
  gear: [{ level: 6, gem: 11, rank: 2 }, { gem: 8 }, { gem: 14, rank: 1 }],
  pupils: [{ skill: 5, level: 5 }, { skill: 1 }],
});
assert.equal(equipped.gear[1].gem, 0);
assert.equal(Sim.bonuses(equipped).ignore, 70);
assert.equal(Sim.bonuses(equipped).guard, 12);
const team = Sim.run(equipped);
assert.equal(team.maxWall, 2100);
assert(team.stats.p1.damage > 0 && team.stats.p2.damage > 0);
assert.deepEqual(Sim.config(equipped), equipped);
assert.deepEqual(
  Sim.matchCards(
    Sim.available(Sim.config(c), []),
    "Piercing Icicle / усиление урона сосульки",
  ),
  ["10.1", "10.3"],
);
assert.equal(Sim.run(c, { initial: "10.1" }).chosen[0], "10.1");
assert(
  !Sim.run({ ...c, hm: true, limit: 0 }, { initial: "10.1" }).chosen.length,
);
assert.equal(Sim.mitigate(200, 20, 50), 80);
assert.equal(Sim.mitigate(200, 0, -20), 240);
assert.equal(Sim.stack([20, 30], 0), 1.5);
assert.equal(Sim.stack([20, 30], 1), 1.56);
assert.equal(Sim.defense(-20, 80, true), -20);
assert.equal(Sim.defense(60, 40, false), 20);
assert.equal(Sim.defense(60, 0, true), 0);
const records = [1, 2, 3].map((seed) => {
  const v = {
    source: "test-" + seed,
    version: "synthetic",
    date: "2026-12-16",
    c: Sim.config({ ...c, seed, stage: 14 }),
  };
  const r = Sim.run({ ...v.c, scale: 130 });
  return {
    ...v,
    wall: (100 * r.wall) / r.maxWall,
    kills: r.kills,
    seconds: r.tick / 10,
  };
});
const f = Sim.fit(records);
assert.equal(f.scale, 130);
assert.equal(f.after, 0);
assert(f.before > f.after);
const changed = Sim.fit([
  ...records.slice(0, 2),
  { ...records[2], wall: 0, seconds: 10 },
]);
assert.equal(changed.scale, f.scale);
assert.throws(() => Sim.fit(records.slice(0, 2)));
assert.throws(() => Sim.records([records[0], records[0]]));
assert.throws(() =>
  Sim.fit([...records.slice(0, 2), { ...records[2], version: "other" }]),
);

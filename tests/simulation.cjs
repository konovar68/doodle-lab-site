const assert = require("node:assert/strict");
const fs = require("node:fs");
const Sim = Function(
  ["catalog", "gemdata", "simulation"]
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
assert.equal(f.spatial, false);
assert.throws(
  () =>
    Sim.fit([
      ...records.slice(0, 2),
      { ...records[2], c: { ...records[2].c, spatial: true } },
    ]),
  /режиме траекторий/,
);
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
// Stable gear IDs for pre-5.1 build links, and exact table positions.
const book = Function(
  ["catalog", "gemdata"]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + ";return GemBook",
)();
assert.deepEqual(
  book.rows.map((g) => g.id),
  Array.from({ length: 99 }, (_, i) => i + 1),
);
assert.deepEqual(
  book.items.slice(1, 23).map((g) => g.id),
  [
    2, 14, 7, 8, 9, 10, 17, 18, 24, 16, 31, 48, 49, 40, 21, 15, 3, 4, 5, 6, 19,
    20,
  ],
);
assert.equal(book.items.length, 38);
for (const g of book.rows) {
  assert.equal(g.values.length, 3);
  assert(
    g.detail &&
      g.source &&
      g.name &&
      g.source.includes(g.id <= 66 ? "ksp1jvr" : "ksp1kl5"),
  );
  assert(!g.parts || g.parts.every((i) => book.slots[i]));
  if (!g.key) continue;
  const id = book.items.indexOf(g);
  for (let s = 0; s < 6; s++)
    for (let r = 0; r < 3; r++) {
      const config = Sim.config({
        ...c,
        gear: book.slots.map((_, k) => (k === s ? { gem: id, rank: r } : null)),
      });
      const allowed = (!g.parts || g.parts.includes(s)) && g.values[r] !== null;
      assert.equal(config.gear[s].gem, allowed ? id : 0);
      if (allowed) assert(Number.isFinite(Sim.bonuses(config)[g.key]));
    }
}
const wear = (row, slot, rank = 2, skills = c.skills) =>
  Sim.config({
    ...c,
    skills,
    gear: book.slots.map((_, i) =>
      slot === i
        ? { rank, gem: book.items.findIndex((g) => g?.id === row) }
        : null,
    ),
  });
assert.equal(book.value(book.rows[75], 0), "—");
assert.equal(book.value(book.rows[39], 2), "+1400 HP / −14");
assert.equal(Sim.gemTargets(1, Sim.bonuses(wear(84, 1))), 6);
assert.equal(Sim.gemTargets(2, Sim.bonuses(wear(91, 1))), 5);
assert.equal(
  Sim.cooldown({ i: 12, cooldown: 20 }, Sim.bonuses(wear(99, 1))),
  16,
);
assert.equal(
  Sim.cooldown({ i: 11, cooldown: 20 }, Sim.bonuses(wear(99, 1))),
  20,
);
assert.equal(Sim.bonuses(wear(32, 2)).learn, 54);
assert.deepEqual(Sim.gemControl(13, Sim.bonuses(wear(81, 2))), [
  "FREEZE",
  20,
  30,
  true,
]);
const pulse = wear(71, 2, 2, [11]);
assert(Sim.run(pulse).stats[11].control > 0);
assert.deepEqual(Sim.run(pulse), Sim.run(pulse));
assert(
  Sim.run(wear(84, 1, 2, [1])).kills > Sim.run({ ...c, skills: [1] }).kills,
);
console.log(
  "Gem catalogue, slot restrictions, rank gaps and combat effects passed",
);
// Exercise each supported effect on a compatible build. Do not silently
// offer an equippable item that is ignored by the actual battle loop.
for (const [id, g] of book.items.entries()) {
  if (!g) continue;
  const slot = g.parts?.[0] ?? 0;
  const c = {
    gear: book.slots.map((_, i) => ({ gem: slot === i ? id : 0, rank: 2 })),
    crit: 50,
  };
  const skills = g.skill
    ? [g.skill]
    : {
        bolt: [1, 3],
        wind: [2, 7],
        laser: [11, 14],
        debuff: [13, 11, 14],
        ignore: [13, 11, 14],
      }[g.key] || [10, 15, 13];
  let found = false;
  for (let i = 0; i < 32 && !found; i++) {
    const p = {
      ...c,
      seed: 42 + i,
      skills,
      stage: (i % 16) + 5,
      waves: 6,
      attack: 30 + (i % 6) * 12,
      target: (i % 6) - 1,
    };
    const a = Sim.run(p),
      b = Sim.run({ ...p, gear: [] });
    if (JSON.stringify(a) !== JSON.stringify(b)) found = true;
  }
  assert(found, "No effect in simulated battles for " + g.key);
}
const students = Sim.config({
  ...c,
  pupils: [
    { skill: 10, talents: [1, 1, 6, 9, 47, -2], level: 0 },
    { skill: 1, talents: [2] },
  ],
});
assert.equal(students.pupils[0].level, 0);
assert.deepEqual(Sim.talentEffects(students, { i: 10 }), {
  cd: -0.83,
  damage: 2,
  fresh: 12,
  boss: 13,
  early: 0,
});
assert.equal(Sim.talentEffects(students, { i: 10, pupil: 1 }).damage, 0);
assert.equal(Sim.talentEffects(students, { i: 1, pupil: 2 }).boss, 0);
assert.equal(Sim.talentEffects(students, { i: 15 }).cd, 0);
assert.notDeepEqual(
  Sim.run(students).stats,
  Sim.run({ ...students, pupils: [{ skill: 10, level: 0 }, { skill: 1 }] })
    .stats,
);

const Plan = Function(
  ["catalog", "gemdata", "simulation", "upgrades", "planner"]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn Planner;",
)();
assert.deepEqual(Plan.gearCost(0, 3), { coins: 320, prints: 6 });
for (const [n, price] of [
  [50, 3850],
  [51, 4002],
  [100, 15100],
  [101, 15402],
  [150, 33850],
  [151, 34302],
  [200, 60100],
])
  assert.deepEqual(Plan.gearCost(n - 1, n), { coins: price, prints: n });
assert.deepEqual(Plan.magicCost(true, 29, 30), {
  coins: 210000,
  shards: 23995,
});
assert.equal(Plan.magicCost(true, 29, 31), null);

assert.deepEqual(
  Plan.stock({ 3: 1, 9999: 1, "-1": 2, 4: "1" }).map((x) => x.id),
  [3],
);
(async () => {
  const c = Sim.config({ skills: [10], stage: 12 });
  const result = await Plan.optimize(
    c,
    Plan.stock({ 3: 1, 33: 2 }),
    async () => true,
  );
  for (const { build } of result.results) {
    const used = Plan.equipped(build.gear);
    assert((used[3] || 0) <= 1 && (used[33] || 0) <= 2);
    assert.deepEqual(Sim.config(build), build);
  }
  assert.deepEqual(Plan.evaluate(c), Plan.evaluate(c));
  assert.equal(
    await Plan.optimize(
      c,
      Plan.stock({ 3: 2, 33: 2, 4: 2 }),
      async () => false,
    ),
    null,
  );
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

assert.deepEqual(Plan.conflicts(Plan.monsters[0], [1, 3, 4, 5]), [1, 3]);
for (const m of Plan.monsters) assert.deepEqual(Plan.conflicts(m, m[5]), []);

(async () => {
  const c = Sim.config({ hm: true, slots: 2, skills: [16, 3], limit: 0 });
  const { results } = await Plan.search(c, [1, 5, 16], 2, async () => true);
  assert.equal(results.length, 3);
  for (const r of results) {
    assert.equal(r.build.limit, 0);
    assert.equal(new Set(r.build.skills).size, 2);
    assert(!r.build.skills.includes(3));
  }
  assert(Plan.compare(results[0], results[1]) <= 0);
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

const beforeScan = Sim.config({});
const parsed = Plan.scan(
  "Посох ур. 66\nBoots\nLevel 12\nHood 8\nHood 9\nRing 201\nУченик 1 Сосулька\nУченик 1 шаг 7\nApprentice 2\nLightning Strike\nМантия 1-3\nКольцо +150",
  beforeScan,
);
const afterScan = Plan.applyFields(beforeScan, parsed);
assert.deepEqual(
  afterScan.gear.map((x) => x.level),
  [66, 0, 0, 12, 0, 0],
);
assert.deepEqual(
  afterScan.pupils.map((x) => [x.skill, x.level]),
  [
    [10, 7],
    [3, 1],
  ],
);
assert.equal(beforeScan.gear[0].level, 0);
const custom = Sim.config({ ...students, levels: { 10: 25, 13: 2, 99: 5 } });
assert.deepEqual(Plan.decode(Plan.encode(custom)), custom);
assert.deepEqual(Plan.decode(btoa(JSON.stringify(custom))), custom);
assert.equal(Plan.decode("nonsense"), null);
assert.deepEqual(
  Plan.versus(custom, custom)[0],
  Plan.versus(custom, custom)[1],
);
assert(Sim.params(10, custom, []).hit > Sim.params(10, students, []).hit);
assert.equal(Sim.params(15, custom, []).hit, Sim.params(15, students, []).hit);

const broke = Plan.budget({ coins: -1, books: null, shards: "325" });
assert(!Plan.offers(custom, broke).some((x) => x.affordable));
const rich = Plan.budget({
  coins: 100000,
  books: 1000,
  shards: 100000,
  bp0: 1,
});
const choices = Plan.offers(custom, rich);
assert.equal(choices.filter((x) => x.affordable).length, 6);
assert.equal(choices[0].build.levels[10], 26);
assert.equal(choices[0].build.levels[13], 2);
assert.equal(choices[0].remaining.coins, 40000);
assert.equal(choices[3].remaining.books, 990);
assert.equal(choices[5].remaining.bp0, 0);
assert(
  !Plan.offers(Sim.config({ hm: true, level: 30, skills: [16] }), rich).some(
    (x) => x.cost.shards,
  ),
);
const trialRun = (trial, id, patch = {}) =>
  Sim.run({ trial, hm: true, skills: [id], limit: 0, ...patch });
for (let trial = 1; trial <= Sim.monsters.length; trial++) {
  const cfg = Sim.config({ trial });
  assert.deepEqual(Plan.decode(Plan.encode(cfg)), cfg);
  assert(Plan.trialInfo(trial));
}
assert.equal(Sim.config({ trial: 99 }).trial, 0);
// Screenshot-backed profiles use stable IDs alongside the existing reports.
assert.equal(Sim.monsters[36][1], "Ghost");
assert.equal(Sim.monsters[35][1], "Fast Cats");
assert.equal(Sim.traits(19).dodge, 30);
assert.equal(Sim.traits(37).dodge, 50);
assert.equal(trialRun(37, 4).damage, 0);
assert(trialRun(37, 3).events.dodges > 0);
assert.equal(trialRun(14, 3).damage, 0);
assert.equal(trialRun(14, 13).stats[13].control, 0);
assert.equal(Sim.traits(40).shields, 6);
assert.equal(trialRun(40, 1).damage, 0);
assert(trialRun(40, 10).stats[10].blocked > 0);
assert.equal(Sim.traits(39).immune.length, 0);
assert.equal(trialRun(38, 2).stats[2].control, 0);
assert.equal(trialRun(41, 2).stats[2].control, 0);
assert.equal(Sim.traitResistance(Sim.traits(42), 10), -100);
assert.equal(Sim.traitResistance(Sim.traits(42), 15), 60);
assert.equal(trialRun(42, 13).stats[13].control, 0);
assert(trialRun(42, 13).events.bonus > 0);
assert(trialRun(42, 15).events.resisted > 0);
assert(Plan.trialInfo(42).includes("Лёд ×2"));
assert(Plan.trialInfo(19).includes("30%"));
assert.equal(trialRun(9, 17).damage, 0);
assert(trialRun(9, 17, { pierce: 100 }).damage > 0);
assert.equal(trialRun(6, 23).damage, 0);
assert(trialRun(6, 15).events.bonus > 0);
assert.equal(Sim.traitResistance(Sim.traits(6), 15), -100);
assert.equal(Sim.traits(7).dodge, 75);
assert(trialRun(7, 10).events.dodges > 0);
assert.deepEqual(trialRun(7, 10), trialRun(7, 10));
assert(trialRun(8, 2).events.denied > 0);
assert.equal(trialRun(8, 2).stats[2].control, 0);
assert(trialRun(11, 13).damage > 0);
assert.equal(trialRun(11, 13).stats[13].control, 0);
assert(trialRun(11, 13, { bypass: 100 }).stats[13].control > 0);
const berserker = Sim.traits(10);
assert(!Sim.rageStarts(berserker, 10, 100, false));
assert(!Sim.rageStarts(berserker, 0, 100, false));
assert(!Sim.rageStarts(berserker, 9, 100, true));
assert(Sim.rageStarts(berserker, 9, 100, false));
assert(trialRun(10, 10).events.protected > 0);

for (const [i, id, extra] of [
  [18, 3, 10],
  [19, 3, 2],
  [23, 8, 0],
]) {
  const scenario = { hm: true, skills: [i], stage: 15, limit: 1, attack: 30 };
  const options = { initial: i + "." + id };
  const r = Sim.run(scenario, options),
    stat = r.stats[i];
  assert.deepEqual(r, Sim.run(scenario, options));
  assert(
    stat.extras > 0 && stat.extraDamage > 0 && stat.extraDamage <= r.damage,
  );
  if (extra) assert.equal(stat.extras, extra * stat.casts);
  assert.equal(stat.damage, r.damage);
}
for (const sample of Sim.samples) {
  const b = Sim.benchmark({ ...equipped, trial: 1, target: 3 }, sample);
  assert.equal(b.scenario.waves, 20);
  assert.equal(b.scenario.trial, 0);
  assert.equal(b.scenario.target, -1);
  assert.deepEqual(b.scenario.skills, sample.skills);
  assert.deepEqual(b.result, Sim.run(b.scenario));
  for (const shares of [b.observed, b.predicted])
    assert(Math.abs(shares.reduce((a, v) => a + v, 0) - 1) < 1e-8);
  assert.equal(
    b.predicted[0],
    b.result.stats[sample.skills[0]].damage /
      sample.skills.reduce((d, i) => d + b.result.stats[i].damage, 0),
  );
}
console.log("Hard Mode extra hits and gameplay comparisons passed");

const iceBuild = Sim.config({ skills: [10], level: 13 });
const prerequisites = ["10.1", "10.3", "10.4"];
assert(Sim.available(iceBuild, [...prerequisites, "10.8"]).includes("10.6"));
assert(
  !Sim.available({ ...iceBuild, level: 12 }, prerequisites).includes("10.6"),
);
assert(!Sim.available(iceBuild, [...prerequisites, "10.5"]).includes("10.6"));
assert(Sim.available(iceBuild, [...prerequisites, "10.6"]).includes("10.5"));
for (const id of ["10.1", "10.8"])
  assert(Sim.available(iceBuild, ["10.4", "10.6"]).includes(id));
const bothIce = Sim.params(10, iceBuild, [
  ...prerequisites,
  "10.6",
  "10.5",
  "10.8",
]);
assert.equal(bothIce.projectiles, 2);
assert.equal(bothIce.repeat, 2);
assert.equal(Sim.params(10, iceBuild, ["10.8"]).projectiles, 1);
assert.equal(Sim.params(10, iceBuild, ["10.10"]).PUSH, undefined);
assert.equal(Sim.params(10, iceBuild, ["10.9"]).shards, undefined);
const splitRun = Sim.run(
  { ...iceBuild, hm: true, limit: 1, attack: 10, stage: 14 },
  { initial: "10.10" },
);
assert(splitRun.stats[10].extras > 0);
assert.equal(splitRun.stats[10].extras, splitRun.stats[10].casts * 3);
console.log("Icicle volley order, compatibility and split passed");

const crescent = Sim.config({ skills: [16], hm: true });
const volleyPulse = Sim.params(16, crescent, ["16.9", "16.6"]);
assert.equal(volleyPulse.targets, Sim.params(16, crescent, []).targets);
assert.equal(volleyPulse.repeat, 2);
assert.equal(volleyPulse.projectiles, 4);

// Both skills strike the same surviving enemy. Only subsequent pulse hits gain damage.
function openingHits(initial) {
  const scenario = {
    skills: [11, 15],
    seed: 15,
    attack: 30,
    stage: 3,
    target: 0,
  };
  const { frames } = Sim.run(scenario, {
    initial,
    capture: true,
    manual: true,
  });
  return frames.flatMap((f) => f.fx).slice(0, 5);
}
const baseHits = openingHits();
const rayHits = openingHits("11.3");
assert.deepEqual(
  rayHits.map((h) => h.i),
  [11, 15, 11, 11, 15],
);
assert.deepEqual(
  rayHits.filter((h) => h.i === 15),
  baseHits.filter((h) => h.i === 15),
);
assert.equal(rayHits[0].dealt, baseHits[0].dealt);
assert(rayHits[2].dealt > baseHits[2].dealt);
console.log("Crescent projectile count and pulse-only damage bonus passed");
const sockets = Plan.scan(
  "Staff #2 Legendary\nКольцо Урон навыков мифический",
  equipped,
);
assert.deepEqual(sockets, [
  ["gear.0.socket", 3],
  ["gear.5.socket", 8],
]);
assert.equal(Plan.applyFields(equipped, sockets).gear[5].rank, 2);
assert.deepEqual(
  Plan.scan("Staff #14 Mythic\nStaff #2 Legendary", equipped),
  [],
);
assert.deepEqual(Plan.scan("Staff #99 Mythic", equipped), []);
for (const stage of [21, 35, 66, 100]) {
  const model = Sim.config({ hm: true, stage, skills: [16, 7], seed: 11 });
  assert.equal(Plan.decode(Plan.encode(model)).stage, stage);
  assert.equal(Plan.evaluate(model, 1).kills, Sim.run(model).kills);
}
// Spatial fixtures use the same normalized positions as the canvas.
const center = { id: 1, x: 0.5, y: 0.5, hp: 1 };
assert.equal(Sim.segmentContact(0, 147, 620, 0, center, 1), 0.5);
assert.equal(Sim.segmentContact(0, 120, 620, 0, center, 1), null);
const line = [
  center,
  { ...center, id: 2, x: 0.6 },
  { ...center, id: 3, x: 0.75 },
  { ...center, id: 4, x: 0.15 },
];
assert.deepEqual(
  Sim.chainPath(center, line, 5, 100).map((m) => m.id),
  [1, 2, 3],
);
const physical = Sim.config({
  hm: true,
  spatial: true,
  stage: 14,
  skills: [2, 16, 15, 1],
  level: 21,
  waves: 4,
  attack: 65,
});
assert.deepEqual(Plan.decode(Plan.encode(physical)), physical);
const action = Sim.run(physical, { capture: true, initial: "16.7" });
assert.deepEqual(
  action,
  Sim.run(physical, {
    capture: true,
    initial: "16.7",
    manual: true,
    choices: action.chosen,
  }),
);
assert(
  action.events.launches > 0 &&
    action.events.pierces > 0 &&
    action.events.bounces > 0 &&
    action.events.burn > 0,
);
assert(action.frames.some((f) => f.shots.length > 0));
for (let i = 1; i <= 23; i++) {
  const build = { ...physical, skills: [i] };
  const r = Sim.run(build);
  assert.equal(
    r.damage,
    Object.values(r.stats).reduce((a, b) => a + b.damage, 0),
  );
  assert.deepEqual(r, Sim.run(build));
  assert(r.wall >= 0 && r.tick > 0);
}
assert.equal(Sim.run({ ...physical, skills: [15], trial: 9 }).events.burn, 0);
assert.equal(Sim.run({ ...physical, skills: [15], level: 20 }).events.burn, 0);
assert(Sim.run({ ...physical, skills: [15] }).events.burn > 0);
assert.deepEqual(
  Sim.interval(5000, 10000).map((p) => p.toFixed(2)),
  ["0.49", "0.51"],
);
console.log(
  "Spatial impacts, chain range, repeated seeds, burn and 23 spell profiles passed",
);
const journey = Function(
  [
    "catalog",
    "gemdata",
    "simulation",
    "upgrades",
    "planner",
    "journey",
    "ultimate",
  ]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn Journey",
)();
assert.throws(() => journey.clean({}));
const profile = Sim.config({
  hm: true,
  stage: 35,
  skills: [16],
  spatial: true,
});
const scanned = Plan.applyFields(
  profile,
  Plan.scan(
    "Сосулька ур. 17\nАтака 381\nСтена 65\nБроня 2\nКрит 27%\nПосох 11",
    profile,
  ),
);
assert.deepEqual(
  [
    scanned.levels[10],
    scanned.attack,
    scanned.rampart,
    scanned.guard,
    scanned.crit,
    scanned.gear[0].level,
  ],
  [17, 381, 65, 2, 27, 11],
);
assert.deepEqual(
  journey.clean({ schema: 1, c: scanned, name: "маг" }).c,
  scanned,
);
assert.deepEqual(
  Plan.scan("Crit 101%\nArmor 72\nАтака 455\nАтака 182", profile),
  [],
);

assert.equal(
  journey.spare(
    Sim.config({ gear: [{ gem: 1, rank: 0 }] }),
    Plan.stock({ 3: 3 }),
  )[0].free,
  2,
);
for (const trial of [1, 6, 9, 10, 17])
  assert.equal(Sim.run({ ...physical, skills: [15], trial }).events.burn, 0);
assert.equal(trialRun(18, 5).damage, 0);
assert.equal(Sim.traitResistance(Sim.traits(16), 15), 0);
for (const spatial of [false, true]) {
  const cfg = { spatial, waves: 4, skills: [13, 1, 3], stage: 13 };
  const r = Sim.run(cfg, { capture: true });
  assert.deepEqual({ ...r, frames: [] }, Sim.run(cfg));
  assert(r.activeTicks >= r.controlledTicks && r.controlledTicks > 0);
  assert.equal(r.frames.at(-1).wall, r.wall);
  assert.equal(r.history.at(-1).wallLoss, r.wallLoss);
  assert(r.frames.some((f) => f.mobs.some((m) => m.effects.length > 0)));
}
const measured = Plan.evaluate(Sim.config(c), 1);
assert.equal(measured.dps, (10 * battle.damage) / battle.tick);
assert.equal(measured.control, battle.controlledTicks / battle.activeTicks);
assert.deepEqual(
  journey.clean({ schema: 1, name: "А", c: scanned, allowed: [10, 99, 10] })
    .allowed,
  [10],
);

const rookie = Sim.config({ level: 1, rampart: 1, pupils: [{ level: 0 }] });
const week = journey.agenda(
  rookie,
  { s1: 2, p0: 1, wall: 2, g0: 1 },
  { coins: 100, stones: 11, bp0: 1 },
  { coins: 200, books: 2, shards: 30 },
  7,
);
assert.equal(week.pending, 0);
assert.equal(week.totals.coins, 1100);
assert.equal(week.balance.coins, 400);
assert.equal(week.balance.stones, 0);
assert.equal(week.balance.books, 4);
assert.equal(week.log.find((x) => x.id === "s1").day, 5);
assert.equal(journey.agenda(rookie, { s1: 2 }, {}, {}, 30).deficit.shards, 150);
assert.throws(() => journey.agenda(rookie, { s16: 31 }, {}, {}, 30));

const draft = journey.draft(records[0].c, records[0]);
assert(!draft.body.includes(records[0].source));
const issue = {
  title: "[DL15] example",
  body: draft.body,
  number: 4,
  reactions: { "+1": 9, "-1": 1 },
};
const post = journey.readPost(issue);
assert.deepEqual(post.build, records[0].c);
assert.equal(post.observation.wall, records[0].wall);
assert.equal(
  journey.readPost({
    ...issue,
    body: draft.body.replace("DL15-RESULT ", "DL15-RESULT X"),
  }),
  null,
);
assert.equal(
  journey.readPost({
    ...issue,
    body: draft.body.replace("konovar68.", "example."),
  }),
  null,
);
assert.equal(journey.readPost({ ...issue, pull_request: {} }), null);
assert.equal(journey.ranked([post], post.build.stage, "", true).length, 1);
assert.equal(journey.ranked([post], post.build.stage + 1, "", false).length, 0);
assert.equal(
  journey.ranked([{ ...post, id: 99, down: 55 }, post], 0, "", false)[0].id,
  4,
);
console.log(
  "Profiles, inventory, battle data, calendar and GitHub imports passed",
);
assert.deepEqual(journey.results("Time 00:59\nУбито 20\nСтена 67,5%"), {
  wall: 67.5,
  kills: 20,
  seconds: 59,
});
assert.deepEqual(
  journey.results("Время 00:60\nУбито 10\nУбито 15\nСтена 102%"),
  {},
);

const U = Function(
  [
    "catalog",
    "gemdata",
    "simulation",
    "upgrades",
    "planner",
    "journey",
    "ultimate",
  ]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn Ultimate;",
)();
let visited = 0;
for (const t of Sim.trees)
  for (const n of t.nodes) {
    const a = U.inspect(t, n);
    for (const k of n.excludes) assert(t.nodes[k - 1].excludes.includes(n.id));
    for (const k of n.blockedAfter || [])
      assert(!t.nodes[k - 1].blockedAfter?.includes(n.id));
    if (n.linkedNode) assert(Sim.card(n.linkedNode.join(".")));
    if (t.source === 10 && [5, 6].includes(n.id)) assert(a.ordered);
    visited++;
  }
console.log("Inspected", visited, "nodes in", Sim.trees.length, "trees");

const many = Sim.config({ gear: [{ more: [-1, 0, 3, 3, 3, 3, 3, 3, 9999] }] });
assert.deepEqual(Plan.decode(Plan.encode(many)), many);
assert.equal(Plan.equipped(many.gear)[3], 5);
assert.equal(Sim.bonuses(many).crit, many.crit + 25);
assert.deepEqual(
  U.parseGems("#2 legendary x3\n№2 Легендарный ×4\n#1 unknown 1"),
  { 3: 7 },
);

const school = U.roster([
  { name: "a", skill: 3 },
  { name: "b", skill: 4 },
  { name: "c", skill: 23 },
  null,
]);
assert.equal(U.pairs(school, true).length, 3);
assert.equal(U.pairs(school, false).length, 1);

const fortified = Sim.config({
  stage: 40,
  attack: 1,
  fort: { shield: 500, reduce: 10, pulse: 4, heal: 25 },
});
assert.deepEqual(Plan.decode(Plan.encode(fortified)), fortified);
assert(Sim.run(fortified).events.blocked >= 500);
assert.equal(U.wallCost(0, 33, 0, 3, 1, 4).cores, 625);

const abyss = Sim.config({
  waves: 2,
  skills: [10],
  arena: {
    mode: 1,
    floor: 250,
    rows: [
      [4, 2, 100, 100, 0],
      [1, 1, 100, 100, 1],
    ],
  },
});
assert.deepEqual(Plan.decode(Plan.encode(abyss)), abyss);
const abyssRun = Sim.run(abyss, { capture: true });
assert.equal(abyssRun.frames[0].trial, 4);
assert.equal(abyssRun.damage, 0);
assert.equal(abyssRun.escaped, 3);
const roles = Sim.run({
  ...abyss,
  arena: {
    mode: 2,
    rows: [
      [4, 5, 100, 100, 1, 2],
      [4, 2, 100, 100, 1, 3],
    ],
  },
});
assert.equal(roles.events.ranged, 1);
assert.equal(roles.events.summons, 1);
assert.equal(roles.escaped, 3);

const thermalTest = Sim.run(
  { stage: 20, spatial: true, skills: [10, 13, 15] },
  { capture: true },
);
for (const [k, v] of [
  ["dealt", thermalTest.damage],
  ["lost", thermalTest.wallLoss],
  [
    "blocked",
    Object.values(thermalTest.stats).reduce((a, s) => a + s.blocked, 0),
  ],
])
  assert.equal(
    U.heat(thermalTest, 0, k).reduce((a, n) => a + n, 0),
    v,
  );

const bossScenario = Sim.config({
  waves: 2,
  arena: { mode: 2 },
  attack: 1000,
  skills: [9, 10, 1],
});
assert.equal(
  Sim.run(bossScenario).damage,
  Sim.run(bossScenario).events.bossDamage,
);
U.searchPlan(
  bossScenario,
  Plan.budget({ coins: 500, shards: 75 }),
  [1, 9, 10],
  4,
  2,
  () => true,
).then((o) => {
  assert(o.trials >= 1);
  assert(
    o.finalists.every(
      (r) => Object.values(r.wallet).every((n) => n >= 0) && r.count === 12,
    ),
  );
});

assert.throws(() => U.endpoint("http://server/name"));
assert.throws(() => U.endpoint("https://person:pass@example.org/file"));
assert.equal(
  U.endpoint("https://example.org/dav/mage.dl"),
  "https://example.org/dav/mage.dl",
);

const evidence = [1, 2, 3].map((i) => ({
  date: "2024-12-0" + i,
  version: "v1",
  source: "sample" + i,
  c: bossScenario,
  ...(({ wall, kills, seconds }) => ({ wall, kills, seconds }))(
    Sim.observation({ c: bossScenario, wall: 0, kills: 0, seconds: 1 }),
  ),
}));
assert.equal(
  U.groups([...evidence, { ...evidence[0], source: "other", version: "v2" }])
    .length,
  2,
);
assert.deepEqual(U.deviation(evidence), { wall: 0, kills: 0, seconds: 0 });
assert.equal(Sim.fit(evidence).source, "sample3");
assert.equal(
  journey.clean({
    schema: 1,
    name: "А",
    c: bossScenario,
    roster: school,
    goals: { s1: 23, bad: 12 },
  }).roster.length,
  3,
);
const X = Function(
  [
    "catalog",
    "gemdata",
    "simulation",
    "upgrades",
    "planner",
    "journey",
    "creatures",
    "ultimate",
    "expedition",
    "english",
    "toolkit",
  ]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn Expedition",
)();

assert.equal(X.chapter(15, false).events.length, 0);
assert(X.chapter(15, true).events.some((v) => v[1] === 20));
assert(X.chapter(35, false).plans.length >= 2);
for (const s of Sim.samples)
  assert(
    X.chapter(s.stage, true).events.every(
      (e) => e[0] < s.at && e[2] <= s.seconds,
    ),
  );

assert.equal(X.lower(5, 2)[0], "+27%");
assert.equal(X.lower(5, 0), null);
assert.equal(X.worn(many).length, 5);
assert.equal(X.worn(X.socket(many, X.worn(many)[2], 0)).length, 4);
assert.equal(X.worn(many).length, 5);

const frost = Sim.config({ skills: [10], level: 40, waves: 2 }),
  firstThree = ["10.1", "10.3", "10.4"];
assert(X.opportunities(frost, firstThree, "10.5").locks.includes("10.6"));
assert.deepEqual(X.accepted(frost, [...firstThree, "10.5", "10.6"]), [
  ...firstThree,
  "10.5",
]);
assert.equal(
  Sim.run(frost, { path: [...firstThree, "10.6", "10.5"], fixed: true }).chosen
    .length,
  5,
);
assert.deepEqual(X.accepted({ ...frost, limit: 0 }, firstThree), []);
assert.equal(Sim.run(frost, { path: ["10.5"], fixed: true }).chosen.length, 0);

const phases = Sim.config({
  skills: [10, 15],
  stage: 12,
  level: 40,
  waves: 4,
  spatial: true,
  physics: { phase: 1, combo: 20, moving: true },
  arena: { mode: 2 },
});
const phased = Sim.run(phases);
assert.equal(phased.events.phases, 4);
assert(phased.events.comboHits > 0);
assert.deepEqual(Plan.decode(Plan.encode(phases)), phases);
assert.deepEqual({ ...Sim.run(phases, { capture: true }), frames: [] }, phased);
assert.equal(
  Sim.movingContact(0, 0, 10, 0, { x: 8 / 620, y: 0, dx: -2 / 620 }, 2),
  0.5,
);
assert.equal(
  Sim.movingContact(0, 0, 10, 0, { x: 8 / 620, y: 0, dx: 10 / 620 }, 2),
  null,
);
assert.equal(Sim.run({ ...phases, physics: { resist: 100 } }).damage, 0);
assert(Number.isFinite(X.videoTrial(phases, Sim.samples[0], 100).loss));

assert.equal(
  X.votePost({ title: "[DL25] 10.6 · Тест", number: 3, reactions: { "+1": 4 } })
    .up,
  4,
);
assert.equal(X.votePost({ title: "[DL25] 10.99 · Тест", number: 3 }), null);
assert.equal(
  X.authors([
    { author: "Test", up: 1, down: 0 },
    { author: "test", up: 2, down: 1 },
  ])[0].score,
  2,
);

assert.equal(X.lower(84, 3)[0], "+3");
assert.equal(X.evidenceCounts().flat().filter(Boolean).length, 289);
assert(X.chapter(43, false).ids.includes(4));

const captured = X.captureWizard(
  "Посох ур. 20 №2 Легендарный\nУченик 1 Сосулька шаг 8\n№2 Легендарный ×6",
  frost,
);
assert.equal(captured.entries.length, 4);
assert.equal(captured.stock[3], 6);
assert.equal(
  X.gemAdvice(Plan.applyFields(frost, captured.entries), captured.stock)[0]
    .merge,
  1,
);
assert.equal(
  X.captureWizard("#2 Legendary 3\n#2 Legendary 3", frost).skipped,
  1,
);

assert.equal(X.waitDays({ coins: 50 }, { coins: 15 }, { coins: 7 }), 5);
assert.equal(X.waitDays({ coins: 30 }, { coins: 0 }, { coins: 0 }), Infinity);
assert.deepEqual(X.interval(15, 30), [33, 67]);

assert.equal(Sim.leadTicks(100, 0, -10, 0, 40), 2);
assert.equal(Sim.leadTicks(100, 0, 50, 0, 40), 0);
const leadTest = Sim.config({
  ...phases,
  spatial: true,
  physics: { lead: true, moving: true, cadence: 4 },
});
assert.deepEqual(Plan.decode(Plan.encode(leadTest)), leadTest);
assert.deepEqual(
  { ...Sim.run(leadTest, { capture: true }), frames: [] },
  Sim.run(leadTest),
);
assert.equal(
  X.stripHealth([255, 0, 0, 255, 0, 0, 0, 255], [255, 0, 0], 50),
  50,
);
assert.equal(
  X.losses(
    [
      [0, 100],
      [2, 50],
      [3, 52],
    ],
    [[1, 4]],
  )[0].wave,
  4,
);
assert.equal(X.readSequence("7 8 1\n8 41 0"), null);
assert.equal(X.readSequence("7 8 1\n8 4 0")[0][4], 1);

assert.equal(X.starsKey(100, true), 199);
assert.equal(X.starsKey(1, false), 0);
assert(X.connections(10).paired.some((v) => v.other === 13));
assert(X.connections(10).gems.some((v) => v.id === 4));
assert.equal(
  X.filmSummary(
    [
      [0, 99],
      [1, 1],
      [2, 100],
      [3, 80],
    ],
    [[0, 5]],
  ).peak[1],
  20,
);
assert.equal(
  X.filmSummary(
    [
      [0, 99],
      [1, 1],
      [2, 100],
    ],
    [],
  ).rows.length,
  0,
);

assert.equal(
  X.expired("2024-05-23", Date.parse("2024-05-23T15:59:59Z")),
  false,
);
assert.equal(X.expired("2024-05-23", Date.parse("2024-05-23T16:00:00Z")), true);
const deal = X.exchange(10, [
  { price: 6, value: 7, limit: 1 },
  { price: 5, value: 5, limit: 2 },
]);
assert.equal(deal.value, 10);
assert.deepEqual(deal.counts, [0, 2]);
assert.throws(() => X.exchange(50001, []));
// Labels can occlude the middle of a full bar. An absent bar is not a defeat.
const hpFill = Array.from({ length: 100 }, (_, i) =>
  i >= 40 && i < 56 ? [0, 0, 0, 255] : [35, 95, 60, 255],
).flat();
assert.equal(X.stripHealth(hpFill, [35, 95, 60], 70), 100);
assert.equal(
  X.stripHealth(
    hpFill.map(() => 0),
    [35, 95, 60],
    70,
  ),
  null,
);
assert.equal(
  X.filmSummary(
    [
      [0, 100],
      [1, 100],
      [2, null],
      [3, null],
    ],
    [],
  ).rows.length,
  0,
);
{
  const p = journey.clean({
    schema: 1,
    name: "private",
    c: Sim.config(),
    wallet: { books: 300 },
    inventory: { 3: 5 },
  });
  assert.equal(journey.decodeProfile(journey.profileCode(p)).wallet.books, 0);
  assert.equal(
    journey.decodeProfile(journey.profileCode(p, true)).inventory[3],
    5,
  );
  assert.equal(journey.decodeProfile("xyz"), null);
  assert.equal(
    journey.readPost({ ...issue, body: issue.body + "\nDL60-WIN 1" }).victory,
    true,
  );
}
{
  const split = X.captureWizard(
    "Staff\nLv. 20\n#2 Legendary\nPupil 1\nIcicle\nStep 8\n#2\nLegendary\nx5",
    frost,
  );
  assert.equal(split.entries.length, 4);
  assert.equal(split.stock[3], 5);
  assert.equal(X.captureWizard("Staff 20\nStaff 30", frost).entries.length, 0);
}

// A priority list only reorders the actual deal and keeps repeat runs deterministic.
{
  const probe = Sim.run(c);
  const target = probe.decisions[0].offers.at(-1);
  const options = {priority:[["999.1",target]]};
  const prioritized = Sim.run(c,options);
  assert.equal(prioritized.decisions[0].pick,target);
  assert.deepEqual(prioritized,Sim.run(c,options));
  assert.deepEqual(probe,Sim.run(c,{priority:[["999.1"]]}));
  for (const step of prioritized.decisions) assert(step.offers.includes(step.pick));
}

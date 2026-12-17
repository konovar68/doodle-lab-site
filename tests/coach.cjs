const fs = require("fs"),
  assert = require("node:assert/strict");
const { A, Sim, Planner } = Function(
  [
    "catalog",
    "upgrades",
    "gemdata",
    "simulation",
    "planner",
    "expedition",
    "journey",
    "aimodel",
    "aicoach",
  ]
    .map((x) => fs.readFileSync("public/" + x + ".js", "utf8"))
    .join("\n") + "\nreturn {A:AICoach,Sim,Planner}",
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

const traj = [0, 0.5, 1].map((at) => ({
  at,
  objects: [
    { foe: 3, x: 50, y: 320 + at * 30 },
    { foe: 12, x: 75, y: 90 },
  ],
}));
const paths = A.follow(traj, 500);
{
  // One short and two persistent objects, including two of the same
  // species on the same frame. Review must apply to just one trajectory.
  const samples = traj.map((s) => ({
    ...s,
    objects: s.objects.map((o) => ({ ...o })),
  }));
  samples[1].objects.push({ foe: 3, x: 160, y: 260 });
  const original = JSON.stringify(samples);
  const index = A.sightingIndex(A.follow(samples, 500)),
    choices = new Map();
  const view = (mode) => A.filterSightings(samples, index, choices, mode);
  assert.equal(view("all").species.get(3).length, 3);
  assert.equal(view("long").frames[1].objects.length, 2);
  assert.deepEqual(
    view("short").frames.map((f) => f.at),
    [0.5],
  );
  assert.equal(view("verified").frames.length, 0);
  choices.set(0, 12);
  choices.set(1, 0);
  assert.deepEqual([...view("verified").species.keys()], [12]);
  assert.equal(view("all").frames[1].objects[2].foe, 3);
  assert.equal(view("all").frames[1].objects[1].choice, 0);
  assert.equal(view("long").frames[1].objects.length, 1);
  assert.equal(view("all").species.get(12).length, 3);
  choices.clear();
  assert.equal(view("verified").frames.length, 0);
  assert.equal(JSON.stringify(samples), original);
}
assert.equal(paths.length, 2);
assert.ok(paths[0].close && paths[0].advance === 6 && paths[1].still);
assert.equal(
  A.follow([traj[0], { at: 0.2, menu: true }, ...traj.slice(1)], 500).length,
  0,
);
const red = new Uint8Array(240 * 480 * 4);
for (let i = 0; i < red.length; i += 4) red[i] = 255;
assert.ok(A.flash(red, { x: 40, y: 40 }));

const log = A.chronology({
  marks: [[3, 2]],
  summary: { rows: [{ at: 4, drop: 22 }] },
  offers: [{ at: 2, key: "1.2", confirmed: true }],
  tracks: [],
  notes: [{ at: 6, foe: 3 }],
  start: 0,
  len: 5,
});
assert.deepEqual(
  log.map((e) => e.type),
  ["skill", "wave", "wall"],
);

const records = (keys) => keys.map((key, at) => ({ key, at, confirmed: true }));
const ice = A.confirmed(
  Sim.config({ level: 21 }),
  records(["10.1", "10.3", "10.4", "10.5", "10.6"]),
);
assert.ok(ice.problems.some((t) => t.includes("Измените порядок")));
assert.equal(
  A.confirmed(
    Sim.config({ level: 21 }),
    records(["10.1", "10.3", "10.4", "10.6", "10.5"]),
  ).problems.length,
  0,
);
const mock = {
  c: Sim.config(),
  offers: records(["s1"]),
  summary: { clean: [], rows: [] },
  notes: [],
};
assert.deepEqual(A.diagnosis({ ...mock, foe: 3 }).bad, [1]);
assert.deepEqual(
  A.diagnosis({ ...mock, offers: [{ key: "s1", confirmed: false }] }).config
    .skills,
  [10],
);

assert.ok(
  A.simulationText({ current: { wins: 5, wall: 0.761 } })[1].includes(
    "5/12 · HP 76%",
  ),
);

assert.ok(
  A.personal({
    diagnosis: A.diagnosis(mock),
    summary: mock.summary,
    offers: mock.offers,
    start: 0,
    len: 10,
    samples: [],
    events: [],
  }).body.includes("недостаточно данных"),
);
assert.deepEqual(A.tail(123.25, 90), { start: 33.25, len: 90 });
assert.deepEqual(A.tail(8.5, 30), { start: 0, len: 8.5 });
assert.equal(A.interval(1900, 0, 1801), null);
assert.equal(A.interval(1500, 0, 1500).len, 1500);
assert.equal(A.interval(100, 100, 30), null);
assert.equal(A.interval(100, 0, NaN), null);
assert.deepEqual(
  A.measurements(
    [
      [0, null],
      [1, 40],
      [2, 50],
    ],
    new Map([
      [0, 90],
      [1, null],
    ]),
  ),
  [
    [0, 90, true],
    [1, null, true],
    [2, 50],
  ],
);
for (const [text, stage] of [
  ["Stage 19", 19],
  ["Этап 32", 32],
  ["Этап № 7", 7],
  ["Уровень 100", 100],
  ["Stage 121", 121],
  ["17/20", null],
  ["06:36", null],
  ["Wave 10", null],
  ["10", null],
  ["Stage 0", null],
])
  assert.equal(A.stageNumber(text), stage);
assert.equal(A.stageVote([null, 26, 26, 36]), 26);
assert.equal(A.stageVote([26, 26, 36, 36]), null);
assert.equal(A.stageVote([19]), null);
assert.equal(A.diagnosis({ ...mock, detectedStage: 19 }).config.stage, 19);
assert.equal(
  A.diagnosis({ ...mock, detectedStage: 19, manualStage: 27 }).config.stage,
  27,
);
assert.equal(mock.c.stage, Sim.config().stage);

assert.deepEqual(A.sceneText("Hard Mode • Victory"), { mode: 2, outcome: 1 });
assert.deepEqual(A.sceneText("Обычный режим\nПоражение"), {
  mode: 1,
  outcome: 2,
});
assert.equal(A.sceneText("Victory Defeat").outcome, 0);
assert.equal(A.sceneText("Stage 10").mode, 0);

{
  const pixels = Array.from({ length: 144 }, (_, i) => (i * 13) % 256);
  for (let foe = 0; foe <= Sim.monsters.length; foe++) {
    const net = A.train([{ foe, side: 24, pixels }]);
    assert.equal(A.matchPatch(A.features(pixels), net).foe, foe);
    assert.equal(
      A.matchPatch(A.features(pixels), [
        ...net,
        ...A.train([{ foe: foe ? 0 : 1, side: 24, pixels }]),
      ]),
      null,
    );
  }
  assert.deepEqual(
    A.train([{}, null, { foe: Sim.monsters.length + 1, pixels, side: 20 }]),
    [],
  );
  assert.equal(A.features(Array(144).fill(60)), null);
  const gray = new Uint8Array(240 * 400);
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      gray[(100 + y) * 240 + 80 + x] = pixels[(y >> 1) * 12 + (x >> 1)];
  assert.ok(
    A.detect(gray, 400, A.train([{ foe: 19, side: 24, pixels }])).some(
      (o) => o.foe === 19,
    ),
  );
}

{
  const cards = [
    { at: 0, confirmed: true, key: "s10" },
    { at: 1, keys: [""], text: ["Icicle Impact"], selected: 0 },
  ];
  assert.equal(A.route(Sim.config(), cards, 1)[0].key, "s10");
  assert.equal(
    A.route(Sim.config(), cards, 1)[1].key,
    A.identify(
      "Icicle Impact",
      Sim.available(Sim.config({ skills: [10] }), [], true),
    ),
  );
  assert.equal(cards[1].key, undefined);
}

assert.deepEqual(
  A.enemyRisk(4, Sim.config({ skills: [10, 5, 13] })).bad,
  [10, 13],
);
assert.ok(A.enemyRisk(6, Sim.config()).effects.includes("оглушение"));

{
  const row = A.moments({
    start: 6,
    len: 7,
    offers: [],
    notes: [],
    diagnosis: {},
    summary: {
      rows: [{ at: 7, drop: 20 }],
      clean: [
        [6, 95],
        [7, 75],
      ],
      step: 1,
    },
  })[0];
  assert.equal(row.from, 6);
  assert.equal(row.to, 9);
}

{
  const cards = [{ key: "1.1", confirmed: true }];
  const opts = A.cardAlternatives(Sim.config(), cards, 0);
  assert.ok(opts.some((x) => x.key === "1.5"));
  assert.ok(!opts.some((x) => x.key === "1.2"));
  assert.deepEqual(A.cardAlternatives(Sim.config(), [{}, ...cards], 1), []);
  assert.equal(
    A.cardAlternatives(Sim.config(), [{ key: "s1", confirmed: true }], 0)
      .length,
    14,
  );
}

{
  const b = Sim.config({ skills: [1, 2, 3] }),
    pool = Array.from({ length: 23 }, (_, i) => i + 1);
  const rows = A.combinations(b, pool, 3);
  assert.equal(new Set(rows.map(String)).size, 200);
  assert.ok(rows.flat().every((i) => i <= 15));
  assert.deepEqual(rows, A.combinations(b, pool, 3));
  assert.deepEqual(A.combinations(b, [1, 2, 3], 3), []);
  assert.deepEqual(A.combinations(b, [1, 2, 23], 2), [[1, 2]]);
}

{
  const row = {
    stage: 19,
    hm: false,
    result: 1,
    hp: 50,
    drop: 20,
    len: 6,
    skills: [1],
    path: ["1.1"],
    risks: [0],
  };
  assert.ok(A.validRecord(row));
  assert.ok(!A.validRecord({ ...row, path: ["-1"] }));
  assert.equal(A.recurring([row, row])[0].count, 2);
  assert.ok(
    A.differences(row, { ...row, stage: 20, path: [] })
      .join(" ")
      .includes("условное"),
  );
}

{
  const r = {
    ...mock,
    manualStage: 19,
    diagnosis: A.diagnosis({ ...mock, foe: 3 }),
  };
  assert.ok(A.practice(r).join(" ").includes("Земляной голем"));
  assert.ok(A.localAdvice(r, "какие иммунитеты?").includes("электричеству"));
  assert.ok(A.localAdvice(r, "stage").includes("19"));
  assert.ok(A.localAdvice({ offers: [
    { at: 2, keys: ["10.6","10.6"], key: "10.6", confirmed: true },
    { at: 5, keys: ["10.6"], key: "10.6", confirmed: false }
  ] }, "Как часто предлагали карты?").includes("предложено 2 · выбрано 1"));
}

{
  const red = A.tone(
    new Uint8Array(
      Array.from({ length: 144 }, () => [200, 30, 30, 255]).flat(),
    ),
    12,
    6,
    6,
    12,
  );
  assert.deepEqual(red, [170, 0]);
  const seq = [0, 0.5, 1].map((at, i) => ({
    at,
    objects: [{ x: 10, y: 339 + i * 4, foe: 1, tone: red }],
  }));
  assert.equal(
    A.pressure({ tracks: A.follow(seq, 500), notes: [], height: 500 })[0]
      .length,
    1,
  );
  seq[1].objects[0].tone = [0, 170];
  assert.equal(A.follow(seq, 500).length, 0);
}

assert.equal(A.nearCard("Plasrna"), "");
assert.equal(A.nearCard("Plasna Blast"), "1.2");
assert.equal(A.nearCard("Unknown words"), "");

assert.equal(A.amount("17m178k"), 17178000);
assert.equal(A.amount("1,2М"), 1200000);
assert.equal(A.amount("8k4m"), null);
assert.equal(A.amount(""), null);
assert.equal(
  A.breakdown([
    { skill: 1, value: "3k" },
    { skill: 2, value: "1k" },
  ])[0].share,
  75,
);
assert.deepEqual(
  A.breakdown([
    { skill: 1, value: "3k" },
    { skill: 1, value: "1k" },
  ]),
  [],
);

{
  const battle = {
    diagnosis: { threats: [], peak: { at: 5, drop: 17 } },
    summary: {
      clean: [
        [4, 80],
        [5, 63],
      ],
      rows: [],
    },
    height: 500,
    outcome: 2,
    tracks: [{ path: [{ at: 4, y: 400 }] }],
    notes: [{ foe: 3, at: 4, h: 500, y: 390, side: 24 }],
  };
  assert.equal(A.causes(battle)[0].level, 2);
  battle.summary.clean[0][0] = 1;
  assert.equal(A.causes(battle)[0].level, 0);
}

assert.equal(A.matchesDigits("99", new Uint8Array(64), 8), false);
assert.equal(A.matchesDigits("55", new Uint8Array(64), 8), true);

{
  const row = A.replayChoices(Sim.config({ skills: [10] }), [])[0];
  const [a, b] = A.replayPair(row);
  assert.equal(a.chosen.length, 0);
  assert.deepEqual(b.chosen, row.altPath);
  assert.ok(a.frames.length && b.frames.length);
}

{
  const rows = Array.from({ length: 12 }, (_, i) => ({
    data: {
      example: i,
      stage: 14,
      hm: false,
      skills: [i % 2 ? 1 : 10],
      path: [],
      risks: [],
      result: i % 2 ? 1 : 2,
      hp: null,
      drop: null,
      len: 10,
    },
  }));
  const m = A.learn([...rows, ...rows], Sim.config());
  assert.equal(m.n, 12);
  assert.ok(m.better);
  assert.equal(A.learn(rows, Sim.config({ hm: true })).n, 0);
  assert.equal(A.learn(rows.slice(0, 7), Sim.config()).w, undefined);
  assert.equal(A.grade({ wins: 6, count: 12, wall: 0.5 }).score, 50);
}
{
  const icicle = Sim.card("10.6").detail;
  assert.equal(A.auditEffect("+2 projectiles", icicle).length, 1);
  assert.deepEqual(A.auditEffect("Снаряды +1", icicle), []);
  assert.equal(A.auditEffect("DMG +40%", Sim.card("10.1").detail).length, 1);
  assert.deepEqual(A.auditEffect("DMG +40%, DMG +20%", "Урон +30%"), []);
  assert.deepEqual(A.auditEffect("Freeze +0.3s", "Заморозка +0,3 с"), []);
  assert.deepEqual(A.auditEffect("Level 3 projectile", icicle), []);
  assert.deepEqual(A.auditEffect("Knockback +200%", "Урон +20%"), []);
  assert.equal(
    A.localAdvice({ rating: { text: ["15/100"] } }, "Прогноз"),
    "15/100",
  );
}

{
  const pixels = Array.from({ length: 144 }, (_, i) => i);
  const rows = [0, 1, 2].map((n) => ({
    pixels: pixels.map((v) => (v === n ? 34 : v)),
    foe: 2,
    side: 24,
    rank: 3,
  }));
  assert.equal(A.inferRank(A.features(pixels), A.train(rows), 2), 3);
  assert.equal(A.inferRank(A.features(pixels), A.train(rows.slice(1)), 2), 0);
  assert.equal(
    A.inferRank(
      A.features(pixels),
      A.train([...rows, { ...rows[0], rank: 2 }]),
      2,
    ),
    0,
  );
}

{
  const offer = (text, at) => ({ text: [text], selected: 0, keys: [], at });
  const rows = [
    offer("Icicle", 0),
    offer("Piercing Icicle", 1),
    offer("???", 2),
    offer("Icicle Impact", 3),
  ];
  const route = A.reconstruct(Sim.config({ level: 21 }), rows, 1);
  assert.deepEqual(
    route.chain.map((x) => x.key),
    ["s10", "10.1"],
  );
  assert.equal(route.pending.length, 2);
  assert.equal(rows[0].confirmed, undefined);
  assert.equal(
    A.reconstruct(Sim.config(), [{ ...rows[0], selected: -1 }], 1).chain.length,
    0,
  );
}

{
  const play = {
    start: 0,
    len: 25,
    offers: [],
    summary: {
      clean: [
        [1, 98],
        [2, 88],
        [3, 80],
        [4, 78],
        [22, 10],
      ],
    },
  };
  assert.equal(A.collapse(play)[0].loss, 18);
  assert.equal(
    A.collapse({
      ...play,
      summary: {
        clean: [
          [1, 98],
          [2, 40],
          [3, 98],
        ],
      },
    }).length,
    0,
  );
  assert.deepEqual(
    A.reel([
      { from: 4, to: 9 },
      { from: 1, to: 5 },
      { from: 10, to: 11 },
    ]),
    [
      { from: 1, to: 9 },
      { from: 10, to: 11 },
    ],
  );
}

{
  const build = Sim.config({ skills: [10], level: 21, limit: 10 });
  const orig = ["10.1", "10.2", "10.3"];
  const x = A.timelineSwap(build, orig, 0, "10.4");
  assert.deepEqual(x.lost, ["10.2"]);
  assert.deepEqual(x.path, ["10.4", "10.3"]);
  assert.equal(A.timelineSwap(build, orig, 0, "10.5"), null);
  assert.equal(
    A.controlDetail({
      frames: [
        {
          mobs: [
            { id: 2, effects: ["stun"] },
            { id: 2, effects: ["stun"] },
          ],
        },
      ],
    }),
    "Оглушение · 1",
  );
}

{
  const row = {
    data: {
      hm: false,
      stage: 10,
      hp: 30,
      drop: 9,
      len: 10,
      skills: [10],
      risks: [],
      path: [],
      result: 1,
    },
  };
  const h = A.habits(
    [
      row,
      row,
      { data: { ...row.data, demo: true } },
      { data: { ...row.data, hm: true } },
    ],
    Sim.config({ stage: 10 }),
  );
  assert.deepEqual(h.top, [{ id: 10, n: 2, w: 2 }]);
  assert.equal(h.runs.length, 2);
}

assert.equal(A.matchup(3, 1), "Блок");
assert.equal(A.matchup(3, 10), "—");
assert.equal(A.matchup(6, 15), "Слабость");

{
  const row = {
    hm: false,
    stage: 10,
    hp: 30,
    drop: 9,
    len: 10,
    skills: [10],
    risks: [],
    path: [],
    result: 1,
  };
  const build = Sim.config({ stage: 10 });
  const input = Array.from({ length: 12 }, (_, i) => ({
    data: { ...row, result: i < 8 ? 1 : 2, example: i, simWins: 0 },
  }));
  const m = A.calibrate(input.concat(input), build);
  assert.ok(m.apply && m.adjusted < m.base && m.bias === 0.5 && m.n === 12);
  assert.equal(A.calibrate(input, build, 0).n, 11);
  assert.equal(A.calibrate(input, { ...build, hm: true }).n, 0);
  assert.equal(A.calibrate(input, { ...build, stage: 11 }).n, 0);
  assert.equal(
    A.calibrate(
      input.map(({ data }) => ({
        data: { ...data, simWins: data.result === 1 ? 12 : 0 },
      })),
      build,
    ).apply,
    false,
  );
  assert.equal(A.videoShares(build, [{ skill: 10, n: 20 }]).length, 0);
}

{
  const build = Sim.config({ hm: true, stage: 15, skills: [3, 1, 6, 19] });
  const post = { victory: true, id: 22, build };
  const similar = A.similarWins(
    build,
    [],
    [post, { ...post, id: 23, victory: false }],
  );
  assert.equal(similar[0].similarity, 100);
  assert.equal(similar.length, 3);
  assert.equal(A.similarWins({ ...build, hm: false }, [], [post]).length, 0);
}
{
  const model = Function(
    fs.readFileSync("public/aimodel.js", "utf8") + ";return CoachModel",
  )();
  assert.deepEqual(model.ids, [0, 2, 3, 10, 12]);
  assert.equal(model.layers[1][1].length, model.ids.length);
  assert.deepEqual(
    model.anchors.map((a) => a.foe),
    model.ids.slice(1),
  );
  const field = new Uint8Array(240 * 400).fill(210);
  function paint(foe, x, y, contrast) {
    const { weights, dy } = model.anchors.find((a) => a.foe === foe);
    assert.equal(weights.length, 256);
    assert(Math.abs(Math.hypot(...weights) - 1) < 1e-4);
    for (let i = 0; i < 256; i++)
      field[(y + dy - 8 + (i >> 4)) * 240 + x - 8 + (i % 16)] = Math.max(
        0,
        Math.min(255, Math.round(185 + contrast * weights[i])),
      );
  }
  paint(12, 10, 102, 455);
  paint(12, 28, 102, 360);
  paint(3, 120, 190, 420);
  paint(10, 180, 118, 500);
  paint(2, 200, 224, 370);
  paint(10, 55, 30, 330); // HUD area
  paint(2, 135, 333, 400); // below battlefield
  for (const crowd of [false, true]) {
    const boxes = A.detect(field, 400, [], crowd).filter((p) => p.anchor);
    assert.equal(model.verifier[0][1].length,32);
    assert(boxes.filter(p=>p.x>=20).every(p=>model.ids.includes(p.second)));
    assert.deepEqual(
      boxes.map((p) => [p.foe, p.x, p.y]).sort((a, b) => a[1] - b[1]),
      [
        [12, 10, 102],
        [12, 28, 102],
        [3, 120, 190],
        [10, 180, 118],
        [2, 200, 224],
      ],
    );
  }
  const { train, test } = JSON.parse(fs.readFileSync("training/boxes.json"));
  const ids = (set) => Object.keys(set).map((k) => k.split("-")[0]);
  const splits = [
    train,
    test,
    ...["unseen", "crowd", "fresh"].map((name) =>
      JSON.parse(fs.readFileSync("training/" + name + ".json")),
    ),
  ];
  const sources = splits.flatMap((split) => [...new Set(ids(split))]);
  assert.equal(new Set(sources).size, sources.length);
  assert(
    model.ids.slice(1).every((id) =>
      [train, test].every((rows) =>
        Object.values(rows)
          .flat()
          .some((row) => row[0] === id),
      ),
    ),
  );
}
{
  assert.equal(A.rankOCR("Босс!"), 3);
  assert.equal(A.rankOCR("Elite"), 2);
  assert.equal(A.rankOCR("BOSS + ELITE"), 0);
  assert.equal(A.rankOCR("bosses"), 0);
  const map = A.battlefield({
    start: 0,
    len: 5,
    height: 400,
    tracks: [
      {
        foe: 3,
        path: [
          { x: 12, y: 300, at: 1, rank: 3 },
          { x: 12, y: 301, at: 2 },
        ],
      },
    ],
    notes: [{ x: 0, y: 280, w: 240, h: 400, side: 20, at: 2, foe: 3, rank: 2 }],
  });
  assert.equal(map.cells[25].peak, 2);
  assert.equal(map.cells[25].at, 2);
  assert.equal(map.foes[0].rank, 2);
}
{
  const o = { selected: 1, keys: ["10.1", "10.3", "10.4"] };
  assert.deepEqual(
    A.dealt(o).map((s) => s.skipped),
    [true, false, true],
  );
  assert(!A.dealt({ ...o, selected: -1 }).some((s) => s.skipped));
  assert.equal(
    A.evaluateHand(Sim.config(), ["10.1", "10.5", "10.4"], [], 1).filter(
      (x) => x.result,
    ).length,
    2,
  );
}
{
  const c = Sim.config({ skills: [10], attack: 2000, waves: 2 });
  const x = A.lossAudit(c, []);
  assert.equal(
    x.damage,
    x.rows.reduce((n, r) => n + r.damage, 0),
  );
  assert(x.rows.some((r) => r.over > 0));
  const flags = A.decisionFlags({
    diagnosis: { config: c, threats: [{ id: 4, bad: [10] }] },
    offers: [{ confirmed: true, at: 12, key: "10.1" }],
    tracks: [],
    summary: { clean: [] },
  });
  assert.equal(flags[0].at, 12);
}
{
  const c = Sim.config({ skills: [10], waves: 3 });
  const picks = [
    { at: 4, key: "10.1" },
    { at: 8, key: "10.2" },
  ];
  const a = A.scenarioRoute(c, picks, [
    [0, 1],
    [7, 2],
  ]);
  assert.deepEqual(
    a.schedule.map((row) => row.wave),
    [1, 2],
  );
  assert.deepEqual(A.scenarioRoute(c, picks, [], 0).lost, ["10.2"]);
  assert.equal(A.scenarioRoute(c, picks, [], 0, "10.5"), null);
  const delayed = Sim.run(c, {
    fixed: true,
    schedule: [{ wave: 2, key: "10.1" }],
  });
  assert.deepEqual(delayed.history[0], Sim.run(c, { fixed: true }).history[0]);
  assert(delayed.chosen.includes("10.1"));
}
{
  const c = Sim.config({
    skills: [10, 13],
    attack: 171,
    pupils: [{ skill: 10, level: 3 }],
  });
  const x = A.twinData(c, {}, 20);
  assert.equal(x.at, 20);
  assert.equal(A.twinDiff(c, c).length, 0);
  assert(A.twinDiff(Sim.config(), c).some((t) => t.includes("171")));
}
{
  const c = Sim.config({ hm: true, slots: 2 });
  assert.deepEqual(A.stageSets(c, [1, 2, 20], [20], 2), [
    [20, 1],
    [20, 2],
  ]);
  assert.equal(A.stageSets(c, [1, 2, 3], [], 3).length, 0);
  assert.equal(A.stageSets(Sim.config(), [1, 2, 20], [20], 2).length, 0);
  assert.equal(A.stageSets(c, [1, 2], [3], 1).length, 0);
}
{
  assert.equal(A.reserve({ books: 11 }, 25).books, 8);
  assert.equal(A.reserve({ coins: 1555 }, 100).coins, 0);
  assert.equal(A.reserve({ coins: 1555 }, 0).coins, 1555);
  assert.equal(A.jewelOptions(Sim.config(), {}).length, 0);
}
{
  const c = Sim.config({ skills: [10] });
  const post = {
    number: 31,
    title: "[DL15] test",
    body:
      "https://konovar68.github.io/doodle-lab-site/#hero/" +
      Planner.encode(c) +
      "\nDL60-WIN 1\nDL79-PATH 10.1 10.2",
  };
  const item = A.publicEntry(post);
  assert.deepEqual(item.path, ["10.1", "10.2"]);
  assert.equal(A.victoryStats([item, item], c, false).rows.length, 1);
  assert.equal(A.victoryStats([item], c, true).rows.length, 0);
  assert.equal(
    A.publicEntry({
      ...post,
      body: post.body.replace("10.1 10.2", "10.2 10.1"),
    }),
    null,
  );
  assert.equal(A.publicEntry({ ...post, pull_request: {} }), null);
  assert.equal(
    A.publicEntry({ ...post, body: post.body.replace("WIN 1", "WIN 0") }),
    null,
  );
}
{
  assert.deepEqual(A.wilson(0, 48), [0, 7]);
  assert.deepEqual(A.wilson(48, 48), [93, 100]);
  assert.equal(A.wilson(50, 48), null);
  const c = Sim.config();
  assert.equal(A.memory([], c).decided, 0);
  const input = {
    read: () => [],
    diagnosis: { config: c, threats: [], problems: [] },
    offers: [],
    summary: { clean: [] },
  };
  assert.equal(A.briefing(input).dest, "Review");
  assert.equal(A.briefing({ ...input, manualStage: 22 }).dest, "Panelchance");
}
{
  const path = [0, 1, 2, 3, 4].map((at) => ({
    at,
    foe: 3,
    x: 100,
    y: 180 + at,
    side: 36,
    rank: 2,
  }));
  const originalTracks = [{ foe: 3, at: 0, end: 4, path, tinted: true }];
  const r = {
    originalTracks,
    trackChoices: new Map(),
    start: 0,
    len: 5,
    height: 480,
    notes: [],
  };
  assert.deepEqual(
    A.reviewFrames(originalTracks[0]).map((x) => x.at),
    [0, 2, 4],
  );
  assert.equal(A.reviewTrack(r, 1, 3), false);
  assert.equal(A.reviewTrack(r, 0, 500), false);
  assert.equal(A.reviewTrack(r, 0, 12), true);
  assert(r.tracks[0].verified);
  assert.equal(r.tracks[0].tinted, false);
  assert.equal(A.battlefield(r).foes[0].id, 12);
  assert(r.tracks[0].path.every((p) => p.foe === 12 && p.rank === 0));
  assert.equal(A.reviewTrack(r, 0, 0), true);
  assert.equal(A.battlefield(r).foes.length, 0);
  assert.equal(A.reviewTrack(r, 0, null), true);
  assert.equal(r.trackChoices.size, 0);
  assert.equal(A.battlefield(r).foes[0].id, 3);
  assert.equal(r.tracks[0].path[0].rank, 2);
  assert(!r.tracks[0].verified);
}
assert.deepEqual(
  A.detect(new Uint8Array(240 * 480).fill(210), 480, [], true),
  [],
);

{
  const { Sim } = Function(
    ["catalog", "gemdata", "simulation"]
      .map((k) => fs.readFileSync("public/" + k + ".js", "utf8"))
      .join("\n") + ";return {Sim}",
  )();
  for (const [i, m] of Sim.monsters.entries()) {
    assert.deepEqual(A.enemyNames("Elite " + m[1] + "\n" + m[0]), [i + 1]);
    const rows = [0, 1, 2].map((n) => ({
      foe: i + 1,
      side: 24,
      pixels: Array.from({ length: 144 }, (_, k) => (k % 2 ? 175 + n : 35)),
    }));
    const bank = A.train(rows),
      centers = A.classCenters(bank);
    assert(A.prototypeMatch(bank[0].hidden, centers, i + 1));
    assert(!A.prototypeMatch(bank[0].hidden, centers, 0));
    assert.equal(A.mergeExamples(rows, rows).length, 0);
    assert.equal(A.classCenters(A.train(rows.slice(0, 2))).length, 0);
  }
  assert.deepEqual(A.enemyNames("Skeleton King"), []);
}

{
  const log = {};
  A.readEnemyTag(log, 1, "BOSS\nSkeleton\nSkeleton");
  assert.deepEqual(A.sightings(log), [{ at: 1, id: 12, count: 1, rank: 0 }]);
  A.readEnemyTag(log, 3, "Элита Скелет");
  assert.equal(A.sightings(log)[0].rank, 2);
  A.readEnemyTag(log, 4, "Boss Skeleton");
  assert.equal(A.sightings(log)[0].rank, 0);
  assert.equal(A.sightings(log)[0].count, 3);
}

{
  const votes = [1, 2, 2].map((selected, at) => ({ selected, at }));
  assert.equal(A.chooseSlot(votes).pickedAt, 1);
  assert.equal(A.chooseSlot(votes.slice(0, 2)).selected, -1);
  assert.equal(A.chooseSlot([]).support, 0);
  const same = {
    keys: ["10.1", "10.1"],
    confirmed: true,
    key: "10.1",
    selected: -1,
  };
  assert(!A.dealt(same).some((x) => x.selected));
  assert(A.dealt({ ...same, selected: 1 })[0].skipped);
}

{
  const log = {
    start: 0,
    height: 400,
    notes: [],
    summary: {
      clean: [
        [0, 100],
        [1, 88],
        [4, 50],
      ],
      rows: [
        { at: 4, drop: 38 },
        { at: 1, drop: 12 },
      ],
    },
    offers: [],
    diagnosis: { config: Sim.config({ skills: [1, 3] }) },
    tracks: [{ foe: 3, path: [{ y: 300, at: 0.9 }] }],
  };
  assert.equal(A.lossWindows(log)[0].impaired.length, 0);
  log.tracks[0].verified = true;
  const [a, b] = A.lossWindows(log);
  assert.deepEqual(a.impaired, [1, 3]);
  assert(b.gap && b.last);
  assert(b.action.includes("пропуска"));
}

{
  const row = {
    hm: false,
    stage: 33,
    result: 1,
    hp: 80,
    len: 50,
    drop: 20,
    skills: [10],
    path: [],
    risks: [],
    traceId: 3,
  };
  const loss = { ...row, skills: [1], peakWave: 4, result: 2 };
  const g = A.groupAttempts([
    row,
    row,
    { ...row, traceId: 4 },
    { ...loss, traceId: 1 },
    { ...loss, traceId: 2 },
    { ...loss, traceId: 5, hm: true },
    { ...row, traceId: 6, demo: true },
  ]);
  assert.equal(g.length, 2);
  assert.equal(g[0].n, 4);
  assert.deepEqual(g[0].contrast, [{ id: 10, w: 2, l: 0 }]);
  assert.deepEqual(g[0].peak, [4, 2]);
}

{
  const c = Sim.config({ skills: [10, 13], stage: 8, hm: false });
  const sample = {
    hm: false,
    stage: 8,
    result: 2,
    hp: 3,
    len: 51,
    drop: 20,
    skills: [10, 13],
    path: [],
    risks: [],
    threats: [3, 100],
  };
  const pool = A.personalizedPool(
    c,
    [1, 5, 10, 16],
    [
      { data: sample },
      { data: { ...sample, example: 42 } },
      { data: { ...sample, example: 44, hm: true, threats: [5] } },
    ],
  );
  assert.deepEqual(pool.targets, [3]);
  assert(
    pool.sets.length > 0 &&
      pool.sets.flat().every((i) => [1, 5, 10].includes(i)),
  );
  assert.equal(A.personalizedPool(c, null, []).sets.length, 0);
}

{
  const row = {
    foe: 12,
    rank: 3,
    side: 24,
    pixels: Array.from({ length: 144 }, (_, i) => i),
    name: "SECRET",
  };
  const code = A.encodeClip(row);
  assert(!code.includes("SECRET"));
  const data = A.decodeClip(code);
  assert.deepEqual(data.pixels, row.pixels);
  assert(!A.encodeClip(data));
  assert(!A.decodeClip(code + "."));
  assert(!A.decodeClip(code.replace(".12.", ".99.")));
  const post = {
    title: "[DL89] test",
    body: code,
    labels: [{ name: "dl-vision" }],
  };
  assert.equal(
    A.publicClips([
      post,
      { ...post, pull_request: {} },
      { ...post, labels: [] },
    ]).length,
    1,
  );
}

{
  const r = {
    offers: [],
    diagnosis: { config: Sim.config(), path: [], problems: [], threats: [] },
    summary: { rows: [], clean: [] },
    read: () => [],
  };
  assert.equal(A.nextThree(r)[0].dest, "Review");
  r.manualStage = 24;
  r.diagnosis.threats = [{ id: 3, bad: [1] }];
  const tips = A.nextThree(r);
  assert.equal(tips[0].dest, "Risks");
  assert.equal(new Set(tips.map((x) => x.dest)).size, 3);
  assert(!JSON.stringify(tips).includes("undefined"));
}
{
  const flash = {at:5.5,last:5.5,contrast:46,selected:-1,keys:[],text:["?"]};
  const suspect = data => A.uncertainMenu({...flash,...data}, t => t === "Gravity Tornado");
  assert(suspect({}));
  for (const data of [{contrast:110},{last:7},{keys:["1.1"]},{selected:0},{text:["Gravity Tornado"]}])
    assert.equal(suspect(data),false);
}

(async () => {
  const c = Sim.config({skills:[1, 2], stage:8});
  const search = pins => Planner.search(c, [1,2,3,4], 2, () => true, pins);
  const partial = await search([4]);
  assert.equal(partial.results.length,3);
  assert(partial.results.every(x => x.build.skills.includes(4)));
  assert.equal((await search([1,4])).trials,1);
  assert.equal((await search([5])).results.length,0);
  assert.equal((await search([1,2,3])).results.length,0);
  const trace = [];
  const stats = Planner.evaluate(c, 4, undefined, won => trace.push(won));
  assert.equal(trace.length,4);
  assert.equal(stats.wins,trace.filter(Boolean).length);
})().catch(err => { console.error(err); process.exitCode = 1; });

{
  const frame = (at, x, tone = [12,20]) => ({
    at, objects:x == null ? [] : [{foe:3,x,y:350,tone}]
  });
  const sequence = [frame(0,40),frame(0.5,45),frame(1)];
  const recover = (...rest) => A.follow([...sequence,...rest],480);
  const hits = recover(frame(1.5,55));
  assert.equal(hits.length,1);
  assert.equal(hits[0].rejoinedAt,1.5);
  assert.deepEqual(hits[0].path.map(p=>p.at),[0,0.5,1.5]);
  assert.equal(recover(frame(1.5,90)).length,0);
  assert.equal(recover(frame(1.5,55,[180,25])).length,0);
  assert.equal(recover(frame(1.25),frame(1.5,55)).length,0);
  assert.equal(recover({at:1.5,objects:[...frame(1.5,55).objects,...frame(1.5,58).objects]}).length,0);
  assert.equal(recover({at:1.25,menu:true},frame(1.5,55)).length,0);
  const r={originalTracks:hits,tracks:hits,trackChoices:new Map(),start:0,height:480,
    summary:{clean:[[1,100],[1.5,70]],rows:[{at:1.5,drop:30}]},
    offers:[],diagnosis:{config:Sim.config({skills:[1,3]})}};
  const episode=()=>A.lossWindows(r)[0];
  assert.deepEqual(episode().ids,[]);
  assert.equal(episode().traces[0].index,0);
  A.reviewTrack(r,0,3);
  assert.deepEqual(episode().impaired,[1,3]);
  const first=episode();
  const next={...first,at:5,from:4.5};
  assert.deepEqual(A.repeatRisks([first,{...first,from:2,at:2.5},next])[0].times,[1.5,5]);
  r.points=[[1,100],[1.25,null],[1.5,70]];
  assert.deepEqual(episode().impaired,[]);
  assert.deepEqual(A.repeatRisks([episode(),next]),[]);
  A.reviewTrack(r,0,0);
  assert.equal(episode().traces.length,0);
  A.reviewTrack(r,0,null);
  assert.equal(episode().traces[0].verified,false);
}

{
  const log = {
    start: 5, len: 8, marks:[[6,15],[9,16,true]],
    summary:{clean:[[5,100],[6,95],[7,81],[8,84],[9,71],[10,70],[11,61]]},
    points:[[5,100],[6,95],[7,81],[8,84],[9,71],[10,70],[10.5,null],[11,61]],
    height:400,
    tracks:[{verified:true,foe:3,path:[{at:7,y:290}]},{foe:2,path:[{at:7,y:305}]}],
    offers:[{confirmed:true,at:8,pickedAt:9,key:"s1"},{at:8,confirmed:false,key:"s2"}],
  };
  const [unmarked,first,second]=A.waveRows(log);
  assert.equal(unmarked.wave,null);
  assert.equal(first.loss,14);
  assert.equal(first.peak,14);
  assert.deepEqual(first.foes,[3]);
  assert.equal(first.cards.length,0);
  assert.equal(second.cards.length,1);
  assert.equal(second.loss,0);
  assert.equal(second.uncertain,9);
  const frames=[15,15,16,16,15,15,15,15,16,16,16].map((wave,at)=>({at,hud:{wave,time:null}}));
  assert.deepEqual(A.consensus(frames).marks,[[0,15],[8,16]]);
  const pixels=Array.from({length:144},(_,i)=>(i*31)%255);
  const e={foe:12,side:24,pixels};
  assert.deepEqual(A.auditTraining([e]),{matched:0,confused:0,unknown:1});
  assert.equal(A.auditTraining([e,{...e,foe:3}]).confused,2);
  assert.equal(A.auditTraining([e,{...e,pixels:pixels.map(x=>255-x)}]).matched,0);
  const path=Array.from({length:40},(_,at)=>({at}));
  const pics=A.trainingFrames({path},15);
  assert(pics.includes(path[15]) && pics.length<=10 && pics.length>=7);
}
(async()=>{
  const base=Sim.config({skills:[1],stage:5,seed:42});
  const result=await A.rematch(base,[3],[1,3,10,10,16],0,()=>true);
  assert(result.best);
  assert.equal(result.best.to,10);
  assert.equal(result.best.from,1);
  assert.equal(result.best.trace.length,16);
  assert.deepEqual(base.skills,[1]);
  assert.equal((await A.rematch(base,[3],[1,3,16],0,()=>true)).best,undefined);
  assert.equal(await A.rematch(base,[3],[10],0,()=>false),null);
})().catch(err=>{console.error(err);process.exitCode=1;});
{
  const log={tracks:[
    {foe:2,path:[{at:0,rank:3},{at:1,second:2},{at:2,rank:3}]},
    {foe:2,verified:true,path:[{at:1}]}
  ],rankTags:[{at:1.5,rank:3}]};
  const wave=A.wavePopulation(log,t=>t>=1&&t<2);
  assert.deepEqual(wave.peak,[1,2]);
  assert.equal(wave.first.at,1.5);
  assert.deepEqual(wave.list,[{id:2,count:2,checked:1,agreement:1}]);
  const r={summary:{rows:[{at:3,drop:20}],clean:[[2,100],[3,80]]},offers:[],start:0,height:400,
    tracks:[{foe:2,path:[{at:2,x:23,y:200},{at:3,x:23,y:200},{at:4,x:215,y:202}]}]};
  assert.deepEqual(A.riskCells(r,false),[15]);
  assert.deepEqual(A.riskCells(r,true),[]);
  r.points=[[2.5,null]];
  assert.deepEqual(A.riskCells(r,false),[]);
}
{
  const c=Sim.config({hm:true,skills:[2,3,13,23],stage:35,seed:33,waves:4});
  const plain=Sim.run(c,{fixed:true});
  const {controlLog,...same}=Sim.run(c,{fixed:true,controlLog:true});
  assert.deepEqual(plain,same);
  assert(controlLog.FREEZE+controlLog.STUN+controlLog.SLOW+controlLog.wallPulse<=plain.controlledTicks);
  for(const key of ["FREEZE","STUN","SLOW","PUSH"]){
    assert(controlLog[key]>0,key);
    const off=Sim.run(c,{fixed:true,controlLog:true,omitControl:key});
    assert.equal(off.controlLog[key],0);
  }
  A.controlAudit(c,[],()=>true,2).then(x=>assert.equal(x.rows.length,4));
  A.controlAudit(c,[],()=>false,2).then(x=>assert.equal(x,undefined));
}
{
  const c=Sim.config({skills:[10],waves:3});
  const picks=[{at:4,key:"10.1"},{at:8,key:"10.2"}];
  assert.deepEqual(A.practiceRoute(c,picks,[],new Map([[0,""]])).lost,["10.2"]);
  assert(A.practiceRoute(c,picks,[],new Map([[0,"10.2"]])).error);
  const changes=new Map([[0,"10.3"],[1,"10.1"]]);
  A.practiceCompare(c,picks,[[1,1],[6,2]],changes,()=>true).then(result=>{
    assert.deepEqual(result.both[1].route.schedule,[{key:"10.3",wave:1},{key:"10.1",wave:2}]);
    assert(result.both[1].wall.length);
    assert.equal(picks[0].key,"10.1");
  });
}
{
  const log=(n,more={})=>({data:{setup:"same",traceId:n,savedAt:n,gameVersion:"1.2",stage:12,hm:true,result:2,
    hp:null,drop:20,len:18,path:[],skills:[1],risks:[0],...more}});
  const a=log(1,{swap:{from:1,to:2}}), b=log(2,{skills:[2],result:1,risks:[]});
  const study=A.attemptStudy([a,b,a,log(3,{hm:false}),log(4,{demo:true}),log(5,{stage:1})],12,true);
  assert.equal(study.rows.length,2);
  assert.equal(study.risks[0].loss,1);
  assert.deepEqual(study.swaps,[{from:1,to:2,count:1,wins:1}]);
  assert.equal(A.attemptStudy([a,log(2,{skills:[2],setup:"other"})],12,true).swaps.length,0);
  const versions=Array.from({length:6},(_,i)=>log(i,i<3?{}:{gameVersion:"1.10",result:1}).data);
  assert.equal(A.versionSignals(versions).length,1);
  assert.equal(A.versionSignals(versions.slice(1)).length,0);
}
(async()=>{
  const build=Sim.config({skills:[10],stage:12,seed:3,level:6});
  const zero=Planner.budget({});
  const rows=await A.purchaseEvidence(build,zero,zero,()=>true);
  assert(rows.length>0);
  assert(rows.every(x=>Number.isFinite(x.hp)&&!x.affordable&&x.days===Infinity));
  assert.deepEqual(rows,await A.purchaseEvidence(build,zero,zero,()=>true));
  assert.equal(await A.purchaseEvidence(build,zero,zero,()=>false),undefined);
})().catch(err=>{console.error(err);process.exitCode=1;});
{
 const path=[0,5,10,15,15,5,40].map((y,i)=>({x:20,y,at:i===6?6:i/2}));
 const m=A.movement({path},400);
 assert.equal(m.seconds,2.5);
 assert.equal(m.back,1);
 assert.equal(m.turn,2.5);
 assert.equal(m.stopped,.5);
 assert.equal(A.movement({path:[]},400).speed,null);
}
{
 const c=Sim.config({stage:8,skills:[10],waves:3});
 const options={startWave:2,endWave:2,wallPercent:63,capture:true, fixed:true,
 arrivals:{2:[{x:.31,y:.1,tick:2,speed:.01},{x:.7,y:.2,tick:2,speed:.02,boss:true}]}};
 const result=Sim.run(c,options);
 assert.deepEqual(result,Sim.run(c,options));
 assert.deepEqual(result.history.map(x=>x.wave),[2]);
 assert.equal(result.frames[0].mobs.length,0);
 assert.equal(result.frames[2].mobs.length,2);
 assert.equal(result.frames[2].mobs[0].x,.7);
 const path=[{at:4,x:40,y:90},{at:4.5,x:44,y:108}];
 const sample={tracks:[{path}],height:420,summary:{clean:[[4,60],[5,30]]},points:[[4.5,null]]};
 const row={from:4,to:6,wave:15};
 assert.equal(A.segmentInputs(sample,row,true).arrivals.length,0);
 const d=A.segmentInputs(sample,row,false);
 assert.equal(d.validHP,false);
 assert(d.arrivals[0].speed>0);
 assert.equal(A.waveTrial(c,d,[],true,13).hp<=60.1,true);
}

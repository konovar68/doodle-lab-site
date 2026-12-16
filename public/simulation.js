// Doodle Lab 4.0 • independent experimental model, 2026-12-16.
// One tick = 100 ms. Spell and enemy base values are laboratory parameters.
// Keys in effects point to catalog.js (tree and card), never parsed from prose.
const Sim = (() => {
  const names = ["Капля", "Крылан", "Гранит", "Кристалл", "Искра", "Страж"];
  const elementsBySchool = {
    bolt: "RAY",
    arc: "PULSE",
    wind: "NOVA",
    rock: "NOVA",
    ice: "ICE",
    fire: "SOLAR",
  };
  // Base hit, cooldown ticks, target limit, control, ticks.
  const spells = [
    null,
    [48, 14, 3],
    [75, 15, 2, "PUSH", 3],
    [155, 15, 1, "STUN", 4],
    [118, 23, 3],
    [155, 32, 4, "STUN", 5],
    [43, 24, 5, "STUN", 5],
    [38, 16, 5, "PUSH", 4],
    [50, 14, 3],
    [76, 8, 1],
    [85, 12, 1],
    [48, 18, 4],
    [72, 19, 4, "PUSH", 5],
    [48, 26, 5, "FREEZE", 9],
    [55, 5, 1],
    [94, 18, 3],
    [125, 15, 2, "PUSH", 4],
    [108, 16, 3],
    [55, 9, 3],
    [112, 23, 4],
    [74, 17, 4, "STUN", 4],
    [132, 13, 2],
    [93, 9, 1],
    [54, 21, 5, "SLOW", 8],
  ];
  // Area and penetration are represented by a target cap in this model.
  const effects = {
    1: {
      1: { power: 30, STUN: 10 },
      5: { power: 60 },
      6: { targets: 1 },
      7: { power: 30, targets: 2 },
    },
    2: {
      1: { power: 60 },
      5: { power: 40, push: 1.5 },
      6: { targets: 6 },
      7: { SLOW: 30 },
      9: { power: 50, STUN: 20 },
    },
    3: {
      1: { power: 80 },
      2: { power: 150 },
      3: { power: 30, STUN: 15 },
      4: { power: 200 },
      5: { targets: 2 },
    },
    4: { 6: { cd: 0.8 }, 7: { area: 2 }, 8: { repeat: 1 }, 9: { STUN: 15 } },
    5: {
      2: { power: 30, STUN: 10 },
      4: { first: 150 },
      5: { power: 60 },
      13: { power: 30 },
    },
    6: {
      1: { power: 60 },
      2: { repeat: 1, power: -40 },
      3: { area: 1.7 },
      5: { repeat: 1, power: 30, cd: 1.25 },
    },
    7: { 4: { push: 1.5 }, 5: { power: 60 }, 6: { area: 1.6 } },
    8: {
      2: { power: 60 },
      10: { power: 40, PUSH: 3 },
      11: { power: 40 },
      12: { STUN: 20 },
    },
    9: { 9: { targets: 2 }, 15: { targets: 2 } },
    10: {
      1: { power: 30, targets: 2 },
      2: { power: 50 },
      3: { power: 60 },
      4: { power: 30, FREEZE: 20 },
      8: { repeat: 1 },
    },
    11: {
      1: { power: 60 },
      2: { area: 2.5 },
      3: { vulnerable: 50 },
      8: { SLOW: 10 },
    },
    12: { 9: { STUN: 20, chance: 0.2 } },
    13: {
      1: { power: 60 },
      2: { area: 2 },
      3: { repeat: 1 },
      4: { power: 30, FREEZE: 20 },
      5: { first: 100 },
    },
    14: { 1: { power: 60 }, 6: { first: 200 }, 7: { targets: 2 } },
    15: { 1: { splash: 80 }, 2: { area: 1.8 }, 7: { first: 80 } },
    16: {
      1: { repeat: 2 },
      3: { power: 240, push: 3, targets: 1 },
      4: { power: 120 },
      6: { repeat: 1 },
      8: { targets: 8, power: 30 },
      9: { targets: 3 },
    },
    17: { 1: { power: 60 } },
    18: {
      1: { power: 60 },
      2: { area: 1.5, power: 120 },
      4: { power: 30, STUN: 20 },
    },
    19: { 1: { power: 60 }, 2: { area: 2 } },
    23: {
      1: { power: 60 },
      6: { area: 1.8, targets: 4 },
      7: { FREEZE: 10, chance: 0.1, deep: true },
    },
  };
  const schools = [
    "",
    "bolt",
    "wind",
    "bolt",
    "rock",
    "rock",
    "bolt",
    "wind",
    "bolt",
    "arc",
    "ice",
    "arc",
    "rock",
    "ice",
    "arc",
    "fire",
    "arc",
    "fire",
    "rock",
    "fire",
    "bolt",
    "rock",
    "arc",
    "ice",
  ];
  const trees = [...catalog.trees, ...catalog.hard];
  const integer = (n, min, max, fallback = min) =>
    Number.isInteger(n) && n >= min && n <= max ? n : fallback;
  function config(obj = {}) {
    const hm = obj.hm === true;
    const slots = hm ? integer(obj.slots, 1, 5, 4) : 5;
    const skills = [...new Set(Array.isArray(obj.skills) ? obj.skills : [])]
      .filter((i) => integer(i, 1, hm ? 23 : 15, 0))
      .slice(0, slots);
    if (!skills.length) skills.push(10);
    return {
      hm,
      slots,
      skills,
      stage: integer(obj.stage, 1, 20, 3),
      seed: integer(obj.seed, 1, 99999999, 42),
      waves: integer(obj.waves, 2, 12, 6),
      reduction: hm ? integer(obj.reduction, 0, 85, 20) : 0,
      limit: hm ? integer(obj.limit, 0, 11, 4) : 11,
      level: integer(obj.level, 1, 40, 13),
      target: integer(obj.target, -1, 4, -1),
    };
  }
  function available(c, chosen) {
    const options = [];
    for (const i of c.skills) {
      const t = trees[i - 1];
      const has = (k) => {
        const n = t.nodes[k - 1];
        return n.linkedTree
          ? c.skills.includes(n.linkedTree)
          : n.linkedNode
            ? chosen.includes(n.linkedNode.join("."))
            : chosen.includes(i + "." + k);
      };
      for (const key of Object.keys(effects[i] || {})) {
        const id = i + "." + key,
          n = t.nodes[key - 1];
        if (
          !chosen.includes(id) &&
          n.levelStatus !== "unclear" &&
          !(n.level > c.level) &&
          n.incoming.every(has) &&
          !n.excludes.some(has)
        )
          options.push(id);
      }
    }
    return options;
  }
  function card(id) {
    const [i, k] = id.split(".").map(Number);
    return trees[i - 1].nodes[k - 1];
  }
  function params(i, c, chosen) {
    const [power, cd, targets, control, duration] = spells[i];
    const p = {
      i,
      power: 100,
      cd: 1,
      targets,
      area: 1,
      repeat: 1,
      first: 0,
      splash: 0,
      push: 1,
      chance: 1,
      vulnerable: 0,
    };
    if (control) p[control] = duration;
    for (const id of chosen) {
      const [a, b] = id.split(".").map(Number);
      if (a !== i) continue;
      for (const [key, v] of Object.entries(effects[a][b])) {
        if (["cd", "area", "push", "chance", "deep"].includes(key)) p[key] = v;
        else p[key] = (p[key] || 0) + v;
      }
    }
    p.hit = power * (1 + (c.level - 1) * 0.025);
    p.cooldown = Math.max(1, Math.round(cd * p.cd));
    p.targets = Math.ceil(p.targets * p.area);
    return p;
  }
  function rng(seed) {
    let x = seed | 0;
    return () => {
      x = (Math.imul(x, 1664525) + 1013904223) | 0;
      return (x >>> 0) / 4294967296;
    };
  }
  function run(input, options = {}) {
    const c = config(input),
      encounter = rng(c.seed),
      random = rng(c.seed ^ 0x54321),
      draw = rng(c.seed ^ 0x26ab5c);
    const capture = !!options.capture,
      frames = [],
      chosen = [],
      decisions = [],
      stats = {},
      trail = [],
      history = [];
    let wall = 900,
      maxWall = wall,
      tick = 0,
      wave = 0,
      stopped = 0,
      escaped = 0,
      damage = 0,
      kills = 0,
      mobId = 0;
    let mobs = [],
      offers = [];
    const skills = c.skills.map((i) => ({ ...params(i, c, chosen), ready: 0 }));
    for (const p of skills)
      stats[p.i] = { damage: 0, casts: 0, kills: 0, control: 0, blocked: 0 };
    function frame() {
      if (!capture) return;
      frames.push({
        tick,
        wave,
        wall,
        maxWall,
        kills,
        damage,
        mobs: mobs.map((m) => ({
          id: m.id,
          x: m.x,
          y: m.y,
          type: m.type,
          hp: m.hp / m.max,
          shield: m.shield,
          cc: m.stop > tick || m.slow > tick,
        })),
        fx: trail.splice(0),
      });
    }
    function spawn(boss) {
      const type = boss
          ? 5
          : c.target < 0
            ? Math.floor(encounter() * 5)
            : c.target,
        e = catalog.enemies[type];
      const hp = Math.round(
        (((90 + c.stage * 29 + wave * 23) * e.hp) / 100) *
          (boss ? 3 : 1) *
          (c.hm ? 1.32 : 1) *
          (0.87 + encounter() * 0.26),
      );
      mobs.push({
        type,
        e,
        id: ++mobId,
        hp,
        max: hp,
        x: 0.1 + encounter() * 0.8,
        y: 0,
        speed: ((0.007 + c.stage * 0.00035) * e.speed) / 100,
        shield: e.shields,
        stop: 0,
        slow: 0,
        vulnerable: 0,
        boss,
      });
    }
    function cast(p) {
      const stat = stats[p.i];
      stat.casts++;
      p.ready = tick + p.cooldown;
      for (let r = 0; r < p.repeat; r++) {
        let count = 0;
        for (const m of mobs) {
          if (m.hp <= 0) continue;
          if (count >= p.targets) break;
          const first = count++ === 0;
          const resist = m.e.resistance[elementsBySchool[schools[p.i]]] || 0;
          const raw =
            ((p.hit * (p.power + (first ? p.first : p.splash))) / 100) *
            (random() < 0.1 ? 1.65 : 1) *
            (tick < m.vulnerable ? 1.25 : 1);
          const potential = Math.round(
            raw * (1 - c.reduction / 100) * (1 - resist / 100),
          );
          const dealt = m.shield ? 0 : Math.min(m.hp, potential);
          if (m.shield) m.shield--;
          stat.blocked +=
            Math.max(0, Math.round(raw) - potential) + (dealt ? 0 : potential);
          m.hp -= dealt;
          damage += dealt;
          stat.damage += dealt;
          if (capture)
            trail.push({ i: p.i, x: m.x, y: m.y, dealt, kill: m.hp === 0 });
          if (m.hp === 0) {
            kills++;
            stat.kills++;
            continue;
          }
          if (!dealt) continue;
          if (p.vulnerable) m.vulnerable = tick + p.vulnerable;
          if (random() > p.chance) continue;
          for (const mode of ["FREEZE", "STUN", "SLOW", "PUSH"]) {
            if (!p[mode] || (!p.deep && m.e.immune.includes(mode))) continue;
            const len = Math.max(1, Math.round(p[mode] * (m.boss ? 0.45 : 1)));
            if (mode === "PUSH") m.y = Math.max(0, m.y - len * p.push * 0.008);
            else {
              const k = mode === "SLOW" ? "slow" : "stop";
              m[k] = Math.max(m[k], tick + len);
            }
            stat.control++;
          }
        }
      }
    }
    for (wave = 1; wave <= c.waves; wave++) {
      const count = 6 + wave + Math.floor(c.stage / 2),
        gap = Math.max(5, 13 - Math.floor(c.stage / 3));
      let next = 0;
      for (let t = 0; t < 1500; t++) {
        tick++;
        if (next < count && t % gap === 0) {
          spawn(++next === count && wave % 2 === 0);
        }
        mobs.sort((a, b) => b.y - a.y || a.id - b.id);
        for (const p of skills)
          if (p.ready <= tick && mobs.some((m) => m.hp > 0)) cast(p);
        for (const m of mobs)
          if (m.hp > 0) {
            if (tick < m.stop) stopped++;
            else m.y += m.speed * (tick < m.slow ? 0.35 : 1);
            if (m.y >= 1) {
              wall = Math.max(
                0,
                wall - Math.round(m.e.impact * (1 + c.stage * 0.05)),
              );
              escaped++;
              m.hp = 0;
            }
          }
        mobs = mobs.filter((m) => m.hp > 0);
        frame();
        if (!wall || (!mobs.length && next === count)) break;
      }
      if (mobs.length && wall) wall = 0;
      history.push({ wave, tick, wall, kills, damage });
      if (!wall) break;
      if (wave === c.waves || chosen.length >= c.limit) continue;
      const pool = available(c, chosen);
      if (!pool.length) continue;
      offers = [];
      while (offers.length < 3 && pool.length)
        offers.push(pool.splice(Math.floor(draw() * pool.length), 1)[0]);
      const pick =
        options.choices?.[chosen.length] ||
        (!options.manual ? offers[0] : null);
      if (!offers.includes(pick)) break;
      decisions.push({ tick, offers, pick });
      chosen.push(pick);
      offers = [];
      for (const p of skills) Object.assign(p, params(p.i, c, chosen));
    }
    return {
      wall,
      maxWall,
      tick,
      wave: Math.min(wave, c.waves),
      damage,
      kills,
      stats,
      stopped,
      escaped,
      won: wave > c.waves,
      offers,
      chosen,
      decisions,
      frames,
      history,
    };
  }
  return {
    names,
    trees,
    spells,
    schools,
    config,
    card,
    params,
    available,
    run,
    rng,
  };
})();

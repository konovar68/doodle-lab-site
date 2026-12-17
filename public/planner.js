const Planner = (() => {
  const tabs = {
    advisor: "Помощник",
    scan: "Импорт",
    stages: "Подбор билда",
    bestiary: "Бестиарий",
    inventory: "Инвентарь",
    equipment: "Вещи",
    pupils: "Ученики",
  };
  const source = (id, label) =>
    `<a href="${Sim.sourceUrl(id)}">${label}</a>`;
  // Community Gear Level Cost table, 2025-11-02. First row is an exception.
  function gearCost(from, to) {
    let coins = 0,
      prints = 0;
    for (let level = from + 1; level <= to; level++) {
      coins += level === 1 ? 100 : 100 + Math.round(1.5 * level * level);
      prints += level;
    }
    return { coins, prints };
  }
  const hardShards = [
    112, 224, 336, 448, 560, 785, 1010, 1235, 1460, 1685, 2022, 2359, 2696,
    3033, 3370, 3820, 4270, 4720, 5170, 5620, 6295, 6970, 7645, 8320, 8995,
    11995, 14995, 17995, 20995, 23995,
  ];
  function magicCost(hard, from, to) {
    if (hard && to > hardShards.length) return null;
    return {
      coins: costBetween("coins", from, to) * (hard ? 1.5 : 1),
      shards: hard
        ? hardShards.slice(from, to).reduce((a, b) => a + b, 0)
        : costBetween("shards", from, to),
    };
  }

  function evaluate(build, count = 3, options, onResult) {
    let clean = 0,
      boss = 0,
      damage = 0,
      active = 0,
      held = 0;
    let wins = 0,
      wall = 0,
      kills = 0,
      ticks = 0;
    for (let i = 0; i < count; i++) {
      const r = Sim.run(
        {
          ...build,
          seed: 1 + ((build.seed - 1 + i) % 99999999),
        },
        options,
      );
      onResult?.(r.won);
      clean += +(r.won && !r.wallLoss);
      boss += r.events.bossDamage;
      damage += r.damage;
      active += r.activeTicks;
      held += r.controlledTicks;
      wins += +r.won;
      wall += r.wall / r.maxWall;
      kills += r.kills;
      ticks += r.tick;
    }
    return {
      build,
      wins,
      clean,
      boss: boss / count,
      dps: (10 * damage) / Math.max(1, ticks),
      control: held / Math.max(1, active),
      wall: wall / count,
      kills: kills / count,
      ticks: ticks / count,
      count,
    };
  }
  function compare(a, b) {
    return (
      b.wins - a.wins ||
      b.wall - a.wall ||
      b.kills - a.kills ||
      a.ticks - b.ticks
    );
  }
  function score(r) {
    return `${r.wins}/${r.count} побед · стена ${(r.wall * 100).toFixed(1)}% · ${r.kills.toFixed(1)} убийств · ${(r.ticks / 10).toFixed(1)} с`;
  }
  const codeOf = ({ gem, rank }) => gem * 3 + rank;
  function stock(raw) {
    return GemBook.items.flatMap((item, gem) =>
      item
        ? item.values.flatMap((v, rank) => {
            const id = codeOf({ gem, rank }),
              qty = raw?.[id];
            return v != null && Number.isInteger(qty) && qty > 0
              ? [{ gem, rank, id, qty: Math.min(99, qty) }]
              : [];
          })
        : [],
    );
  }
  function equipped(gear) {
    const counts = {};
    for (const item of Sim.expand(gear))
      if (item.gem) counts[codeOf(item)] = (counts[codeOf(item)] || 0) + 1;
    return counts;
  }
  // Keep the best distinct partial sets per slot. Items with the same effect
  // are interchangeable once their slot has been processed.
  async function optimize(c, items, step) {
    let beam = [
      {
        build: {
          ...c,
          gear: c.gear.map((g) => ({ ...g, gem: 0, rank: 0 })),
        },
      },
    ];
    let trials = 0;
    for (let s = 0; s < 6; s++) {
      const next = new Map();
      for (const { build } of beam) {
        const used = equipped(build.gear);
        for (const { gem, rank, id, qty } of [
          { gem: 0, rank: 0, qty: 1 },
          ...items,
        ]) {
          if ((used[id] || 0) >= qty || !GemBook.available(gem, s, rank))
            continue;
          const gear = build.gear.map((v, j) =>
            s === j ? { ...v, gem, rank } : v,
          );
          const key = gear
            .map(codeOf)
            .sort((a, b) => a - b)
            .join(",");
          if (next.has(key)) continue;
          next.set(key, evaluate({ ...c, gear }));
          if (++trials % 8 === 0 && !(await step(trials))) return null;
        }
      }
      beam = [...next.values()].sort(compare).slice(0, 12);
    }
    const required = equipped(c.gear);
    if (
      Object.entries(required).every(([id, n]) =>
        items.some((x) => x.id === +id && x.qty >= n),
      ) &&
      !beam.some(
        (r) =>
          JSON.stringify(equipped(r.build.gear)) === JSON.stringify(required),
      )
    )
      beam.push(evaluate(c));
    return { results: beam.sort(compare).slice(0, 3), trials };
  }

  const monsters = Sim.monsters;
  function trialInfo(id) {
    const profile = Sim.traits(id);
    if (!profile) return "";
    const modes = {
      FREEZE: "заморозка",
      PUSH: "отбрасывание",
      STUN: "оглушение и паралич",
      SLOW:"замедление",
    };
    return (
      [
        profile.blocked.length
          ? "Блокирует урон · " +
            profile.blocked.map((k) => Sim.trees[k - 1].ru).join(", ")
          : "",
        profile.immune.length
          ? "Не действует · " + profile.immune.map((x) => modes[x]).join(", ")
          : "",
        profile.burnProof ? "Иммунитет к горению" : "",
        profile.weak==="ice" ? "Лёд ×2" : profile.weak==="fire" ? "Огонь ×2" : "",
        profile.resistance?.fire ? `Сопротивление огню ${profile.resistance.fire}%` : "",
        profile.shields ? `Щит · ${profile.shields} поглощений` : "",
        profile.dodge ? `Уклонение ${profile.dodge}%` : "",
        profile.rage ? "Ярость · 6 с, скорость ×2 по допущению модели" : "",
      ]
        .filter(Boolean)
        .join(". ") || "Нейтральная защита до уточнения чисел"
    );
  }
  const conflicts = (m, skills) => skills.filter((id) => m[4].includes(id));

  async function search(c, pool, size, step, pinned = []) {
    const required = [...new Set(pinned)].sort((a,b) => a-b);
    if (required.length > size || required.some(id => !pool.includes(id)))
      return { results: [], trials: 0 };
    if (required.length === size)
      return { results: [evaluate({...c,skills:required})], trials: 1 };
    let beam = [required],
      trials = 0,
      top = [];
    for (let n = required.length + 1; n <= size; n++) {
      const candidates = new Map();
      for (const prev of beam)
        for (const id of pool) {
          if (prev.includes(id)) continue;
          const skills = [...prev, id].sort((a, b) => a - b);
          const key = skills.join(",");
          if (candidates.has(key)) continue;
          candidates.set(key, evaluate({ ...c, skills }));
          if (++trials % 8 === 0 && !(await step(trials))) return null;
        }
      top = [...candidates.values()].sort(compare).slice(0, 6);
      beam = top.map((r) => r.build.skills);
    }
    if (
      c.skills.length === size &&
      required.every(id => c.skills.includes(id)) &&
      c.skills.every((k) => pool.includes(k)) &&
      !beam.some((b) => b.join() === c.skills.join())
    )
      top.push(evaluate(c));
    return { results: top.sort(compare).slice(0, 3), trials };
  }

  function scan(raw, c) {
    const norm = (s) =>
      s.toLowerCase().replaceAll("ё", "е").trim().replace(/\s+/g, " ");
    const lines = raw.slice(0, 6000).split(/\r?\n/).map(norm).filter(Boolean);
    const labels = [
      ["посох", "staff", "wand"],
      ["капюшон", "hood", "hat"],
      ["мантия", "robe"],
      ["сапоги", "boots"],
      ["ожерелье", "necklace"],
      ["кольцо", "ring"],
    ];
    const entries = new Map();
    function record(key, val) {
      if (entries.has(key) && entries.get(key) !== val) entries.set(key, null);
      else entries.set(key, val);
    }
    const level = /^(?:(?:уровень|ур|level|lvl|lv)\.?\s*[:.]?\s*)?(\d{1,3})$/;
    const available = Sim.trees.slice(0, c.hm ? 23 : 15);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const stat = line.match(
        /^(атака|attack|atk|крит|crit|стена|wall|броня|armor)[: ]+(\d{1,6})%?$/,
      );
      if (stat) {
        const key = ["атака", "attack", "atk"].includes(stat[1])
          ? "attack"
          : ["крит", "crit"].includes(stat[1])
            ? "crit"
            : ["стена", "wall"].includes(stat[1])
              ? "rampart"
              : "guard";
        if (
          Sim.config({ [key]: +stat[2] })[key] === +stat[2] &&
          (!line.endsWith("%") || key === "crit")
        )
          record(key, +stat[2]);
      }
      const spell = line.match(
        /^(.+?)\s+(?:уровень|ур|level|lvl|lv)\.?\s*(\d{1,2})$/,
      );
      if (spell && +spell[2] >= 1 && +spell[2] <= 40) {
        const t = Sim.trees.find((t) =>
          [norm(t.ru), norm(t.en), t.source === 10 ? "сосулька" : ""].includes(
            spell[1],
          ),
        );
        if (t) record("levels." + t.source, +spell[2]);
      }
      for (const [j, names] of labels.entries()) {
        const m = line.match(
          new RegExp("^(" + names.join("|") + ")(?=$|[ :])[: ]*(.*)$"),
        );
        if (!m) continue;
        // Keep the rank and gem atomic when previewing / accepting OCR.
        const match = m[2].match(
          /^(?:камень |gem )?(.*) (легендарный|legendary|несравненный|nonpareil|мифический|mythic)$/,
        );
        if (match) {
          const rank = Math.floor(
            [
              "легендарный",
              "legendary",
              "несравненный",
              "nonpareil",
              "мифический",
              "mythic",
            ].indexOf(match[2]) / 2,
          );
          const which = GemBook.items.findIndex(
            (g) =>
              g && [norm(g.name), "№" + g.id, "#" + g.id].includes(match[1]),
          );
          if (which > 0 && GemBook.available(which, j, rank))
            record("gear." + j + ".socket", codeOf({ gem: which, rank }));
          continue;
        }
        const value = (m[2] || lines[i + 1] || "").match(level);
        if (value && +value[1] <= 200)
          record("gear." + j + ".level", +value[1]);
      }
      const m = line.match(
        /^(?:ученик|apprentice|pupil)\s*#?([12])(?=$|[ :])[: ]*(.*)$/,
      );
      if (!m) continue;
      const prefix = "pupils." + (+m[1] - 1) + ".";
      const details = m[2] || lines[i + 1] || "";
      const step = details.match(
        /^(?:шаг|step|books unlocked)\s*:?\s*(\d{1,2})$/,
      );
      if (step && +step[1] <= 19) record(prefix + "level", +step[1]);
      const skill = available.find((t) =>
        [
          t.ru,
          t.en,
          ...(t.source === 10
            ? ["сосулька"]
            : t.source === 15
              ? ["fireball"]
              : []),
        ].some((n) => norm(n) === details),
      );
      if (skill) record(prefix + "skill", skill.source);
    }
    return [...entries].filter(([, v]) => v !== null);
  }
  function applyFields(c, entries) {
    const next = Sim.config(c);
    for (const [path, v] of entries) {
      const [k, i, key] = path.split(".");
      if (i === undefined) next[k] = v;
      else if (k === "levels") next.levels[i] = v;
      else if (key === "socket")
        Object.assign(next.gear[i], { gem: Math.floor(v / 3), rank: v % 3 });
      else next[k][i][key] = v;
    }
    return Sim.config(next);
  }

  const fields = [
    "attack",
    "crit",
    "rampart",
    "guard",
    "scale",
    "stack",
    "pierce",
    "bypass",
    "bossControl",
    "slots",
    "stage",
    "seed",
    "waves",
    "reduction",
    "limit",
    "level",
    "target",
  ];
  function encode(c) {
    const data = [
      c.spatial ? 10 : 6,
      +c.hm,
      c.skills,
      c.gear.map((g) => [g.level, g.gem, g.rank, ...(g.more || [])]),
      c.pupils.map((p) => [p.skill, p.level, p.talents]),
      c.levels,
      fields.map((k) => c[k]),
      ...(c.physics
        ? [c.trial, c.fort, c.arena, c.physics]
        : c.fort || c.arena
          ? [c.trial, c.fort, c.arena ?? null]
          : c.trial
            ? [c.trial]
            : []),
    ];
    return btoa(JSON.stringify(data))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  }
  function decode(code) {
    try {
      if (!code || code.length > 3000) return null;
      const v = JSON.parse(
        atob(code.replaceAll("-", "+").replaceAll("_", "/")),
      );
      if (Array.isArray(v?.skills) && v.skills.length) return Sim.config(v);
      const [version, hm, skills, gear, pupils, levels, values] = v;
      if (
        ![6, 10].includes(version) ||
        ![0, 1].includes(hm) ||
        !Array.isArray(skills) ||
        !skills.length ||
        gear.length !== 6 ||
        pupils.length !== 2 ||
        values.length !== fields.length
      )
        return null;
      const result = Sim.config({
        ...Object.fromEntries(fields.map((k, i) => [k, values[i]])),
        hm: !!hm,
        spatial: version === 10,
        trial: v[7],
        fort: v[8],
        arena: v[9],
        physics: v[10],
        levels,
        skills,
        gear: gear.map(([level, gem, rank, ...more]) => ({
          level,
          gem,
          rank,
          more,
        })),
        pupils: pupils.map(([skill, level, talents]) => ({
          skill,
          level,
          talents,
        })),
      });
      return encode(result) === code ? result : null;
    } catch {
      return null;
    }
  }
  function versus(current, shared) {
    // Replay both heroes in the sender's stage, with the same model settings.
    if (
      current.skills.length > shared.slots ||
      (!shared.hm &&
        [...current.skills, ...current.pupils.map((p) => p.skill)].some(
          (k) => k > 15,
        ))
    )
      return null;
    const mine = { ...shared };
    for (const k of [
      "skills",
      "level",
      "levels",
      "attack",
      "crit",
      "guard",
      "rampart",
      "fort",
      "gear",
      "pupils",
    ])
      mine[k] = current[k];
    return [mine, shared].map((x) => evaluate(x, 10));
  }

  const stones = [
    7, 11, 17, 25, 35, 47, 61, 77, 95, 115, 137, 161, 187, 215, 245, 277, 311,
    347, 385, 425, 467, 511, 557, 605, 655, 707, 761, 817, 875, 935, 997, 1061,
    1127,
  ];
  const units = {
    stones: "Рунные камни",
    coins: "Монеты",
    books: "Книги",
    shards: "Осколки",
    ...Object.fromEntries(
      Sim.slots.map((s, i) => ["bp" + i, "Чертежи · " + s]),
    ),
  };
  function budget(raw) {
    return Object.fromEntries(
      Object.keys(units).map((k) => [
        k,
        Number.isInteger(raw?.[k]) && raw[k] >= 0 && raw[k] <= 999999999
          ? raw[k]
          : 0,
      ]),
    );
  }
  function offers(c, wallet) {
    const all = [];
    const add = (name, patch, cost) => {
      const remaining = { ...wallet },
        missing = {};
      for (const [k, v] of Object.entries(cost)) {
        remaining[k] -= v;
        if (remaining[k] < 0) missing[k] = -remaining[k];
      }
      all.push({
        name,
        build: Sim.config({ ...c, ...patch }),
        cost,
        remaining,
        missing,
        affordable: !Object.keys(missing).length,
      });
    };
    for (const id of c.skills) {
      const n = c.levels[id] ?? c.level;
      const cost = n < 40 && magicCost(id > 15, n, n + 1);
      if (cost)
        add(
          Sim.trees[id - 1].ru + " · " + n + " → " + (n + 1),
          { levels: { ...c.levels, [id]: n + 1 } },
          cost,
        );
    }
    c.pupils.forEach(({ skill, level: n }, i) => {
      if (skill && n < 19)
        add(
          "Ученик " + (i + 1) + " · шаг " + (n + 1),
          {
            pupils: c.pupils.map((p, j) =>
              i === j ? { ...p, level: n + 1 } : p,
            ),
          },
          { books: catalog.costs.books[n] },
        );
    });
    c.gear.forEach(({ level: n }, i) => {
      if (n >= 200) return;
      const { coins, prints } = gearCost(n, n + 1);
      add(
        Sim.slots[i] + " · " + n + " → " + (n + 1),
        { gear: c.gear.map((g, j) => (i === j ? { ...g, level: n + 1 } : g)) },
        { coins, ["bp" + i]: prints },
      );
    });
    return all;
  }

  function render(tab, ctx) {
    const {
      c,
      change,
      read,
      save,
      select,
      num,
      btn,
      each,
      shell,
      esc,
      tree,
      skillList,
      refresh,
    } = ctx;
    const show = (body) =>
      shell(
        "advisor",
        `<div class="switcher planTabs">${Object.entries(tabs)
          .map(
            ([k, title]) =>
              `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ""}>${title}</a>`,
          )
          .join("")}</div>${body}`,
      );
    const skills = [[0, "Нет"], ...skillList().map((t) => [t.source, t.ru])];
    const field = (k) => main.querySelector(`[data-option="${k}"]`);
    const action = (k, fn) => {
      main.querySelector(`[data-act="${k}"]`).onclick = fn;
    };
    const valid = (el) =>
      el.value !== "" && el.checkValidity() && Number.isInteger(+el.value);

    if (tab === "equipment") {
      show(`<div class="labgrid"><section class="sheet"><h2>Усиление вещей</h2><p>Текущие уровни взяты из <a href="#hero">героя</a>. Введите цель до 200 для каждого предмета.</p>
  ${Sim.slots.map((slot, i) => `<div class="stat">${num("end" + i, slot + " · " + c.gear[i].level + " →", c.gear[i].level, 200, c.gear[i].level)}<span id="bill${i}"></span></div>`).join("")}
  <p id="total" role="status"></p>${btn("equip", "Применить уровни в модели", "btn")}
  <small>Чертежи посчитаны отдельно по видам вещей. В лаборатории каждый уровень даёт 1 к атаке. Перенос в модель не списывает ресурсы.</small></section>
  <div><section class="sheet"><h2>Навык мага</h2><p>Расход на один навык. Для ХМ таблица заканчивается на 30-м шаге.</p>
  ${select(
    "mode",
    "Таблица",
    [
      [0, "Обычная"],
      [1, "ХМ"],
    ],
    +c.hm,
  )}
  <div class="fields">${num("from", "Уже куплено", 0, 40, 0)}${num("to", "Цель", 1, 40, c.hm ? 30 : 40)}</div>
  <p id="magic" role="status"></p><a href="#upgrade">Калькулятор ученика и мага →</a></section>
  <section class="sheet"><h2>Источник</h2><p>${source("1omn8cd", "Таблицы игроков · 02.11.2025")}. Версия игры неизвестна. Первая строка — цена шага 0 → 1. Если предмет уже первого уровня, начните с 1.</p></section></div></div>`);
      const update = () => {
        let coins = 0,
          prints = 0,
          delta = 0,
          ok = true;
        const gear = c.gear.map((item, i) => {
          const el = field("end" + i),
            level = +el.value,
            bill = $("#bill" + i);
          if (!valid(el)) {
            bill.textContent = "Проверьте цель";
            ok = false;
            return item;
          }
          const cost = gearCost(item.level, level);
          coins += cost.coins;
          prints += cost.prints;
          delta += level - item.level;
          bill.textContent =
            formatCost(cost.coins) +
            " мон. · " +
            formatCost(cost.prints) +
            " черт.";
          return { ...item, level };
        });
        $("#total").textContent = ok
          ? `Всего · ${formatCost(coins)} монет · ${formatCost(prints)} чертежей · атака +${delta}`
          : "Уточните уровни";
        $("[data-act=equip]").disabled = !ok || !delta;
        action("equip", () => {
          change({ gear });
          refresh();
        });
        const from = field("from"),
          to = field("to"),
          hard = +field("mode").value;
        from.max = to.max = hard ? 30 : 40;
        const cost =
          valid(from) &&
          valid(to) &&
          +to.value >= +from.value &&
          magicCost(hard, +from.value, +to.value);
        $("#magic").textContent = cost
          ? formatCost(cost.coins) +
            " монет · " +
            formatCost(cost.shards) +
            " осколков"
          : "Проверьте диапазон · 0–" + to.max;
      };
      each("[data-option]", (el) => (el.oninput = update));
      update();
    }

    const inventory = stock(read("inventory", {}));
    const gearText = (gear) =>
      gear
        .map(({ gem, rank }, i) =>
          gem
            ? `<div class="stat"><strong>${Sim.slots[i]}</strong> ${esc(ctx.gemName(gem, rank))} · ${Sim.ranks[rank]}</div>`
            : "",
        )
        .join("") || "Без камней";
    const runTask = async (target, task) => {
      let alive = true;
      ctx.onStop(() => {
        alive = false;
      });
      const step = async (n) => {
        target.textContent = "Проверено вариантов · " + n;
        await new Promise((resolve) => setTimeout(resolve, 0));
        return alive && target.isConnected;
      };
      return task(step);
    };
    if (tab === "inventory") {
      const counts = Object.fromEntries(inventory.map((x) => [x.id, x.qty]));
      const storeCounts = () => {
        if (save("inventory", counts)) refresh();
        else $("#result").textContent = "Не удалось записать инвентарь.";
      };
      show(`<div class="labgrid"><section class="sheet"><div class="sub"><h2>Мои самоцветы</h2><a href="#gems">Справочник →</a></div>
 <p>Укажите общее количество вместе с надетыми камнями. Доступны 37 свойств с правилами расчёта. Инвентарь сохраняется на устройстве.</p>
 ${select(
   "gem",
   "Свойство",
   GemBook.items.slice(1).map((g, j) => [j + 1, g.name]),
   1,
 )}
 <div class="fields"><div id="ranks"></div>${num("qty", "Количество", 1, 99, 1)}</div>
 ${btn("add", "Добавить", "btn")} ${btn("wear", "Учесть надетые")}
 <h3>В наличии · ${inventory.reduce((a, x) => a + x.qty, 0)}</h3>
 ${inventory.map((x) => `<div class="stat"><span>${esc(ctx.gemName(x.gem, x.rank))} · ${Sim.ranks[x.rank]} × ${x.qty}</span><button data-sub="${x.id}">Убрать 1</button></div>`).join("") || "Пока пусто"}
 </section><section class="sheet"><h2>Подбор комплекта</h2>
 <p>${c.hm ? "ХМ" : "Обычный"} · этап ${c.stage} · <a href="#lab">Изменить бой →</a></p>
 <p>Только из инвентаря, меняем первый камень каждого предмета. <a href="#sockets">Дополнительные ячейки</a> закреплены. На каждом шаге оставляем 12 лучших наборов. Поиск приближённый.</p>
 ${btn("solve", "Подобрать", "btn")}<div id="result" aria-live="polite"></div></section></div>`);
      const ranks = () => {
        const g = GemBook.items[+field("gem").value];
        $("#ranks").innerHTML = select(
          "rank",
          "Редкость",
          Sim.ranks.flatMap((name, j) =>
            g.values[j] != null
              ? [[j, name + " · " + GemBook.value(g, j)]]
              : [],
          ),
          0,
        );
      };
      field("gem").onchange = ranks;
      ranks();
      action("add", () => {
        if (!valid(field("qty"))) return field("qty").reportValidity();
        const id = codeOf({
          gem: +field("gem").value,
          rank: +field("rank").value,
        });
        const qty = (counts[id] || 0) + +field("qty").value;
        if (qty > 99) {
          $("#result").textContent = "Максимум 99 одинаковых камней.";
          return;
        }
        counts[id] = qty;
        storeCounts();
      });
      action("wear", () => {
        for (const [id, n] of Object.entries(equipped(c.gear)))
          counts[id] = Math.max(counts[id] || 0, n);
        storeCounts();
      });
      each(
        "[data-sub]",
        (el) =>
          (el.onclick = () => {
            counts[el.dataset.sub]--;
            storeCounts();
          }),
      );
      action("solve", async (e) => {
        const target = $("#result");
        if (!inventory.length) {
          target.textContent = "Сначала добавьте камни.";
          return;
        }
        e.target.disabled = true;
        const out = await runTask(target, (step) =>
          optimize(c, inventory, step),
        );
        if (!out) return;
        target.innerHTML =
          `<h3>Сейчас</h3><p>${score(evaluate(c))}</p><small>Проверено · ${out.trials}. Приоритет по порядку — победы, остаток стены, убийства, скорость.</small>` +
          out.results
            .map(
              (r, j) =>
                `<h3>Комплект ${j + 1}</h3>${gearText(r.build.gear)}<p>${score(r)}</p>${btn("pick" + j, "Надеть")}`,
            )
            .join("");
        out.results.forEach((r, j) =>
          action("pick" + j, () => {
            change({ gear: r.build.gear });
            location.hash = "hero";
          }),
        );
      });
    }

    if (tab === "bestiary") {
      show(`<section class="sheet"><div class="sub"><h2>Противники · ${monsters.length}</h2><a href="#enemies">Профили симулятора →</a></div>
 <p>Добавьте скриншот из игры в карточке, чтобы заменить иллюстрацию на своём устройстве. В списке есть прозвища и встречи с неизвестными боссами. Возможны повторы. Ссылки «Снимок в игре» ведут к исходным публикациям. Версия игры в сообщениях не указана. Русские названия переведены для справочника. Рекомендации камней учитывают школу атаки.</p><p>Выберите противника для пробного боя. Все цели получат его свойства поверх нейтрального профиля. Иммунитеты ХМ определены по школе базового навыка. Здоровье, скорость и состав волн остаются учебными. Призывы, коррозия стены и дальность не моделируются. Версия игры неизвестна.</p>
 <p>Роль в списке условная. Она служит фильтром и не меняет параметры волны.</p><details><summary>Таблица встреч</summary>${Creatures.sightings.map(([stage, ids, url, date, hm]) => `<p><a href="#mission/${stage}/${hm ? 1 : 0}">${hm ? "ХМ" : "Этап"} ${stage}</a> · ${ids.map((id) => monsters[id - 1][0]).join(", ")} · ${source(url, date)}</p>`).join("")}</details>
 <div class="fields"><label>Роль<select id="enemyRole"><option value="">Все</option><option>Обычный</option><option>Элита</option><option>Босс</option><option>Не уточнено</option></select></label><label>Этап<select id="sighting"><option value="">Все встречи</option>${[...new Set(Creatures.sightings.map(([stage, , , , hm]) => (hm ? "ХМ " : "Обычный ") + stage))].map((s) => `<option>${s}</option>`).join("")}</select></label><label>Поиск<input type="search" id="monster" placeholder="Например, голем"></label>
 ${select(
   "trait",
   "Особенность",
   ["Все", ...new Set(monsters.map((m) => m[2]))].map((s, i) => [i, s]),
   0,
 )}</div>
 <label class="inline"><input type="checkbox" id="screensOnly"> Есть снимок в источнике · ${monsters.filter(m=>m[8]?.screen).length}</label>
 <label class="inline"><input type="checkbox" id="risk"> Только с риском для моего билда</label></section><div class="grid" id="beasts"></div>`);
      const filter = () => {
        $("#beasts").innerHTML =
          monsters
            .map((m, i) => {
              const [name, en, trait, info, block, good, id, date] = m,
                risks = conflicts(m, c.skills);
              if (
                ($("#enemyRole").value &&
                  $("#enemyRole").value !== Creatures.role(i + 1)) ||
                ($("#sighting").value &&
                  !Creatures.sightings.some(
                    ([stage, ids, , , hm]) =>
                      ids.includes(i + 1) &&
                      $("#sighting").value ===
                        (hm ? "ХМ " : "Обычный ") + stage,
                  )) ||
                ($("#screensOnly").checked && !m[8]?.screen) ||
                ($("#risk").checked && !risks.length) ||
                (+field("trait").value &&
                  field("trait").selectedOptions[0].textContent !== trait) ||
                !text(m.slice(0, 4).join(" ")).includes(
                  text($("#monster").value.trim()),
                )
              )
                return "";
              const links = (ids) =>
                ids
                  .map((k) => `<a href="#skill/${k}">${tree(k).ru}</a>`)
                  .join(" · ");
              return `<article class="sheet"><small>${Creatures.role(i + 1)} · ${en} · ${trait}</small><h2>${name}</h2><p>${info}</p>${Creatures.dossier(i + 1, c.skills)}
 ${i >= 19 && !m[8] ? "<p>В симуляторе действуют базовые параметры. Особые свойства пока не учтены.</p>" : risks.length ? `<p><b>Под риском</b> · ${links(risks)}</p>` : "<p>Для выбранных атак нет известного запрета на урон.</p>"}
 ${good.length ? `<p>Рекомендуют · ${links(good)}</p>` : ""}
 <details><summary>Что учитывается в бою</summary><p>${trialInfo(i + 1)}</p></details>
 <small>${source(id, (id.startsWith("naver/") ? "Naver · фрагмент заметки в поиске, перевод рабочий" : m[8]?.screen ? "Снимок в игре ↗" : id === "1f6wzfn" ? "Обновление игры" : id.includes("comment") || i >= 19 ? "Сообщение игрока" : "Monster Handbook") + " · " + date)}</small>
 <details data-match="${i + 1}"><summary>Рейтинг навыков в модели</summary><div></div></details>
 <button data-trial="${i + 1}">Проверить в бою →</button></article>`;
            })
            .join("") || "<p>Совпадений нет.</p>";
        Creatures.mount();
      };
      $("#enemyRole").onchange = filter;
      $("#beasts").addEventListener(
        "toggle",
        async (e) => {
          const el = e.target,
            id = +el.dataset.match;
          if (!id || !el.open) return;
          const out = el.querySelector("div");
          if (out.textContent) return;
          const rows = [];
          for (const t of Sim.trees.slice(0, c.hm ? 23 : 15)) {
            if (!el.isConnected) return;
            out.textContent = "Проверяем · " + t.ru;
            await new Promise((resolve) => setTimeout(resolve, 0));
            const test = Sim.config({
              ...c,
              trial: id,
              skills: [t.source],
              pupils: [],
            });
            rows.push({ ...evaluate(test, 5), name: t.ru });
          }
          out.innerHTML =
            `<p>Этап ${c.stage} · 5 общих сценариев, по одному навыку без учеников, с вашим снаряжением. Неизвестные множители пропущены.</p>` +
            rows
              .sort(compare)
              .map((r, j) => `<p><b>${j + 1}. ${r.name}</b><br>${score(r)}</p>`)
              .join("");
        },
        true,
      );
      $("#sighting").onchange = filter;
      $("#beasts").onclick = (e) => {
        const el = e.target.closest("[data-trial]");
        if (el) {
          change({ trial: +el.dataset.trial });
          location.hash = "lab";
        }
      };
      $("#monster").oninput =
        $("#screensOnly").onchange =
        $("#risk").onchange =
        field("trait").onchange =
          filter;
      filter();
    }

    if (tab === "stages") {
      show(`<div class="labgrid"><section class="sheet"><div class="sub"><h2>Подбор под этап</h2><a href="#lab">Настройки боя →</a></div>
 <p>Учебные этапы 1–100. Волны, противники и баланс заданы моделью. Выберите ограничения своего этапа вручную.</p>
 <div class="fields">${select(
   "hm",
   "Режим",
   [
     [0, "Обычный"],
     [1, "ХМ"],
   ],
   +c.hm,
 )}${num("stage", "Этап", 1, 100)}
 ${num("waves", "Волн", 2, 20)}${num("size", "Навыков в билде", 1, 5, c.skills.length)}
 ${select("target", "Профиль", [[-1, "Смешанные"], ...Sim.names.slice(0, 5).map((s, i) => [i, s])])}
 ${select("foe", "Противник", [[-1, "По профилю"], ...monsters.map((m, i) => [i, m[0]])], c.trial - 1)}
 </div><div class="fields" id="caps">${num("reduction", "Срез ХМ, %", 0, 85, c.hm ? c.reduction : 20)}${num("limit", "Лимит карт ХМ", 0, 19, c.hm ? c.limit : 4)}</div>
 <p id="banned"></p>
 <details><summary>Доступные навыки</summary><p>Снимите отметки с недоступных навыков.</p>${Sim.trees.map((t) => `<label class="inline"><input type="checkbox" checked value="${t.source}" data-allow>${t.ru}</label>`).join("")}</details>
 ${btn("search", "Подобрать билд", "btn")}
 </section><section class="sheet"><h2>Сравнение</h2><div id="result" aria-live="polite"></div><small>Проверяем 3 одинаковых seed для каждого варианта. На каждом шаге оставляем 6 лучших по победам, остатку стены, убийствам и скорости. Иммунитет из бестиария исключает известные конфликты из поиска по базовым навыкам. При выборе противника его свойства заменяют защиту учебных профилей для всех целей.</small></section></div>`);
      const panel = $("#result");
      let generation = 0;
      const display = () => {
        generation++;
        panel.textContent = "Выберите параметры и запустите поиск.";
        const hm = +field("hm").value;
        $("#caps").style.display = hm ? "" : "none";
        field("target").disabled = +field("foe").value >= 0;
        const exclude = monsters[+field("foe").value]?.[4] || [];
        $("#banned").textContent = exclude.length
          ? "Исключены · " + exclude.map((k) => tree(k).ru).join(", ")
          : "";
        each("[data-allow]", (el) => {
          el.disabled = (!hm && +el.value > 15) || exclude.includes(+el.value);
          el.parentNode.style.display = !hm && +el.value > 15 ? "none" : "";
        });
        $("[data-act=search]").disabled = false;
      };
      each("[data-option],[data-allow]", (el) => (el.oninput = display));
      display();
      action("search", async (e) => {
        const hm = !!+field("hm").value;
        const base = { ...c, hm, trial: +field("foe").value + 1 };
        for (const k of [
          "stage",
          "waves",
          "target",
          "size",
          ...(hm ? ["reduction", "limit"] : []),
        ]) {
          if (!valid(field(k))) return field(k).reportValidity();
          base[k] = +field(k).value;
        }
        base.slots = base.size;
        const pool = [
          ...main.querySelectorAll("[data-allow]:checked:enabled"),
        ].map((el) => +el.value);
        if (pool.length < base.size) {
          panel.textContent = "Недостаточно доступных навыков.";
          return;
        }
        const gen = ++generation;
        e.target.disabled = true;
        const model = Sim.config(base);
        const out = await runTask(panel, (step) =>
          search(model, pool, base.size, (n) => gen === generation && step(n)),
        );
        if (!out || gen !== generation) return;
        panel.innerHTML =
          `<h3>Исходный набор в выбранном режиме</h3><p>${model.skills.map((k) => tree(k).ru).join(" · ")}</p><p>${score(evaluate(model))}</p><small>Проверено наборов · ${out.trials}</small>` +
          out.results
            .map(
              (r, j) =>
                `<h3>${j + 1}. ${r.build.skills.map((k) => tree(k).ru).join(" + ")}</h3><p>${score(r)}</p>${btn("battle" + j, "Применить и открыть бой")}`,
            )
            .join("");
        out.results.forEach((r, j) =>
          action("battle" + j, () => {
            change(r.build);
            location.hash = "lab";
          }),
        );
      });
    }

    if (tab === "scan") {
      show(`<div class="labgrid"><section class="sheet"><h2>Профиль со скриншота</h2><p>Укажите по одному значению на строку. Сверьте распознанные параметры перед применением. Значение можно перенести на следующую строку.</p>
 ${ctx.scanBox()}${btn("parse", "Проверить", "btn")}
 <details><summary>Примеры подписей</summary><p>Атака 450<br>Крит 15%<br>Стена 27<br>Броня 5<br>Сосулька ур. 12<br>Посох ур. 67<br>Кольцо 30<br>Посох Крит. шанс легендарный<br>Ring #14 Mythic<br>Hood Lv. 14<br>Ученик 1 Сосулька<br>Ученик 1 шаг 5<br>Apprentice 2 Lightning Strike</p></details>
 <small>Шаг — число открытий за книги. Уровень персонажа, иконки без подписей, конфликтующие цифры и неизвестные названия пропускаются. Текст и фото не сохраняются.</small>
 </section><section class="sheet"><h2>Проверка изменений</h2><div id="preview" aria-live="polite">Здесь появятся найденные значения.</div><a href="#hero">Открыть героя →</a></section></div>`);
      const box = $("#scan"),
        out = $("#preview");
      box.oninput = () => (out.textContent = "Проверьте текст заново.");
      action("parse", () => {
        const raw = box.value,
          entries = scan(raw, c);
        out.innerHTML = entries.length
          ? entries
              .map(([path, value], j) => {
                const [k, i, key] = path.split("."),
                  old =
                    i === undefined
                      ? c[k]
                      : k === "levels"
                        ? (c.levels[i] ?? c.level)
                        : key === "socket"
                          ? codeOf(c.gear[i])
                          : c[k][i][key];
                const label =
                  i === undefined
                    ? {
                        attack: "Атака",
                        guard: "Броня",
                        crit: "Крит",
                        rampart: "Стена",
                      }[k]
                    : k === "levels"
                      ? tree(+i).ru
                      : k === "gear"
                        ? Sim.slots[i]
                        : "Ученик " +
                          (+i + 1) +
                          (key === "skill" ? " · навык" : " · шаг");
                const name = (id) =>
                  key === "socket"
                    ? id >= 3
                      ? ctx.gemName(Math.floor(id / 3), id % 3) +
                        " · " +
                        Sim.ranks[id % 3]
                      : "Пусто"
                    : key === "skill"
                      ? id
                        ? tree(id).ru
                        : "Нет"
                      : id;
                return `<label class="inline"><input type="checkbox" data-keep="${j}" checked>${label} · ${name(old)} → ${name(value)}</label>`;
              })
              .join("") + btn("importStats", "Применить отмеченные", "btn")
          : "Нет однозначных значений. Проверьте примеры подписей.";
        if (entries.length)
          action("importStats", () => {
            if (raw !== box.value) return box.oninput();
            const selected = entries.filter(
              (_, j) => $(`[data-keep="${j}"]`).checked,
            );
            change(applyFields(c, selected));
            location.hash = "hero";
          });
      });
    }

    if (tab === "advisor") {
      const wallet = budget(read("wallet", {})),
        undo = read("undo", null);
      const isCurrent =
        undo &&
        JSON.stringify(c) === JSON.stringify(undo.after) &&
        JSON.stringify(wallet) === JSON.stringify(undo.left);
      const amounts = (v) =>
        Object.entries(v)
          .map(([k, n]) => units[k] + " " + formatCost(n))
          .join(" · ");
      show(`<section class="sheet overview"><small>${c.trial ? monsters[c.trial - 1][0] + " · " : ""}ПЛАН РАЗВИТИЯ · ${c.hm ? "ХМ" : "ОБЫЧНЫЙ"} · ЭТАП ${c.stage}</small><h2>Что улучшить дальше?</h2>
 <div class="myspells">${c.skills.map((i) => `<a href="#skill/${i}">${drawing(i)}${tree(i).ru} · ${c.levels[i] ?? c.level}</a>`).join("")}</div>
 <div class="switcher"><a href="#hero">Мой герой и QR</a><a href="#lab">Условия боя</a><a href="#inventory">Самоцветы · ${inventory.reduce((a, x) => a + x.qty, 0)}</a></div>
 ${isCurrent ? btn("undo", "Отменить последний шаг") : ""}</section>
 <div class="labgrid"><section class="sheet"><h2>Мои ресурсы</h2><p>Введите остаток для сравнения одного следующего шага. Для каждого навыка берём указанное количество доступных осколков.</p>
 <div class="fields">${["coins", "books", "shards", "stones"].map((k) => num(k, units[k], 0, 999999999, wallet[k])).join("")}</div>
 <details><summary>Чертежи вещей</summary><div class="fields">${Sim.slots.map((s, i) => num("bp" + i, s, 0, 999999999, wallet["bp" + i])).join("")}</div></details>
 <details><summary>Уровни моих навыков</summary><div class="fields">${c.skills.map((i) => num("lvl" + i, tree(i).ru, 1, 40, c.levels[i] ?? c.level)).join("")}</div></details>
 ${btn("advise", "Сравнить улучшения", "btn")}<p id="saved" role="status"></p><small>Ресурсы и уровни сохраняются локально. Применение шага меняет только модель и записанный остаток. Для навыков ХМ 16–23 известны цены до шага 30. <a href="#equipment">Таблицы затрат →</a></small>
 </section><section class="sheet"><h2>Результаты</h2><div id="advice" aria-live="polite">Добавьте в инвентарь камни для бесплатной примерки или укажите доступные ресурсы.</div>
 <small>Экспериментальная модель. Сравнение по 10 одинаковым seed с автоматическим выбором карт. Приоритет по порядку — победы, остаток стены, убийства и скорость. Равный результат не считается улучшением. Для камней берём лидера предварительного подбора по 3 seed.</small></section></div>`);
      if (isCurrent)
        action("undo", () => {
          change(Sim.config(undo.before));
          save("wallet", budget(undo.wallet));
          save("undo", null);
          refresh();
        });
      let generation = 0;
      const advice = $("#advice");
      const persist = () => {
        const levels = { ...c.levels };
        for (const id of c.skills) {
          const el = field("lvl" + id);
          if (!valid(el)) return false;
          levels[id] = +el.value;
        }
        for (const k of Object.keys(units)) {
          const el = field(k);
          if (!valid(el)) return false;
          wallet[k] = +el.value;
        }
        const current = Sim.config({ ...c, levels });
        change(current);
        const saved = save("wallet", wallet);
        $("#saved").textContent = saved
          ? "Сохранено на устройстве"
          : "Запись недоступна";
        return current;
      };
      each(
        "[data-option]",
        (el) =>
          (el.oninput = () => {
            generation++;
            if ($("[data-act=undo]")) $("[data-act=undo]").disabled = true;
            $("[data-act=advise]").disabled = false;
            advice.textContent = persist()
              ? "Запустите сравнение."
              : "Проверьте значения полей.";
          }),
      );
      action("advise", async (e) => {
        const current = persist();
        if (!current) {
          advice.textContent = "Проверьте значения полей.";
          return;
        }
        const gen = ++generation;
        e.target.disabled = true;
        const base = evaluate(current, 10);
        const list = offers(current, wallet);
        if (inventory.length) {
          const out = await runTask(advice, (step) =>
            optimize(current, inventory, (n) => gen === generation && step(n)),
          );
          if (!out || gen !== generation) return;
          const best = out.results[0].build;
          if (JSON.stringify(best.gear) !== JSON.stringify(current.gear))
            list.push({
              name: "Переставить самоцветы",
              affordable: true,
              build: best,
              cost: {},
              remaining: wallet,
            });
        }
        const ranked = list
          .filter((x) => x.affordable)
          .map((item) => ({ ...item, result: evaluate(item.build, 10) }))
          .sort((a, b) => compare(a.result, b.result));
        const improves = ranked.length && compare(ranked[0].result, base) < 0;
        const locked = list.filter((x) => !x.affordable);
        advice.innerHTML = `<h3>Сейчас</h3><p>${score(base)}</p><p><strong>${improves ? "Лучший результат · " + ranked[0].name : ranked.length ? "Улучшения результата не найдено. Сохраните ресурсы." : "Доступных шагов нет."}</strong></p>
 ${ranked
   .map(
     (
       x,
       j,
     ) => `<details ${j === 0 ? "open" : ""}><summary>${x.name}</summary><p>${score(x.result)}</p>
 ${Object.keys(x.cost).length ? `<p>Затраты · ${amounts(x.cost)}</p><p>Останется · ${amounts(Object.fromEntries(Object.keys(x.cost).map((k) => [k, x.remaining[k]])))}</p>` : gearText(x.build.gear)}
 ${btn("take" + j, "Применить в модели")}</details>`,
   )
   .join("")}
 ${locked.length ? `<details><summary>Не хватает ресурсов · ${locked.length}</summary>${locked.map((x) => `<p><b>${x.name}</b><br>Нужно ещё · ${amounts(x.missing)}</p>`).join("")}</details>` : ""}`;
        ranked.forEach((x, j) =>
          action("take" + j, () => {
            if (
              !save("undo", {
                before: current,
                after: x.build,
                wallet,
                left: x.remaining,
              }) ||
              !save("wallet", x.remaining)
            ) {
              advice.textContent = "Нет доступа к хранилищу. Шаг не применён.";
              return;
            }
            change(x.build);
            refresh();
          }),
        );
      });
    }

    if (tab === "pupils") {
      const i = read("student", 0) === 1 ? 1 : 0,
        p = c.pupils[i];
      const update = (v) => {
        change({
          pupils: c.pupils.map((x, j) => (i === j ? { ...x, ...v } : x)),
        });
        refresh();
      };
      const labels = {
        cd: "Перезарядка",
        damage: "Урон",
        fresh: "Урон по цели выше 70% HP",
        boss: "Урон по элите и боссам",
        early: "Урон в волнах 1–5",
      };
      const paths = read("paths", {}),
        path = Array.from({ length: 19 }, (_, n) => +paths?.[i]?.[n] || 0);
      const r = Sim.run(c),
        plain = Sim.run({
          ...c,
          pupils: c.pupils.map((x, j) => (i === j ? { ...x, talents: [] } : x)),
        });
      show(`<div class="labgrid"><div>
      <section class="sheet"><div class="sub"><h2>Ученики</h2><a href="#hero">К герою →</a></div>
      <div class="fields">${select(
        "student",
        "Слот",
        [
          [0, "Первый"],
          [1, "Второй"],
        ],
        i,
      )}${select("skill", "Стартовый навык", skills, p.skill)}
      ${num("level", "Открыто за книги", 0, 19, p.level)}${num("goal", "Цель · до 19", p.level, 19, 19)}</div>
      <p class="stat">Нужно книг <b id="need"></b></p>
      <p>Один начальный навык бесплатный. Ещё 19 позиций открываются по порядку. Это отдельная шкала от уровня самого ученика.</p>
      <details><summary>Мой путь · позиции 2–20</summary><p>Запишите навыки из своей последовательности. Список хранится на этом устройстве отдельно для каждого слота.</p>
      ${path.map((v, n) => `<div class="stat">${select("path" + n, n + 2 + " · " + (n < p.level ? "открыто" : catalog.costs.books[n] + " кн."), [[0, "Не указано"], ...Sim.trees.map((t) => [t.source, t.ru])], v)}</div>`).join("")}</details></section>
      <section class="sheet"><h2>Вклад талантов</h2>${p.skill ? `<p>Этап ${c.stage} · без талантов этого ученика → с ними</p>${[...c.skills, "p" + (i + 1)].map((k) => `<div class="stat">${typeof k === "number" ? tree(k).ru : "Ученик"} <b>${formatCost(plain.stats[k].damage)} → ${formatCost(r.stats[k].damage)}</b></div>`).join("")}<small>Суммарный урон по целям при одинаковом seed. <a href="#lab">Открыть бой →</a></small>` : "Выберите стартовый навык, чтобы включить ученика в бой."}
      <p>В модели ученик применяет один навык. Каждый шаг прибавляет 2 процентных пункта к его множителю урона. Записи в пути служат для планирования.</p></section>
      <section class="sheet"><h2>Как открыть</h2><p>По руководству 2024 года слоты открываются после этапов 30 и 40. Стартовая атака 300–1000, рост 3–6. Редкость определяет число талантов от 1 до 7.</p>
      <small>Данные сообщества · ${source("1afegx9", "31.01.2024")} · ${source("1boy6oj", "таланты 27.03.2024")} · ${source("1omn8cd", "книги 02.11.2025")}. Версия игры неизвестна.</small></section></div>
      <section class="sheet"><h2>Зелёные таланты · ${p.talents.length}/7</h2><p>Отметьте таланты мага и выбранного ученика. В модели бонусы складываются, для Ruler учитывается только босс.</p>
      ${Sim.talents.map(([title, key, v, ids], n) => `<button class="talent" data-talent="${n}" aria-pressed="${p.talents.includes(n)}" ${p.talents.length >= 7 && !p.talents.includes(n) ? "disabled" : ""}><b>${p.talents.includes(n) ? "✓ " : ""}${title}</b> · ${labels[key]} ${v > 0 ? "+" : ""}${v.toLocaleString("ru-RU")}%<small>${ids?.map((id) => tree(id).ru).join(" · ") || "Все навыки"}</small></button>`).join("")}</section></div>`);
      field("student").onchange = (e) => {
        save("student", +e.target.value);
        refresh();
      };
      for (const k of ["level", "skill"])
        field(k).onchange = (e) =>
          valid(e.target) ? update({ [k]: +e.target.value }) : refresh();
      const goal = field("goal");
      goal.oninput = () =>
        ($("#need").textContent = valid(goal)
          ? formatCost(costBetween("books", p.level, +goal.value))
          : "Проверьте цель");
      goal.oninput();
      each(
        "[data-talent]",
        (el) =>
          (el.onclick = () => {
            const n = +el.dataset.talent;
            update({
              talents: p.talents.includes(n)
                ? p.talents.filter((x) => x !== n)
                : [...p.talents, n],
            });
          }),
      );
      path.forEach(
        (v, n) =>
          (field("path" + n).onchange = (e) => {
            path[n] = +e.target.value;
            save("paths", { ...paths, [i]: path });
          }),
      );
    }
  }
  return {
    units,
    stones,
    monsters,
    trialInfo,
    conflicts,
    search,
    scan,
    applyFields,
    encode,
    decode,
    versus,
    budget,
    offers,
    evaluate,
    compare,
    score,
    stock,
    equipped,
    optimize,
    gearCost,
    magicCost,
    tabs,
    render,
  };
})();

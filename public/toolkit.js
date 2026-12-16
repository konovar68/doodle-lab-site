// A target is a pair of stable atlas IDs. Cross-tree references cost one card
// in the owning tree, even if several routes need the same card.
const Toolkit = (() => {
  const pages = {
    buildpath: ["Конструктор", buildpath],
    workshop: ["Мастерская", workshop],
  };
  function menu(active) {
    return `<nav class="toolnav" aria-label="Инструменты">${Object.entries(
      pages,
    )
      .map(
        ([k, [name]]) =>
          `<a href="#${k}" ${active === k ? 'aria-current="page"' : ""}>${name}</a>`,
      )
      .join("")}<a href="#bestiary">Бестиарий</a></nav>`;
  }
  function show(k, key, card) {
    main.innerHTML =
      menu(k) + '<section class="studio" id="workbench"></section>';
    pages[k][1]($("#workbench"), Lab.context(), +key, +card);
  }
  const tree = (i) => Sim.trees[i - 1];
  function assemble(goals, reverse = false) {
    const route = new Map(),
      branches = new Map(),
      problems = [],
      active = new Set(),
      visiting = new Set();
    function visit(i, k) {
      const t = tree(i),
        n = t.nodes[k - 1],
        id = i + "." + k;
      if (visiting.has(id)) throw Error("Cyclic requirement " + id);
      visiting.add(id);
      active.add(i);
      for (const parent of reverse ? [...n.incoming].reverse() : n.incoming)
        visit(i, parent);
      if (!branches.has(i)) branches.set(i, new Set());
      branches.get(i).add(k);
      if (n.linkedTree) active.add(n.linkedTree);
      else if (n.linkedNode) visit(...n.linkedNode);
      else if (n.role !== "note") route.set(id, { i, n });
      visiting.delete(id);
    }
    for (const id of goals) visit(...id.split(".").map(Number));
    for (const [i, ids] of branches) {
      const message = blocked(tree(i), ids, 40);
      if (message) problems.push(tree(i).ru + " · " + message);
    }
    return { route, branches, problems, active };
  }
  function buildpath(root, { c, change, read, save }, skill, card) {
    const valid = (id) =>
      typeof id === "string" &&
      /^\d+\.\d+$/.test(id) &&
      !!Sim.trees[+id.split(".")[0] - 1]?.nodes.some(
        (n) =>
          n.id === +id.split(".")[1] &&
          !n.linkedTree &&
          !n.linkedNode &&
          n.role !== "note",
      );
    const stored = read("goals", []);
    const goals = new Set(Array.isArray(stored) ? stored.filter(valid) : []);
    let i = tree(skill) ? skill : 10;
    if (valid(i + "." + card)) goals.add(i + "." + card);
    let reverse = false;
    root.innerHTML =
      heading(
        "Маршрут улучшений",
        "Выберите цели в разных ветках. Зелёная отметка означает выбранную цель, точка — обязательный шаг. Порядок целей влияет на доступность карт.",
      ) +
      `<div class="labgrid"><div class="sheet"><div class="fields"><label>Ветка<select id="branch">${Sim.trees.map((t) => `<option value="${t.source}">${t.hard ? "ХМ · " : ""}${t.ru}</option>`).join("")}</select></label></div><div id="targets" class="picks"></div></div><aside class="sheet"><div class="sub"><h2>План</h2><button id="empty">Сбросить</button></div><div id="planresult" aria-live="polite"></div></aside></div>`;
    $("#branch").value = i;
    function draw() {
      save("goals", [...goals]);
      const plan = assemble(goals, reverse);
      const { route, branches, problems, active } = plan;
      const hm = [...active].some((j) => j > 15) || c.hm,
        slots = hm ? (c.hm ? c.slots : 4) : 5;
      const gates = [...branches].map(([j, ids]) => [
        j,
        Math.max(1, ...[...ids].map((k) => tree(j).nodes[k - 1].level || 0)),
      ]);
      const low = gates.filter(([j, l]) => (c.levels[j] ?? c.level) < l);
      if (active.size > slots)
        problems.push(`Нужно слотов ${active.size}, доступно ${slots}.`);
      if (hm && route.size > c.limit)
        problems.push("Превышен лимит карт в настройках ХМ.");
      $("#targets").innerHTML = tree(i)
        .nodes.filter((n) => valid(i + "." + n.id))
        .map((n) => {
          const id = i + "." + n.id,
            chosen = goals.has(id),
            required = route.has(id);
          const reason = required
            ? ""
            : assemble([...goals, id], reverse).problems[0];
          return `<button data-target="${id}" aria-pressed="${chosen}" class="pick ${required ? "needed" : ""}" ${reason ? "disabled" : ""}><b>${chosen ? "✓ " : required ? "● " : ""}${n.ru}</b><small>${reason || n.effect}</small></button>`;
        })
        .join("");
      const alternative = assemble(goals, !reverse);
      const alt =
        [...alternative.route.keys()].join() !== [...route.keys()].join() &&
        !alternative.problems.length;
      $("#planresult").innerHTML = goals.size
        ? `<h3>Карт · ${route.size} · Навыков · ${active.size}</h3><p>Минимум по всем стрелкам схемы. Базовые навыки считаются отдельно.</p><div class="tokens">${[...active].map((j) => `<button data-jump="${j}">${tree(j).ru} · ${gates.find(([v]) => j === v)?.[1] || 1} ур.</button>`).join("")}</div>
 ${alt ? '<button id="reorder">Другой порядок предпосылок</button>' : ""}
 <ol class="route">${[...route].map(([id, { i, n }]) => `<li><a href="#skill/${i}/${n.id}">${n.ru}</a> ${goals.has(id) ? `<button data-target="${id}" aria-label="Снять ${n.ru}">×</button>` : ""}<small>${tree(i).ru} · ${n.effect}</small></li>`).join("")}</ol>
 ${problems.map((p) => `<p class="warn">${p}</p>`).join("")}
 ${gates.map(([j, l]) => selectionNotes(tree(j), branches.get(j), c.levels[j] ?? c.level)).join("")}
 ${low.map(([j, l]) => `<a class="file" href="#upgrade/mage/${c.levels[j] ?? c.level}/${l}">${tree(j).ru} · требуется ур. ${l} →</a>`).join("")}
 ${hm ? "<p>Связи ХМ частичные. Стоимость книги ХМ см. в разделе вещей.</p>" : ""}
 <button id="equipSkills" class="btn" ${problems.length || low.length ? "disabled" : ""}>Взять навыки в бой</button><small>В бой переносятся только базовые навыки. Выпадение карт не гарантировано.</small>`
        : "Выберите конечную карту. План останется на этом устройстве.";
      $("#reorder")?.addEventListener("click", () => {
        reverse = !reverse;
        draw();
      });
      $("#equipSkills")?.addEventListener("click", () => {
        change({ skills: [...active], hm, slots });
        location.hash = "lab";
      });
    }
    root.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.target) {
        const id = b.dataset.target;
        if (goals.has(id)) goals.delete(id);
        else goals.add(id);
      } else if (b.id === "empty") goals.clear();
      else if (b.dataset.jump) {
        i = +b.dataset.jump;
        $("#branch").value = i;
      } else return;
      draw();
    };
    $("#branch").onchange = (e) => {
      i = +e.target.value;
      draw();
    };
    draw();
  }
  function diagnose(c) {
    const skills = [...c.skills, ...c.pupils.map((p) => p.skill)].filter(
      Boolean,
    );
    const keys = c.gear.map((v) => GemBook.items[v.gem]?.key);
    const map = {
      paralyze: [9],
      freeze: [9],
      deepFreeze: [13],
      pulseStun: [11],
      laser: [11, 14],
      chain: [1],
      hurricane: [2],
    };
    return keys.map((k, j) => {
      if (!k) return "Пустая ячейка";
      const match = k.match(/^(?:cd|spell)(\d+)$/);
      const required = match ? [+match[1]] : map[k];
      const warnings = [];
      if (
        (required && !skills.some((i) => required.includes(i))) ||
        (["ice", "fire", "wind", "bolt"].includes(k) &&
          !skills.some((i) => Sim.schools[i] === k))
      )
        warnings.push("Нет подходящего навыка");
      if (keys.indexOf(k) !== j)
        warnings.push("Повтор свойства · в модели бонусы складываются");
      if (k === "crit" && Sim.bonuses(c).crit > 100)
        warnings.push("Шанс выше 100%");
      if (k === "freeze" && keys.includes("paralyze"))
        warnings.push("В модели паралич имеет приоритет");
      return warnings.join(". ") || "Подходит по условиям модели";
    });
  }
  function workshop(root, { c, change, read, save, esc, onStop }) {
    const saved = read("builds", []);
    const sets = (Array.isArray(saved) ? saved : [])
      .filter((v) => v?.c && typeof v.name === "string")
      .slice(0, 12);
    const messages = diagnose(c);
    const label = (gear, i) => {
      const { gem, rank, level } = gear[i],
        item = GemBook.items[gem];
      return `${Sim.slots[i]} · ур. ${level}<small>${item ? item.name + " " + GemBook.value(item, rank) + " · " + Sim.ranks[rank] : "Без камня"}</small>`;
    };
    root.innerHTML =
      heading(
        "Мастерская",
        "Сравните снаряжение на одинаковых волнах. Навыки, ученики и параметры героя остаются текущими.",
      ) +
      `<div class="tokens"><a class="btn" href="#inventory">Подбор из запаса</a><a class="btn" href="#scan">По скриншоту</a><a class="btn" href="#advisor">Что улучшить</a><a class="btn" href="#gems">99 свойств</a></div>
 <div class="labgrid"><section class="sheet"><h2>Проверка комплекта</h2>${messages.map((m, i) => `<div class="kit"><b>${label(c.gear, i)}</b><small class="${m.startsWith("Подходит") ? "" : "warn"}">${m}</small></div>`).join("")}<a href="#hero">Изменить экипировку →</a></section>
 <section class="sheet"><h2>Сравнение на 30 боях</h2><label>Второй комплект<select id="kitB"><option value="-1">Снять все камни</option>${sets.map((x, j) => `<option value="${j}">${esc(x.name)}</option>`).join("")}<option value="-2">Лучший из инвентаря</option></select></label><p>Для сравнения двух своих комплектов сохраните один в разделе «Герой».</p>
 <button class="btn" id="compareGear">Сравнить</button><div id="gearReport" aria-live="polite"></div></section></div>`;
    const out = $("#gearReport"),
      pick = $("#kitB"),
      start = $("#compareGear");
    let live = true;
    onStop(() => (live = false));
    pick.onchange = () => out.replaceChildren();
    start.onclick = async () => {
      const j = +pick.value;
      let gear =
        j >= 0
          ? Sim.config(sets[j].c).gear
          : c.gear.map((v) => ({ ...v, gem: 0, rank: 0 }));
      if (j === -2) {
        const stock = Planner.stock(read("inventory", {}));
        if (!stock.length) {
          out.textContent = "Добавьте камни в инвентарь.";
          return;
        }
        start.disabled = pick.disabled = true;
        const top = await Planner.optimize(c, stock, async (n) => {
          out.textContent = "Проверено наборов · " + n;
          await new Promise((r) => setTimeout(r, 0));
          return live;
        });
        if (!live || !top) return;
        start.disabled = pick.disabled = false;
        gear = top.results[0].build.gear;
      }
      const a = Planner.evaluate(c, 30),
        b = Planner.evaluate({ ...c, gear }, 30);
      out.innerHTML = `<h3>Сейчас</h3>${Planner.score(a)}<h3>Второй комплект</h3>${Planner.score(b)}<p>Разница побед · ${b.wins - a.wins}. Изменение остатка стены · ${((b.wall - a.wall) * 100).toFixed(1)} п. п.</p>
 ${gear.map((v, i) => (JSON.stringify(v) !== JSON.stringify(c.gear[i]) ? `<div class="kit">${label(gear, i)}</div>` : "")).join("") || "Комплекты совпадают."}
 <button id="takeKit">Применить второй комплект</button>`;
      $("#takeKit").onclick = () => {
        save("previousGear", c.gear);
        change({ gear });
        location.hash = "hero";
      };
    };
    const prev = read("previousGear", null);
    if (Array.isArray(prev) && prev.length === 6) {
      root.insertAdjacentHTML(
        "beforeend",
        '<button id="undoKit">Вернуть предыдущую экипировку</button>',
      );
      $("#undoKit").onclick = () => {
        change({ gear: prev });
        save("previousGear", null);
        location.hash = "hero";
      };
    }
  }
  return { diagnose, pages, show, menu, assemble };
})();

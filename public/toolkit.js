// A target is a pair of stable atlas IDs. Cross-tree references cost one card
// in the owning tree, even if several routes need the same card.
const Toolkit = (() => {
  const pages = { buildpath: ["Конструктор", buildpath] };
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
  return { pages, show, menu, assemble };
})();

// A target is a pair of stable atlas IDs. Cross-tree references cost one card
// in the owning tree, even if several routes need the same card.
const Toolkit = (() => {
  const pages = {
    ...Journey.pages,
    ...Ultimate.pages,
    ...Expedition.pages,
    ...(typeof AICoach==="undefined"?{}:{aicoach:["Doodle AI Coach",AICoach.show]}),
    buildpath: ["Конструктор", buildpath],
    mission: ["Прохождение", guide],
    library: ["Билды", library],
    workshop: ["Мастерская", workshop],
    en: ["EN · Skills", English.render],
  };
  function menu(active) {
    if (active === "home") return "";
    const items =
      active === "en"
        ? [
            ["home/1", "Home", "search"],
            ["atlas", "RU", "atlas"],
            ["en", "EN · Skills", "bookmark"],
          ]
        : [
            ["home", "Главная", "search"],
            ["profiles", "Профиль", "gems"],
            ["solver", "Стратегия", "lab"],
            ["heat", "Разбор", "calc"],
            ["coach", "Карты", "bookmark"],
            ["aicoach", "Видео", "video"],
          ];
    return `<div class="shortcuts">${items.map(([k, t, i]) => `<a href="#${k}" aria-current="${active === k ? "page" : "false"}">${icon(i, 17)}${t}</a>`).join("")}</div>`;
  }
  function show(k, key, card) {
    main.innerHTML = '<section class="studio" id="workbench"></section>';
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
    const stored = read("cardGoals", read("goals", []));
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
      save("cardGoals", [...goals]);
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
  function diagnose(c, items = c.gear) {
    const skills = [...c.skills, ...c.pupils.map((p) => p.skill)].filter(
      Boolean,
    );
    const keys = items.map((v) => GemBook.items[v.gem]?.key);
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
        const stock = withEquipped(c, read);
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
  // Community examples contain known skills only, never inferred equipment.
  const examples = [
    [
      35,
      false,
      [4, 7, 14],
      "1ajxndc",
      "06.02.2024",
      "Граната с отскоком и оглушением, Торнадо для удержания босса и лазер для урона.",
    ],
    [
      66,
      false,
      [13, 7, 2],
      "1dx10xt",
      "06.07.2024",
      "Ранний контроль Морозной вспышкой. В ветке Урагана игрок выбрал Надвигающуюся бурю и дополнительные пуски.",
    ],
    [
      67,
      false,
      [13, 10, 4],
      "1ermgrn",
      "13.08.2024",
      "Игрок сообщает о Мастерстве льда и серии вспышек. Для ледяных големов использовал Гранату.",
    ],
    [
      10,
      true,
      [15, 4],
      "1g1wf7j",
      "12.10.2024",
      "Игрок упоминает Pyroball и Гранату в сочетании с зачарованием на точность. Связь Pyroball с Огненной сферой предполагается.",
    ],
    ...Sim.samples.map((s) => [
      s.stage,
      true,
      s.skills,
      s.post,
      s.date,
      "Навыки из итоговой таблицы боя. В разделе «Сверка» доступны доли урона и время.",
    ]),
  ];
  function library(root, { c, read, esc }) {
    const stored = read("builds", []);
    const sets = (Array.isArray(stored) ? stored : [])
      .filter((v) => v?.c && typeof v.name === "string")
      .slice(0, 12);
    const link = (b) =>
      "https://konovar68.github.io/doodle-lab-site/#hero/" + Planner.encode(b);
    root.innerHTML =
      heading(
        "Библиотека билдов",
        "Примеры игроков переносят набор навыков. Уровни, ученики и вещи берутся из вашего профиля. Откройте ссылку для сравнения до применения.",
      ) +
      `<section class="sheet"><h2>Поделиться билдом</h2><div class="fields"><label>Набор<select id="published"><option value="-1">Текущий</option>${sets.map((x, j) => `<option value="${j}">${esc(x.name)}</option>`).join("")}</select></label><label>Ссылка<input id="publicLink" readonly></label></div><div class="tokens"><button id="copyLink">Копировать</button><a class="btn" id="previewLink">Сравнить</a><a href="#hero">QR-код и сохранение →</a></div><small>Параметры находятся в ссылке. В библиотеку они автоматически не отправляются.</small></section>
 <div class="picks">${examples
   .map(([stage, hm, skills, post, date, note]) => {
     const b = Sim.config({
       ...c,
       stage,
       hm,
       slots: Math.max(c.slots, skills.length),
       skills,
       trial: 0,
       limit: hm && !c.hm ? 4 : c.limit,
       reduction: hm && !c.hm ? 20 : c.reduction,
     });
     return `<article class="sheet"><small>${hm ? "ХМ" : "Обычный"} · ${stage}</small><h2>${skills.map((k) => tree(k).ru).join(" · ")}</h2><p>${note}</p><a href="https://www.reddit.com/r/Doodle_Magic/comments/${post}/">Источник · ${date}</a><p><a class="btn" href="#hero/${Planner.encode(b)}">Сравнить</a></p></article>`;
   })
   .join("")}</div>`;
    const select = $("#published"),
      field = $("#publicLink");
    select.onchange = () => {
      const b = +select.value < 0 ? c : Sim.config(sets[+select.value].c);
      field.value = link(b);
      $("#previewLink").href = "#hero/" + Planner.encode(b);
      $("#copyLink").textContent = "Копировать";
    };
    select.onchange();
    $("#copyLink").onclick = async () => {
      field.select();
      try {
        await navigator.clipboard.writeText(field.value);
        $("#copyLink").textContent = "Скопировано";
      } catch {
        $("#copyLink").textContent = "Скопируйте выделенную ссылку";
      }
    };
  }
  function withEquipped(c, read) {
    const owned = Object.fromEntries(
      Planner.stock(read("inventory", {})).map((x) => [x.id, x.qty]),
    );
    for (const [id, n] of Object.entries(Planner.equipped(c.gear)))
      owned[id] = Math.max(owned[id] || 0, n);
    return Planner.stock(owned);
  }
  function compareReport(current, best, paid) {
    const rows = [
      ["Текущий", current],
      ["План", best],
      ...(paid ? [["С покупкой", paid]] : []),
    ];
    const metrics = [
      ["Победы", (x) => x.wins + "/" + x.count],
      [
        "Интервал 95%",
        (x) =>
          Sim.interval(x.wins, x.count)
            .map((n) => (n * 100).toFixed(1))
            .join("–") + "%",
      ],
      ["Средний DPS", (x) => Math.round(x.dps)],
      ["Стена", (x) => (100 * x.wall).toFixed(1) + "%"],
      ["Контроль", (x) => (100 * x.control).toFixed(1) + "%"],
      ["Убито", (x) => x.kills.toFixed(1)],
    ];
    return `<div class="scroll"><table id="modelDelta"><thead><tr><th>В модели</th>${rows.map(([t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${metrics.map(([t, get]) => `<tr><th>${t}</th>${rows.map(([, x]) => `<td>${get(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function guide(root, { c, change, read, save, onStop }, stage, mode) {
    const initial = stage > 0 && stage <= 100 ? stage : c.stage;
    const hm = mode === 1 || (!Number.isInteger(mode) && c.hm);
    const last = read("allowed", null);
    root.innerHTML =
      heading(
        "Помощник прохождения",
        "Отметьте доступные навыки и выберите профиль врага. Записи игроков отделены от расчётов Doodle Lab.",
      ) +
      `<div class="labgrid"><form class="sheet" id="mission">
 <div class="fields"><label>Режим<select id="mode"><option value="0">Обычный</option><option value="1" ${hm ? "selected" : ""}>ХМ</option></select></label><label>Этап<input type="number" id="stageNo" min="1" max="100" required value="${initial}"></label></div>
 <div id="encounters"></div><label>Проверить против<select id="opponent"><option value="0">Смешанные цели модели</option>${Sim.monsters.map((m, i) => `<option value="${i + 1}">${m[0]}</option>`).join("")}</select></label>
 <div class="fields"><label>Мест для навыков<input type="number" id="nSkills" required min="1" max="5" value="${Math.min(c.slots, 3)}"></label><label>Волны<input id="nWaves" type="number" min="2" max="20" required value="${c.waves}"></label></div>
 <div class="fields" id="limits"><label>Срез ХМ, %<input type="number" min="0" max="85" required id="cut" value="${c.hm ? c.reduction : 20}"></label><label>Лимит карт<input id="cardcap" type="number" required min="0" max="19" value="${c.hm ? c.limit : 4}"></label></div>
 <details><summary>Доступные навыки</summary>${Sim.trees.map((t) => `<label class="inline"><input type="checkbox" data-pool value="${t.source}" ${!Array.isArray(last) || last.includes(t.source) ? "checked" : ""}>${t.ru}</label>`).join("")}</details>
 <p>Параметры ХМ задаются вручную. Номер этапа масштабирует сложность учебных волн. Выбранный профиль защиты применяется ко всем целям.</p>
 <label class="inline"><input type="checkbox" id="retune">Разрешить замену навыков учеников</label>
 <label class="inline"><input type="checkbox" id="spend" checked>Проверить покупку одного улучшения</label>
 <p><a href="#profiles">Профиль</a> · <a href="#advisor">Бюджет</a> · <a href="#jewels">Запас камней</a></p>
 <button class="btn" id="recommend">Составить план</button></form>
 <aside class="sheet"><h2>План на этап</h2><div id="advisory" aria-live="polite"></div></aside></div>`;
    const form = $("#mission"),
      out = $("#advisory"),
      pool = [...form.querySelectorAll("[data-pool]")],
      op = $("#opponent");
    let generation = 0;
    onStop(() => generation++);
    const hard = () => +$("#mode").value === 1;
    function invalidate() {
      generation++;
      $("#recommend").disabled = false;
      out.textContent = "Запустите расчёт для выбранных условий.";
    }
    function refresh() {
      const n = +$("#stageNo").value,
        h = hard();
      const refs = Creatures.sightings.filter(
        ([s, , , , isHard]) => s === n && !!isHard === h,
      );
      const ids = [...new Set(refs.flatMap((s) => s[1]))];
      op.value = ids[0] || 0;
      $("#encounters").innerHTML =
        `<p>${refs.length ? "По сообщениям игроков · " + refs.map(([, ids, url, date]) => `<a href="https://www.reddit.com/r/Doodle_Magic/comments/${url}/">${ids.map((i) => Sim.monsters[i - 1][0]).join(", ")} · ${date}</a>`).join(" · ") : "Состав врагов не подтверждён. Укажите противника вручную."}</p>
 ${examples
   .filter(([s, hm]) => s === n && hm === h)
   .map(
     ([, , , post, , note]) =>
       `<p>${note} <a href="https://www.reddit.com/r/Doodle_Magic/comments/${post}/">Источник</a></p>`,
   )
   .join("")}
 ${n === 35 && h ? '<p>Игрок прошёл этап после получения ледяной стены. Это единичный опыт, состав волн не указан. <a href="https://www.reddit.com/r/Doodle_Magic/comments/1h8xrry/comment/m0x7scn/">07.12.2024</a></p>' : ""}`;
      $("#limits").style.display = h ? "" : "none";
      for (const field of $("#limits").querySelectorAll("input"))
        field.disabled = !h;
      for (const el of pool) {
        el.disabled = !h && +el.value > 15;
        el.parentNode.style.display = el.disabled ? "none" : "";
      }
    }
    form.oninput = (e) => {
      invalidate();
      if (["mode", "stageNo"].includes(e.target.id)) refresh();
    };
    refresh();
    invalidate();
    form.onsubmit = async (e) => {
      e.preventDefault();
      const run = ++generation,
        trial = +op.value,
        banned = Sim.traits(trial)?.blocked || [],
        size = +$("#nSkills").value;
      const ids = pool
        .filter((x) => x.checked && !x.disabled && !banned.includes(+x.value))
        .map((x) => +x.value);
      if (ids.length < size) {
        out.textContent =
          "Недостаточно навыков с учётом иммунитетов. Уменьшите число мест или измените список.";
        return;
      }
      save(
        "allowed",
        pool.filter((x) => x.checked).map((x) => +x.value),
      );
      const model = Sim.config({
        ...c,
        skills: ids.slice(0, size),
        trial,
        hm: hard(),
        slots: size,
        stage: +$("#stageNo").value,
        waves: +$("#nWaves").value,
        limit: +$("#cardcap").value,
        reduction: +$("#cut").value,
        target: -1,
      });
      const button = $("#recommend");
      button.disabled = true;
      const step = async (n) => {
        out.textContent = "Проверено наборов · " + n;
        await new Promise((r) => setTimeout(r, 0));
        return run === generation;
      };
      const current = Sim.config({
        ...model,
        skills: c.skills
          .filter((i) => i <= (model.hm ? 23 : 15))
          .slice(0, size),
      });
      const eligible =
        current.skills.every((i) => ids.includes(i)) &&
        current.skills.length === size;
      const top = await Planner.search(
        eligible ? current : model,
        ids,
        size,
        step,
      );
      if (!top || run !== generation) return;
      let build = top.results[0].build;
      const pupils = build.pupils.map((p) => ({ ...p }));
      // Only use opened pupil slots, keep their actual level and talents.
      for (let j = 0; j < 2; j++)
        if ($("#retune").checked && pupils[j].skill) {
          const scored = ids
            .map((skill) =>
              Planner.evaluate({
                ...build,
                pupils: pupils.map((p, k) => (j === k ? { ...p, skill } : p)),
              }),
            )
            .sort(Planner.compare);
          pupils[j] = scored[0].build.pupils[j];
        }
      build = Sim.config({ ...build, pupils });
      const stock = withEquipped(c, read);
      let kit;
      if (stock.length) {
        const best = await Planner.optimize(build, stock, step);
        if (!best || run !== generation) return;
        kit = best.results[0].build.gear;
        build = Sim.config({ ...build, gear: kit });
      }
      const batch = (b, n, offset) => ({
        ...Planner.evaluate(
          { ...b, seed: 1 + ((model.seed - 1 + offset) % 99999999) },
          n,
        ),
        build: b,
      });
      const poolFinal = [
        build,
        ...top.results.map((r) => r.build),
        ...(eligible ? [current] : []),
      ];
      const best = poolFinal
        .map((b) => batch(b, 10, 30))
        .sort(Planner.compare)[0];
      build = best.build;
      if (stock.length) kit = build.gear;
      const wallet = Planner.budget(read("wallet", {}));
      const options = Planner.offers(build, wallet).filter((x) => x.affordable);
      let upgrade;
      if ($("#spend").checked) {
        for (const option of options) {
          if (!(await step(top.trials + options.indexOf(option) + 1))) return;
          const test = { ...batch(option.build, 10, 30), option };
          if (Planner.compare(test, upgrade || best) < 0) upgrade = test;
        }
      }
      if (run !== generation) return;
      const before = batch(current, 30, 100);
      const checked = batch(build, 30, 100);
      const paid = upgrade ? batch(upgrade.build, 30, 100) : null;
      const improve = paid && Planner.compare(paid, checked) < 0;
      const priority = build.limit
        ? Sim.available(build, [])
            .map((id) => ({
              id,
              ...Planner.evaluate(build, 5, { initial: id }),
            }))
            .sort(Planner.compare)
            .slice(0, 4)
        : [];
      const sequence = Sim.run(build, { initial: priority[0]?.id }).chosen;
      const warns = diagnose(build).filter(
        (x) => !["Подходит по условиям модели", "Пустая ячейка"].includes(x),
      );
      const costs = (cost) =>
        Object.entries(cost)
          .map(([k, v]) => `${Planner.units[k]} · ${v.toLocaleString("ru-RU")}`)
          .join(", ");
      const gain = Planner.compare(checked, before) < 0;
      button.disabled = false;
      out.innerHTML = `<h3>${hard() ? "ХМ" : "Обычный"} · ${build.stage}</h3>
 ${compareReport(before, checked, paid)}
 <p>${gain ? "План улучшил результат в проверочной серии." : eligible ? "Проверка не показала преимущества. Можно оставить текущую сборку." : "Сравните ограничения и текущий набор."}</p>
 <small>30 общих сценариев, отдельных от поиска. Условный текущий набор · ${current.skills.map((i) => tree(i).ru).join(", ")}. Учтены лимит мест и режим. Интервал Уилсона отражает разброс внутри модели.</small>
 <h3>Затраты</h3><p>Базовый план без покупок.</p>
 ${!$("#spend").checked ? "" : upgrade ? `<p>${upgrade.option.name} · ${costs(upgrade.option.cost)}. ${improve ? "Преимущество сохранилось на проверке." : "Не тратьте ресурсы, проверка не подтвердила прирост."}</p>${improve ? '<button id="simulatePaid">Проверить с покупкой без списания</button>' : ""}` : options.length ? "Из доступных покупок ни одна не улучшила результат поиска." : "В бюджете нет доступных повышений."}
 ${warns.length ? `<p>Проверьте сочетания · ${[...new Set(warns)].join(" · ")}</p>` : ""}
 <small>Модель. Поиск приближённый по ${top.trials} наборам. Срез ${build.reduction}%, до ${Math.min(build.waves - 1, build.limit)} карт между волнами.</small>
 ${banned.length ? `<p class="warn">Исключены по профилю · ${banned.map((k) => tree(k).ru).join(", ")}</p>` : ""}
 <h3>Навыки</h3>${build.skills.map((k) => `<a class="file" href="#skill/${k}">${tree(k).ru} · ур. ${build.levels[k] ?? build.level}</a>`).join("")}
 <h3>Ученики</h3>${build.pupils.map((p, i) => `<p>${i + 1} · ${p.skill ? tree(p.skill).ru + " · шаг " + p.level : "Место не настроено"}</p>`).join("")}<small>${$("#retune").checked ? "Проверьте доступность навыков у конкретного ученика." : "Сохранены назначенные навыки для выбранного режима."}</small>
 <h3>Самоцветы</h3>${kit ? kit.map((v, i) => (v.gem ? `<p>${Sim.slots[i]} · ${Sim.gems[v.gem][0]} · ${Sim.ranks[v.rank]}</p>` : "")).join("") || "Без камней" : Creatures.gemHints(trial, build.skills) + '<small>Ориентиры по школе. Укажите запасы в <a href="#inventory">инвентаре</a> для подбора комплекта.</small>'}
 <h3>Приоритет первой карты</h3>${priority.map(({ id }, j) => `<a class="file" href="#buildpath/${id.replace(".", "/")}">${j + 1}. ${Sim.card(id).ru} →</a>`).join("") || "Для этого набора или лимита нет доступных стартовых карт."}
 <small>Для сравнения каждой стартовой карты проведено по 5 проб. В бою выбирайте по фактическим предложениям.</small>
 ${sequence.length ? `<h3>Пример порядка в модели</h3><ol>${sequence.map((id) => `<li>${Sim.card(id).ru}</li>`).join("")}</ol><small>С первой картой на старте и автоматическим выбором последующих карт для seed ${build.seed}.</small>` : ""}
 <p><button id="toBattle" class="btn">Применить план в бою</button></p><a href="#hero/${Planner.encode(build)}">Сравнить с текущим билдом →</a>`;
      if ($("#simulatePaid"))
        $("#simulatePaid").onclick = () => {
          change(paid.build);
          location.hash = "lab";
        };
      $("#toBattle").onclick = () => {
        change(build);
        location.hash = "lab";
      };
    };
  }
  return { examples, diagnose, pages, show, menu, assemble };
})();

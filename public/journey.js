// Snapshots include a complete simulation, resource balances and pupil paths.
// Imports are projected onto known fields before reaching either storage or HTML.
const Journey = (() => {
  const pages = {
    jewels: ["Подбор камней", jewels],
    profiles: ["Профили", profiles],
  };
  const title = (i) => Sim.trees[i - 1].ru,
    fmt = (n) => n.toLocaleString("ru-RU"),
    level = (c, i) => c.levels[i] ?? c.level;
  const field = (name, id, v, min = 0, max = 999999999) =>
    `<label>${name}<input required type="number" id="${id}" min="${min}" max="${max}" value="${v}"></label>`;
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  function clean(p) {
    if (
      p?.schema !== 1 ||
      typeof p.name !== "string" ||
      !p.name.trim() ||
      !Array.isArray(p.c?.skills) ||
      !p.c.skills.length ||
      !Array.isArray(p.c.gear) ||
      p.c.gear.length !== 6
    )
      throw Error("Проверьте формат копии");
    const paths = [0, 1].map((i) =>
      Array.from({ length: 19 }, (_, j) => {
        const x = p.paths?.[i]?.[j];
        return Number.isInteger(x) && x >= 1 && x <= 23 ? x : 0;
      }),
    );
    return {
      schema: 1,
      allowed: Array.isArray(p.allowed)
        ? Sim.trees.map((t) => t.source).filter((i) => p.allowed.includes(i))
        : null,
      name: p.name.trim().slice(0, 40),
      c: Sim.config(p.c),
      wallet: Planner.budget(p.wallet),
      inventory: Object.fromEntries(
        Planner.stock(p.inventory).map((x) => [x.id, x.qty]),
      ),
      paths,
    };
  }
  function profiles(root, { c, change, read, save, esc }) {
    const stored = read("people", []),
      people = Array.isArray(stored)
        ? stored
            .flatMap((x) => {
              try {
                return [clean(x)];
              } catch {
                return [];
              }
            })
            .slice(0, 25)
        : [];
    const snapshot = (name, c) =>
      clean({
        schema: 1,
        name,
        c,
        inventory: read("inventory", {}),
        wallet: read("wallet", {}),
        paths: read("paths", []),
        allowed: read("allowed", null),
      });
    const header = `<h1>Профили магов</h1><p>Профиль хранит настройки боя, снаряжение, запас камней, пути учеников и бюджет на этом устройстве. После изменений сохраните новый снимок.</p>
 <div class="tokens"><a href="#hero">Вещи и стена</a><a href="#pupils">Ученики</a><a href="#scan">Со скриншота</a><a href="#inventory">Камни</a><a href="#advisor">Бюджет</a></div>`;
    const stat = (p) =>
      `${p.c.hm ? "ХМ" : "Этап"} ${p.c.stage} · атака ${fmt(p.c.attack)} · стена ${p.c.rampart} · ${fmt(p.wallet.coins)} монет`;
    root.innerHTML =
      header +
      `<div class="labgrid"><section class="sheet"><h2>Текущий маг</h2><p>${stat(snapshot("Маг", c))}</p><form id="person"><label>Название<input id="alias" maxlength="40" value="Маг ${people.length + 1}" required></label>
 <div class="fields">${field("Базовая атака", "powerBase", c.attack, 1, 100000)}${field("Крит, %", "critRate", c.crit, 0, 100)}${field("Уровень стены", "wallLvl", c.rampart, 1, 100)}${field("Броня", "defRate", c.guard, 0, 50)}</div>
 <details open><summary>Уровни магии · 23</summary><div class="fields">${Sim.trees.map((t) => `<label>${t.source > 15 ? "ХМ · " : ""}${t.ru}<input data-skill-level="${t.source}" type="number" required min="1" max="40" value="${level(c, t.source)}"></label>`).join("")}</div></details>
 <button class="btn" id="savePerson">Сохранить и применить</button></form></section>
 <div><section class="sheet"><h2>Мои профили · ${people.length}/25</h2><p id="notice" role="status"></p><div id="people"></div></section>
 <section class="sheet"><h2>Перенос между устройствами</h2><p>Скопируйте текст текущего профиля и сохраните у себя. Импорт добавляет копию, не меняя активного мага.</p><button id="exportPerson">Подготовить копию</button>
 <label>Код профиля<textarea rows="4" id="backup" maxlength="64000"></textarea></label><div class="switcher"><button id="copyPerson">Копировать</button><button id="importPerson">Импортировать</button></div><small id="transfer" role="status"></small></section></div></div>`;
    const q = (id) => root.querySelector("#" + id),
      notify = (s) => {
        q("notice").textContent = s;
        q("transfer").textContent = s;
      };
    function draw() {
      q("people").innerHTML =
        people
          .map(
            (
              p,
              i,
            ) => `<article class="entry"><h3>${esc(p.name)}</h3><p>${stat(p)}</p><small>${p.c.skills.map(title).join(" · ")}</small>
 <div class="switcher"><button data-restore="${i}">Загрузить</button><button data-backup="${i}">Код</button><button data-remove="${i}">Удалить</button></div></article>`,
          )
          .join("") || "Пока нет сохранений";
    }
    const encode = (p) => {
      q("backup").value = JSON.stringify(p);
      q("backup").select();
      notify("Код готов");
    };
    function insert(p) {
      if (people.length >= 25 || !save("people", [p, ...people])) {
        notify("Нет места. Сохраните копию и освободите место.");
        return false;
      }
      people.unshift(p);
      draw();
      return true;
    }
    const input = () =>
      snapshot(
        q("alias").value,
        Sim.config({
          ...c,
          attack: +q("powerBase").value,
          crit: +q("critRate").value,
          rampart: +q("wallLvl").value,
          guard: +q("defRate").value,
          levels: Object.fromEntries(
            [...root.querySelectorAll("[data-skill-level]")].map((e) => [
              e.dataset.skillLevel,
              +e.value,
            ]),
          ),
        }),
      );
    function apply(p) {
      const prev = snapshot("До загрузки", c);
      const keys = ["inventory", "wallet", "paths", "allowed"];
      if (
        !save("lastPerson", prev) ||
        !keys.every((k) => save(k, p[k])) ||
        !save("active", p.c)
      ) {
        for (const k of keys) save(k, prev[k]);
        notify("Не удалось сохранить профиль");
        return;
      }
      change(p.c);
      profiles(root, Lab.context());
      root.querySelector("#notice").textContent =
        "Загружен профиль «" + p.name + "»";
      root.querySelector("#alias").value = p.name;
    }
    q("person").onsubmit = (e) => {
      e.preventDefault();
      if (!q("alias").value.trim()) return notify("Введите название");
      const p = input();
      if (insert(p)) apply(p);
    };
    q("people").onclick = (e) => {
      const d = e.target.dataset;
      if (d.restore) apply(people[d.restore]);
      if (d.backup) encode(people[d.backup]);
      if (d.remove) {
        if (e.target.textContent === "Удалить") {
          e.target.textContent = "Точно удалить?";
          return;
        }
        const next = people.filter((_, i) => i !== +d.remove);
        if (save("people", next)) {
          people.splice(+d.remove, 1);
          draw();
        }
      }
    };
    if (read("lastPerson", null)) {
      const b = document.createElement("button");
      b.textContent = "Вернуть предыдущие настройки";
      b.onclick = () => apply(clean(read("lastPerson")));
      q("people").before(b);
    }
    q("exportPerson").onclick = () => {
      if (q("person").reportValidity() && q("alias").value.trim())
        encode(input());
    };
    q("importPerson").onclick = () => {
      try {
        if (insert(clean(JSON.parse(q("backup").value))))
          notify("Копия добавлена");
      } catch {
        notify("Проверьте формат и версию копии");
      }
    };
    q("copyPerson").onclick = async () => {
      q("backup").select();
      try {
        await navigator.clipboard.writeText(q("backup").value);
        notify("Скопировано");
      } catch {
        notify("Выделенный текст можно скопировать вручную");
      }
    };
    draw();
  }

  function spare(c, items) {
    const used = Planner.equipped(c.gear);
    return items.map((x) => ({
      ...x,
      free: Math.max(0, x.qty - (used[x.id] || 0)),
    }));
  }
  function gemLabel(g) {
    return g.gem
      ? GemBook.items[g.gem].name +
          " " +
          GemBook.value(GemBook.items[g.gem], g.rank) +
          " · " +
          Sim.ranks[g.rank]
      : "Пусто";
  }
  function jewels(root, { c, change, read, save, onStop }) {
    const items = Planner.stock(read("inventory", {})),
      pool = spare(c, items);
    const missing = Object.entries(Planner.equipped(c.gear)).some(
      ([id, n]) => !items.some((g) => g.id === +id && g.qty >= n),
    );
    root.innerHTML =
      heading(
        "Подбор самоцветов",
        "Сравните комплект и отдельные замены. Введите общее число камней, включая надетые.",
      ) +
      `<div class="tokens"><a href="#inventory">Изменить инвентарь</a><a href="#workshop">Проверить сочетания</a><a href="#lab">Условия боя</a></div>
 <div class="labgrid"><section class="sheet"><h2>${c.hm ? "ХМ" : "Обычный режим"} · ${c.trial ? Sim.traits(c.trial).name : "Все волны"}</h2><p>${c.skills.map(title).join(" · ")}</p>
 <div class="fields">${field("Этап", "gemStage", c.stage, 1, 100)}${field("Копий на объединение", "copies", 3, 2, 99)}</div>
 <p>Число копий задаёте вы. Игра может менять правила и результат объединения. Надетые и рекомендованные камни исключены из остатка.</p>
 <button class="btn" id="appraise" ${missing || !items.length ? "disabled" : ""}>Подобрать и сравнить</button> <button id="haltGems" hidden>Остановить</button>
 <p role="status" id="gemStatus">${missing ? "Добавьте надетые камни в инвентарь." : !items.length ? "Сначала добавьте камни." : "Поиск по 12 лучшим вариантам на шаге. Итог и отдельные замены проверяются на 10 одинаковых сценариях."}</p>
 <div id="gemBest"></div></section><section class="sheet"><h2>Проверка запаса</h2><div id="gemFree"></div></section></div><section class="sheet" id="singles" hidden></section>`;
    const q = (id) => root.querySelector("#" + id);
    let stopped = false;
    onStop(() => (stopped = true));
    const refresh = () => jewels(root, Lab.context());
    q("haltGems").onclick = () => {
      stopped = true;
      refresh();
    };
    q("copies").oninput = q("gemStage").oninput = () => {
      q("singles").hidden = true;
      q("gemBest").textContent = "";
      q("gemFree").textContent = "Пересчитайте для новых параметров.";
    };
    const list = (gear, keep = new Set()) => {
      const used = Planner.equipped(gear),
        worn = Planner.equipped(c.gear);
      q("gemFree").innerHTML =
        items
          .map((x) => {
            const free = Math.max(
              0,
              x.qty - Math.max(worn[x.id] || 0, used[x.id] || 0),
            );
            const note = keep.has(x.id)
              ? "Сохранить для замены"
              : !free
                ? "Оставить в комплекте"
                : free >= +q("copies").value && x.rank < 2
                  ? "Можно рассмотреть объединение · групп " +
                    Math.floor(free / +q("copies").value)
                  : "Сохранить в запасе";
            return `<article class="entry"><b>${gemLabel(x)}</b><p>Всего ${x.qty} · свободно ${free}</p><small>${note}</small></article>`;
          })
          .join("") || "Пусто";
    };
    list(c.gear);
    q("appraise").onclick = async () => {
      if (!q("gemStage").reportValidity() || !q("copies").reportValidity())
        return;
      const build = { ...c, stage: +q("gemStage").value },
        base = Planner.evaluate(build, 10);
      for (const id of ["gemStage", "copies", "appraise"])
        q(id).disabled = true;
      q("haltGems").hidden = false;
      const step = async (n) => {
        q("gemStatus").textContent = "Проверено · " + n;
        await tick();
        return !stopped && root.isConnected;
      };
      const result = await Planner.optimize(build, items, step);
      if (!result || stopped) return;
      const trials = [],
        keep = new Set();
      for (const x of pool.filter((x) => x.free)) {
        for (let i = 0; i < 6; i++) {
          if (
            !GemBook.available(x.gem, i, x.rank) ||
            (c.gear[i].gem === x.gem && c.gear[i].rank === x.rank)
          )
            continue;
          const gear = c.gear.map((g, j) =>
            j === i ? { level: g.level, gem: x.gem, rank: x.rank } : g,
          );
          const test = Planner.evaluate({ ...build, gear }, 10);
          if (Planner.compare(test, base) < 0) keep.add(x.id);
          trials.push({ ...test, i, note: Toolkit.diagnose(test.build)[i] });
          if (
            trials.length % 3 === 0 &&
            !(await step(result.trials + trials.length))
          )
            return;
        }
      }
      trials.sort(Planner.compare);
      const best = [
        base,
        ...result.results.map((x) => Planner.evaluate(x.build, 10)),
        ...trials,
      ].sort(Planner.compare)[0];
      const delta = (x) =>
        `Победы ${x.wins - base.wins > 0 ? "+" : ""}${x.wins - base.wins} из 10 · стена ${((x.wall - base.wall) * 100).toFixed(1)} п. п. · убийства ${(x.kills - base.kills).toFixed(1)}`;
      q("gemStatus").textContent = "Сейчас · " + Planner.score(base);
      const diff = best.build.gear
        .map((g, j) =>
          gemLabel(g) !== gemLabel(c.gear[j])
            ? `<p>${Sim.slots[j]} · ${gemLabel(c.gear[j])} → <b>${gemLabel(g)}</b></p>`
            : "",
        )
        .join("");
      q("gemBest").innerHTML =
        `<h3>${diff ? "Лучший из проверенных" : "Оставить текущий набор"}</h3><p>${Planner.score(best)}</p>${diff}<button data-apply-set="-1">Перенести в бой</button>`;
      list(best.build.gear, keep);
      q("singles").hidden = false;
      q("singles").innerHTML =
        `<h2>Одна замена · ${trials.length}</h2>` +
        trials
          .map(
            (x, j) =>
              `<article class="entry"><b>${Sim.slots[x.i]} · ${gemLabel(c.gear[x.i])} → ${gemLabel(x.build.gear[x.i])}</b><p>${delta(x)}</p><small>${x.note}</small><button data-apply-set="${j}">Применить замену</button></article>`,
          )
          .join("");
      for (const b of root.querySelectorAll("[data-apply-set]"))
        b.onclick = () => {
          change((trials[+b.dataset.applySet] || best).build);
          location.hash = "lab";
        };
      for (const id of ["gemStage", "copies", "appraise"])
        q(id).disabled = false;
      q("haltGems").hidden = true;
    };
  }

  // MODULES
  return { pages, clean, spare };
})();

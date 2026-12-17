// Snapshots include a complete simulation, resource balances and pupil paths.
// Imports are projected onto known fields before reaching either storage or HTML.
const Journey = (() => {
  const pages = {
    community: ["Сообщество", community],
    economy: ["Календарь", economy],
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
      daily: Planner.budget(p.daily),
      goals: Object.fromEntries(
        milestones(Sim.config(p.c))
          .filter(
            (m) =>
              Number.isInteger(p.goals?.[m.id]) &&
              p.goals[m.id] >= 0 &&
              p.goals[m.id] <= m.max,
          )
          .map((m) => [m.id, p.goals[m.id]]),
      ),
      ...(Array.isArray(p.mapStars)
        ? {
            mapStars: Array.from({ length: 200 }, (_, i) =>
              [1, 2, 3].includes(p.mapStars[i]) ? p.mapStars[i] : 0,
            ),
          }
        : {}),
      roster: Ultimate.roster(p.roster),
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
        daily: read("daily", {}),
        goals: read("goals", {}),
        mapStars: read("mapStars", []),
        roster: read("roster", []),
        allowed: read("allowed", null),
      });
    const header = `<h1>Профили магов</h1><p><a href="#vault">Защищённая копия и перенос</a> · Профиль хранит школу, календарь, настройки боя, снаряжение, запас камней, пути учеников и бюджет на этом устройстве. После изменений сохраните новый снимок.</p>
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
      const keys = [
        "inventory",
        "wallet",
        "paths",
        "allowed",
        "daily",
        "goals",
        "roster",
        ...(p.mapStars ? ["mapStars"] : []),
      ];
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
    q("person").insertAdjacentHTML("afterend",`<details id="profileQR"><summary>Поделиться профилем по QR</summary>
    <p>Код содержит параметры боя, уровни, вещи, двух учеников и доступные навыки. Имена, видео, школа и история остаются на устройстве.</p>
    <label><input id="includeAssets" type="checkbox"> Включить инвентарь, бюджет и дневной доход</label>
    <button id="makeProfile">Создать QR</button><div id="qrProfileOut"></div><label>Ссылка другого игрока<input id="profileLink" maxlength="2400"></label>
    <button id="previewProfile">Проверить ссылку</button><div id="inspectProfile"></div></details>`);
    q("includeAssets").onchange=()=>q("qrProfileOut").replaceChildren();
    q("makeProfile").onclick=()=>{
      if(!q("person").reportValidity())return;
      const out=q("qrProfileOut");
      try{
        const p=input();
        const code=profileCode(p,q("includeAssets").checked);
        const link=site+"#profiles/"+code;
        const qr=qrcode(0,"M");qr.addData(link);qr.make();
        out.innerHTML=qr.createSvgTag({cellSize:5,margin:20,scalable:true,title:"Профиль Doodle Lab"})+'<input readonly aria-label="Ссылка на профиль">';
        out.querySelector("input").value=link;
      }catch{out.textContent="Профиль слишком большой для QR. Отключите запасы или используйте код профиля."}
    };
    q("previewProfile").onclick=()=>{
      const out=q("inspectProfile");
      const data=decodeProfile(q("profileLink").value.trim().split("#profiles/").at(-1));
      if(!data){out.textContent="Ссылка не распознана.";return}
      out.innerHTML=`<p>${stat(data)} · ${data.c.skills.map(title).join(", ")}</p><p>Будет добавлена новая копия. Пустые запасы в копии не содержат данные этого устройства.</p><button>Добавить в мои профили</button>`;
      out.querySelector("button").onclick=()=>{if(insert(data))out.textContent="Профиль добавлен. Загрузите его из списка, чтобы применить."};
    };
    q("profileLink").oninput=()=>q("inspectProfile").replaceChildren();
    if(location.hash.startsWith("#profiles/")){
      q("profileQR").open=true;
      q("profileLink").value=location.hash.slice(10);
      q("previewProfile").click();
      q("profileQR").scrollIntoView();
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
            j === i ? { ...g, gem: x.gem, rank: x.rank } : g,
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

  function milestones(c) {
    return [
      ...Sim.trees.map(({ source: i, ru }) => ({
        id: "s" + i,
        name: (i > 15 ? "ХМ · " : "") + ru,
        from: level(c, i),
        max: i > 15 ? 30 : 40,
        cost: (n) => Planner.magicCost(i > 15, n, n + 1),
      })),
      ...c.gear.map((g, i) => ({
        id: "g" + i,
        name: Sim.slots[i],
        from: g.level,
        max: 200,
        cost: (n) => {
          const { coins, prints } = Planner.gearCost(n, n + 1);
          return { coins, ["bp" + i]: prints };
        },
      })),
      ...c.pupils.map((p, i) => ({
        id: "p" + i,
        name: "Ученик " + (i + 1),
        from: p.level,
        max: 19,
        cost: (n) => ({ books: catalog.costs.books[n] }),
      })),
      {
        id: "wall",
        name: "Стена",
        from: c.rampart,
        max: Planner.stones.length,
        cost: (n) => ({ stones: Planner.stones[n] }),
      },
    ];
  }
  // Pay each level once, retaining leftover resources for subsequent days.
  function agenda(c, targets, wallet, daily, days) {
    const steps = [],
      totals = Planner.budget({}),
      balance = Planner.budget(wallet),
      income = Planner.budget(daily),
      log = [];
    for (const m of milestones(c)) {
      const to = targets[m.id] ?? m.from;
      if (to === m.from) continue;
      if (!Number.isInteger(to) || to < m.from || to > m.max)
        throw Error(m.name);
      const queue = [];
      for (let n = m.from; n < to; n++) {
        const cost = m.cost(n);
        for (const [k, v] of Object.entries(cost)) totals[k] += v;
        queue.push({ name: m.name, id: m.id, n: n + 1, cost });
      }
      steps.push(queue);
    }
    for (let day = 0; day <= days; day++) {
      if (day) for (const k in balance) balance[k] += income[k];
      let bought;
      do {
        bought = false;
        for (const queue of steps) {
          const next = queue[0];
          if (
            !next ||
            Object.entries(next.cost).some(([k, n]) => balance[k] < n)
          )
            continue;
          for (const [k, n] of Object.entries(next.cost)) balance[k] -= n;
          log.push({ ...queue.shift(), day });
          bought = true;
        }
      } while (bought);
    }
    const deficit = Planner.budget({});
    const start = Planner.budget(wallet);
    for (const k in totals)
      deficit[k] = Math.max(0, totals[k] - start[k] - days * income[k]);
    return { totals, balance, deficit, log, pending: steps.flat().length };
  }
  function economy(root, { c, read, save, onStop }) {
    const q = (id) => root.querySelector("#" + id),
      units = Planner.units,
      wallet = Planner.budget(read("wallet")),
      daily = Planner.budget(read("daily")),
      prior = read("goals", {}),
      ms = milestones(c);
    const prices = (cost) =>
      Object.entries(cost)
        .filter(([, n]) => n)
        .map(([k, n]) => units[k] + " · " + fmt(n))
        .join(", ") || "0";
    const target = (m) =>
      field(
        m.name + " · " + m.from + " →",
        "goal" + m.id,
        Math.min(
          m.max,
          Math.max(
            m.from,
            Number.isInteger(prior?.[m.id]) ? prior[m.id] : m.from,
          ),
        ),
        m.from,
        m.max,
      );
    root.innerHTML =
      heading(
        "План развития",
        "Задайте цель и средний доход за день. Цены ресурсов взяты из таблиц справочника. Прогноз не расходует запасы.",
      ) +
      `<div class="tokens"><a href="#upgrade">Маг и ученики</a><a href="#equipment">Вещи и ХМ</a><a href="#growth">Стена</a><a href="#advisor">Применить один шаг</a></div>
 <div class="labgrid"><form class="sheet" id="calendar"><h2>Цели по уровням</h2>
 ${[
   ["Маг", 0, 15],
   ["Магия ХМ", 15, 23],
   ["Снаряжение", 23, 29],
   ["Ученики и стена", 29, 32],
 ]
   .map(
     ([name, a, b]) =>
       `<details><summary>${name}</summary><div class="fields">${ms
         .slice(a, b)
         .map((m) =>
           m.from >= m.max
             ? `<p>${m.name} · достигнут предел таблицы</p>`
             : target(m),
         )
         .join("")}</div></details>`,
   )
   .join("")}
 <h3>Остаток и доход</h3>${Object.entries(units)
   .map(
     ([k, v]) =>
       `<div class="fields">${field(v, "bank" + k, wallet[k])}${field("За день", "day" + k, daily[k])}</div>`,
   )
   .join("")}
 <label>Период<select id="period"><option value="7">Неделя · 7 дней</option><option value="30">Месяц · 30 дней</option></select></label>
 <button class="btn" id="project">Рассчитать и сохранить</button>
 <small>Баланс общий с советником. Доход и цели сохраняются на этом устройстве отдельно от снимков. Осколки учитываются общим запасом. Таблицы сообщества, версия игры неизвестна.</small>
 </form><div><section class="sheet"><h2>Календарь</h2><div id="schedule" role="status">Укажите желаемые уровни.</div></section>
 <section class="sheet"><h2>Отдача следующего уровня</h2><p>Десять парных боёв для каждого улучшения активного билда. Прирост показываем отдельно для каждого ресурса. Другие затраты всё равно понадобятся.</p>
 <label>На 1 000 единиц<select id="currency">${Object.entries(units)
   .map(([k, v]) => `<option value="${k}">${v}</option>`)
   .join("")}</select></label>
 <button id="roi">Оценить</button><div id="yields"></div></section></div></div>`;
    let rev = 0;
    onStop(() => rev++);
    const values = (prefix) =>
      Object.fromEntries(
        Object.keys(units).map((k) => [k, +q(prefix + k).value]),
      );
    q("calendar").oninput = () => {
      rev++;
      q("yields").textContent = "";
      q("schedule").textContent = "Обновите расчёт.";
    };
    q("calendar").onsubmit = (e) => {
      e.preventDefault();
      const targets = Object.fromEntries(
          ms
            .filter((m) => q("goal" + m.id))
            .map((m) => [m.id, +q("goal" + m.id).value]),
        ),
        cash = values("bank"),
        income = values("day");
      const result = agenda(c, targets, cash, income, +q("period").value);
      const saved =
        save("goals", targets) && save("daily", income) && save("wallet", cash);
      const days = [...new Set(result.log.map((v) => v.day))];
      q("schedule").innerHTML =
        `<h3>${result.log.length} шагов · осталось ${result.pending}</h3>
 <p>На все цели · ${prices(result.totals)}</p><p>Не хватает к концу срока · ${prices(result.deficit)}</p><p>Останется · ${prices(result.balance)}</p>
 <small>Сегодня используется остаток. С завтрашнего дня начисляется доход. За проход покупается один доступный уровень каждой цели в порядке списка. Проходы повторяются до исчерпания средств или целей.</small>
 ${days
   .map(
     (day) =>
       `<article class="entry"><h3>${day ? "День " + day : "Сегодня"}</h3>${result.log
         .filter((x) => x.day === day)
         .map(
           (x) =>
             `<p>${x.name} → ${x.n}<br><small>${prices(x.cost)}</small></p>`,
         )
         .join("")}</article>`,
   )
   .join("")}
 ${saved ? "" : "Не удалось записать настройки."}`;
    };
    q("currency").onchange = () => {
      rev++;
      q("yields").textContent = "";
    };
    q("roi").onclick = async () => {
      if (!q("calendar").reportValidity()) return;
      const token = ++rev,
        cur = q("currency").value,
        cash = values("bank"),
        offers = Planner.offers(c, cash),
        base = Planner.evaluate(c, 10),
        rank = [];
      if (c.rampart < Planner.stones.length)
        offers.push({
          name: "Стена → " + (c.rampart + 1),
          cost: { stones: Planner.stones[c.rampart] },
          build: { ...c, rampart: c.rampart + 1 },
        });
      for (const item of offers.filter((x) => x.cost[cur])) {
        q("yields").textContent = "Расчёт · " + item.name;
        await tick();
        if (token !== rev) return;
        const v = Planner.evaluate(item.build, 10),
          mult = 1000 / item.cost[cur];
        rank.push({
          ...item,
          dps: (v.dps - base.dps) * mult,
          wall: 100 * (v.wall - base.wall) * mult,
          wins: v.wins - base.wins,
        });
      }
      q("yields").innerHTML =
        rank
          .sort((a, b) => b.wall - a.wall || b.dps - a.dps)
          .map(
            (v) =>
              `<article class="entry"><b>${v.name}</b><p>${prices(v.cost)}</p><p>На 1 000 · стена ${v.wall.toFixed(2)} п. п. · DPS ${v.dps.toFixed(2)}</p><small>За весь шаг · изменение побед ${v.wins} из 10 · ${Object.entries(v.cost).every(([k, n]) => cash[k] >= n) ? "доступно" : "не хватает ресурсов"}</small></article>`,
          )
          .join("") || "Нет шагов для этого ресурса в текущем билде.";
    };
  }

  function profileCode(p,assets=false){
    const raw=[1,Planner.encode(p.c),p.allowed||null];
    if(assets)raw.push(p.inventory,p.wallet,p.daily);
    const code=btoa(JSON.stringify(raw)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
    if(code.length>2100)throw Error("QR");
    return code;
  }
  function decodeProfile(code){
    if(!/^[a-zA-Z0-9_-]{1,2100}$/.test(code))return null;
    try{
      const data=JSON.parse(atob(code.replaceAll("-","+").replaceAll("_","/")));
      if(!Array.isArray(data)||data[0]!==1||![3,6].includes(data.length))return null;
      const [,build,allowed,inventory,wallet,daily]=data;
      const c=Planner.decode(build);
      if(!c||Planner.encode(c)!==build)return null;
      const value=clean({schema:1,name:"Профиль по QR",c,allowed,inventory,wallet,daily});
      return profileCode(value,data.length===6)===code?value:null;
    }catch{return null}
  }
  const forum = "https://github.com/konovar68/doodle-lab-site/issues";
  const site = "https://konovar68.github.io/doodle-lab-site/";
  function draft(c, battle) {
    const code = Planner.encode(c);
    const label =
      (c.hm ? "ХМ" : "Этап") +
      " " +
      c.stage +
      " · " +
      c.skills.map(title).join(", ");
    const metric = battle
      ? {
          date: battle.date,
          version: battle.version,
          wall: battle.wall,
          kills: battle.kills,
          seconds: battle.seconds,
        }
      : null;
    const body = `${label}

${site}#hero/${code}

${
  metric
    ? `Итог из журнала · стена ${metric.wall}% · убито ${metric.kills} · ${metric.seconds} с
DL15-RESULT ${JSON.stringify(metric)}
`
    : ""
}
Добавьте описание и при желании приложите скриншот без личных данных. Сохраните ссылку на билд и строку результата.`;
    return {
      body,
      url:
        forum +
        "/new?title=" +
        encodeURIComponent("[DL15] " + label) +
        "&body=" +
        encodeURIComponent(body),
    };
  }
  function readPost(x) {
    if (
      !x ||
      !Number.isSafeInteger(x.number) ||
      x.number < 1 ||
      x.pull_request ||
      typeof x.body !== "string" ||
      !x.title?.startsWith?.("[DL15]")
    )
      return null;
    const lines = x.body.split(/\r?\n/);
    const prefix = site + "#hero/";
    const code = lines
      .find((l) => l.startsWith(prefix))
      ?.slice(prefix.length)
      .trim();
    if (!code || !/^[a-zA-Z0-9_-]+$/.test(code)) return null;
    const build = Planner.decode(code);
    if (!build || Planner.encode(build) !== code) return null;
    const href = forum + "/" + x.number;
    let observation = null;
    const raw = lines.find((l) => l.startsWith("DL15-RESULT "));
    if (raw) {
      try {
        const data = JSON.parse(raw.slice(12));
        if (
          typeof data.date !== "string" ||
          new Date(data.date).toISOString().slice(0, 10) !== data.date
        )
          return null;
        [observation] = Sim.records([{ ...data, c: build, source: href }]);
      } catch {
        return null;
      }
    }
    const int = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
    return {
      id: x.number,
      victory: lines.includes("DL60-WIN 1"),
      href,
      author: String(x.user?.login || "Игрок").slice(0, 50),
      build,
      code,
      observation,
      comments: int(x.comments),
      up: int(x.reactions?.["+1"]),
      down: int(x.reactions?.["-1"]),
      reviewed:
        Array.isArray(x.labels) &&
        x.labels.some((l) => l?.name === "dl-reviewed"),
    };
  }
  function ranked(posts, stage, mode, only) {
    return posts
      .filter(
        (x) =>
          (!stage || x.build.stage === stage) &&
          (mode === "" || +mode === +x.build.hm) &&
          (!only || x.observation),
      )
      .sort(
        (a, b) =>
          b.up - b.down - (a.up - a.down) ||
          b.comments - a.comments ||
          b.id - a.id,
      );
  }
  function borrowSkills(c, build) {
    if (!Array.isArray(build?.skills) || !build.skills.length ||
        build.skills.length > c.slots || (!c.hm && build.skills.some(k => k > 15))) return null;
    const test = Sim.config({ ...c, skills:build.skills });
    return test.skills.length === build.skills.length ? test : null;
  }
  function community(root, { c, read, save, esc, onStop }) {
    const offline = document.documentElement.hasAttribute("data-offline");
    const q = (id) => root.querySelector("#" + id);
    let records = [];
    try {
      records = Sim.records(read("records", []));
    } catch {}
    const list = read("builds", []);
    const all = [
      ["Текущий", c],
      ...(Array.isArray(list) ? list : [])
        .filter((v) => v?.c && typeof v.name === "string")
        .slice(0, 12)
        .map((v) => [v.name, Sim.config(v.c)]),
      ...records.map((v, i) => [
        "Бой " + (i + 1) + " · " + v.date + " · этап " + v.c.stage,
        v.c,
        v,
      ]),
    ];
    root.innerHTML =
      heading(
        "Сообщество Doodle Lab",
        "Билды и прохождения игроков. Рейтинг зависит от голосов сообщества. Прогнозы симулятора приводятся отдельно.",
      ) +
      `
 <div class="tokens"><a href="#favorites">Избранное</a><a href="#archive">Архив и профили авторов</a><a href="#library">Билды из источников</a><a href="#calibrate">Журнал боёв</a><a href="#updates">История изменений</a><a href="${forum}">Обсуждения GitHub ↗</a></div>
 <div class="labgrid"><section class="sheet"><h2>Поделиться</h2>
 <label>Билд или запись боя<select id="choosePost">${all.map(([name], i) => `<option value="${i}">${esc(name)}</option>`).join("")}</select></label>
 <div id="previewPost"></div>
 <p>Публикации видны всем. В ссылке есть уровни, экипировка, ученики, настройки боя и модели. В запись также входят дата, версия и итог. Название профиля, код источника и баланс не передаются.</p>
 <details><summary>Посмотреть текст</summary><textarea rows="7" readonly id="draftPost"></textarea></details>
 <a class="btn" rel="noreferrer" id="sendPost">Открыть черновик в GitHub ↗</a>
 <p>Проверьте текст, при желании прикрепите снимок игры и опубликуйте через свой аккаунт. Не прикладывайте код резервной копии. Для оценки используйте 👍 или 👎 у первой записи в обсуждении.</p>
 <a id="evidencePost" href="${forum}/new?title=${encodeURIComponent("Проверка данных по скриншоту")}&body=${encodeURIComponent("Навык или противник, этап и режим\n\nНаблюдаемое значение и порядок выбора\n\nВерсия и дата игры\n\nПриложите снимок без персональных данных.")}" rel="noreferrer">Предложить исправление со скриншотом ↗</a>
 </section><section class="sheet"><h2>Рейтинг билдов</h2>
 <div class="fields"><label>Этап<input type="number" id="rankStage" min="1" max="100" placeholder="Все"></label><label>Режим<select id="rankMode"><option value="">Все</option><option value="0">Обычный</option><option value="1">ХМ</option></select></label></div>
 <label>Автор GitHub<input id="filterAuthor" type="search" maxlength="50"></label><label class="inline"><input type="checkbox" id="realOnly">Только с результатом боя</label>
 <p>Сортировка по разности голосов, затем по числу комментариев. Учитываются загруженные открытые публикации. Проверяйте версию и доказательства по ссылке.</p>
 ${offline ? `<a href="${site}#community">Открыть свежий рейтинг в браузере ↗</a>` : `<button class="btn" id="loadBoard">Загрузить из GitHub</button><button id="older" hidden>Ещё</button>`}
 <p role="status" id="sync"></p><div id="board"></div></section></div>
 <section class="sheet"><h2>Прохождения из открытых источников</h2><p>Две записи с итогами. Полная экипировка неизвестна, они не участвуют в подборе коэффициента урона.</p>
 ${Sim.samples.map((v) => `<article class="entry"><h3>ХМ ${v.stage} · ${v.seconds} с</h3><p>${v.skills.map(title).join(" · ")}</p><a href="https://www.reddit.com/r/Doodle_Magic/comments/${v.post}/">Видео · ${v.date} ↗</a></article>`).join("")}
 <a href="#calibrate">Сравнить с моделью →</a></section>`;
    function preview() {
      const [, build, row] = all[+q("choosePost").value],
        d = draft(build, row);
      q("previewPost").innerHTML =
        `<h3>${build.hm ? "ХМ" : "Этап"} ${build.stage}</h3><p>${build.skills.map(title).join(" · ")}</p><a href="#hero/${Planner.encode(build)}">Проверить настройки</a>`;
      q("draftPost").value = d.body;
      q("sendPost").href = d.url;
    }
    q("choosePost").onchange = preview;
    preview();
    if (offline) return;
    let cursor = 1,
      posts = [],
      controller;
    onStop(() => controller?.abort());
    function display() {
      const board = q("board");
      if (!q("rankStage").checkValidity()) {
        board.textContent = "Этап от 1 до 100";
        return;
      }
      const visible = ranked(
        posts,
        +q("rankStage").value,
        q("rankMode").value,
        q("realOnly").checked,
      ).filter((x) =>
        x.author
          .toLowerCase()
          .includes(q("filterAuthor").value.trim().toLowerCase()),
      );
      board.innerHTML =
        visible
          .map((x, i) => {
            const b = x.build,
              v = x.observation,
              sim = v && Sim.observation(v);
            return `<article class="entry"><small>№${i + 1} · ${/^[a-zA-Z0-9-]+$/.test(x.author) ? `<a href="https://github.com/${x.author}" rel="noreferrer">${esc(x.author)}</a>` : esc(x.author)} · ${x.reviewed ? "Проверено редактором" : "Сообщение игрока"}</small>
 <h3>${b.hm ? "ХМ" : "Этап"} ${b.stage} · ${x.up - x.down} голосов</h3><p>${b.skills.map(title).join(" · ")}</p>
 ${
   v
     ? `<p>Игра · ${esc(v.version)} · ${esc(v.date)}<br>${v.wall}% стены · ${v.kills} убито · ${v.seconds} с</p>
 <p>Модель · ${sim.wall.toFixed(1)}% стены · ${sim.kills} убито · ${sim.seconds.toFixed(1)} с</p>
 <p>Разница · ${(sim.wall - v.wall).toFixed(1)} п. п. · ${sim.kills - v.kills} убито · ${(sim.seconds - v.seconds).toFixed(1)} с</p>
 <button data-journal="${x.id}">Добавить в журнал сверки</button><small role="status"></small>`
     : ""
 }
 <div class="tokens"><button data-try="${x.id}">Проверить с моими вещами</button><button data-keep="${x.id}">В избранное</button></div><div data-check="${x.id}" aria-live="polite"></div>
 <p><a href="#hero/${x.code}">Сравнить билд</a></p><a href="${x.href}" rel="noreferrer">Оценить и обсудить · ${x.comments} ↗</a></article>`;
          })
          .join("") ||
        "Пока нет публикаций с такими параметрами. Примеры прохождений есть ниже.";
    }
    for (const id of ["rankStage", "rankMode", "realOnly", "filterAuthor"])
      q(id).oninput = display;
    q("board").onclick = (e) => {
      const control = e.target.closest("[data-try],[data-keep]");
      if (control) {
        const post = posts.find(x => x.id === +(control.dataset.try || control.dataset.keep));
        if (!post) return;
        const out = root.querySelector('[data-check="' + post.id + '"]');
        if (control.dataset.keep) {
          const saved = read("favorites", []);
          const list = (Array.isArray(saved) ? saved : []).filter(v => v?.id !== post.id);
          if (list.length >= 20) {
            out.textContent = "Сохранено 20 сборок. Освободите место в избранном.";
            return;
          }
          out.innerHTML = save("favorites", [{id: post.id, author: post.author, code:post.code}, ...list])
            ? '<a href="#favorites">В избранном →</a>' : 'Не удалось сохранить';
          return;
        }
        const test = borrowSkills(c, post.build);
        if (!test) {
          out.textContent = "Набор не подходит по режиму или числу слотов.";
          return;
        }
        const a = Planner.evaluate(c, 8), b = Planner.evaluate(test, 8);
        out.innerHTML = "<p>Меняются только навыки. Сохраняются ваши уровни, этап и настройки.</p><p>Свои · " +
          Planner.score(a) + "</p><p>Из публикации · " + Planner.score(b) + "</p>";
        return;
      }
      const b = e.target.closest("[data-journal]");
      if (!b) return;
      const item = posts.find((x) => x.id === +b.dataset.journal);
      try {
        const next = Sim.records([
          ...Sim.records(read("records", [])),
          item.observation,
        ]);
        if (!save("records", next)) throw Error("Недостаточно места");
        b.nextElementSibling.textContent =
          "Запись добавлена. Проверьте источник перед калибровкой.";
        b.disabled = true;
      } catch (error) {
        b.nextElementSibling.textContent = error.message;
      }
    };
    async function sync(page) {
      const load = q("loadBoard"),
        more = q("older"),
        status = q("sync");
      load.disabled = more.disabled = true;
      controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 15000);
      status.textContent = "Загружаем открытые публикации…";
      try {
        const response = await fetch(
          "https://api.github.com/repos/konovar68/doodle-lab-site/issues?state=open&per_page=30&page=" +
            page,
          {
            signal: controller.signal,
            credentials: "omit",
            referrerPolicy: "no-referrer",
            cache: "no-store",
          },
        );
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!Array.isArray(data) || !root.isConnected) return;
        const indexed = new Map(
          (page === 1 ? [] : posts).map((p) => [p.id, p]),
        );
        for (const item of data) {
          const p = readPost(item);
          if (p) indexed.set(p.id, p);
        }
        posts = [...indexed.values()];
        cursor = page + 1;
        more.hidden = data.length < 30;
        status.textContent = "Загружено билдов · " + posts.length;
        display();
      } catch {
        status.textContent =
          "GitHub не ответил или временно ограничил запросы. Откройте обсуждения по ссылке выше.";
      } finally {
        clearTimeout(t);
        load.disabled = more.disabled = false;
      }
    }
    q("loadBoard").onclick = () => sync(1);
    q("older").onclick = () => sync(cursor);
  }
  // MODULES
  function results(text) {
    const found = {};
    const note = (k, v) => {
      found[k] = k in found && found[k] !== v ? null : v;
    };
    for (const line of text.slice(0, 6000).split(/\r?\n/)) {
      const t = line.trim().toLowerCase().replace(",", ".");
      const wall = t.match(
        /^(?:стена|здоровье стены|wall|rampart)(?: hp)?[ :]+(\d{1,3}(?:\.\d)?)\s*%$/,
      );
      const kills = t.match(
        /^(?:убито|убийства|kills|enemies killed)[ :]+(\d{1,6})$/,
      );
      const sec = t.match(
        /^(?:время|длительность|time|duration)[ :]+(\d{1,5}(?:\.\d)?)\s*(?:с|сек|s)?$/,
      );
      const mins = t.match(
        /^(?:время|длительность|time|duration)[ :]+(\d{1,3}):([0-5]\d)$/,
      );
      if (wall && +wall[1] <= 100) note("wall", +wall[1]);
      if (kills && +kills[1] <= 100000) note("kills", +kills[1]);
      const seconds = mins ? 60 * +mins[1] + +mins[2] : sec ? +sec[1] : 0;
      if (seconds > 0 && seconds <= 36000) note("seconds", seconds);
    }
    return Object.fromEntries(
      Object.entries(found).filter(([, v]) => v !== null),
    );
  }
  return {
    pages,
    clean,
    spare,
    agenda,
    milestones,
    borrowSkills,readPost,profileCode,decodeProfile,
    ranked,
    draft,
    results,
  };
})();

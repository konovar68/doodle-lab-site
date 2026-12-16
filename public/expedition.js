// Public evidence and local experiments are kept separate.
const Expedition = (() => {
  const pages = {},
    api = { pages };
  const tree = (i) => Sim.trees[i - 1],
    link = (id, label) =>
      `<a rel="noreferrer" href="https://www.reddit.com/r/Doodle_Magic/comments/${id}/">${label} ↗</a>`;
  const select = (label, id, opts, value) =>
    `<label>${label}<select id="${id}">${opts.map(([v, t]) => `<option value="${v}" ${v === value ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  const opts = (arr) => arr.map((t, i) => [i, t]),
    pause = () => new Promise((r) => setTimeout(r, 0)),
    mount = (root, title, desc, html) => {
      root.innerHTML = heading(title, desc) + html;
      return (id) => root.querySelector("#" + id);
    };

  // Video time (seconds), wave number, in-game clock, observed event.
  const videoRows = {
    15: [
      [5, 15, 352, "Скопление мелких и крупных целей"],
      [25, 16, 369, "Группа пауков"],
      [55, 17, 391, "Несколько рядов целей"],
      [75, 18, 408, "Смешанная группа"],
      [105, 19, 434, "Крупные цели и пауки"],
      [145, 20, 468, "В центре крупный бронированный противник"],
      [165, 20, 488, "Одиночная крупная цель"],
    ],
    19: [
      [5, 17, 396, "Плотная группа у входа"],
      [25, 18, 414, "Крупные розовые цели"],
      [45, 19, 432, "Плотная группа, видны пауки"],
      [85, 20, 468, "Финальная группа"],
      [95, 20, 478, "Крупные розовые цели"],
    ],
  };
  const sightings = () => [
    ...Creatures.sightings,
    [35, [12], "1b64rjh/comment/kteyrwi", "05.03.24"],
    [10, [7], "1fc4s67/comment/lm62161", "08.09.24", true],
    [15, [7], "1glrvni/comment/lvztfoz", "08.11.24", true],
  ];
  const plans = () => [
    ...Toolkit.examples,
    [
      35,
      false,
      [13, 2, 7],
      "1cyadl4/comment/l58kxne",
      "22.05.2024",
      "Игрок выделяет повторный пуск Урагана и малые вихри при первом попадании.",
    ],
    [
      10,
      true,
      [2, 13, 7, 8],
      "1glrvni/comment/lvztfoz",
      "08.11.2024",
      "Сначала несколько улучшений вспышки и Шаровая молния, затем Ураган.",
    ],
  ];
  function chapter(n, hm) {
    const found = sightings().filter((x) => x[0] === n && !!x[4] === hm),
      ids = [...new Set(found.flatMap((x) => x[1]))];
    return {
      found,
      ids,
      plans: plans().filter((x) => x[0] === n && x[1] === hm),
      sample: hm && Sim.samples.find((x) => x.stage === n),
      events: (hm && videoRows[n]) || [],
    };
  }
  api.chapter = chapter;
  pages.campaign = [
    "Этапы",
    (root, { c, change, read, save, esc }, stage, mode) => {
      const n =
          stage >= 1 && stage <= 100 && Number.isInteger(stage)
            ? stage
            : c.stage,
        hm = mode === 1 || (!Number.isInteger(mode) && c.hm);
      const a = chapter(n, hm),
        key = "chapter." + Number(hm) + "." + n,
        prior = read(key, {}),
        pass = a.sample;
      const facts = [
        ...new Set([
          ...sightings()
            .filter((v) => !!v[4] === hm)
            .map((x) => x[0]),
          ...plans()
            .filter((v) => v[1] === hm)
            .map((x) => x[0]),
        ]),
      ].sort((a, b) => a - b);
      const q = mount(
        root,
        "Энциклопедия этапов",
        "В справочнике отмечены отдельные встречи. Точное число врагов и версия игры могут быть неизвестны. Данные обычного режима и ХМ хранятся отдельно.",
        `<div class="sheet"><div class="fields">${select("Режим", "chapMode", opts(["Обычный", "ХМ"]), +hm)}${select(
          "Этап",
          "chapter",
          Array.from({ length: 100 }, (_, i) => [
            i + 1,
            i + 1 + (facts.includes(i + 1) ? " · есть данные" : ""),
          ]),
          n,
        )}</div>
  <div class="tokens">Есть данные ${facts.map((i) => `<a href="#campaign/${i}/${+hm}">${i}</a>`).join("")}</div></div>
  <div class="labgrid"><div><section class="sheet"><h2>${hm ? "ХМ" : "Этап"} ${n} · противники</h2>
  ${
    a.ids
      .map(
        (i) =>
          `<details open><summary>${Sim.traits(i).name}</summary><p>${Planner.trialInfo(i)}</p>${Sim.monsters[i - 1][5].map((k) => `<a href="#skill/${k}">${tree(k).ru}</a>`).join(" · ")}<p>${a.found
            .filter((v) => v[1].includes(i))
            .map((v) => link(v[2], v[3]))
            .join(
              " · ",
            )}</p><button data-foe-id="${i}">Испытать против этой цели</button></details>`,
      )
      .join("") || "Вид противников не установлен."
  }
  ${!hm && n === 41 ? `<p>Игрок описывает первого босса как огненного. Точный вид не установлен. ${link("1c4z4z1/comment/kzum1dx", "16.04.2024")}</p>` : ""}
  <h3>Волны</h3>${pass ? a.events.map(([at, w, time, txt]) => `<p><b>${w} · ${clock(time)}</b> ${txt} · <a href="https://v.redd.it/${pass.video}/DASH_720.mp4#t=${at}">Видео ${clock(at)}</a></p>`).join("") : "Записи этой волны пока нет."}
  <a href="#arena">Настроить учебные волны</a></section>
  <section class="sheet"><h2>Мои наблюдения</h2><form id="notes">
  <label>Состав волн, босс и источник<textarea maxlength="1200" rows="3" id="waveMemo">${esc(String(prior?.memo || ""))}</textarea></label>
  ${
    hm
      ? `<p>По сообщениям игроков, в ХМ ослабевают телепортация и мгновенное убийство. ${link("1derahv/comment/l8g46f3", "13.06.2024")} Точные ограничения этапа неизвестны. Укажите свои значения. При пустых полях действуют параметры вашей модели.</p><div class="fields">${[
          ["slots", "Слоты", 1, 5],
          ["limit", "Лимит карт", 0, 19],
          ["reduction", "Срез, %", 0, 85],
        ]
          .map(
            ([k, t, min, max]) =>
              `<label>${t}<input id="${k}" type="number" min="${min}" max="${max}" value="${Number.isInteger(prior?.[k]) ? prior[k] : ""}"></label>`,
          )
          .join("")}</div>`
      : ""
  }
  <button>Сохранить на устройстве</button><p role="status" id="stored"></p></form></section></div>
  <section class="sheet"><h2>Варианты прохождения</h2><p>Запуск сбрасывает свои волны и общий профиль врага. Настройки ХМ берутся из сохранённой заметки или из модели.</p>
  ${a.plans.map(([, , skills, url, date, note], i) => `<article class="entry"><small>${pass ? "Победа на видео · " + clock(pass.seconds) : "Рассказ игрока"} · ${link(url, date)}</small><h3>${skills.map((id) => tree(id).ru).join(" · ")}</h3><p>${note}</p><button data-play="${i}">Взять навыки и открыть бой</button></article>`).join("") || "Нет записанного прохождения."}
  <div class="tokens"><a href="#mission/${n}/${+hm}">Подобрать свой билд</a><a href="#community">Добавить результат</a></div><p id="chapNotice"></p></section></div>`,
      );
      q("chapMode").onchange = q("chapter").onchange = () =>
        (location.hash =
          "campaign/" + q("chapter").value + "/" + q("chapMode").value);
      q("notes").onsubmit = (e) => {
        e.preventDefault();
        const p = { memo: q("waveMemo").value };
        if (hm)
          for (const k of ["slots", "limit", "reduction"])
            if (q(k).value !== "") p[k] = +q(k).value;
        q("stored").textContent = save(key, p)
          ? "Сохранено"
          : "Ошибка сохранения";
      };
      function play(trial, skills) {
        const rules = read(key, {}),
          cfg = Sim.config({
            ...c,
            stage: n,
            hm,
            skills,
            trial,
            arena: null,
            target: -1,
            slots:
              rules?.slots ??
              (hm && c.hm ? c.slots : Math.max(4, skills.length)),
            limit: rules?.limit ?? (c.hm ? c.limit : 19),
            reduction: rules?.reduction ?? (c.hm ? c.reduction : 20),
          });
        if (
          cfg.skills.length !== skills.length ||
          skills.some((x) => !cfg.skills.includes(x))
        ) {
          q("chapNotice").textContent =
            "Билд не проходит ограничения. Проверьте режим и число слотов.";
          return;
        }
        change(cfg);
        location.hash = "lab";
      }
      root
        .querySelectorAll("[data-play]")
        .forEach(
          (b) => (b.onclick = () => play(0, a.plans[+b.dataset.play][2])),
        );
      root
        .querySelectorAll("[data-foe-id]")
        .forEach((b) => (b.onclick = () => play(+b.dataset.foeId, c.skills)));
    },
  ];
  const clock = (n) =>
    Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");

  const rarities = [
    "Обычный",
    "Улучшенный",
    "Редкий",
    "Эпический",
    ...Sim.ranks,
  ];
  function lower(id, tier) {
    if (tier === 2) {
      if (id === 48) return ["3 HP", "1o3ncnz/comment/nn74yrz", "05.11.2025"];
      if (id === 52)
        return ["Урон −60%, залп +1", "18usy19/comment/kfulb3y", "01.01.2024"];
      if (id === 5) return ["+27%", "1c1r3i1/comment/kz744q7", "12.04.2024"];
    }
    if (id === 1 && (tier === 2 || tier === 3))
      return [
        tier === 2 ? "Атака +30" : "Атака +50",
        "1b0tdiu/comment/ksa9q5i",
        "26.02.2024",
      ];
    const epic = {
      7: "+16%",
      11: "+16%",
      14: "+12%",
      24: "+40%",
      39: "Огненная сфера",
      42: "+20% в пределах 400",
      50: "9% HP",
      52: "Урон −30%, залп +1",
      85: "Поле на 1 с",
      91: "Есть",
    };
    if (tier === 3 && epic[id]) return [epic[id], "1awd2oc", "21.02.2024"];
    return null;
  }
  api.lower = lower;
  function gemSource(g, tier) {
    const r = lower(g.id, tier);
    if (r) return link(r[1], "Игрок · " + r[2]);
    return tier >= 4 && g.values[tier - 4] != null
      ? `<a href="${g.source}">Таблица · 29.02.2024 ↗</a>`
      : "";
  }
  api.gemSource = gemSource;
  pages.jeweltable = [
    "Таблица камней",
    (root, { read, save, esc }) => {
      const q = mount(
        root,
        "Самоцветы · 7 редкостей",
        "99 эффектов. Выберите ячейку, чтобы увидеть источник или записать значение. Прочерк означает отсутствие данных. Личные записи отмечены звёздочкой и не участвуют в расчёте.",
        `<div class="sheet"><div class="fields"><label>Эффект или номер<input id="filterGem" type="search"></label>${select("Редкость", "tierView", [[-1, "Все"], ...opts(rarities)], -1)}${select("Данные", "coverage", opts(["Все", "Известные", "Пропуски", "Мои записи"]), 0)}</div><p id="cellCount"></p>
  <div id="gemEditor"></div><div class="scroll"><table class="gemMatrix" id="gemMatrix"></table></div></div>`,
      );
      const note = (id, t) => "gemNote." + id + "." + (t < 4 ? t + 3 : t - 4);
      function paint() {
        const ts = rarities
          .map((_, t) => t)
          .filter(
            (t) => +q("tierView").value === -1 || t === +q("tierView").value,
          );
        let count = 0,
          known = 0;
        const body = GemBook.rows
          .map((g) => {
            if (
              !text(g.id + " " + g.name + " " + g.detail).includes(
                text(q("filterGem").value.trim()),
              )
            )
              return "";
            let matched = false;
            const cols = ts
              .map((t) => {
                const a =
                    t < 4
                      ? lower(g.id, t)?.[0]
                      : g.values[t - 4] != null
                        ? GemBook.value(g, t - 4)
                        : null,
                  personal = read(note(g.id, t), "");
                if (![true, !!a, !a, !!personal][+q("coverage").value])
                  return "<td></td>";
                matched = true;
                count++;
                known += +!!a;
                return `<td><button data-cell="${g.id}-${t}">${a || "—"}${personal ? " *" : ""}</button></td>`;
              })
              .join("");
            return matched
              ? `<tr><th scope="row"><a href="#gems/${g.id}">${g.id} · ${g.name}</a></th>${cols}</tr>`
              : "";
          })
          .join("");
        q("cellCount").textContent =
          `В выборке ${count} · со значениями ${known} · без значений ${count - known}`;
        q("gemMatrix").innerHTML =
          `<thead><tr><th>Эффект</th>${ts.map((t) => `<th>${rarities[t]}</th>`).join("")}</tr></thead><tbody>${body}</tbody>`;
      }
      q("gemMatrix").onclick = (e) => {
        const cell = e.target.closest("[data-cell]");
        if (!cell) return;
        const [id, t] = cell.dataset.cell.split("-").map(Number),
          g = GemBook.rows[id - 1],
          k = note(id, t);
        q("gemEditor").innerHTML =
          `<h3>${g.name} · ${rarities[t]}</h3><p>${g.detail}</p>${gemSource(g, t) || "Нет источника"}<label>Моя подсказка<input id="gemVal" maxlength="120" value="${esc(read(k, ""))}"></label><button id="submitVal">Сохранить</button>`;
        q("gemVal").focus();
        q("submitVal").onclick = () => {
          if (save(k, q("gemVal").value.trim())) {
            paint();
            q("gemEditor").textContent = "Запись сохранена.";
          }
        };
      };
      for (const k of ["filterGem", "tierView", "coverage"])
        q(k).oninput = paint;
      paint();
    },
  ];
  function worn(c) {
    return c.gear.flatMap((g, i) =>
      [g.gem ? g.gem * 3 + g.rank : 0, ...(g.more || [])].flatMap((id, n) =>
        id ? [{ i, n, id, gem: Math.floor(id / 3), rank: id % 3 }] : [],
      ),
    );
  }
  function socket(c, { i, n }, id) {
    const gear = c.gear.map((g, j) => {
      if (i !== j) return g;
      if (!n) return { ...g, gem: Math.floor(id / 3), rank: id % 3 };
      const more = [...g.more];
      more[n - 1] = id;
      return { ...g, more: more.filter(Boolean) };
    });
    return Sim.config({ ...c, gear });
  }
  api.socket = socket;
  api.worn = worn;
  pages.impact = [
    "Вклад камней",
    (root, { c, read, save, change, onStop, gemName }) => {
      const entries = worn(c),
        counts = Planner.equipped(c.gear),
        stock = Planner.stock(read("inventory", {})).filter(
          (x) => x.qty > (counts[x.id] || 0),
        ),
        warnings = Toolkit.diagnose(c, entries);
      const q = mount(
        root,
        "Что даёт каждый камень",
        "Снимаем один камень за раз и сравниваем по пяти одинаковым сценариям. Подбираем замену только из свободных камней в инвентаре. Повтор свойства может быть полезен.",
        `<div class="tokens"><a href="#sockets">Ячейки</a><a href="#inventory">Инвентарь</a><a href="#workshop">Комплекты</a></div>
  <div class="sheet"><h2>Надето · ${entries.length}</h2><p>Свободных вариантов · ${stock.length}</p>
  <p>Порядок оценки замены — победы, остаток стены, убийства и время. Изменение DPS измеряется относительно боя без этого камня. При нулевом DPS показываем абсолютную разницу.</p>
  <button id="auditKit" ${entries.length ? "" : "disabled"}>Рассчитать вклад</button> <button id="stopKit" hidden>Остановить</button><p role="status" id="kitProgress"></p></div><div id="detailsKit" class="labgrid"></div>`,
      );
      let stop = false;
      onStop(() => (stop = true));
      q("stopKit").onclick = () => (stop = true);
      const delta = (a, b) => (a - b > 0 ? "+" : "") + (a - b).toFixed(1);
      q("auditKit").onclick = async () => {
        stop = false;
        q("auditKit").disabled = true;
        q("stopKit").hidden = false;
        q("detailsKit").replaceChildren();
        const base = Planner.evaluate(c, 5);
        for (const [j, g] of entries.entries()) {
          if (stop) break;
          q("kitProgress").textContent = `Ячейка ${j + 1} из ${entries.length}`;
          const without = Planner.evaluate(socket(c, g, 0), 5);
          let best = base,
            choice;
          for (const x of stock) {
            if (!GemBook.available(x.gem, g.i, x.rank) || x.id === g.id)
              continue;
            await pause();
            if (stop) break;
            const alt = Planner.evaluate(socket(c, g, x.id), 5);
            if (Planner.compare(alt, best) < 0) {
              best = alt;
              choice = x;
            }
          }
          if (stop) break;
          const el = document.createElement("section");
          el.className = "sheet";
          el.innerHTML = `<small>${Sim.slots[g.i]} · ячейка ${g.n + 1} · ${Sim.ranks[g.rank]}</small><h2>${gemName(g.gem, g.rank)}</h2><p>${warnings[j]}</p>
      <p>DPS ${delta(base.dps, without.dps)} ${without.dps ? `(${delta((100 * base.dps) / without.dps, 100)}%)` : ""} · стена ${delta(base.wall * 100, without.wall * 100)} п. п. · контроль ${delta(base.control * 100, without.control * 100)} п. п.</p>
      ${base.dps === without.dps && !Planner.compare(base, without) && base.control === without.control ? "В этой серии эффект не замечен." : ""}`;
          if (choice) {
            const alt = Planner.evaluate(
                { ...best.build, seed: ((c.seed + 9) % 99999999) + 1 },
                12,
              ),
              baseline = Planner.evaluate({ ...c, seed: alt.build.seed }, 12);
            el.innerHTML += `<h3>Проверка замены · ${gemName(choice.gem, choice.rank)}</h3><p>${Planner.score(baseline)} → ${Planner.score(alt)}</p>`;
            if (Planner.compare(alt, baseline) < 0) {
              const b = document.createElement("button");
              b.textContent = "Заменить";
              b.onclick = () => {
                save("previousGear", c.gear);
                change({ gear: best.build.gear });
                route();
              };
              el.append(b);
            } else el.append("Преимущество не подтвердилось.");
          } else el.append("Лучшей свободной замены не найдено.");
          q("detailsKit").append(el);
          await pause();
        }
        q("auditKit").disabled = false;
        q("stopKit").hidden = true;
        if (stop) q("kitProgress").textContent = "Остановлено";
      };
    },
  ];

  function nextCards(c, path) {
    return path.length < c.limit ? Sim.available(c, path, true) : [];
  }
  function accepted(c, raw) {
    const valid = [];
    for (const id of Array.isArray(raw) ? raw : []) {
      if (!nextCards(c, valid).includes(id)) break;
      valid.push(id);
    }
    return valid;
  }
  function opportunities(c, path, id) {
    const current = nextCards(c, path),
      after = nextCards(c, [...path, id]);
    return {
      opens: after.filter((k) => !current.includes(k)),
      locks: current.filter((k) => k !== id && !after.includes(k)),
    };
  }
  Object.assign(api, { accepted, opportunities });
  const cardTitle = (id) =>
    tree(+id.split(".")[0]).ru + " · " + Sim.card(id).ru;
  async function forecast(c, path, ids, check) {
    const rows = [],
      now = Sim.available(c, path);
    for (const id of ids) {
      if (!nextCards(c, path).includes(id)) continue;
      const seq = [...path, id],
        { opens, locks } = opportunities(c, path, id);
      const row = { id, opens, locks };
      rows.push(row);
      if (!now.includes(id)) continue;
      const later = Sim.available(c, seq).filter((k) => opens.includes(k));
      const evaluate = (steps) =>
        Planner.evaluate(c, 6, { path: steps, fixed: true });
      row.direct = evaluate(seq);
      row.best = row.direct;
      for (const k of later) {
        if (!(await check())) return null;
        const result = evaluate([...seq, k]);
        if (Planner.compare(result, row.best) < 0) {
          row.best = result;
          row.next = k;
        }
      }
      if (!(await check())) return null;
    }
    return rows.sort((a, b) =>
      a.direct && b.direct
        ? Planner.compare(a.best, b.best) || Planner.compare(a.direct, b.direct)
        : Number(!!b.direct) - Number(!!a.direct),
    );
  }
  api.forecast = forecast;
  function reason(c, r) {
    const leaks = r.history
      .map((h, i) => ({
        wave: h.wave,
        loss: h.wallLoss - (r.history[i - 1]?.wallLoss || 0),
      }))
      .sort((a, b) => b.loss - a.loss);
    const tips = [];
    if (r.timeout)
      tips.push(
        "Враги остались через 150 секунд. Сравните урон по одиночной цели.",
      );
    if (r.events.immune)
      tips.push(
        `Иммунитет отменил ${r.events.immune} попаданий. Проверьте стихии в таблице сопротивлений.`,
      );
    if (r.events.denied)
      tips.push(
        `Контроль отклонён ${r.events.denied} раз. Проверьте устойчивость врагов и этаж Бездны.`,
      );
    if (r.events.misses)
      tips.push(
        `Промахов снарядами · ${r.events.misses}. Сравните с магией по площади.`,
      );
    if (r.escaped)
      tips.push(
        `Прорывы · ${r.escaped}. Проверьте остановку и замедление у стены.`,
      );
    if (r.events.ranged) tips.push("Дальние удары проходят ещё до прорыва.");
    return `${r.won ? "Победа" : "Поражение"}. ${leaks[0]?.loss ? `Наибольший урон стене · ${leaks[0].loss} HP на волне ${leaks[0].wave}.` : ""} ${tips.join(" ")}`;
  }
  api.reason = reason;
  pages.coach = [
    "Выбор карты",
    (root, { c, read, save, scanBox, onStop }) => {
      const path = accepted(c, read("picked", [])),
        pool = nextCards(c, path),
        formatted = pool.map((k) => [k, cardTitle(k)]);
      const q = mount(
        root,
        "Какую карту взять",
        "Укажите навыки и уровни в бою. Внесите уже взятые карты по порядку. Снимок обрабатывается на устройстве. После распознавания проверьте три варианта.",
        `<div class="tokens"><a href="#lab">Изменить бой</a><a href="#buildpath">Путь к цели</a><a href="#matrix">Сопротивления</a></div>
   <div class="labgrid"><section class="sheet"><h2>Этап ${c.stage} · ${c.hm ? "ХМ" : "Обычный"}</h2><p>${c.skills.map((i) => tree(i).ru + " " + (c.levels[i] ?? c.level)).join(" · ")}</p>
   <h3>Взято · ${path.length} / ${c.limit}</h3>
   <ol>${path.map((id) => `<li>${cardTitle(id)}</li>`).join("")}</ol>
   ${pool.length ? select("Добавить к взятым", "picked", formatted, pool[0]) + '<button id="takeCard">Добавить</button>' : "Нет доступных карт. Проверьте уровни и лимит."}
   <button id="undoCard" ${path.length ? "" : "disabled"}>Шаг назад</button><button id="clearCards">Сбросить</button>
   <p>${reason(c, Sim.run(c, { path, fixed: true }))}</p></section>
   <section class="sheet"><h2>Предложения в игре</h2>${scanBox()}<button id="detectThree">Распознать названия</button><p id="foundThree"></p>
   ${[0, 1, 2].map((i) => select("Карта " + (i + 1), "offer" + i, [["", "Нет карты"], ...formatted], "")).join("")}
   <button class="btn" id="rankCards">Сравнить</button>
   <small>Шесть одинаковых сценариев. Сравниваем карту отдельно и с лучшим новым продолжением, если оно выпадет. Эффекты считаем с начала боя без других случайных карт. Порядок оценки — победы, стена, убийства и время. В расчёт входят только описанные в модели эффекты.</small></section></div>
   <section id="choicesOut" aria-live="polite"></section>`,
      );
      const apply = (seq) => {
        if (save("picked", seq)) route();
      };
      if (q("takeCard"))
        q("takeCard").onclick = () => apply([...path, q("picked").value]);
      q("undoCard").onclick = () => apply(path.slice(0, -1));
      q("clearCards").onclick = () => apply([]);
      q("detectThree").onclick = () => {
        const found = Sim.matchCards(pool, q("scan").value);
        for (let i = 0; i < 3; i++) q("offer" + i).value = found[i] || "";
        q("foundThree").textContent =
          `Найдено · ${found.length}. Сверьте с экраном игры.`;
        q("choicesOut").replaceChildren();
      };
      let token = 0;
      onStop(() => token++);
      q("rankCards").onclick = async () => {
        const ids = [0, 1, 2].map((i) => q("offer" + i).value).filter(Boolean),
          out = q("choicesOut"),
          job = ++token;
        if (!ids.length || new Set(ids).size !== ids.length) {
          out.textContent = "Выберите от одной до трёх разных карт.";
          return;
        }
        out.textContent = "Идёт сравнение…";
        const rows = await forecast(c, path, ids, async () => {
          await pause();
          return job === token;
        });
        if (!rows || job !== token) return;
        const unknown = rows.some((x) => !x.direct);
        out.innerHTML =
          (unknown
            ? "<p>Для части карт нет расчёта. Рейтинг неполный.</p>"
            : "") +
          rows
            .map(
              (
                { id, direct, best, opens, locks, next },
                i,
              ) => `<article class="sheet"><small>${i === 0 && direct ? (unknown ? "Лидер среди рассчитанных" : "Лучший сценарий") : "Вариант"} · ${cardTitle(id)}</small><h2>${Sim.card(id).effect}</h2>
    <p>${direct ? Planner.score(direct) : "Эффект в модели пока не рассчитан."}</p>
    ${opens.length ? `<p>Откроет · ${opens.map(cardTitle).join(", ")}</p>` : ""}${locks.length ? `<p>Станут недоступны · ${locks.map(cardTitle).join(", ")}</p>` : ""}
    ${next ? `<p>Следом при выпадении · ${cardTitle(next)}<br>${Planner.score(best)}</p>` : ""}
    <button data-keep-card="${id}">Выбрать и продолжить</button></article>`,
            )
            .join("");
        out
          .querySelectorAll("button")
          .forEach(
            (b) => (b.onclick = () => apply([...path, b.dataset.keepCard])),
          );
      };
      for (let i = 0; i < 3; i++)
        q("offer" + i).onchange = () => {
          token++;
          q("choicesOut").replaceChildren();
        };
    },
  ];

  // MORE
  return api;
})();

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
  ${!hm && n === 26 ? `<p>Другой игрок назвал невосприимчивых к электричеству врагов слизнями. Вид требует проверки. ${link("187x0z4", "30.11.2023")}</p>` : ""}<h3>Волны</h3>${pass ? a.events.map(([at, w, time, txt]) => `<p><b>${w} · ${clock(time)}</b> ${txt} · <a href="https://v.redd.it/${pass.video}/DASH_720.mp4#t=${at}">Видео ${clock(at)}</a></p>`).join("") : !hm && n === 66 ? `Волна 15 · игрок сообщил о паучках. Число неизвестно. ${link("1dfxol8/comment/l929ukf", "17.06.2024")}` : "Записи этой волны пока нет."}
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
    if (tier === 3 && id === 84)
      return ["+3", "1bdv4sb/comment/kupilpc", "13.03.2024"];
    if (tier === 3 && id === 40)
      return [
        "+800 HP · защита неизвестна",
        "1azu4zv/comment/ks7hwcr",
        "26.02.2024",
      ];
    if (tier === 2) {
      if (id === 47) return ["+60%", "18wu7e3", "02.01.2024"];
      if (id === 31) return ["50%", "1aq2cq9/comment/kqdgxjg", "14.02.2024"];
      if (id === 48) return ["3 HP", "1o3ncnz/comment/nn74yrz", "05.11.2025"];
      if (id === 52)
        return ["Урон −60%, залп +1", "18usy19/comment/kfulb3y", "01.01.2024"];
      if (id === 5) return ["+27%", "1c1r3i1/comment/kz744q7", "12.04.2024"];
    }
    if (id === 1 && (tier === 2 || tier === 3))
      return [
        tier === 2 ? "Атака +30" : "Атака +40 / +50 · спорно",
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
    if (r)
      return (
        link(r[1], "Игрок · " + r[2]) +
        (g.id === 1 && tier === 3
          ? " · " +
            link("1as6npp/comment/kqqwiu1", "Другое наблюдение · 16.02.2024")
          : "")
      );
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
      q("scan").addEventListener("input", () => {
        q("detectThree").click();
      });
      let token = 0;
      for (const field of ["scan", "offer0", "offer1", "offer2"])
        q(field).addEventListener("input", () => {
          token++;
          q("choicesOut").replaceChildren();
        });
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

  function videoTrial(c, sample, scale) {
    let gap = 0,
      seconds = 0,
      wins = 0;
    const predicted = sample.skills.map(() => 0);
    for (let i = 0; i < 3; i++) {
      const v = Sim.benchmark(
        { ...c, seed: 1 + ((c.seed + i - 1) % 99999999), scale },
        sample,
      );
      wins += Number(v.result.won);
      seconds += v.result.tick / 30;
      v.predicted.forEach((f, j) => {
        predicted[j] += (f || 0) / 3;
        gap += Math.abs((f || 0) - v.observed[j]) / 6;
      });
    }
    const loss = gap + Math.abs(seconds - sample.seconds) / sample.seconds;
    return { loss, gap, seconds, wins, scale, predicted };
  }
  api.videoTrial = videoTrial;
  pages.physics = [
    "Механика",
    (root, { c, change, onStop }) => {
      const p = c.physics || {
        moving: true,
        phase: 0,
        combo: 0,
        resist: 0,
        element: 0,
      };
      const q = mount(
        root,
        "Механика боя и сверка по видео",
        "Экспериментальные параметры. По умолчанию новые эффекты отключены. Можно проверить гипотезу на своём билде, не меняя сохранённые настройки.",
        `<div class="labgrid">
   <section class="sheet"><h2>Параметры · ${c.physics ? "активны" : "отключены"}</h2><form id="physForm">
   <label class="inline"><input id="moving" type="checkbox" ${p.moving ? "checked" : ""}> Учитывать движение цели при попадании</label>
   <label class="inline"><input id="lead" type="checkbox" ${p.lead ? "checked" : ""}> Упреждение по скорости цели</label>
   <label>Интервал появления врагов, шагов по 0,1 с<input type="number" id="cadence" min="1" max="50" placeholder="Авто" value="${p.cadence || ""}"></label>
   <small>Для прямых траекторий рассчитываем первый контакт за шаг, учитывая смещение обоих объектов. Эксперимент включает пространственную симуляцию.</small>
   ${select("Фаза босса при 50% HP", "phase", opts(["Нет", "Щит на 2 удара", "Снятие контроля и скорость ×1,5", "Вызов помощника"]), p.phase)}
   ${select("Стихия", "element", opts(["Все", "Магия", "Электричество", "Огонь", "Лёд", "Ветер", "Физический урон"]), p.element)}
   <label>Добавить сопротивление, п. п.<input id="resist" type="number" min="0" max="100" required value="${p.resist}"></label>
   <label>Бонус сочетания, %<input id="combo" type="number" min="0" max="100" required value="${p.combo}"></label>
   <small>Бонус к прямому урону огнём по замороженной цели или льдом по горящей. Ограничения на статусы сохраняются.</small>
   <button id="weighPhases">Проверить</button> <button class="btn" id="acceptPhases">Применить к бою</button></form>
   <button id="clearPhases">Отключить новые правила</button><div id="phaseStats"></div></section>
   <section class="sheet"><h2>Две победы на видео</h2>
   <p>Подбор множителя урона на ХМ 15. ХМ 19 отложен для независимой проверки. Сравниваем длительность и распределение урона по навыкам. Точная экипировка и версия игры неизвестны.</p>
   <p>Используем активные настройки мага и 20 стандартных волн, по три сценария для каждого множителя. В подбор идут только серии из трёх побед. Настройки не меняются.</p>
   ${Sim.samples.map((s) => `<p><a href="#campaign/${s.stage}/1">ХМ ${s.stage} · ${clock(s.seconds)}</a> · ${link(s.post, s.date)}</p>`).join("")}
   <button id="videoFit">Сверить активный билд</button><div id="videoScores" role="status"></div>
   <a href="#validation">Проверить на своих записях</a></section></div>`,
      );
      q("physForm").onsubmit = (e) => {
        e.preventDefault();
        const cfg = Sim.config({
          ...c,
          spatial: true,
          physics: {
            moving: q("moving").checked,
            lead: q("lead").checked,
            cadence: +q("cadence").value,
            ...Object.fromEntries(
              ["phase", "element", "resist", "combo"].map((k) => [
                k,
                +q(k).value,
              ]),
            ),
          },
        });
        if (e.submitter === q("acceptPhases")) {
          change(cfg);
          location.hash = "lab";
          return;
        }
        const r = Sim.run(cfg);
        q("phaseStats").innerHTML =
          `<p>Стандартные траектории · ${Planner.score(Planner.evaluate({ ...cfg, physics: null }, 6))}</p><p>Эксперимент · ${Planner.score(Planner.evaluate(cfg, 6))}</p><p>В первом бою активаций фазы · ${r.events.phases}, попаданий с бонусом · ${r.events.comboHits}, снято сопротивлением до ограничения по HP · ${r.events.resisted}.</p>`;
      };
      q("clearPhases").onclick = () => {
        change({ physics: null });
        route();
      };
      let live = true;
      onStop(() => (live = false));
      q("videoFit").onclick = async () => {
        const out = q("videoScores"),
          [train, hold] = Sim.samples;
        q("videoFit").disabled = true;
        const runs = [];
        for (const scale of new Set([
          c.scale,
          100,
          60,
          70,
          80,
          90,
          110,
          120,
          130,
          140,
          160,
          180,
          200,
        ])) {
          out.textContent = "Проверка · " + scale + "%";
          await pause();
          if (!live) return;
          runs.push(videoTrial(c, train, scale));
        }
        const best = runs
          .filter((x) => x.wins === 3)
          .sort((a, b) => a.loss - b.loss)[0];
        const row = (r) =>
          `<p>${r.scale}% · побед ${r.wins}/3 · ${r.seconds.toFixed(1)} с · расхождение долей ${(100 * r.gap).toFixed(1)} п. п.</p>`;
        const stats = (s, r) =>
          s.skills
            .map(
              (k, i) =>
                `<div class="stat">${tree(k).ru}<b>${((100 * s.damage[i]) / s.damage.reduce((a, b) => a + b, 0)).toFixed(1)} → ${(r.predicted[i] * 100).toFixed(1)}%</b></div>`,
            )
            .join("");
        const control = videoTrial(c, hold, c.scale),
          test = best && videoTrial(c, hold, best.scale);
        out.innerHTML = `<h3>ХМ 15 · ${train.seconds} с</h3>${row(runs[0])}${best && best !== runs[0] ? row(best) : ""}Видео → модель${stats(train, best || runs[0])}<h3>ХМ 19 · ${hold.seconds} с</h3>${row(control)}${best && best !== runs[0] ? row(test) : ""}Видео → модель${stats(hold, test || control)}<p>${!best ? "Нет трёх побед на ХМ 15. Калибровка не выполнена." : test.wins === 3 && control.wins === 3 && test.loss < control.loss ? "На контрольной записи отклонение уменьшилось. Повторите проверку на своих боях." : "Надёжного улучшения на контрольной записи нет."}</p><small>Отклонение равно сумме относительной ошибки времени и половины суммы абсолютных разностей долей. Поражения могут сократить время.</small>`;
        q("videoFit").disabled = false;
      };
    },
  ];

  const issues = "https://github.com/konovar68/doodle-lab-site/issues";
  function votePost(x) {
    const found =
      typeof x?.title === "string" &&
      x.title.match(/^\[DL25\] (\d{1,2})\.(\d{1,2}) · (.{1,140})$/u);
    if (
      !found ||
      x.pull_request ||
      !Number.isSafeInteger(x.number) ||
      x.number < 1 ||
      !tree(+found[1])?.nodes[+found[2] - 1]
    )
      return null;
    const count = (k) =>
      Number.isSafeInteger(x.reactions?.[k]) && x.reactions[k] > 0
        ? x.reactions[k]
        : 0;
    return {
      key: found[1] + "." + found[2],
      claim: found[3],
      number: x.number,
      up: count("+1"),
      down: count("-1"),
      reviewed:
        Array.isArray(x.labels) &&
        x.labels.some((l) => l?.name === "dl-reviewed"),
    };
  }
  api.votePost = votePost;
  function authors(posts) {
    const groups = new Map();
    for (const p of posts) {
      const who = p.author.toLowerCase();
      if (!groups.has(who))
        groups.set(who, { author: p.author, posts: [], score: 0, reviewed: 0 });
      const group = groups.get(who);
      group.posts.push(p);
      group.score += p.up - p.down;
      if (p.reviewed && p.observation) group.reviewed++;
    }
    return [...groups.values()].sort(
      (a, b) => b.reviewed - a.reviewed || b.score - a.score,
    );
  }
  api.authors = authors;
  // Card edits in public catalog snapshots. Field indices describe guide changes, not game patches.
  const edits = {
    1.1: [["ac6a0dc", 1, 2]],
    1.2: [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 2],
    ],
    1.3: [["ac6a0dc", 1, 2]],
    1.5: [["ac6a0dc", 1, 2]],
    1.6: [
      ["ac6a0dc", 1, 2],
      ["44820da", 1, 2],
    ],
    2.1: [["ac6a0dc", 1, 2]],
    2.2: [["ac6a0dc", 1, 2]],
    2.3: [["ac6a0dc", 1, 2]],
    2.5: [["ac6a0dc", 1, 2]],
    2.6: [["ac6a0dc", 1, 2]],
    2.7: [["ac6a0dc", 1, 2]],
    2.8: [["ac6a0dc", 1, 2]],
    2.13: [["ac6a0dc", 1, 2]],
    3.1: [["ac6a0dc", 1, 2]],
    3.2: [["ac6a0dc", 1, 2]],
    3.4: [["ac6a0dc", 1, 2]],
    3.5: [["ac6a0dc", 1, 2]],
    3.8: [["ac6a0dc", 1, 2]],
    3.9: [["ac6a0dc", 1, 2]],
    "3.10": [["ac6a0dc", 1, 2]],
    3.11: [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 1, 2],
    ],
    3.13: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 2],
      ["caa60fa", 2],
    ],
    3.14: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 2],
      ["caa60fa", 2],
    ],
    3.15: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 2],
      ["caa60fa", 2],
    ],
    3.16: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 2],
      ["caa60fa", 2],
    ],
    4.1: [["ac6a0dc", 1, 2]],
    4.2: [["ac6a0dc", 1, 2]],
    4.3: [["ac6a0dc", 1, 2]],
    4.6: [["ac6a0dc", 1, 2]],
    4.7: [["ac6a0dc", 1, 2]],
    4.8: [["ac6a0dc", 1, 2]],
    5.2: [["ac6a0dc", 1, 2]],
    5.4: [["ac6a0dc", 1, 2]],
    5.5: [["ac6a0dc", 1, 2]],
    5.9: [["ac6a0dc", 1, 2]],
    "5.10": [["ac6a0dc", 1, 2]],
    5.11: [["ac6a0dc", 1, 2]],
    5.13: [["ac6a0dc", 1, 2]],
    6.1: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 2],
      ["caa60fa", 2],
    ],
    6.2: [["ac6a0dc", 1, 2]],
    6.3: [["ac6a0dc", 1, 2]],
    6.6: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 1, 2],
    ],
    6.7: [
      ["ac6a0dc", 1, 2],
      ["f2faa69", 1, 2],
    ],
    6.8: [["ac6a0dc", 1, 2]],
    "6.10": [["ac6a0dc", 1, 2]],
    7.1: [["ac6a0dc", 1, 2]],
    7.2: [["ac6a0dc", 1, 2]],
    7.4: [["ac6a0dc", 1, 2]],
    7.5: [["ac6a0dc", 1, 2]],
    7.6: [["ac6a0dc", 1, 2]],
    7.7: [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 1, 2],
    ],
    7.8: [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 1, 2],
      ["3ad7b07", 2],
    ],
    8.1: [["ac6a0dc", 1, 2]],
    8.2: [["ac6a0dc", 1, 2]],
    8.4: [
      ["ac6a0dc", 1, 2],
      ["44820da", 1, 2],
    ],
    "8.10": [["ac6a0dc", 1, 2]],
    8.11: [["ac6a0dc", 1, 2]],
    8.12: [["ac6a0dc", 1, 2]],
    9.5: [["ac6a0dc", 1, 2]],
    9.7: [["ac6a0dc", 1, 2]],
    9.9: [["ac6a0dc", 1, 2]],
    9.11: [["ac6a0dc", 1, 2]],
    9.15: [["ac6a0dc", 1, 2]],
    9.17: [["ac6a0dc", 1, 2]],
    9.18: [["ac6a0dc", 1, 2]],
    9.19: [["ac6a0dc", 1, 2]],
    "9.20": [["ac6a0dc", 1, 2]],
    9.21: [["ac6a0dc", 1, 2]],
    10.1: [
      ["ac6a0dc", 1, 2],
      ["87cef80", 1, 3],
    ],
    10.2: [["ac6a0dc", 1, 2]],
    10.3: [["ac6a0dc", 1, 2]],
    10.4: [["ac6a0dc", 1, 2]],
    10.7: [
      ["ac6a0dc", 1, 2],
      ["da92bb8", 2],
    ],
    10.8: [
      ["ac6a0dc", 1, 2],
      ["87cef80", 1, 3],
    ],
    10.9: [
      ["ac6a0dc", 1, 2],
      ["87cef80", 1, 2],
    ],
    "10.10": [
      ["ac6a0dc", 1, 2],
      ["87cef80", 0, 1, 2],
    ],
    10.11: [["ac6a0dc", 1, 2]],
    10.12: [["ac6a0dc", 1, 2]],
    10.13: [["ac6a0dc", 1, 2]],
    11.1: [["ac6a0dc", 1, 2]],
    11.2: [["ac6a0dc", 1, 2]],
    11.3: [["ac6a0dc", 1, 2]],
    11.4: [["ac6a0dc", 1, 2]],
    11.8: [["ac6a0dc", 1, 2]],
    12.6: [
      ["ac6a0dc", 1, 2],
      ["da92bb8", 1, 2],
    ],
    13.1: [["ac6a0dc", 1, 2]],
    13.2: [["ac6a0dc", 1, 2]],
    13.3: [["ac6a0dc", 1, 2]],
    13.4: [["ac6a0dc", 1, 2]],
    13.5: [["ac6a0dc", 1, 2]],
    13.8: [["ac6a0dc", 1, 2]],
    13.9: [["ac6a0dc", 1, 2]],
    14.1: [["ac6a0dc", 1, 2]],
    14.2: [["ac6a0dc", 1, 2]],
    14.3: [["ac6a0dc", 1, 2]],
    14.4: [["ac6a0dc", 1, 2]],
    14.5: [
      ["ac6a0dc", 1, 2],
      ["da92bb8", 2],
    ],
    14.6: [["ac6a0dc", 1, 2]],
    14.7: [
      ["ac6a0dc", 1, 2],
      ["da92bb8", 2],
    ],
    "14.10": [["ac6a0dc", 1, 2]],
    15.1: [["ac6a0dc", 1, 2]],
    15.2: [["ac6a0dc", 1, 2]],
    15.7: [["ac6a0dc", 1, 2]],
    "15.10": [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 1, 2],
    ],
    15.11: [
      ["ac6a0dc", 1, 2],
      ["caa60fa", 1, 2],
    ],
    15.12: [["ac6a0dc", 1, 2]],
    1.4: [["44820da", 1, 2]],
    1.7: [["44820da", 1, 2]],
    2.9: [["44820da", 1, 2]],
    "2.10": [["44820da", 1, 2]],
    2.11: [["44820da", 1, 2]],
    3.3: [["44820da", 1, 2]],
    6.5: [["44820da", 1, 2]],
    8.9: [["44820da", 1, 2]],
    11.7: [
      ["44820da", 1, 2],
      ["da92bb8", 1, 2],
    ],
    "13.10": [["44820da", 1, 2]],
    13.11: [
      ["44820da", 1, 2],
      ["da92bb8", 1, 2],
    ],
    14.8: [["44820da", 1, 2]],
    14.12: [
      ["44820da", 1, 2],
      ["da92bb8", 1, 2],
    ],
    "1.10": [["da92bb8", 1, 2]],
    2.4: [["da92bb8", 1, 2]],
    4.9: [["da92bb8", 1, 2]],
    5.6: [
      ["da92bb8", 1, 2],
      ["3ad7b07", 2],
    ],
    5.7: [["da92bb8", 1, 2]],
    5.12: [["da92bb8", 1, 2]],
    6.11: [["da92bb8", 1, 2]],
    9.4: [["da92bb8", 1, 2]],
    9.16: [["da92bb8", 1, 2]],
    9.23: [["da92bb8", 1, 2]],
    11.6: [["da92bb8", 1, 2]],
    11.11: [["da92bb8", 1, 2]],
    12.13: [
      ["da92bb8", 1, 2],
      ["3ad7b07", 2],
    ],
    13.6: [["da92bb8", 1, 2]],
    15.8: [["da92bb8", 1, 2]],
    16.1: [["da92bb8", 2]],
    16.3: [["da92bb8", 2]],
    16.5: [["da92bb8", 1, 2, 3]],
    16.6: [["da92bb8", 2]],
    16.7: [["da92bb8", 2]],
    16.8: [["da92bb8", 2]],
    16.9: [["da92bb8", 2]],
    17.2: [["da92bb8", 2, 3]],
    18.2: [["da92bb8", 2, 3]],
    19.11: [
      ["96efbb7", 1, 3],
      ["f2faa69", 2],
    ],
    10.5: [["87cef80", 1, 2]],
    10.6: [["87cef80", 1, 2, 3]],
    1.8: [["caa60fa", 1, 2]],
    3.12: [["caa60fa", 1, 2]],
    7.9: [["caa60fa", 1, 2]],
    11.5: [["caa60fa", 1, 2]],
    "11.10": [
      ["caa60fa", 1, 2],
      ["3ad7b07", 1, 2],
    ],
    15.9: [["caa60fa", 1, 2]],
    15.13: [["caa60fa", 1, 2]],
    17.8: [["caa60fa", 1, 2]],
    17.13: [["caa60fa", 1, 2, 3]],
    15.5: [["3ad7b07", 1, 2]],
  };
  function changeLog(key) {
    const fields = [
      "Название",
      "Описание эффекта",
      "Источники и статус",
      "Условия выбора",
    ];
    const rows = edits[key];
    if (!rows) return "";
    return `<details><summary>Изменения в справочнике · ${rows.length}</summary>${rows.map(([hash, ...ids]) => `<p><a href="https://github.com/konovar68/doodle-lab-site/commit/${hash}"><code>${hash}</code></a> · ${ids.map((i) => fields[i]).join(" · ")}</p>`).join("")}</details>`;
  }
  pages.archive = [
    "Архив",
    (root, { esc, onStop }, skill, node) => {
      const selected = tree(skill) || tree(10),
        offline = document.documentElement.hasAttribute("data-offline");
      const q = mount(
        root,
        "Прохождения и проверка данных",
        "Две победы со ссылками на видео. Публикации игроков загружаются отдельно с GitHub. Рейтинг и голоса не подтверждают точность характеристик.",
        `<div class="tokens"><a href="#community">Опубликовать билд</a><a href="#audit">Проверить спорные карты</a><a href="#updates">История проекта</a></div>
  <div class="labgrid"><section class="sheet"><h2>Победы на видео</h2>${Sim.samples.map((s) => `<details><summary>ХМ ${s.stage} · ${clock(s.seconds)} · ${s.date}</summary><p>${s.skills.map((i) => tree(i).ru).join(" · ")}</p><a href="#campaign/${s.stage}/1">Волны и билд</a> · ${link(s.post, "Источник")}</details>`).join("")}
  <h2>Профили авторов</h2><p>Профиль собирается из открытых билдов игрока. Для публикации откройте черновик в разделе сообщества. Вручную проверьте его перед отправкой.</p>
  ${offline ? '<a href="https://konovar68.github.io/doodle-lab-site/#archive">Открыть онлайн</a>' : '<button id="loadArchive">Загрузить с GitHub</button> <button id="nextArchive" hidden>Ещё</button>'}
  <p role="status" id="archiveStatus"></p>
  <div class="fields">${select(
    "Режим",
    "archiveMode",
    [
      ["", "Все"],
      ["0", "Обычный"],
      ["1", "ХМ"],
    ],
    "",
  )}<label>Этап<input type="number" min="1" max="100" id="archiveStage" placeholder="Все"></label></div>
  <label>Автор<input type="search" maxlength="40" id="archiveAuthor"></label>
  ${select("Рейтинг", "orderBoard", opts(["По голосам", "По остатку HP · проверенные", "По скорости · проверенные"]), 0)}
  <label class="inline"><input type="checkbox" id="approved"> Только результаты с проверкой редактора</label>
  <label class="inline"><input type="checkbox" id="winsOnly"> Только победы, отмеченные игроками</label>
  <div id="winGallery"></div><div id="authorRows"></div><h2>Рейтинг билдов</h2><div id="topRows"></div></section>
  <section class="sheet"><h2>История механик</h2><p>Выберите карту для сверки. Даты относятся к сообщениям и проверкам справочника. Дату изменения в игре можно установить только по версии и источнику.</p>
  ${select(
    "Навык",
    "subject",
    Sim.trees.map((t) => [t.source, t.ru]),
    selected.source,
  )}
  <div id="chooseFact"></div><div id="factTrail"></div>
  <h3>Оценить сведения</h3><p>В обсуждении GitHub отметьте 👍, если эффект совпал с вашей игрой, или 👎, если есть расхождение. Добавьте версию игры и снимок в комментарий. Только метка dl-reviewed означает проверку редактора.</p>
  <div id="claims"></div>
  <label>Что вы наблюдали<input id="claim" maxlength="140"></label>
  <label>Версия игры<input id="patch" maxlength="40"></label>
  <button id="draftClaim">Составить черновик</button><div id="claimLink"></div></section></div>`,
      );
      const items = new Map(),
        posts = () => [...items.values()].map(Journey.readPost).filter(Boolean);
      function board() {
        const stage = q("archiveStage");
        if (!stage.checkValidity()) return;
        let ranks = Journey.ranked(
          posts(),
          +stage.value,
          q("archiveMode").value,
          false,
        ).filter(p=>(!q("winsOnly").checked||p.victory)).filter(
          (p) =>
            (!q("approved").checked || p.reviewed) &&
            p.author
              .toLowerCase()
              .includes(q("archiveAuthor").value.toLowerCase().trim()),
        );
        if (+q("orderBoard").value)
          ranks = ranks
            .filter((p) => p.reviewed && p.observation?.wall > 0)
            .sort((a, b) =>
              +q("orderBoard").value === 1
                ? b.observation.wall - a.observation.wall
                : a.observation.seconds - b.observation.seconds,
            );
        const videos=Sim.samples.filter(s=>(!+stage.value||+stage.value===s.stage)&&q("archiveMode").value!=="0"&&!q("archiveAuthor").value.trim()&&!q("approved").checked);
        q("winGallery").innerHTML=`<h3>Победы · видео ${videos.length} · отчёты ${ranks.filter(x=>x.victory).length}</h3>${videos.map(s=>`<p><a href="#campaign/${s.stage}/1">ХМ ${s.stage} · ${clock(s.seconds)}</a> · ${s.skills.map(i=>tree(i).ru).join(", ")} · <a href="https://www.reddit.com/r/Doodle_Magic/comments/${s.post}/" rel="noreferrer">Источник</a></p>`).join("")}`;
        q("authorRows").innerHTML = authors(ranks)
          .map(
            (g) =>
              `<details><summary><span translate="no">${esc(g.author)}</span> · ${g.posts.length} билдов</summary><p>Проверено результатов · ${g.reviewed} · баланс голосов ${g.score}</p>${g.posts.map((x) => `<p><a href="#hero/${x.code}">${x.build.hm ? "ХМ" : "Этап"} ${x.build.stage} · ${x.build.skills.map((id) => tree(id).ru).join(" · ")}</a></p>`).join("")}</details>`,
          )
          .join("");
        q("topRows").innerHTML =
          ranks
            .map(
              (
                x,
                i,
              ) => `<article class="entry"><h3>${i + 1}. <span translate="no">${esc(x.author)}</span> · ${x.build.hm ? "ХМ" : "Этап"} ${x.build.stage}</h3><p>${x.build.skills.map((id) => tree(id).ru).join(" · ")}</p>
    ${x.victory?`<p>Победа · ${x.reviewed?"отмечено редактором":"по словам игрока"}</p>`:""}${x.observation ? `<p>${x.reviewed ? "Проверено редактором" : "По словам игрока"} · ${x.observation.wall}% стены · ${x.observation.seconds} с</p>` : ""}<a href="${x.href}" rel="noreferrer">👍 ${x.up} · 👎 ${x.down} · Обсудить (${x.comments})</a> <a href="#hero/${x.code}">Открыть билд</a></article>`,
            )
            .join("") || "Публикации не загружены или нет совпадений.";
      }
      const key = () => q("subject").value + "." + q("factCard").value;
      function facts() {
        const n = Sim.card(key());
        q("claimLink").replaceChildren();
        q("factTrail").innerHTML =
          `<h3>${n.ru}</h3><p>${n.detail}</p><p>${badge(n)}</p>
    ${changeLog(key())}
    ${key() === "10.6" ? "<p>В исходной схеме был указан конфликт с Пробивающей сосулькой и Серией. По уточнению игрока в справочнике исправлен порядок выбора с Ледорубом. Версия игры неизвестна.</p>" : ""}
    ${[...new Set(n.refs)]
      .map((k) => catalog.sources[k])
      .filter(Boolean)
      .map(
        (s) =>
          `<p><a href="${s.url}" rel="noreferrer">${s.date ? esc(s.date) + " · " : ""}${esc(s.title || s.name || "Источник")}</a></p>`,
      )
      .join("")}
    <a href="#skill/${key().replace(".", "/")}">Открыть схему</a>`;
        q("claims").innerHTML =
          [...items.values()]
            .map(votePost)
            .filter((x) => x?.key === key())
            .map(
              (x) =>
                `<p translate="no">${esc(x.claim)}</p><a href="${issues}/${x.number}">👍 ${x.up} · 👎 ${x.down} · ${x.reviewed ? "Проверено" : "Обсуждение"}</a>`,
            )
            .join("") ||
          "Загрузите публикации. Если по этой карте нет обсуждения, можно его создать.";
      }
      function changeTree(id) {
        const t = tree(+q("subject").value);
        q("chooseFact").innerHTML = select(
          "Карта",
          "factCard",
          t.nodes.map((n) => [n.id, n.ru]),
          t.nodes[id - 1] ? id : 1,
        );
        q("factCard").onchange = () => {
          q("claim").value = "";
          facts();
        };
        q("claim").value = "";
        facts();
      }
      q("subject").onchange = () => changeTree(1);
      changeTree(node);
      q("draftClaim").onclick = () => {
        const title = q("claim").value.trim(),
          v = q("patch").value.trim(),
          out = q("claimLink");
        if (!title || !v) {
          out.textContent = "Укажите версию и наблюдение.";
          return;
        }
        const params = new URLSearchParams({
          title: "[DL25] " + key() + " · " + title,
          body:
            cardTitle(key()) +
            "\nВерсия игры · " +
            v +
            "\n" +
            title +
            "\nУкажите режим, этап и порядок выбора. Прикрепите снимок без личных данных.",
        });
        out.innerHTML = `<a href="${issues}/new?${esc(params.toString())}" rel="noreferrer">Открыть черновик в GitHub</a>`;
      };
      for (const id of ["patch", "claim"])
        q(id).oninput = () => q("claimLink").replaceChildren();
      for (const id of [
        "approved",
        "winsOnly",
        "archiveMode",
        "orderBoard",
        "archiveStage",
        "archiveAuthor",
      ])
        q(id).oninput = board;
      const view=location.hash.match(/^#archive\/wins\/(\d{1,3})\/([01])$/);
      if(view){q("winsOnly").checked=true;q("archiveMode").value=view[2];q("archiveStage").value=view[1]}
      board();
      if (offline) return;
      const ctrl = new AbortController();
      onStop(() => ctrl.abort());
      let cursor = 1;
      async function load(page) {
        q("loadArchive").disabled = q("nextArchive").disabled = true;
        q("archiveStatus").textContent = "Загружаем…";
        try {
          const response = await fetch(
            "https://api.github.com/repos/konovar68/doodle-lab-site/issues?state=all&per_page=50&page=" +
              page,
            {
              signal: ctrl.signal,
              credentials: "omit",
              referrerPolicy: "no-referrer",
            },
          );
          if (!response.ok) throw Error();
          const data = await response.json();
          if (!Array.isArray(data)) throw Error();
          if (page === 1) items.clear();
          for (const row of data)
            if (Journey.readPost(row) || votePost(row))
              items.set(row.number, row);
          cursor = page + 1;
          q("nextArchive").hidden = data.length < 50;
          q("archiveStatus").textContent =
            "Загружено билдов · " +
            posts().length +
            " / обсуждений карт · " +
            [...items.values()].filter(votePost).length;
          board();
          facts();
        } catch {
          q("archiveStatus").textContent =
            "Не удалось загрузить данные GitHub.";
        } finally {
          q("loadArchive").disabled = q("nextArchive").disabled = false;
        }
      }
      q("loadArchive").onclick = () => load(1);
      q("nextArchive").onclick = () => load(cursor);
    },
  ];

  const evidenceCounts = () =>
    GemBook.rows.map((g) =>
      Array.from({ length: 7 }, (_, i) => !!gemSource(g, i)),
    );
  api.evidenceCounts = evidenceCounts;
  const persisted = (read, key) => {
    const a = read(key, []);
    return Array.isArray(a) ? a : [];
  };
  pages.intel = [
    "Проверка данных",
    (root, { read, save, esc, c }) => {
      const counts = evidenceCounts(),
        known = counts.flat().filter(Boolean).length;
      const subjects = [
        ...Sim.trees.flatMap((t) =>
          t.nodes.map((n) => [`${t.source}.${n.id}`, t.ru + " · " + n.ru]),
        ),
        ...Sim.monsters.map((m, i) => ["m" + (i + 1), m[0]]),
        ...GemBook.rows.map((g) => ["g" + g.id, "№" + g.id + " · " + g.name]),
      ];
      const q = mount(
        root,
        "Проверка данных",
        "Источники проверены 16.12.2026. Сведения игроков могут расходиться. Указывайте версию игры для каждого наблюдения.",
        `
    <div class="labgrid"><section class="sheet"><h2>Самоцветы · ${known} / 693</h2><progress max="693" value="${known}"></progress>
    ${rarities.map((r, t) => `<p>${r} · ${counts.filter((row) => row[t]).length} / 99</p>`).join("")}
    <a href="#jeweltable">Таблица и пропуски</a><p>Атака · эпический камень. ${gemSource(GemBook.rows[0], 3)} · +50 и +40. Оба значения вне расчёта.</p>
    <h2>Встречи и боссы</h2>${select(
      "Противник",
      "enemyInfo",
      Sim.monsters.map((m, i) => [i + 1, m[0]]),
      7,
    )}<div id="dossierInfo"></div>
    <p>Волна 15 · игрок описывает дальнего босса с иммунитетом к оглушению, параличу и заморозке. Этап неизвестен. ${link("1akl8of", "06.02.2024")}</p>
    <a href="#campaign/66/0">Этап 66 · волна 15</a> · <a href="#physics">Сверка с видео ХМ</a></section>
    <section class="sheet"><h2>История по версиям</h2><form id="evidenceForm">${select("Объект", "refItem", subjects, "10.6")}<div id="initial"></div>
    <label>Версия игры<input id="gamePatch" maxlength="40" required></label><label>Наблюдение<textarea id="finding" required maxlength="600"></textarea></label><label>Ссылка на источник<input type="url" pattern="https://.+" id="evidenceURL" required maxlength="600"></label><button>Записать</button></form>
    <p>Личные записи хранятся на устройстве. Они не меняют расчёты.</p>
    <label>Фильтр по версии<input id="versionSearch"></label><div id="versions"></div></section></div>`,
      );
      const showEnemy = () => {
        const id = +q("enemyInfo").value,
          m = Sim.monsters[id - 1];
        q("dossierInfo").innerHTML =
          `<p>${m[3]} ${link(m[6], m[7])}</p>${Creatures.dossier(id, c.skills)}`;
      };
      showEnemy();
      q("enemyInfo").onchange = showEnemy;
      const path = () => q("refItem").value;
      function render() {
        const k = path(),
          n = k.includes(".") ? Sim.card(k) : null;
        q("initial").innerHTML = n
          ? `<p>${n.detail}</p><a href="#archive/${k.replace(".", "/")}">Источники и история</a>`
          : `<a href="#${k.startsWith("m") ? "bestiary" : "gems"}/${+k.slice(1)}">Справочник</a>`;
        const rows = persisted(read, "facts26");
        q("versions").innerHTML =
          rows
            .map((r, i) =>
              r &&
              r.key === k &&
              typeof r.patch === "string" &&
              r.patch.includes(q("versionSearch").value) &&
              /^https:\/\//i.test(r.url)
                ? `<article class="entry"><b translate="no">${esc(r.patch)}</b> · ${esc(r.date)}<p translate="no">${esc(r.note)}</p><a href="${esc(r.url)}" rel="noreferrer">Источник</a> <button data-drop-fact="${i}">Удалить</button></article>`
                : "",
            )
            .join("") || "Нет записей";
        for (const b of root.querySelectorAll("[data-drop-fact]"))
          b.onclick = () => {
            save(
              "facts26",
              rows.filter((_, i) => i !== +b.dataset.dropFact),
            );
            render();
          };
      }
      q("refItem").onchange = render;
      q("versionSearch").oninput = render;
      render();
      q("evidenceForm").onsubmit = (e) => {
        e.preventDefault();
        const patch = q("gamePatch").value.trim(),
          note = q("finding").value.trim(),
          url = q("evidenceURL").value.trim();
        if (!patch || !note || !/^https:\/\//i.test(url)) return;
        save("facts26", [
          {
            key: path(),
            patch,
            note,
            url,
            date: new Date().toISOString().slice(0, 10),
          },
          ...persisted(read, "facts26"),
        ]);
        q("finding").value = q("versionSearch").value = "";
        render();
      };
    },
  ];

  function captureWizard(raw, c) {
    // OCR sometimes puts each label, value and rarity on separate lines.
    const lines = raw.slice(0,6000)
      .normalize("NFKC")
      .replace(/^(ученик|pupil|apprentice)[ \t]*#?([12])[: \t]*\r?\n([^\r\n]{2,45})\r?\n((?:шаг|step|lv\.?|ур\.?)[ \t]*\d{1,2})[ \t]*$/gim,"$1 $2 $3 $4")
      .replace(/^(посох|капюшон|мантия|сапоги|ожерелье|кольцо|staff|hood|boots|robe|necklace|ring|wand)[: \t]*\r?\n((?:ур\.?|lv\.?|level)[ \t]*\d{1,3})[ \t]*$/gim,"$1 $2")
      .replace(/((?:ур\.?|lv\.?|level)[ \t]*\d{1,3})[ \t]*\r?\n(?=(?:No|#)\s*\d{1,2}[ \t]+(?:легендарный|legendary|несравненный|nonpareil|мифический|mythic)[ \t]*$)/gim,"$1 ")
      .replace(/(?:No|#)[ \t]*([0-9]{1,2})[ \t]*\r?\n(легендарный|legendary|несравненный|nonpareil|мифический|mythic)(?:[ \t]*\r?\n([х×x]\s*\d{1,2}))?/gi,"#$1 $2 $3")
      .replace(/No(?=\s*\d)/g, "#")
      .replace(/[ \t]+/g, " ")
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    const clean = [],
      stock = {},
      duplicates = new Set();
    for (const line of lines) {
      const combined = line.match(
        /^((?:ученик|pupil|apprentice)\s*#?[12])[: ]+(.+?)\s+(?:шаг|step|lv\.?|ур\.?|level)\s*(\d{1,2})$/i,
      );
      if (combined) {
        clean.push(
          combined[1] + " " + combined[2],
          combined[1] + " step " + combined[3],
        );
        continue;
      }
      const item = line.match(
        /^(посох|капюшон|мантия|сапоги|ожерелье|кольцо|staff|hood|boots|robe|necklace|ring|wand)\s+(?:ур\.?|lv\.?|level)\s*(\d+)[,; ]+(.+)$/i,
      );
      if (item) {
        clean.push(item[1] + " " + item[2], item[1] + " " + item[3]);
        continue;
      }
      const gemline = line.replace(/^#\s+/, "#");
      const parsed = Ultimate.parseGems(gemline);
      for (const [id, n] of Object.entries(parsed)) {
        if (stock[id] != null) duplicates.add(id);
        stock[id] = n;
      }
      clean.push(gemline);
    }
    for (const key of duplicates) delete stock[key];
    return {
      entries: Planner.scan(clean.join("\n"), c),
      stock,
      skipped: duplicates.size,
    };
  }
  function gemAdvice(c, inv, cost = 5) {
    const taken = Planner.equipped(c.gear),
      active = [...c.skills, ...c.pupils.map((p) => p.skill).filter(Boolean)];
    return [...new Set([...Object.keys(taken), ...Object.keys(inv)])]
      .map(Number)
      .filter(
        (id) =>
          id >= 3 &&
          Number.isInteger(id) &&
          GemBook.items[Math.floor(id / 3)]?.values[id % 3] != null,
      )
      .map((id) => {
        const g = GemBook.items[Math.floor(id / 3)],
          count = taken[id] || 0,
          free = Math.max(0, (+inv[id] || 0) - count);
        const off =
          (g.skill > 0 && !active.includes(g.skill)) ||
          (["ice", "wind", "fire", "bolt"].includes(g.key) &&
            !active.some((k) => Sim.schools[k] === g.key));
        const merge =
          id % 3 < 2 && g.values[(id % 3) + 1] != null
            ? Math.floor(free / cost)
            : 0;
        return { id, count, free, off, merge };
      });
  }
  Object.assign(api, { captureWizard, gemAdvice });
  const scoreLine = (r) =>
    `${r.wins}/${r.count} · HP ${(100 * r.wall).toFixed(1)}% · DPS ${Math.round(r.dps)}`;
  function deltaTable(a, b) {
    const left = Sim.bonuses(a),
      right = Sim.bonuses(b);
    const names = {
      attack: "Атака",
      crit: "Крит, %",
      guard: "Защита",
      hp: "HP",
      damage: "Урон, %",
      critDamage: "Крит. урон",
      cd: "Перезарядка",
    };
    return `<div class="scroll"><table class="gemMatrix"><thead><tr><th>Бонус</th><th>A</th><th>B</th><th>Δ</th></tr></thead><tbody>${[
      ...new Set([...Object.keys(left), ...Object.keys(right)]),
    ]
      .filter((k) => names[k] || left[k] || right[k])
      .map((k) => {
        const x = left[k] || 0,
          y = right[k] || 0;
        return `<tr><td>${names[k] || Sim.gems.find((g) => g[1] === k)?.[0] || k}</td><td>${+x.toFixed(2)}</td><td>${+y.toFixed(2)}</td><td>${y > x ? "+" : ""}${+(y - x).toFixed(2)}</td></tr>`;
      })
      .join("")}</tbody></table></div>`;
  }
  pages.mirror = [
    "Снимок мага",
    (root, { c, read, save, change, scanBox, gemName }) => {
      const inv = read("inventory", {}),
        label = (id) =>
          gemName(Math.floor(id / 3), id % 3) + " · " + Sim.ranks[id % 3];
      const q = mount(
        root,
        "Снимок мага",
        "Сравните текущий профиль A с вариантом B до применения. Модель учитывает только поддерживаемые эффекты.",
        `<div class="labgrid">
    <section class="sheet"><h2>Импорт с экрана</h2><p>По одной записи на строку. Повторяющиеся строки инвентаря и противоречивые поля пропускаются. Количество включает надетые камни.</p>
    <pre>${Locale.english() ? "Attack 250\nStaff lv. 20 #2 Legendary\nApprentice 1 Icicle step 8\n#2 Legendary x6" : "Атака 250\nПосох ур. 20 №2 Легендарный\nУченик 1 Сосулька шаг 8\n№2 Легендарный ×6"}</pre>
    ${scanBox()}<label class="inline"><input id="netAttack" type="checkbox"> Атака уже включает уровни вещей</label><button id="reviewWizard">Проверить</button>
    <div id="changeList"></div><p><a href="#hero">Редактор экипировки</a> · <a href="#school">Пары и наследование</a></p></section>
    <section class="sheet"><h2>Что изменится</h2><div id="previewWizard"></div>
    <h2>Проверка камней</h2><label>Копий на слияние в модели<input id="mergeCost" type="number" value="5" min="2" max="20"></label>
    <div id="auditGems"></div><a href="#impact">Проверить замены по боям</a> · <a href="#sockets">Ячейки</a></section></div>`,
      );
      let patch = c,
        stock = inv,
        valid = false;
      const renderAudit = () =>
        (q("auditGems").innerHTML =
          gemAdvice(
            patch,
            stock,
            Math.min(20, Math.max(2, Math.floor(+q("mergeCost").value) || 5)),
          )
            .map(
              (v) =>
                `<p><b>${label(v.id)}</b> · надето ${v.count}, свободно ${v.free}<br>${v.off ? "Нет подходящего навыка · проверьте замену" : v.count > 1 ? "Повтор · проверьте сложение" : "Сохранить"}${v.merge ? " · возможных слияний из запаса " + v.merge : ""}</p>`,
            )
            .join("") || "Нет камней");
      q("mergeCost").oninput = renderAudit;
      function preview() {
        const parsed = captureWizard(q("scan").value, c),
          fields = parsed.entries;
        patch = Planner.applyFields(c, fields);
        stock = { ...inv, ...parsed.stock };
        const atk = fields.find(([k]) => k === "attack");
        if (atk && q("netAttack").checked)
          patch = Sim.config({
            ...patch,
            attack: atk[1] - patch.gear.reduce((n, x) => n + x.level, 0),
          });
        const bad =
          atk && q("netAttack").checked && Sim.bonuses(patch).attack !== atk[1];
        const missing = Object.entries(Planner.equipped(patch.gear)).some(
          ([id, n]) => stock[id] != null && stock[id] < n,
        );
        valid =
          !bad &&
          !missing &&
          (fields.length > 0 || Object.keys(parsed.stock).length > 0);
        q("changeList").innerHTML =
          `<h3>Распознано · ${fields.length + Object.keys(parsed.stock).length}</h3>${fields
            .map(([k, v]) => {
              const [type, i, field] = k.split(".");
              return `<p>${type === "gear" ? Sim.slots[i] : type === "pupils" ? "Ученик " + (+i + 1) : type === "levels" ? tree(+i).ru : { attack: "Атака", crit: "Крит", rampart: "Стена", guard: "Защита" }[k]} · ${field === "socket" ? label(v) : field === "skill" ? tree(v).ru : v}</p>`;
            })
            .join("")}${Object.entries(parsed.stock)
            .map(([id, n]) => `<p>${label(id)} ×${n}</p>`)
            .join(
              "",
            )}<p>${bad ? "Проверьте итоговую атаку." : missing ? "Камней меньше, чем надето." : ""}${parsed.skipped ? " Повторы пропущены · " + parsed.skipped : ""}</p>`;
        q("previewWizard").innerHTML =
          deltaTable(c, patch) +
          (valid
            ? `<p>A · ${scoreLine(Planner.evaluate(c, 6))}</p><p>B · ${scoreLine(Planner.evaluate(patch, 6))}</p><button id="useMirror">Применить вариант B</button>`
            : "");
        renderAudit();
        if (valid)
          q("useMirror").onclick = () => {
            if (!save("inventory", stock)) return;
            change(patch);
            location.hash = "hero";
          };
      }
      q("reviewWizard").onclick = preview;
      q("scan").oninput = q("netAttack").onchange = () => {
        q("previewWizard").replaceChildren();
        q("changeList").replaceChildren();
        patch = c;
        stock = inv;
        renderAudit();
      };
      preview();
    },
  ];

  function interval(w, n) {
    const z = 1.96,
      p = w / n,
      d = 1 + (z * z) / n,
      k = (p + (z * z) / (2 * n)) / d,
      h = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / d;
    return [
      Math.max(0, Math.floor((k - h) * 100)),
      Math.min(100, Math.ceil((k + h) * 100)),
    ];
  }
  function waitDays(cost, balance, daily) {
    return Math.max(
      0,
      ...Object.entries(cost).map(([k, n]) =>
        n <= balance[k]
          ? 0
          : daily[k]
            ? Math.ceil((n - balance[k]) / daily[k])
            : Infinity,
      ),
    );
  }
  const costsText = (o) =>
    Object.entries(o)
      .filter((x) => x[1])
      .map(([k, v]) => Planner.units[k] + " " + v)
      .join(" · ");
  // One choice per step. No shared exchange rate between unrelated currencies.
  async function returnsPlan(c, wallet, daily, horizon, check) {
    let balance = Planner.budget(wallet),
      now = c,
      day = 0;
    const income = Planner.budget(daily),
      log = [],
      all = [];
    for (let i = 0; i < 8; i++) {
      const before = Planner.evaluate(now, 5),
        items = [];
      for (const row of Planner.offers(now, balance)) {
        const wait = waitDays(row.cost, balance, income);
        if (i > 0 && day + wait > horizon) continue;
        const after = Planner.evaluate(row.build, 5);
        const gain = (after.wall - before.wall) * 100,
          win = after.wins - before.wins,
          dps = after.dps - before.dps;
        const val = (win * 100 + gain) / Math.max(1, wait);
        items.push({ ...row, wait, after, win, gain, dps, val });
        if (!(await check())) return null;
      }
      items.sort((a, b) => b.val - a.val || b.dps - a.dps);
      if (!i) all.push(...items);
      const best = items.find(
        (r) =>
          day + r.wait <= horizon &&
          (r.val > 0.00001 || (r.val === 0 && r.dps > 0.1)),
      );
      if (!best) break;
      day += best.wait;
      for (const k of Object.keys(balance))
        balance[k] += income[k] * best.wait - (best.cost[k] || 0);
      now = best.build;
      log.push({ ...best, day });
    }
    return { all, log, now, balance };
  }
  Object.assign(api, { interval, waitDays, returnsPlan });
  pages.returns = [
    "Окупаемость",
    (root, { c, read, onStop }) => {
      const wallet = Planner.budget(read("wallet")),
        daily = Planner.budget(read("daily"));
      const q = mount(
        root,
        "Окупаемость улучшений",
        "На неделю или месяц. Сначала сравниваем прирост побед и прочности стены за день накопления. При равенстве смотрим DPS. До восьми последовательных шагов.",
        `<div class="labgrid">
    <section class="sheet"><h2>План развития</h2><p>Запас · ${costsText(wallet) || "0"}</p><p>В день · ${costsText(daily) || "0"}</p>
    <div class="tokens"><a href="#advisor">Запасы</a><a href="#economy">Доходы</a><a href="#solver">Стратегия</a></div>
    ${select(
      "Дней",
      "term",
      [
        [7, 7],
        [30, 30],
      ],
      7,
    )}
    <button id="estimateCost">Рассчитать план</button><p>Пять одинаковых сценариев на шаг. Цены вещей и эффективность экспериментальные. Ресурсы остаются на счёте.</p><div id="stepsOut"></div></section>
    <section class="sheet"><h2>Каждое следующее улучшение</h2><div id="incomeRows"></div></section></div>`,
      );
      let id = 0;
      onStop(() => id++);
      q("term").onchange = () => {
        id++;
        q("stepsOut").replaceChildren();
        q("incomeRows").replaceChildren();
      };
      q("estimateCost").onclick = async () => {
        const job = ++id;
        q("stepsOut").textContent = "Сравниваем…";
        const r = await returnsPlan(
          c,
          wallet,
          daily,
          +q("term").value,
          async () => {
            await pause();
            return job === id;
          },
        );
        if (!r) return;
        const fmt = (x) =>
          `<p>${costsText(x.cost)}</p><p>Δ побед ${x.win} / 5 · HP ${x.gain.toFixed(2)} п. п. · DPS ${x.dps.toFixed(1)}</p>`;
        q("incomeRows").innerHTML =
          r.all
            .map(
              (x) =>
                `<article class="entry"><h3>${x.name}</h3>${fmt(x)}${Number.isFinite(x.wait) ? "Дней до покупки · " + x.wait : "Не хватает · " + costsText(x.missing)}</article>`,
            )
            .join("") || "Нет улучшений";
        q("stepsOut").innerHTML =
          r.log
            .map(
              (x) =>
                `<article class="entry"><h3>День ${x.day} · ${x.name}</h3>${fmt(x)}</article>`,
            )
            .join("") || "Нет выгодных покупок в заданный срок.";
        if (r.log.length)
          q("stepsOut").innerHTML +=
            `<p>Остаток после покупки · ${costsText(r.balance) || 0}</p>${deltaTable(c, r.now)}<a href="#hero/${Planner.encode(r.now)}">Посмотреть вариант</a>`;
      };
    },
  ];
  pages.odds = [
    "Шанс победы",
    (root, { c, read, change, onStop }) => {
      const q = mount(
        root,
        "Шанс победы",
        "Сравните текущий билд с заменой одного навыка. Три лучших замены проходят повторную проверку на 30 новых сценариях. Доля побед и интервал Уилсона 95% описывают только симулятор.",
        `
    <section class="sheet"><div class="fields"><label>Этап<input type="number" min="1" max="100" id="oddsStage" value="${c.stage}"></label>
    ${select("Режим", "oddsMode", opts(["Обычный", "ХМ"]), +c.hm)}</div><button id="tryOdds">Подобрать билд</button>
    <p>Сохраняются параметры активного боя, включая редактор волн и ограничения ХМ. Проверяются изученные в модели навыки текущего режима.</p>
    <div class="tokens"><a href="#mirror">Импорт</a><a href="#coach">Карты с экрана</a><a href="#returns">Окупаемость</a></div>
    <div id="oddsProgress" role="status"></div></section>
    <div id="oddsList" class="labgrid"></div>`,
      );
      let run = 0;
      onStop(() => run++);
      q("oddsStage").oninput = q("oddsMode").onchange = () => {
        run++;
        q("oddsList").replaceChildren();
        q("oddsProgress").replaceChildren();
      };
      q("tryOdds").onclick = async () => {
        if (!q("oddsStage").reportValidity() || !q("oddsStage").value) return;
        const job = ++run,
          hm = !!+q("oddsMode").value,
          base = Sim.config({
            ...c,
            stage: +q("oddsStage").value,
            hm,
            limit: hm && !c.hm ? 4 : c.limit,
            reduction: hm && !c.hm ? 20 : c.reduction,
          });
        const options = [];
        q("oddsList").replaceChildren();
        const allowed = read("allowed", null),
          pool = Sim.trees
            .filter(
              (t) =>
                (hm || t.source <= 15) &&
                (!Array.isArray(allowed) || allowed.includes(t.source)),
            )
            .map((t) => t.source)
            .filter((k) => !base.skills.includes(k));
        for (const s of base.skills)
          for (const id of pool) {
            const b = Sim.config({
              ...base,
              skills: base.skills.map((k) => (k === s ? id : k)),
            });
            options.push(Planner.evaluate(b, 4));
            q("oddsProgress").textContent =
              options.length + " / " + pool.length * base.skills.length;
            await pause();
            if (run !== job) return;
          }
        const top = [
            base,
            ...options
              .sort(Planner.compare)
              .slice(0, 3)
              .map((x) => x.build),
          ],
          result = [];
        for (const [i, b] of top.entries()) {
          const test = { ...b, seed: 1 + ((base.seed + 1000) % 99999000) };
          const row = Planner.evaluate(test, 30);
          let example = Sim.run(test);
          for (let j = 1; example.won && j < 30; j++)
            example = Sim.run({ ...test, seed: test.seed + j });
          result.push({ ...row, example, i });
          await pause();
          if (job !== run) return;
        }
        result.sort(Planner.compare);
        q("oddsProgress").textContent =
          `Этап ${base.stage} · лимит карт ${base.limit} · срез ${base.reduction}% · волн ${base.waves}`;
        q("oddsList").innerHTML = result
          .map(
            (
              r,
              j,
            ) => `<article class="sheet"><h2>${j + 1} · ${r.i ? "Замена" : "Текущий"}</h2><p>${r.build.skills.map((k) => tree(k).ru).join(" · ")}</p><strong>${Math.round((100 * r.wins) / 30)}% · ${interval(r.wins, 30).join("–")}%</strong>
      <p>${scoreLine(r)}</p><details><summary>Пример боя</summary><p>${reason(r.build, r.example)}</p></details><button data-test-odds="${r.i}">Взять в бой</button></article>`,
          )
          .join("");
        root.querySelectorAll("[data-test-odds]").forEach(
          (b) =>
            (b.onclick = () => {
              change(top[+b.dataset.testOdds]);
              location.hash = "lab";
            }),
        );
      };
    },
  ];

  // Sample an explicitly marked horizontal HP strip, comparing against the filled color.
  // Estimate the right edge, so text over the middle of the bar does not count as lost HP.
  function stripHealth(rgba, ref, tol, width = rgba.length / 4) {
    const green = ref[1] > ref[0] + 15 && ref[1] > ref[2] + 6;
    const filled = new Uint8Array(width);
    for (let i = 0; i < rgba.length; i += 4) {
      if (
        green &&
        (rgba[i + 1] < rgba[i] + 12 || rgba[i + 1] < rgba[i + 2] + 4)
      )
        continue;
      if (
        Math.hypot(
          rgba[i] - ref[0],
          rgba[i + 1] - ref[1],
          rgba[i + 2] - ref[2],
        ) <= tol
      )
        filled[(i / 4) % width] = 1;
    }
    const size = Math.max(1, Math.round(width * 0.015));
    let streak = 0,
      end = 0,
      count = 0,
      first = width;
    for (let i = 0; i < width; i++) {
      streak = filled[i] ? streak + 1 : 0;
      count += filled[i];
      if (streak >= size) {
        end = i + 1;
        first = Math.min(first, end - size);
      }
    }
    // A missing strip could be defeat, a scene cut or an overlay. Do not assign zero HP.
    return end && first <= width * 0.15 && count >= end * 0.45
      ? Math.round((end * 100) / width)
      : null;
  }
  function losses(points, marks) {
    const rows = [];
    for (let i = 1; i < points.length; i++) {
      const [at, v] = points[i],
        drop = points[i - 1][1] - v;
      if (drop >= 3)
        rows.push({
          at,
          drop,
          wave: marks.filter((x) => x[0] <= at).at(-1)?.[1] || 0,
        });
    }
    return rows.sort((a, b) => b.drop - a.drop || a.at - b.at);
  }

  // Reject isolated one-frame occlusions that recover immediately.
  function filmSummary(points, marks) {
    const gaps = points.filter((p) => p[1] === null).length;
    const step = points.length > 1 ? points[1][0] - points[0][0] : 0;
    points = points.filter((p) => p[1] !== null);
    const noisy = new Set();
    for (let i = 1; i < points.length - 1; i++) {
      const l = points[i - 1][1],
        r = points[i + 1][1];
      if (!points[i][2] && Math.abs(l - r) < 2 && points[i][1] <= Math.min(l, r) - 3)
        noisy.add(i);
    }
    const clean = points.filter((_, i) => !noisy.has(i)),
      rows = losses(clean, marks),
      byWave = new Map();
    for (const row of rows)
      byWave.set(row.wave, (byWave.get(row.wave) || 0) + row.drop);
    const peak = [...byWave.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      rows,
      peak,
      noise: noisy.size,
      step,
      gaps,
      clean,
    };
  }
  function filmBuild(c, foe, event) {
    const focus = event === 1 || event === 2 || event === 3;
    const arena = focus
      ? {
          mode: event === 2 ? 2 : 0,
          rows: Array.from({ length: c.waves }, (_, i) => [
            foe || c.trial,
            event === 1
              ? Math.max(20, Math.min(40, 8 + i + Math.floor(c.stage / 2)))
              : event === 2
                ? 1
                : 10,
            100,
            100,
            event === 2 ? 1 : 0,
            event === 3 ? 2 : 0,
          ]),
        }
      : foe
        ? null
        : c.arena;
    return Sim.config({ ...c, trial: foe || c.trial, arena });
  }
  api.filmBuild = filmBuild;
  async function filmTrial(c, foe, event, allowed, check) {
    const base = filmBuild(c, foe, event);
    const bad = foe
      ? Planner.conflicts(Sim.monsters[foe - 1], base.skills)
      : [];
    const pool = Sim.trees
      .map((t) => t.source)
      .filter(
        (i) =>
          (base.hm || i <= 15) &&
          !base.skills.includes(i) &&
          (!Array.isArray(allowed) || allowed.includes(i)),
      );
    const combos = [];
    for (const from of bad.length ? bad : base.skills) {
      for (const to of pool) {
        if (foe && Sim.monsters[foe - 1][4].includes(to)) continue;
        const cfg = Sim.config({
          ...base,
          skills: base.skills.map((i) => (i === from ? to : i)),
        });
        combos.push({ from, to, ...Planner.evaluate(cfg, 3) });
        if (!(await check())) return null;
      }
    }
    const test = (build) =>
      Planner.evaluate(
        { ...build, seed: 1 + ((base.seed + 2000) % 99995000) },
        12,
      );
    const current = test(base),
      finalists = combos
        .sort(Planner.compare)
        .slice(0, 4)
        .map((x) => ({ ...x, ...test(x.build) }))
        .sort(Planner.compare);
    const better = finalists.find(
      (x) =>
        x.wins > current.wins ||
        (x.wins === current.wins && x.wall - current.wall > 0.005),
    );
    return {
      current,
      better,
      bad,
      hint: [
        "Откройте самый резкий спад. Проверьте, остались ли враги у стены или урон пришёл издалека.",
        "Если прорвалась группа, сравните урон по площади и длительность контроля. Проверьте иммунитет к заморозке.",
        "Если урон нанёс босс, сравните урон по одиночной цели и по боссам. Проверьте сопротивление контролю.",
        "Если удар пришёл издалека, проверьте ранний урон и отбрасывание до выхода врага на дистанцию атаки.",
        "Если много промахов, проверьте уклонение противника и сравните прямые попадания с атаками по площади.",
      ][event],
    };
  }
  Object.assign(api, { stripHealth, losses, filmSummary, filmTrial });
  pages.film = [
    "Разбор видео",
    (root, { onStop, c, change, read }) => {
      const q = mount(
        root,
        "Разбор видео",
        "Файл остаётся на устройстве. Для постоянной горизонтальной полосы HP с однотонной заливкой. Перекрытия, вспышки и смена экрана могут исказить оценку.",
        `
    <div class="labgrid"><section class="sheet">
    <p><a href="#aicoach">Doodle AI Coach · автоанализ</a></p><p><a href="#mirror">Задайте своего мага перед загрузкой</a>. Анализируем только шкалу. Билд и тип врага по изображению не определяются.</p>
    <label>Запись боя<input type="file" id="movie" accept="video/*"></label>
    <video id="screen" controls playsinline muted style="width:100%;max-height:46vh"></video>
    <p>Поставьте на паузу в начале боя. Нажмите кнопку и отметьте на кадре сначала левый край внутри заливки, затем правую границу всей шкалы.</p>
    <button id="still">Выбрать кадр</button> <button id="readStill">Распознать текст кадра</button>
    <button id="untilHere">Конец боя на этом кадре</button> <button id="untilEnd">До конца файла</button><p id="cutNote"></p>
    <canvas id="sampleHP" hidden style="width:100%;cursor:crosshair"></canvas><p id="filmState" role="status"></p><textarea id="stillText" hidden rows="4" aria-label="Текст кадра"></textarea>
    </section><section class="sheet">
    <h2>Потери стены</h2><label>Допуск цвета<input id="colorTol" type="range" min="15" max="160" value="70"></label>
    <label>Номер волны<input id="waveNum" type="number" value="1" min="1" max="20"></label>
    <button id="markWave">Отметить начало на видео</button> <button id="clearWave">Сбросить метки</button><div id="marks"></div>
    <p>До 180 замеров. Укажите конец боя перед итоговым экраном. Если шкала исчезла, не считаем это нулевым HP. Без меток показываем только время. Проверьте скачки на записи.</p>
    <button class="btn" id="analyseVideo">Найти потери</button><button id="cancelVideo">Остановить</button>
    <div id="filmResults"></div>
    <div id="filmAdvice" hidden><h3>Как сократить потери</h3>
    <p>${c.hm ? "ХМ" : "Этап"} ${c.stage} · ${c.skills.map((i) => tree(i).ru).join(" · ")}. Проверьте профиль перед расчётом. Выбор противника заменяет редактор волн на тест против одного вида. Прорыв, босс и дальние удары задают отдельные учебные волны.</p>
    ${select("Противник на записи", "filmFoe", [[0, "Не знаю · текущие волны"], ...Sim.monsters.map((m, i) => [i + 1, m[0]])], 0)}
    ${select("Что видно при потере HP", "filmEvent", opts(["Неясно", "Прорыв группы", "Атака босса", "Дальний удар", "Промахи"]), 0)}
    <button id="findFix">Проверить замены</button><div id="filmFix" role="status"></div><button id="copyReport">Скачать разбор</button></div><p><a href="#calibrate">Записать итог боя</a> · <a href="#validation">Сверить серии</a></p>
    <h2>Последовательность волн</h2><p>Введите наблюдения, по строке на волну. Номер врага, количество, признак босса последним (0 или 1). Скорость и HP остаются модельными.</p>
    <details><summary>Номера врагов</summary>${Sim.monsters.map((m, i) => `<p>${i + 1} · ${m[0]}</p>`).join("")}</details>
    <textarea id="waveSequence" rows="4" placeholder="7 8 0&#10;8 3 1"></textarea><button id="loadSequence">Сравнить с текущими волнами</button><div id="seqResult"></div></section></div>`,
      );
      const v = q("screen"),
        canvas = q("sampleHP"),
        ctx = canvas.getContext("2d", { willReadFrequently: true }),
        state = q("filmState");
      let file = "",
        a,
        b,
        end = 0,
        start = 0,
        job = 0,
        marks = [];
      const stop = () => {
        job++;
        v.pause();
      };
      function release() {
        stop();
        v.removeAttribute("src");
        v.load();
        if (file) URL.revokeObjectURL(file);
        file = "";
      }
      onStop(release);

      let reviewId = 0;
      const clearFix = () => {
        reviewId++;
        q("filmFix").replaceChildren();
      };
      const resetAdvice = () => {
        clearFix();
        q("filmAdvice").hidden = true;
        q("filmResults").replaceChildren();
      };
      const autoReview = async () => {
        const id = ++reviewId,
          out = q("filmFix"),
          foe = +q("filmFoe").value;
        out.textContent = "Проверяем замены…";
        const analysis = await filmTrial(
          c,
          foe,
          +q("filmEvent").value,
          read("allowed", null),
          async () => {
            await pause();
            return id === reviewId && root.isConnected;
          },
        );
        if (!analysis || id !== reviewId || !root.isConnected) return;
        const { current, better, bad, hint } = analysis;
        out.innerHTML = `<p>${hint}</p>${foe ? `<p>${Sim.monsters[foe - 1][3]}</p>` : ""}
        ${bad.length ? `<p>Проверьте сопротивление к навыкам · ${bad.map((i) => tree(i).ru).join(", ")}</p>` : ""}
        <p>Прогноз модели · 12 новых боёв. Это гипотеза, причина урона на записи не установлена.</p>
        <p>Сейчас · ${scoreLine(current)}</p>${
          better
            ? `<h3>${tree(better.from).ru} → ${tree(better.to).ru}</h3>
        <p>После замены · ${scoreLine(better)}</p><a href="#hero/${Planner.encode({ ...better.build, seed: c.seed })}">Открыть вариант без сохранения</a>`
            : "<p>Ни одна из проверенных замен не дала больше побед или заметно больше HP при равном числе побед. Проверьте уровень стены и камни.</p>"
        }
        <p><a href="#impact">Проверить камни</a> · <a href="#walls">Стена</a></p>`;
      };
      q("findFix").onclick = autoReview;
      q("filmEvent").onchange = q("filmFoe").onchange = clearFix;
      if (document.documentElement.hasAttribute("data-offline"))
        q("copyReport").textContent = "Выделить текст разбора";
      q("copyReport").onclick = () => {
        const data = [
          "Doodle Lab 40.0",
          q("filmResults").innerText,
          q("filmAdvice").querySelector("p").innerText,
          q("filmFoe").selectedOptions[0].textContent,
          q("filmEvent").selectedOptions[0].textContent,
          q("filmFix").innerText,
        ].join("\n");
        if (document.documentElement.hasAttribute("data-offline")) {
          q("stillText").hidden = false;
          q("stillText").value = data;
          q("stillText").focus();
          q("stillText").select();
          return;
        }
        const url = URL.createObjectURL(
          new Blob([data], { type: "text/plain;charset=utf-8" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "Doodle-Lab-analysis.txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      };
      function markList() {
        resetAdvice();
        q("marks").textContent = marks
          .map(([at, n]) => clock(Math.floor(at)) + " → " + n)
          .join(" · ");
        q("filmResults").replaceChildren();
      }
      q("untilHere").onclick = () => {
        if (!ready()) return;
        stop();
        resetAdvice();
        end = v.currentTime;
        q("cutNote").textContent = "Конец · " + end.toFixed(1) + " с";
      };
      q("untilEnd").onclick = () => {
        stop();
        resetAdvice();
        end = 0;
        q("cutNote").textContent = "";
      };
      q("movie").onchange = (e) => {
        end = 0;
        q("cutNote").textContent = "";
        release();
        q("filmFoe").value = q("filmEvent").value = "0";
        q("stillText").value = "";
        marks = [];
        markList();
        a = b = null;
        canvas.hidden = q("stillText").hidden = true;
        state.textContent = "";
        if (e.target.files[0])
          v.src = file = URL.createObjectURL(e.target.files[0]);
      };
      v.onerror = () => {
        if (file)
          state.textContent =
            "Не удалось открыть видео. Попробуйте другой формат.";
      };
      const ready = () =>
        v.readyState >= 2 && Number.isFinite(v.duration) && v.duration > 0;
      function grab() {
        stop();
        if (!ready()) {
          state.textContent = "Сначала откройте видео.";
          return false;
        }
        const scale = Math.min(1, 1440 / Math.max(v.videoWidth, v.videoHeight));
        canvas.width = Math.round(v.videoWidth * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        canvas.hidden = false;
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        resetAdvice();
        a = b = null;
        start = v.currentTime;
        state.textContent = "Отметьте левый край шкалы.";
        return true;
      }
      q("still").onclick = grab;
      q("readStill").hidden =
        document.documentElement.hasAttribute("data-offline");
      q("readStill").onclick = async () => {
        if (!grab()) return;
        const token = job;
        q("readStill").disabled = true;
        try {
          const blob = await new Promise((resolve) => canvas.toBlob(resolve));
          const text = await Reader.recognize(blob, state);
          if (token !== job) return;
          q("stillText").value = text;
          q("stillText").hidden = false;
          state.textContent = "Сверьте текст с видео.";
        } catch {
          state.textContent = "Ошибка распознавания.";
        } finally {
          q("readStill").disabled = false;
        }
      };
      canvas.onclick = (e) => {
        const r = canvas.getBoundingClientRect(),
          x = Math.floor(((e.clientX - r.left) * canvas.width) / r.width),
          y = Math.floor(((e.clientY - r.top) * canvas.height) / r.height);
        if (!a || b || x <= a.x) {
          if (b && !grab()) return;
          a = { x, y, ref: ctx.getImageData(x, y, 1, 1).data.slice(0, 3) };
          b = null;
          state.textContent = "Отметьте правый край шкалы.";
        } else {
          b = x;
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.strokeRect(a.x, a.y - 4, b - a.x, 8);
          state.textContent = "Ширина шкалы · " + (b - a.x) + " px";
        }
      };
      q("markWave").onclick = () => {
        if (!ready() || !q("waveNum").reportValidity() || !q("waveNum").value)
          return;
        stop();
        const n = +q("waveNum").value;
        marks = marks.filter(([t, w]) => w !== n && t !== v.currentTime);
        marks.push([v.currentTime, n]);
        marks.sort((x, y) => x[0] - y[0]);
        q("waveNum").value = Math.min(n + 1, 20);
        markList();
      };
      q("clearWave").onclick = () => {
        stop();
        marks = [];
        markList();
      };
      q("cancelVideo").onclick = () => {
        stop();
        state.textContent = "Остановлено";
      };
      function seek(t) {
        if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2)
          return Promise.resolve();
        return new Promise((ok, fail) => {
          const done = () => {
            clearTimeout(timer);
            v.removeEventListener("seeked", done);
            v.readyState >= 2 ? ok() : fail();
          };
          const timer = setTimeout(() => {
            v.removeEventListener("seeked", done);
            fail();
          }, 7000);
          v.addEventListener("seeked", done);
          v.currentTime = t;
        });
      }
      q("analyseVideo").onclick = async () => {
        const duration = (end || v.duration) - start;
        if (!ready() || !a || !b || b - a.x < 10 || duration < 0.2) {
          state.textContent = "Выберите кадр и отметьте шкалу.";
          return;
        }
        stop();
        const id = job,
          n = Math.min(179, Math.ceil(duration * 2)),
          points = [],
          tol = +q("colorTol").value;
        resetAdvice();
        const scratch = document.createElement("canvas");
        scratch.width = canvas.width;
        scratch.height = canvas.height;
        const dc = scratch.getContext("2d", { willReadFrequently: true });
        q("filmResults").replaceChildren();
        v.controls = false;
        canvas.style.pointerEvents = "none";
        try {
          for (let i = 0; i <= n; i++) {
            const t = start + ((duration - 0.05) * i) / n;
            await seek(t);
            if (id !== job) return;
            dc.drawImage(v, 0, 0, canvas.width, canvas.height);
            points.push([
              t,
              stripHealth(
                dc.getImageData(a.x, a.y - 1, b - a.x, 3).data,
                a.ref,
                tol,
                b - a.x,
              ),
            ]);
            state.textContent = `${i + 1} / ${n + 1}`;
          }
          const { rows, peak, noise, step, gaps, clean } = filmSummary(
            points,
            marks,
          );
          if (clean.length < 2) {
            state.textContent =
              "Шкала не найдена. Проверьте границы и цвет заливки.";
            return;
          }
          state.textContent = "Замеров · " + points.length;
          q("filmResults").innerHTML =
            `<p>Заполнение · ${clean[0][1]}% → ${clean.at(-1)[1]}% · нет шкалы на кадрах ${gaps}</p>` +
            (rows
              .slice(0, 10)
              .map(
                (p) =>
                  `<p><button data-jump="${p.at}">${clock(Math.floor(p.at))}</button> · волна ${p.wave || "?"} · −${p.drop} п. п.</p>`,
              )
              .join("") || "Потерь от 3 п. п. не обнаружено.");
          for (const el of root.querySelectorAll("[data-jump]"))
            el.onclick = () => {
              v.currentTime = +el.dataset.jump;
            };
          q("filmResults").insertAdjacentHTML(
            "afterbegin",
            `<p>Шаг замера · ${step.toFixed(2)} с. Отброшено коротких скачков · ${noise}.</p>
          ${peak ? `<p>Самый резкий спад · ${clock(Math.floor(rows[0].at))}, −${rows[0].drop} п. п. ${peak[0] ? "Больше всего потерь на волне " + peak[0] + " · " + peak[1] + " п. п." : "Для разбивки по волнам добавьте метки."}</p>` : ""}`,
          );
          v.currentTime = rows[0]?.at ?? start;
          q("filmAdvice").hidden = false;
          if (rows.length) {
            autoReview();
          }
        } catch {
          if (id === job) state.textContent = "Не удалось прочитать кадр.";
        } finally {
          v.controls = true;
          canvas.style.pointerEvents = "";
        }
      };
      q("waveSequence").oninput = () => q("seqResult").replaceChildren();
      q("loadSequence").onclick = () => {
        const rows = readSequence(q("waveSequence").value);
        if (!rows) {
          q("seqResult").textContent =
            "Нужно от 2 до 20 строк, от 1 до 40 целей в каждой.";
          return;
        }
        const next = Sim.config({
          ...c,
          waves: rows.length,
          arena: { mode: 0, rows },
        });
        q("seqResult").innerHTML =
          `<p>A · ${scoreLine(Planner.evaluate(c, 6))}</p><p>B · ${scoreLine(Planner.evaluate(next, 6))}</p><button id="useWaves">Применить к бою</button>`;
        q("useWaves").onclick = () => {
          change(next);
          location.hash = "lab";
        };
      };
    },
  ];
  function readSequence(text) {
    const rows = text
      .trim()
      .split(/\r?\n/)
      .map((x) => x.trim().split(/\s+/).map(Number));
    if (
      rows.length < 2 ||
      rows.length > 20 ||
      rows.some(
        (r) =>
          r.length !== 3 ||
          !r.every(Number.isInteger) ||
          r[0] < 1 ||
          r[0] > Sim.monsters.length ||
          r[1] < 1 ||
          r[1] > 40 ||
          ![0, 1].includes(r[2]),
      )
    )
      return null;
    return rows.map(([m, n, b]) => [m, n, 100, 100, b, 0]);
  }
  api.readSequence = readSequence;

  const starsKey = (stage, hm) => stage - 1 + (hm ? 100 : 0);
  pages.map = [
    "Карта этапов",
    (root, { read, save, c }, stage, mode) => {
      const hm = mode === 1 || (!Number.isInteger(mode) && c.hm),
        current =
          Number.isInteger(stage) && stage >= 1 && stage <= 100
            ? stage
            : c.stage;
      const values = persisted(read, "mapStars"),
        stars = Array.from({ length: 200 }, (_, i) =>
          [1, 2, 3].includes(values[i]) ? values[i] : 0,
        );
      const key = starsKey(current, hm),
        data = chapter(current, hm),
        subset = stars.slice(hm ? 100 : 0, hm ? 200 : 100);
      const q = mount(
        root,
        "Карта прохождения",
        "Отметьте звёзды вручную. Точка означает, что есть наблюдение или пример билда. Номера до 100 обозначают диапазон модели.",
        `<div class="labgrid">
    <section class="sheet"><div class="tokens"><a href="#map/${current}/0">Обычный</a><a href="#map/${current}/1">ХМ</a></div>
    <h2>${hm ? "ХМ" : "Обычный"} · ${subset.filter(Boolean).length} / 100 · ★ ${subset.reduce((a, b) => a + b, 0)}</h2>
    <div class="stageGrid">${subset
      .map((v, i) => {
        const x = chapter(i + 1, hm);
        return `<a class="${v ? "cleared" : ""}" href="#map/${i + 1}/${+hm}" aria-current="${current === i + 1 ? "page" : "false"}">${i + 1}${x.ids.length || x.sample || x.plans.length ? "•" : ""}<small>${"★".repeat(v)}</small></a>`;
      })
      .join("")}</div></section>
    <section class="sheet" id="stageInfo"><h2>${hm ? "ХМ" : "Этап"} ${current}</h2><div class="tokens">${[0, 1, 2, 3].map((n) => `<button aria-pressed="${stars[key] === n}" data-stars="${n}">${"★".repeat(n) || "Сброс"}</button>`).join("")}</div>
    <p>${data.ids.map((i) => Sim.monsters[i - 1][0]).join(" · ") || "Противники не установлены"}</p><p>Билды · ${data.plans.length} · отметки видео · ${data.events.length}</p>
    <div class="tokens"><a href="#campaign/${current}/${+hm}">Источники</a><a href="#mission/${current}/${+hm}">Стратегия</a><a href="#vault">Синхронизация</a></div>
    <p>Звёзды входят в новые копии мага. Для переноса сохраните профиль на одном устройстве и загрузите его на другом.</p>
    <h2>Галерея прохождений</h2>${Sim.samples.map((s) => `<article class="entry"><h3>ХМ ${s.stage} · ${clock(s.seconds)}</h3><p>${s.skills.map((i) => tree(i).ru).join(" · ")}</p><a href="#campaign/${s.stage}/1">Волны</a> · ${link(s.post, s.date)}</article>`).join("")}
    <a href="#archive">Проверенные результаты игроков</a></section></div>`,
      );
      root.querySelectorAll("[data-stars]").forEach(
        (b) =>
          (b.onclick = () => {
            stars[key] = +b.dataset.stars;
            if (save("mapStars", stars)) {
              route();
              if (innerWidth < 680)
                document
                  .getElementById("stageInfo")
                  ?.scrollIntoView({ block: "center" });
            }
          }),
      );
      if (stage && innerWidth < 680)
        requestAnimationFrame(() =>
          q("stageInfo")?.scrollIntoView({ block: "center" }),
        );
    },
  ];
  function connections(id) {
    const paired = Sim.trees.flatMap((t) =>
      t.nodes.flatMap((n) =>
        n.linkedTree && (t.source === id || n.linkedTree === id)
          ? [{ t, n, other: t.source === id ? n.linkedTree : t.source }]
          : [],
      ),
    );
    const gems = GemBook.items.filter(
      (g) =>
        g &&
        (g.skill === id ||
          g.key === Sim.schools[id] ||
          (g.key === "laser" && [11, 14].includes(id))),
    );
    const talents = Sim.talents.filter((x) => x[3]?.includes(id));
    return { paired, gems, talents };
  }
  Object.assign(api, { connections, starsKey });
  pages.synergy = [
    "Синергии",
    (root, { c }, skill) => {
      const id = tree(skill)?.source || c.skills[0],
        t = tree(id),
        { paired, gems, talents } = connections(id);
      const cards = paired.map(({ t: branch, n, other }) => {
        const dest = branch.nodes.filter((v) => v.incoming.includes(n.id));
        return `<article class="entry"><a href="#synergy/${other}">${tree(other).ru}</a> · <a href="#skill/${branch.source}/${n.id}">${branch.ru} №${n.id}</a>
      ${dest.map((k) => `<p>↳ <a href="#skill/${branch.source}/${k.id}">${k.ru}</a> · ${k.effect}</p>`).join("") || `<p>${n.detail}</p>`}</article>`;
      });
      const q = mount(
        root,
        "Карта синергий",
        "Связи взяты из схем навыков. Для условий и порядка получения откройте нужную карту. Наличие связи само по себе не даёт дополнительный урон.",
        `
    <section class="sheet">${select(
      "Навык",
      "synSelect",
      Sim.trees.map((s) => [s.source, s.ru]),
      id,
    )}
    <div class="synTree"><strong>${t.ru}</strong><div>${[...new Set(paired.map((p) => p.other))].map((other) => `<a href="#synergy/${other}">${tree(other).ru}</a>`).join("") || "Связей пока нет"}</div></div></section>
    <div class="labgrid"><section class="sheet"><h2>Связанные карты</h2>${cards.join("") || "Нет данных"}<a href="#skill/${id}">Все улучшения</a></section>
    <section class="sheet"><h2>Камни в модели</h2>${gems.map((g) => `<p><a href="#gems/${g.id}">№${g.id} · ${g.name}</a> · ${g.detail}</p>`).join("") || "Нет специальных камней"}
    <h2>Таланты для навыка</h2>${talents.map(([name, key, v]) => `<p>${name} · ${key === "cd" ? "Перезарядка" : key} ${v}%</p>`).join("") || "Нет специальных талантов"}
    <p><a href="#school">Проверить наследование</a> · <a href="#buildpath">Порядок карт</a></p>
    <h2>Иммунитеты в модели</h2>${
      Sim.monsters
        .filter((m) => m[4].includes(id))
        .map((m) => `<p>${m[0]} · ${m[3]}</p>`)
        .join("") || "Нет сведений"
    } <a href="#matrix">Таблица сопротивлений</a></section></div>`,
      );
      q("synSelect").onchange = () =>
        (location.hash = "synergy/" + q("synSelect").value);
    },
  ];

  // Historical offers, expiry inclusive in UTC+8. Never infer validity from reposts.
  const gifts = [
    ["YW6Z37", "2024-06-17", "60 энергии · 6 рунных камней", "1dg9e2f"],
    ["DRAGONBOAT", "2024-06-12", "Праздник драконьих лодок", "1dccn4j"],
    ["CEBAY3", "2024-06-03", "60 энергии · 6 чертежей", "1d5eefr"],
    ["VH4PR8", "2024-05-27", "60 энергии · 600 монет", "1d03h52"],
    [
      "DoodleLOVE",
      "2024-05-23",
      "100 энергии · 200 рун магии · 300 алмазов",
      "1cw6x7r",
    ],
    ["LFT5CS", "2024-05-13", "60 энергии · 60 алмазов", "1cp8n43"],
    ["B3RH94", "2024-05-06", "60 энергии · 6 рунных камней", "1cjrgm4"],
    ["4TUNWD", "2024-04-29", "60 энергии · 3 чертежа", "1ce5ba4"],
    ["ZFW8HA", "2024-04-15", "60 энергии · 600 монет", "1c2sywm"],
    ["A4GKC9", "2024-04-08", "60 энергии · 6 чертежей", "1bx27je"],
  ];
  const expired = (date, now = Date.now()) =>
    now >= Date.parse(date + "T16:00:00Z");
  function exchange(wallet, items) {
    if (
      !Number.isInteger(wallet) ||
      wallet < 0 ||
      wallet > 50000 ||
      items.length > 8 ||
      items.some(
        (x) =>
          ![x.limit, x.value, x.price].every(Number.isInteger) ||
          x.limit < 0 ||
          x.limit > 1000 ||
          x.price < 1 ||
          x.price > 1000000 ||
          x.value < 0 ||
          x.value > 1000000,
      )
    )
      throw Error();
    // Binary split bounded quantities. Iterate downwards so a group is used at most once.
    const best = Array(wallet + 1).fill(null);
    best[0] = { cost: 0, value: 0, counts: items.map(() => 0) };
    for (const [i, x] of items.entries()) {
      let left = x.limit;
      for (let n = 1; left > 0; n *= 2) {
        const qty = Math.min(n, left),
          cost = x.price * qty;
        left -= qty;
        for (let j = wallet; j >= cost; j--) {
          const prev = best[j - cost];
          if (!prev || (best[j] && best[j].value >= prev.value + x.value * qty))
            continue;
          const counts = prev.counts.slice();
          counts[i] += qty;
          best[j] = { value: prev.value + x.value * qty, cost: j, counts };
        }
      }
    }
    return best.reduce((a, b) => (b && b.value > a.value ? b : a));
  }
  Object.assign(api, { exchange, expired });
  pages.events = [
    "События",
    (root, { read, save, esc }) => {
      const q = mount(
        root,
        "События и коды",
        "Проверено 16.12.2026. Сроки из публикаций, UTC+8. Ввод в игре через настройки на экране боя. У подарков выходного дня указан порог прохождения этапа 6.",
        `
    <div class="labgrid"><section class="sheet"><h2>Промокоды</h2><p>Действующих кодов с подтверждённым сроком пока нет.</p>
    <a href="https://www.reddit.com/r/Doodle_Magic/search/?q=gift%20code&amp;sort=new" rel="noreferrer">Проверить свежие публикации</a>
    <form id="privateCode"><label>Мой код<input id="giftCode" maxlength="60" required></label><label>Действует по<input id="validTo" type="date" required></label><button>Добавить</button></form>
    <div id="codes"></div><details><summary>Архив · ${gifts.length}</summary>${gifts.map(([code, d, title, url]) => `<p><code>${code}</code> · ${expired(d) ? "Истёк" : "По публикации"} · ${link(url, d)}<br>${title}</p>`).join("")}</details>
    <h2>События из архива</h2>
    <p>12–18.12.2023 · Испытание гранаты. Руны за прохождение испытаний и обмен алмазов. ${link("18gatka", "Объявление")}</p>
    <p>20–23.05.2024 · Полгода игры. 100 энергии, 200 магических рун и 300 алмазов. ${link("1cw6x7r", "Награды")}</p>
    <p>09.07.2024 · Гильдии после 40-го этапа, компенсация 200 алмазов за обновление. ${link("1dxx8zx", "Обновление")}</p></section>
    <section class="sheet"><h2>Выгодный обмен</h2><p>Введите цены и лимиты магазина. Задайте ценность одной покупки в своих баллах. Начальные значения служат примером. Пустые позиции отключайте лимитом 0.</p>
    <form id="exchangeForm"><label>Валюта события<input id="balance" type="number" min="0" max="50000" required value="100"></label>
    ${["Осколки", "Книги", "Чертежи", "Монеты"]
      .map(
        (
          x,
          i,
        ) => `<fieldset><label>Награда<input id="reward${i}" maxlength="50" value="${x}"></label>
    <div class="fields">${["Цена", "Лимит", "Баллы"]
      .map(
        (s, j) =>
          `<label>${s}<input id="store${i}-${j}" type="number" min="${j ? 0 : 1}" required max="${j === 1 ? 1000 : 1000000}" value="${
            [
              [15, 3, 5],
              [25, 2, 9],
              [10, 5, 3],
              [5, 10, 1],
            ][i][j]
          }"></label>`,
      )
      .join("")}</div></fieldset>`,
      )
      .join("")}
    <button class="btn">Подобрать обмен</button></form><div id="basket" role="status"></div></section></div>`,
      );
      const list = () =>
        persisted(read, "coupons").filter(
          (v) =>
            v && typeof v.code === "string" && /^\d{4}-\d\d-\d\d$/.test(v.d),
        );
      function render() {
        const rows = list();
        q("codes").innerHTML = rows
          .map(
            ({ code, d }, i) =>
              `<p><code>${esc(code)}</code> · ${d} · ${expired(d) ? "Истёк" : "Моя запись · не проверено"} <button data-remove-code="${i}">Удалить</button></p>`,
          )
          .join("");
        root.querySelectorAll("[data-remove-code]").forEach(
          (b) =>
            (b.onclick = () => {
              save(
                "coupons",
                rows.filter((_, i) => i !== +b.dataset.removeCode),
              );
              render();
            }),
        );
      }
      render();
      q("privateCode").onsubmit = (e) => {
        e.preventDefault();
        const code = q("giftCode").value.trim();
        if (
          code &&
          save("coupons", [{ code, d: q("validTo").value }, ...list()])
        ) {
          e.target.reset();
          render();
        }
      };
      q("exchangeForm").oninput = () => q("basket").replaceChildren();
      q("exchangeForm").onsubmit = (e) => {
        e.preventDefault();
        const wallet = +q("balance").value,
          r = exchange(
            wallet,
            [0, 1, 2, 3].map((i) => ({
              price: +q("store" + i + "-0").value,
              limit: +q("store" + i + "-1").value,
              value: +q("store" + i + "-2").value,
            })),
          );
        q("basket").innerHTML =
          `<h3>Баллы · ${r.value}</h3>${r.counts.map((n, i) => (n ? `<p translate="no">${esc(q("reward" + i).value)} × ${n}</p>` : "")).join("")}<p>Расход · ${r.cost} · остаток ${wallet - r.cost}</p>`;
      };
    },
  ];

  // MORE
  return api;
})();

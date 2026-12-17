// Tools use the same normalized active build as the laboratory.
const Ultimate = (() => {
  const pages = {},
    api = { pages };
  const tree = (id) => Sim.trees[id - 1],
    num = (label, id, value, min = 0, max = 100, step = 1) =>
      `<label>${label}<input required type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`,
    select = (label, id, items, current) =>
      `<label>${label}<select id="${id}">${items.map(([v, t]) => `<option value="${v}" ${v === current ? "selected" : ""}>${t}</option>`).join("")}</select></label>`,
    wait = () => new Promise((resolve) => setTimeout(resolve, 0)),
    source = (url, text) =>
      `<a href="${Sim.sourceUrl(url)}" rel="noreferrer">${text} ↗</a>`,
    draw = (root, name, title, desc, html) => {
      root.innerHTML = heading(title, desc) + `<div id="${name}">${html}</div>`;
      return (id) => root.querySelector("#" + id);
    };

  function inspect(t, n) {
    const order = t.nodes.filter((x) => x.blockedAfter?.includes(n.id));
    const gates = [
      ...n.incoming.map((k) => "Нужна карта «" + t.nodes[k - 1].ru + "»"),
      ...n.excludes.map((k) => "Взаимное исключение · " + t.nodes[k - 1].ru),
      ...(n.blockedAfter || []).map(
        (k) => "Взять до карты «" + t.nodes[k - 1].ru + "»",
      ),
      ...order.map((x) => "Закрывает последующий выбор «" + x.ru + "»"),
    ];
    if (n.linkedTree)
      gates.push("В билде нужен навык «" + tree(n.linkedTree).ru + "»");
    if (n.linkedNode)
      gates.push(
        "В другой ветке нужна карта «" +
          Sim.card(n.linkedNode.join(".")).ru +
          "»",
      );
    return {
      gates,
      ordered: !!(order.length || n.blockedAfter?.length),
      unclear: !!(
        n.needsCheck ||
        n.levelStatus === "unclear" ||
        ["name", "scheme", "unknown", "alias", "stage"].includes(n.status)
      ),
    };
  }
  api.inspect = inspect;
  pages.audit = [
    "Проверка карт",
    (root) => {
      const nodes = Sim.trees.flatMap((t) =>
        t.nodes.map((n) => ({ n, t, ...inspect(t, n) })),
      );
      const q = draw(
        root,
        "audit",
        "Проверка карт",
        "Сведения из схем, роликов и сообщений игроков. Если условие спорное, укажите версию игры и покажите выбор карт по порядку.",
        `<section class="sheet"><div class="fields">
 ${select("Навык", "auditTree", [[0, "Все 23 навыка"], [-1, "Только ХМ"], ...Sim.trees.map((t) => [t.source, t.ru])], 0)}
 ${select(
   "Показать",
   "why",
   [
     [0, "Нужна проверка"],
     [1, "Порядок выбора"],
     [2, "Исключения"],
     [3, "Зависимости"],
     [4, "Все карты"],
   ],
   0,
 )}
 <label>Название или эффект<input id="queryCard" type="search"></label></div><p id="auditCount" role="status"></p><a href="#updates">История изменений</a></section><div class="grid" id="auditRows"></div>`,
      );
      const redraw = () => {
        const id = +q("auditTree").value,
          mode = +q("why").value,
          query = q("queryCard").value.toLowerCase().trim();
        const list = nodes.filter(
          ({ n, t, gates, ordered, unclear }) =>
            (!id || (id < 0 ? t.source > 15 : t.source === id)) &&
            [unclear, ordered, n.excludes.length, gates.length, true][mode] &&
            [t.ru, t.en, n.ru, n.en, n.effect]
              .join(" ")
              .toLowerCase()
              .includes(query),
        );
        q("auditCount").textContent =
          "Найдено · " +
          list.length +
          " из " +
          nodes.length +
          " блоков. Включены внешние требования.";
        q("auditRows").innerHTML =
          list
            .map(({ n, t, gates }) => {
              const address = t.source + "/" + n.id;
              const issue =
                "https://github.com/konovar68/doodle-lab-site/issues/new?title=" +
                encodeURIComponent("Проверка " + address + " · " + n.ru) +
                "&body=" +
                encodeURIComponent(
                  "Навык " +
                    t.ru +
                    " · " +
                    n.ru +
                    "\nВерсия и дата игры\nРежим и этап\nЧто было выбрано до и после\nТекст игровой подсказки\nПрикрепите снимок без личных данных",
                );
              return `<article class="sheet"><small>${t.source > 15 ? "ХМ · " : ""}${t.ru}</small><h2><a href="#skill/${address}">${n.ru}</a></h2>${badge(n)}<p>${n.detail}</p>${gates.map((x) => `<p>↳ ${x}</p>`).join("")}${references(...n.refs)}<div class="tokens"><a href="#buildpath/${address}">Путь</a><a href="${issue}" rel="noreferrer">Уточнить</a></div></article>`;
            })
            .join("") || "Совпадений нет";
      };
      root.oninput = redraw;
      redraw();
    },
  ];

  function parseGems(text) {
    const out = {};
    for (const line of text.split(/\n/)) {
      const m = line
        .trim()
        .match(
          /^[№#]?\s*(\d{1,2})\s+(легендарный|legendary|несравненный|nonpareil|мифический|mythic)\s*[х×x]?\s*(\d{1,2})$/i,
        );
      if (!m) continue;
      const gem = GemBook.items.findIndex((g) => g?.id === +m[1]),
        rank =
          [
            "легендарный",
            "несравненный",
            "мифический",
            "legendary",
            "nonpareil",
            "mythic",
          ].indexOf(m[2].toLowerCase()) % 3;
      const id = gem * 3 + rank;
      if (GemBook.items[gem]?.values[rank] != null && +m[3])
        out[id] = (out[id] || 0) + Number(m[3]);
    }
    return out;
  }
  api.parseGems = parseGems;
  pages.sockets = [
    "Ячейки",
    (root, { c, read, save, change, esc, gemName, scanBox }) => {
      const inv = read("inventory", {}),
        used = Planner.equipped(c.gear);
      const label = (id) =>
        esc(gemName(Math.floor(id / 3), id % 3)) + " · " + Sim.ranks[id % 3];
      const q = draw(
        root,
        "sockets",
        "Самоцветы на вещах",
        "В модели можно закрепить до пяти дополнительных камней на вещи. Подбор меняет только первый. Повторы и сложение эффектов экспериментальные.",
        `<div class="tokens"><a href="#hero">Основные ячейки</a><a href="#jewels">Подбор</a><a href="#lab">Бой</a></div>
    <div class="labgrid"><section class="sheet">${select(
      "Предмет",
      "part",
      Sim.slots.map((s, i) => [
        i,
        s + " · " + (c.gear[i].more?.length || 0) + "/5",
      ]),
      0,
    )}
    <label><input id="owned" type="checkbox" checked> Только свободные из инвентаря</label><div id="mount"></div>
    <button id="compareStack">Сравнить правила урона</button><div id="stackResults"></div></section>
    <section class="sheet"><h2>Пополнить инвентарь</h2>По одной записи на строку, например «№2 Легендарный ×3». Сверьте номера по <a href="#gems">таблице</a>. На сайте можно выбрать до 8 снимков.${scanBox()}<button id="previewStock">Проверить</button><div id="stockRows"></div>
    <h2>Расход на слияние</h2>Задайте собственные условия для гарантированного результата.
    <form id="fusion" class="fields">${num("Камней на шаг", "cost", 5, 2, 20)}${num("Шагов редкости", "steps", 1, 1, 6)}${num("Есть исходных", "have", 0, 0, 999999)}<button>Рассчитать</button></form><p id="need"></p></section></div>`,
      );
      q("fusion").onsubmit = (e) => {
        e.preventDefault();
        const n = q("cost").value ** q("steps").value;
        q("need").textContent =
          `Нужно ${n} · не хватает ${Math.max(0, n - q("have").value)}`;
      };
      q("previewStock").onclick = () => {
        const batch = parseGems(q("scan").value),
          items = Object.entries(batch);
        q("stockRows").innerHTML =
          items.map(([id, n]) => `<p>${label(+id)} × ${n}</p>`).join("") +
          (items.length && !items.some(([id, n]) => n + (inv[id] || 0) > 99)
            ? '<button id="addStock">Добавить указанные</button>'
            : "Проверьте строки и лимит 99. Нужны эффекты с правилами расчёта.");
        if (q("addStock"))
          q("addStock").onclick = () => {
            const next = { ...inv };
            for (const [id, n] of items) next[id] = (inv[id] || 0) + n;
            if (save("inventory", next)) route();
          };
      };
      q("scan").oninput = () => q("stockRows").replaceChildren();
      q("compareStack").onclick = () => {
        q("stackResults").textContent = ["Сумма", "Произведение"]
          .map(
            (x, stack) =>
              x + " · " + Planner.score(Planner.evaluate({ ...c, stack }, 10)),
          )
          .join(" / ");
      };
      function render() {
        const i = +q("part").value,
          g = c.gear[i],
          more = g.more || [];
        const items = GemBook.items.flatMap((x, k) =>
          k
            ? x.values.flatMap((v, r) => {
                const id = k * 3 + r,
                  n = (inv[id] || 0) - (used[id] || 0);
                return GemBook.available(k, i, r) &&
                  (n > 0 || !q("owned").checked)
                  ? [[id, label(id) + " · свободно " + Math.max(n, 0)]]
                  : [];
              })
            : [],
        );
        const update = (ids) => {
          change({
            gear: c.gear.map((v, j) => (j === i ? { ...v, more: ids } : v)),
          });
          const owned = q("owned").checked;
          route();
          root.querySelector("#part").value = i;
          root.querySelector("#owned").checked = owned;
          root.querySelector("#part").onchange();
        };
        q("mount").innerHTML =
          `<p>Основной · ${g.gem ? label(g.gem * 3 + g.rank) : "пусто"}</p>` +
          more
            .map(
              (id, k) =>
                `<div class="stat">${label(id)}<button data-remove="${k}">Снять</button></div>`,
            )
            .join("") +
          (more.length >= 5
            ? "Все ячейки заняты"
            : items.length
              ? select("Добавить камень", "extra", items, 0) +
                '<button id="install">Установить</button>'
              : "Нет свободных камней");
        if (q("install"))
          q("install").onclick = () => update([...more, +q("extra").value]);
        q("mount")
          .querySelectorAll("button[data-remove]")
          .forEach(
            (b) =>
              (b.onclick = () =>
                update(more.filter((_, k) => k !== +b.dataset.remove))),
          );
      }
      q("part").onchange = q("owned").onchange = render;
      render();
    },
  ];

  const bounded = (x, min, max) =>
    Math.max(min, Math.min(max, Number.isFinite(x) ? Math.round(x) : min));
  function roster(raw) {
    return (Array.isArray(raw) ? raw : [])
      .slice(0, 12)
      .filter(
        (p) =>
          typeof p?.name === "string" &&
          p.name.trim() &&
          p.skill >= 1 &&
          p.skill <= 23 &&
          Number.isInteger(p.skill),
      )
      .map((p) => {
        const slot = Sim.config({ hm: true, pupils: [p] }).pupils[0];
        return {
          ...slot,
          name: p.name.trim().slice(0, 30),
          base: bounded(p.base, 300, 1000),
          growth: bounded(p.growth, 3, 6),
          path: Array.from({ length: 19 }, (_, i) =>
            bounded(p.path?.[i], 0, 23),
          ),
        };
      });
  }
  api.roster = roster;
  function pairs(list, hm) {
    return list.flatMap((p, i) =>
      list.flatMap((r, j) =>
        i < j && (hm || Math.max(p.skill, r.skill) <= 15) ? [[p, r]] : [],
      ),
    );
  }
  api.pairs = pairs;
  pages.school = [
    "Школа",
    (root, { read, save, c, change, esc, onStop }) => {
      const list = roster(read("roster", [])),
        paths = read("paths", []),
        names = list.map((p, i) => [i, esc(p.name)]),
        sum = (p) =>
          catalog.costs.books.slice(0, p.level).reduce((a, b) => a + b, 0);
      const q = draw(
        root,
        "school",
        "Школа учеников",
        "Настройте ученика и его путь, затем сохраните кандидата из активного слота. Можно сравнить до 12 записей.",
        `<div class="tokens"><a href="#pupils">Настроить навыки и таланты</a><a href="#lab">Бой</a></div>
    <div class="labgrid"><section class="sheet"><h2>Кандидаты · ${list.length}/12</h2><form id="enrol">
    ${select(
      "Активный слот",
      "studentSlot",
      c.pupils.map((p, i) => [
        i,
        i + 1 + " · " + (tree(p.skill)?.ru || "Пусто"),
      ]),
      0,
    )}
    <label>Имя<input id="pname" required maxlength="30"></label>
    <div class="fields">${num("Атака", "initial", 300, 300, 1000)}${num("Рост", "growth", 3, 3, 6)}</div>
    <button class="btn" id="admit" ${list.length >= 12 ? "disabled" : ""}>В школу</button><p id="enrolNote"></p></form>
    ${list
      .map(
        (p, i) =>
          `<details><summary>${esc(p.name)} · ${tree(p.skill).ru}</summary><p>Атака ${p.base} · рост ${p.growth} · шаг ${p.level} · вложено книг ${sum(p)} · осталось до 19-го ${4783 - sum(p)}</p><p>${p.talents.map((k) => Sim.talents[k][0]).join(" · ") || "Без талантов"}</p><p>${
            p.path
              .map((x, j) => (x ? j + 2 + ". " + tree(x).ru : ""))
              .filter(Boolean)
              .join(" · ") || "Путь не записан"
          }</p><button data-expel="${i}">Удалить запись</button></details>`,
      )
      .join("")}</section>
    <section class="sheet"><h2>Лучшая пара</h2><p>Перебор всех пар для режима ${c.hm ? "ХМ" : "обычный"} по 5 одинаковым сценариям. Оцениваем стартовый навык, шаг и зелёные таланты. Атака и рост записаны для справки. Порядок слотов фиксирован по списку.</p>
    <button id="duos">Сравнить пары</button><div id="ranking"></div>
    <h2>Наследование</h2><p>По наблюдениям игроков, навыки сохраняются, таланты могут смениться. Сценарий полной замены талантов можно оценить без изменения состава. Вероятности неизвестны. ${source("1gg0n2b/comment/lum9nwu", "31.10.2024")} · ${source("1afegx9", "Параметры 31.01.2024")}</p>
    ${list.length > 1 ? select("Ученик", "mainP", names, 0) + select("Донор", "donor", names, 1) + '<button id="forecast">Сравнить в первом слоте</button><p id="impact"></p>' : "Добавьте двоих учеников"}</section></div>`,
      );
      q("enrol").onsubmit = (e) => {
        e.preventDefault();
        const i = +q("studentSlot").value,
          p = c.pupils[i];
        if (!p.skill || !q("pname").value.trim()) {
          q("enrolNote").textContent = "Нужны имя и стартовый навык.";
          return;
        }
        if (
          save(
            "roster",
            roster([
              ...list,
              {
                ...p,
                path: paths?.[i],
                name: q("pname").value,
                base: +q("initial").value,
                growth: +q("growth").value,
              },
            ]),
          )
        )
          route();
      };
      root.querySelectorAll("[data-expel]").forEach(
        (b) =>
          (b.onclick = () => {
            if (
              save(
                "roster",
                list.filter((_, k) => k !== +b.dataset.expel),
              )
            )
              route();
          }),
      );
      const trial = (pupils) =>
        Planner.evaluate(Sim.config({ ...c, pupils }), 5);
      if (q("forecast"))
        q("forecast").onclick = () => {
          const p = list[q("mainP").value],
            d = list[q("donor").value];
          q("impact").textContent =
            p === d || (!c.hm && p.skill > 15)
              ? "Выберите разных учеников и доступный навык."
              : Planner.score(trial([p])) +
                " → " +
                Planner.score(trial([{ ...p, talents: d.talents }]));
        };
      let stopped = false;
      onStop(() => (stopped = true));
      q("duos").onclick = async () => {
        const options = pairs(list, c.hm),
          rows = [];
        q("duos").disabled = true;
        for (const pair of options) {
          if (stopped) return;
          rows.push({ ...trial(pair), pair });
          q("ranking").textContent = rows.length + " / " + options.length;
          await wait();
        }
        rows.sort(Planner.compare);
        q("ranking").innerHTML = rows.length
          ? "Сейчас · " +
            Planner.score(trial(c.pupils)) +
            rows
              .map(
                ({ pair, ...r }, i) =>
                  `<p>${pair.map((p) => esc(p.name)).join(" + ")}<br>${Planner.score(r)}</p><button data-duo="${i}">Взять пару и её пути</button>`,
              )
              .join("")
          : "Нужны два ученика с доступными навыками";
        root.querySelectorAll("[data-duo]").forEach(
          (b) =>
            (b.onclick = () => {
              const pupils = rows[+b.dataset.duo].pair;
              if (
                save(
                  "paths",
                  pupils.map((p) => p.path),
                )
              ) {
                change({ pupils });
                location.hash = "pupils";
              }
            }),
        );
        q("duos").disabled = false;
      };
    },
  ];

  function wallCost(from, to, a, b, l, h) {
    const range = (arr, x, y) => arr.slice(x, y).reduce((s, n) => s + n, 0);
    return {
      stones: range(Planner.stones, from, to),
      coins: range([20000, 50000, 120000], a, b),
      cores: range([25, 100, 500], l - 1, h - 1),
    };
  }
  api.wallCost = wallCost;
  pages.walls = [
    "Стена",
    (root, { c, change }) => {
      const f = c.fort || { shield: 0, reduce: 0, pulse: 0, heal: 0 },
        mats = ["Земля", "Камень · 10", "Сталь · 20", "Магия · 30"].map(
          (x, i) => [i, x],
        );
      const q = draw(
        root,
        "walls",
        "Защита стены",
        "Стоимость переходов по таблице игроков. Параметры боя задаются отдельно и не выводятся из материала.",
        `<div class="labgrid"><section class="sheet"><h2>План развития</h2><form id="costWall"><div class="fields">${num("Уровень", "currentW", 0, 0, 33)}${num("Цель", "targetW", 33, 0, 33)}${select("Материал", "oldW", mats, 0)}${select("Дойти до", "newW", mats, 3)}${num("Умение", "oldC", 1, 1, 4)}${num("Повысить до", "newC", 4, 1, 4)}</div><button>Рассчитать</button><p id="costsW"></p></form><a href="#growth">Этапы открытия умений</a> · ${source("1904we1/comment/kgm3jrk", "06.01.2024")}</section>
    <section class="sheet"><h2>Эксперимент · ${c.fort ? "включён" : "выключен"}</h2><form id="fort"><div class="fields">${num("Щит на бой, HP", "shield", f.shield, 0, 5000)}${num("Защита после брони, %", "reduce", f.reduce, 0, 90)}${num("Ремонт за волну", "heal", f.heal, 0, 500)}${num("Пауза врагов, шагов", "pulse", f.pulse, 0, 10)}</div>
    <small>Раз в пять секунд обычные враги на последних 40% пути останавливаются на указанное число шагов по 0,1 с. Щит расходуется после защиты.</small>
    <button id="weigh">Проверить</button> <button class="btn" id="useFort">Применить</button></form><button id="offFort">Отключить</button><div id="fortResult"></div></section></div>`,
      );
      q("costWall").onsubmit = (e) => {
        e.preventDefault();
        const a = ["currentW", "targetW", "oldW", "newW", "oldC", "newC"].map(
            (k) => +q(k).value,
          ),
          r = wallCost(...a);
        q("costsW").textContent =
          a[0] > a[1] || a[2] > a[3] || a[4] > a[5] || a[1] < a[3] * 10
            ? "Проверьте уровни и условие материала"
            : `Рунные камни · ${r.stones} / монеты · ${r.coins} / ядра · ${r.cores}`;
      };
      q("costWall").requestSubmit();
      q("fort").onsubmit = (e) => {
        e.preventDefault();
        const fort = Object.fromEntries(
          Object.keys(f).map((k) => [k, +q(k).value]),
        );
        if (e.submitter === q("useFort")) {
          change({ fort });
          location.hash = "lab";
          return;
        }
        const r = Sim.run({ ...c, fort });
        q("fortResult").innerHTML =
          `<p>Без усилений · ${Planner.score(Planner.evaluate({ ...c, fort: null }, 10))}</p><p>С ними · ${Planner.score(Planner.evaluate({ ...c, fort }, 10))}</p><p>Первый бой · поглощено ${r.events.blocked}, ремонт ${r.events.restored}, остановок ${r.events.pulses}</p>`;
      };
      q("offFort").onclick = () => {
        change({ fort: null });
        route();
      };
    },
  ];

  const foes = () => Sim.monsters.map((m, i) => [i + 1, m[0]]);
  pages.matrix = [
    "Сопротивления",
    (root, { c }) => {
      const q = draw(
        root,
        "matrix",
        "Какие навыки сработают",
        `${Sim.monsters.length} противников и ${Sim.trees.length} навыка. Прочерк означает, что прямых сведений об уроне нет. Совет игрока сам по себе не доказывает уязвимость.`,
        `<div class="sheet">${select("Навык", "which", [[0, "Весь билд"], ...Sim.trees.map((t) => [t.source, t.ru])], 0)}<a href="#arena">Настроить волны</a><div id="matrixRows"></div></div>`,
      );
      (q("which").onchange = () => {
        const ids = +q("which").value ? [+q("which").value] : c.skills;
        q("matrixRows").innerHTML = Sim.monsters
          .map(([ru, en, kind, desc, blocked, good, url, date], i) => {
            const p = Sim.traits(i + 1);
            return `<details open><summary>${ru} · ${kind}</summary><p>${desc}</p>${ids.map((id) => `<div class="stat"><span>${tree(id).ru}</span><b>${Sim.traitResistance(p, id) === 100 ? "Не наносит урон" : Sim.traitResistance(p, id) < 0 ? "Уязвимость" : Sim.traitResistance(p,id) > 0 ? `Урон −${Sim.traitResistance(p,id)}%` : good.includes(id) ? "Совет игроков" : "—"}</b></div>`).join("")}${source(url, date)}</details>`;
          })
          .join("");
      })();
    },
  ];
  const modes = ["Свои волны", "Бездна", "Только боссы", "Марафон"];
  pages.arena = [
    "Волны",
    (root, { c, change }) => {
      const a = c.arena || { mode: 0, floor: 1, rows: [] };
      const q = draw(
        root,
        "wavesLab",
        "Редактор волн",
        "Задайте противника, число целей и множители относительно модели. Босс заменяет последнюю цель. Свои волны имеют приоритет над общим противником.",
        `<div class="sheet"><form id="waveForm"><div class="fields">${select(
          "Режим",
          "arenaMode",
          modes.map((s, i) => [i, s]),
          a.mode,
        )}${num("Этаж или раунд", "floorA", a.floor, 1, 999)}${num("Волны", "waveN", c.waves, 2, 20)}</div><p>В режиме боссов одна цель за волну. В марафоне после победы можно запустить новый раунд с полной стеной, новым набором карт и ещё +15% базовых HP врагов. До 999 раундов.</p><p>Дальний удар срабатывает один раз на 55% пути. Призыв добавляет помощника с половиной HP обычной цели. Все параметры учебные.</p><p id="floorNote"></p>
    <small>Бездна · оценка по ${source("1cjp2qx/comment/l2how32", "обсуждению 04.05.2024")}. За этаж вычитаем из длительности контроля 0,5 п.п. у обычных целей и 1 п.п. у босса, до нуля. Отбрасывание не меняется. Версия игры неизвестна.</small>
    <div id="waveRows">${Array.from({ length: 20 }, (_, i) => {
      const [m, n, h, s, b, d = 0] = a.rows[i] || [
        c.trial,
        8 + i,
        100,
        100,
        i % 2,
      ];
      return `<details id="line${i}" ${i ? "" : "open"}><summary>Волна ${i + 1}</summary><div class="fields">${select("Противник", "m" + i, [[0, "Учебные профили"], ...foes()], m)}${num("Цели", "n" + i, n, 1, 40)}${num("HP, %", "h" + i, h, 25, 500)}${num("Скорость, %", "s" + i, s, 25, 200)}${select(
        "Босс",
        "b" + i,
        [
          [0, "Нет"],
          [1, "Да"],
        ],
        b,
      )}${select(
        "Поведение",
        "d" + i,
        [
          [0, "Прямо"],
          [1, "Зигзаг"],
          [2, "Дальний удар"],
          [3, "Призыв"],
        ],
        d,
      )}</div></details>`;
    }).join(
      "",
    )}</div><button id="applyWaves" class="btn">Применить к бою</button></form><button id="resetWaves">Вернуть стандартные волны</button></div>`,
      );
      const val = (k) => +q(k).value;
      (q("waveN").oninput = () => {
        for (let i = 0; i < 20; i++) {
          const hidden = i >= val("waveN");
          q("line" + i).hidden = hidden;
          q("line" + i)
            .querySelectorAll("input,select")
            .forEach((el) => (el.disabled = hidden));
        }
      })();
      (q("floorA").oninput = () =>
        (q("floorNote").textContent =
          `На этом этаже Бездны до бонусов останется ${Math.max(0, 100 - val("floorA") / 2)}% / ${Math.max(0, 100 - val("floorA"))}% длительности.`))();
      q("waveForm").onsubmit = (e) => {
        e.preventDefault();
        const waves = val("waveN");
        change({
          waves,
          arena: {
            mode: val("arenaMode"),
            floor: val("floorA"),
            rows: Array.from({ length: waves }, (_, i) =>
              ["m", "n", "h", "s", "b", "d"].map((k) => val(k + i)),
            ),
          },
        });
        location.hash = "lab";
      };
      q("resetWaves").onclick = () => {
        change({ arena: null });
        location.hash = "lab";
      };
    },
  ];

  function heat(r, wave, key) {
    const values = Array(72).fill(0);
    for (const f of r.frames)
      if (!wave || f.wave === wave) {
        const samples =
          key === "lost" ? f.impacts : key === "held" ? f.mobs : f.fx;
        for (const m of samples) {
          const i =
            bounded(Math.floor(m.x * 12), 0, 11) +
            12 * bounded(Math.floor(m.y * 6), 0, 5);
          values[i] += key === "held" ? +m.cc : m[key] || 0;
        }
      }
    return values;
  }
  api.heat = heat;
  pages.heat = [
    "Разбор",
    (root, { c }) => {
      const code = Planner.encode(c),
        chosen = api.review?.code === code ? api.review.chosen : [],
        r = Sim.run(c, { capture: true, choices: chosen });
      const layers = [
        ["dealt", "Урон по целям"],
        ["blocked", "Срез и щиты"],
        ["over", "Избыточный урон"],
        ["lost", "Потери стены"],
        ["held", "Шаги контроля"],
      ];
      const q = draw(
        root,
        "heatView",
        "Карта боя",
        `Этап ${c.stage} · ${r.won ? "победа" : "поражение"} · ${chosen.length ? "последний просмотренный бой" : "автовыбор карт"}. Ярче участки с большей суммой. Стена внизу.`,
        `<div class="labgrid">
    <section class="sheet"><div class="fields">${select("Карта", "layer", layers, "dealt")}${select("Период", "moment", [[0, "Весь бой"], ...r.history.map((h) => [h.wave, "Волна " + h.wave])], 0)}</div>
    <canvas id="thermal" width="984" height="760" style="width:100%" aria-label="Карта показателей и состав"></canvas>
    <p id="totals"></p><small>Промахи и уклонения без попаданий не входят в срез. Избыточный урон превышает оставшиеся HP. Контроль измеряется в шагах цели по 0,1 с.</small>
    ${location.hostname === "doodlelab.invalid" ? "Сохраните снимок экрана." : '<button id="saveMap">Скачать PNG</button> <button id="printMap">Печать / PDF</button>'}</section>
    <section class="sheet"><h2>Если выбрать иначе</h2><p>До выбранной карты повторяем бой. После неё автоматически выбираем первый вариант. Сравнение на одном seed.</p>
    ${
      r.decisions.length
        ? select(
            "Момент выбора",
            "branch",
            r.decisions.map((d, i) => [i, i + 1 + " · " + Sim.card(d.pick).ru]),
            0,
          )
        : "В этом бою карт не было."
    }
    <div id="alternatives"></div><h2>Вклад навыков</h2>${Object.entries(r.stats)
      .map(
        ([k, s]) =>
          `<p>${tree(+k)?.ru || "Ученик " + k.slice(1)} · ${s.damage} урона / ${s.kills} убийств</p>`,
      )
      .join("")}<a href="#lab">К бою</a></section></div>`,
      );
      const canvas = q("thermal"),
        ctx = canvas.getContext("2d");
      function paint() {
        const key = q("layer").value,
          vals = heat(r, +q("moment").value, key),
          max = Math.max(...vals),
          total = vals.reduce((s, n) => s + n, 0);
        ctx.fillStyle = "#101e36";
        ctx.fillRect(0, 0, 984, 760);
        function label(x, y, t, col = "#eefffa", size = 23, width = 930) {
          ctx.fillStyle = col;
          ctx.font = "bold " + size + "px Manrope, sans-serif";
          ctx.fillText(t, x, y, width);
        }
        label(
          25,
          45,
          "DOODLE LAB   /   " +
            q("layer").selectedOptions[0].text +
            "   •   " +
            q("moment").selectedOptions[0].text,
          "#80edd2",
          30,
        );
        const note = `Сумма ${total} · максимум ${max} · этап ${c.stage} · seed ${c.seed}`;
        label(25, 87, note);
        q("totals").textContent = note;
        vals.forEach((v, i) => {
          const x = 25 + 78 * (i % 12),
            y = 112 + 69 * Math.floor(i / 12),
            z = Math.sqrt(v / Math.max(1, max));
          ctx.fillStyle = `hsl(${224 - 61 * z} 65% ${20 + 47 * z}%)`;
          ctx.fillRect(x, y, 74, 65);
          if (v)
            label(x + 6, y + 38, v, z > 0.49 ? "#0c1734" : "white", 19, 62);
        });
        ctx.fillStyle = "#ffc96b";
        ctx.fillRect(25, 533, 932, 8);
        label(
          25,
          586,
          `Стена ${r.wall} / ${r.maxWall} · прорывы ${r.escaped} · убийства ${r.kills}`,
        );
        label(
          25,
          630,
          c.skills
            .map((id) => tree(id).ru + " " + (c.levels[id] ?? c.level))
            .join(" / "),
        );
        label(
          25,
          674,
          Sim.slots.map((s, i) => s + " " + c.gear[i].level).join(" / "),
        );
        label(
          25,
          722,
          "Учебная модель   •   konovar68.github.io/doodle-lab-site",
          "#bcb9ff",
        );
      }
      q("moment").onchange = q("layer").onchange = paint;
      paint();
      if (q("saveMap")) {
        q("saveMap").onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL();
          a.download = "DoodleLab-" + c.seed + ".png";
          a.click();
        };
        q("printMap").onclick = () => window.print();
      }
      if (q("branch"))
        (q("branch").onchange = () => {
          const i = +q("branch").value,
            d = r.decisions[i];
          q("alternatives").innerHTML = d.offers
            .map((id) => {
              const alt = Sim.run(c, {
                choices: [...r.chosen.slice(0, i), id],
              });
              return `<p><b>${id === d.pick ? "✓ " : ""}${Sim.card(id).ru}</b><br>Стена ${alt.wall} HP · побеждено ${alt.kills} · прорывы ${alt.escaped}</p>`;
            })
            .join("");
        })();
    },
  ];

  const goals = [
    "Победа и стена",
    "Урон в секунду",
    "Контроль",
    "Без потерь стены",
    "Урон боссам",
  ];
  function grade(build, goal, count, test = false) {
    const sample = test
      ? { ...build, seed: 1 + ((build.seed + 999) % 99999999) }
      : build;
    const r = Planner.evaluate(sample, count);
    return {
      ...r,
      build,
      metric: [r.wins, r.dps, r.control * 100, r.clean, r.boss][goal],
    };
  }
  const rankPlans = (a, b) =>
    b.metric - a.metric ||
    Planner.compare(a, b) ||
    a.steps.length - b.steps.length;
  async function searchPlan(c, wallet, pool, goal, depth, step) {
    const start = { ...grade(c, goal, 3), steps: [], wallet },
      seen = new Set([Planner.encode(c)]),
      all = [start];
    let beam = [start],
      trials = 1;
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (const row of beam) {
        const cfg = row.build;
        const moves = Planner.offers(cfg, row.wallet).filter(
          (x) => x.affordable,
        );
        if (d === 0)
          for (const id of pool)
            if (!cfg.skills.includes(id)) {
              for (const old of cfg.skills)
                moves.push({
                  name: tree(old).ru + " → " + tree(id).ru,
                  build: {
                    ...cfg,
                    skills: cfg.skills.map((x) => (x === old ? id : x)),
                  },
                  remaining: row.wallet,
                });
              if (cfg.skills.length < cfg.slots)
                moves.push({
                  name: "Добавить " + tree(id).ru,
                  build: { ...cfg, skills: [...cfg.skills, id] },
                  remaining: row.wallet,
                });
            }
        for (const m of moves) {
          const k = Planner.encode(m.build);
          if (seen.has(k)) continue;
          seen.add(k);
          next.push({
            ...grade(m.build, goal, 3),
            wallet: m.remaining,
            steps: [...row.steps, m.name],
          });
          if (++trials % 5 === 0 && !(await step(trials))) return null;
        }
      }
      beam = next.sort(rankPlans).slice(0, 5);
      all.push(...beam);
    }
    const best = all.sort(rankPlans)[0],
      free = all.filter((x) => x.wallet === wallet).sort(rankPlans)[0];
    const finalists = [...new Set([start, free, best])].map((r) => ({
      ...r,
      ...grade(r.build, goal, 12, true),
    }));
    return { trials, finalists };
  }
  api.searchPlan = searchPlan;
  pages.solver = [
    "Стратегия",
    (root, { read, c, change, onStop }) => {
      const allowed = read("allowed", null),
        pool = Sim.trees
          .map((t) => t.source)
          .filter(
            (id) =>
              (c.hm || id <= 15) &&
              (!Array.isArray(allowed) || allowed.includes(id)),
          ),
        wallet = Planner.budget(read("wallet", {}));
      const q = draw(
        root,
        "solver",
        "Стратегия на этап",
        "Сравните перестановку навыков с покупками за имеющиеся ресурсы. Поиск учитывает текущие волны и ограничения ХМ.",
        `<div class="tokens"><a href="#mission">Доступные навыки</a><a href="#advisor">Бюджет</a><a href="#arena">Волны</a><a href="#analysis">Карты с экрана</a></div>
    <div class="labgrid"><section class="sheet"><h2>Этап ${c.stage} · ${c.hm ? "ХМ" : "Обычный"}</h2><p>${c.skills.map((id) => tree(id).ru).join(" · ")}</p>
    ${select(
      "Цель",
      "priority",
      goals.map((s, i) => [i, s]),
      0,
    )}
    ${select(
      "Шагов",
      "depth",
      [
        [1, "Один"],
        [2, "До двух"],
        [3, "До трёх"],
        [4, "До четырёх"],
      ],
      2,
    )}
    <p>Проверяем одну бесплатную замену или добавление в начале и улучшения за ресурсы. Оставляем до пяти вариантов после каждого шага. Первичный отбор на трёх сценариях, проверка лидеров на 12 других одинаковых сценариях.</p>
    <button class="btn" id="solvePath">Найти варианты</button> <button id="cancelPath" hidden>Остановить</button><p id="countPaths" role="status"></p></section>
    <section class="sheet"><h2>Проверка результата</h2><div id="frontier">Урон по боссам сравнивайте на волнах с боссом. Без потерь засчитываются только победы без урона стене, даже если её позже отремонтировали.</div></section></div>`,
      );
      let cancel = false;
      onStop(() => (cancel = true));
      q("cancelPath").onclick = () => (cancel = true);
      q("solvePath").onclick = async () => {
        if (c.skills.some((id) => !pool.includes(id))) {
          q("countPaths").textContent =
            "В билде есть недоступный навык. Проверьте список доступных.";
          return;
        }
        const goal = +q("priority").value;
        cancel = false;
        q("solvePath").disabled = true;
        q("cancelPath").hidden = false;
        q("frontier").replaceChildren();
        const out = await searchPlan(
          c,
          wallet,
          pool,
          goal,
          +q("depth").value,
          async (n) => {
            q("countPaths").textContent = "Проверено · " + n;
            await wait();
            return !cancel;
          },
        );
        q("solvePath").disabled = false;
        q("cancelPath").hidden = true;
        q("countPaths").textContent = out
          ? "Проверено вариантов · " + out.trials
          : "Поиск остановлен";
        if (!out) return;
        const base = out.finalists[0];
        q("frontier").innerHTML =
          out.finalists
            .map((r, i) => {
              const cost = Object.keys(wallet)
                .filter((k) => wallet[k] > r.wallet[k])
                .map((k) => Planner.units[k] + " −" + (wallet[k] - r.wallet[k]))
                .join(" · ");
              return `<h3>${i ? cost || "Без затрат" : "Сейчас"}</h3>${r.steps.map((s) => `<p>→ ${s}</p>`).join("")}<b>${goals[goal]} · ${r.metric.toFixed(2)}</b><p>${Planner.score(r)}</p>${i ? (rankPlans(r, base) < 0 ? "Улучшение на проверке" : "Выигрыш не подтверждён") + `<p><button data-test-plan="${i}">Испытать без списания</button></p>` : ""}`;
            })
            .join("") +
          (out.finalists.length === 1 ? "Преимущества не найдено." : "");
        root.querySelectorAll("[data-test-plan]").forEach(
          (b) =>
            (b.onclick = () => {
              change(out.finalists[+b.dataset.testPlan].build);
              location.hash = "lab";
            }),
        );
      };
    },
  ];

  const sectionsHome = [
    [
      "К бою",
      "Battle",
      "league Турнир сборок|draft Тренажёр карт|guide100 План прохождения|aicoach Doodle AI Coach · Видео боя|map Карта прохождения|odds Шанс победы|film Разбор видео|campaign Этапы|coach Выбор карты|lab Бой|arena Волны|physics Механика и видео|solver Стратегия|heat Разбор|mission Прохождение|walls Стена|analysis Сравнение|stages Подбор|calibrate Сверка|validation Серии боёв",
      "Build tournament|Card training|Stage strategy|Doodle AI Coach · Battle video|Progress map|Win estimate|Video analysis|Stages|Card coach|Battle|Waves|Mechanics and video|Strategy|Heatmap|Stage guide|Barrier|Compare|Build finder|Calibration|Validation",
    ],
    [
      "Справочник",
      "Guide",
      "facts Поиск по фактам|evidence Карты ХМ в бою|synergy Карта синергий|intel Проверка данных|atlas Навыки|hard ХМ|audit Проверка карт|buildpath Конструктор|en EN · Skills|bestiary Бестиарий|matrix Сопротивления|enemies Противники",
      "Source finder|Hard Mode picks|Synergies|Evidence|Skills|Hard mode|Audit|Card paths|EN · Skills|Bestiary|Resistances|Enemies",
    ],
    [
      "Мой маг",
      "My wizard",
      "account Профиль из видео и снимков|runebag Мешок рун|mirror Снимок мага|profiles Профили|vault Копии|hero Герой|scan Импорт|gems Самоцветы|jeweltable Таблица камней|impact Вклад камней|inventory Инвентарь|jewels Подбор камней|sockets Ячейки|school Школа|pupils Ученики",
      "Profile from video or screenshots|Rune bag|Wizard snapshot|Profiles|Backups|Hero|Import|Gems|Gem table|Gem impact|Inventory|Gem finder|Sockets|School|Pupils",
    ],
    [
      "Ресурсы",
      "Resources",
      "future Прогноз на 7, 30 и 90 дней|returns Окупаемость|events События и коды|upgrade Прокачка|equipment Вещи|growth Рунные камни|advisor Бюджет|economy Календарь",
      "7, 30 and 90 day forecast|Upgrade value|Events and codes|Upgrades|Gear|Runestones|Budget|Calendar",
    ],
    [
      "Совместная работа",
      "Community",
      "favorites Избранные сборки|offline Работа без сети|archive Архив и авторы|community Сообщество|workshop Мастерская|library Билды|updates Источники|download Файлы",
      "Saved builds|Offline mode|Archive and authors|Community|Workshop|Builds|Sources|Files",
    ],
  ];
  pages.home = [
    "Главная",
    (root, { c, esc }, lang) => {
      const en = lang === 1 || (!Number.isInteger(lang) && Locale.english()),
        word = (a, b) => (en ? b : a);
      const groups = sectionsHome.map(([ru, eng, links, labels]) => [
        word(ru, eng),
        links
          .split("|")
          .map((s, i) => [
            s.split(" ")[0],
            s.slice(s.indexOf(" ") + 1),
            labels.split("|")[i],
          ]),
      ]);
      const links = groups.flatMap(([, items]) => items);
      const entries = [
        ...links,
        ...catalog.hardExtras.map(t => ["skill/"+t.source,t.ru,t.en,t.alias||""]),
        ...battleCards().map(item => ["skill/"+item.skill+"/v"+item.key.split("-")[1],item.ru,item.en,item.effect]),
        ...Sim.trees.flatMap((t) => [
          [en ? "en/" + t.source : "skill/" + t.source, t.ru, t.en],
          ...t.nodes.map((n) => [
            (en ? "en/" : "skill/") + t.source + "/" + n.id,
            t.ru + " · " + n.ru,
            t.en + " · " + n.en,
            n.effect,
          ]),
        ]),
        ...GemBook.rows.map((g) => [
          "gems/" + g.id,
          "№" + g.id + " · " + g.name,
          "Gem " + g.id + " · " + g.name,
        ]),
        ...Sim.monsters.map((m) => ["matrix", m[0], m[1]]),
      ];
      const tiles = (items) =>
        items
          .map(
            ([path, ru, eng]) =>
              `<a href="#${path}">${esc(word(ru, eng))}<span aria-hidden="true">›</span></a>`,
          )
          .join("");
      const stats = Sim.bonuses(c);
      root.innerHTML = `<section class="startPanel"><div><div class="topline">DOODLE LAB · ${catalog.doodleLab.slice(0,-2)} <a translate="no" data-language="${en ? 0 : 1}" href="#home/${en ? 0 : 1}">${word("English", "Русский")}</a></div>
    <h1>${word("Этап", "Stage")} ${c.stage} · ${c.hm ? word("ХМ", "Hard") : word("Обычный", "Normal")}</h1>
    <p>${word("Атака", "Attack")} ${stats.attack} · ${word("Стена", "Wall")} ${stats.hp} HP · ${word("Волны", "Waves")} ${c.waves}</p>
    <div class="spellsHome">${c.skills.map((i) => `<a href="#${en ? "en" : "skill"}/${i}" aria-label="${word(tree(i).ru, tree(i).en)}">${drawing(i)}<b>${c.levels[i] ?? c.level}</b></a>`).join("")}</div>
    <div class="tokens"><a class="btn" href="#lab">${word("Начать бой", "Battle")} →</a><a href="#profiles">${word("Мой профиль", "My profile")}</a></div></div><img src="assets/mage.svg" alt=""></section>
    <div class="quickLaunch">${[
      ["aicoach", "video", "Разобрать видео", "Analyze video"],
      ["account/video", "gems", "Импорт мага", "Import wizard"],
      ["future", "calc", "План развития", "Forecast"],
      ["league", "lab", "Турнир", "Tournament"],
    ]
      .map(
        ([path, i, ru, en]) =>
          `<a href="#${path}">${icon(i, 22)}${word(ru, en)}</a>`,
      )
      .join("")}</div>
    <label class="findAll">${icon("search")}<input type="search" id="global" placeholder="${word("Поиск по справочнику", "Skill, card, gem or tool")}" aria-label="${word("Поиск по сайту", "Search")}"></label>
    ${en ? "<p>English uses a local dictionary with machine translations. Check the original sources for disputed mechanics.</p>" : ""}
    <div class="homeFilters" id="homeFilters" role="group" aria-label="${word("Раздел","Section")}">
    ${[word("Все","All"), ...groups.map(x=>x[0])].map((name,i)=>`<button data-section="${i}" aria-pressed="${!i}">${name}</button>`).join("")}</div>
    <div class="launchGrid" id="launchpad"></div>
    <div class="tokens"><a href="#offline">${word("Установить и подготовить к работе без сети","Set up offline access")} →</a></div>`;
      const field = root.querySelector("#global"),
        grid = root.querySelector("#launchpad");
      const filters = root.querySelector("#homeFilters");
      let section = 0;
      filters.onclick = e => {
        const b = e.target.closest("[data-section]");
        if (!b) return;
        section = +b.dataset.section;
        field.value = "";
        field.oninput();
      };
      (field.oninput = () => {
        const keys = text(field.value.trim()).split(/\s+/);
        if (keys[0]) section = 0;
        for (const b of filters.children)
          b.setAttribute("aria-pressed", +b.dataset.section===section);
        grid.classList.toggle("singleGroup",!!section || !!keys[0]);
        const hits = entries.filter(([, ...s]) =>
          keys.every((k) => text(s.join(" ")).includes(k)),
        );
        grid.innerHTML = keys[0]
          ? `<section><h2>${word("Найдено", "Results")} · ${hits.length}</h2>${tiles(hits)}</section>`
          : groups
              .map(
                ([name, items], i) => section && section !== i+1 ? "" :
                  `<section><h2>${icon(["lab", "atlas", "gems", "calc", "bookmark"][i])}${name}</h2>${tiles(items)}</section>`,
              )
              .join("");
      })();
    },
  ];

  const pack = (a) =>
    btoa(Array.from(new Uint8Array(a), (v) => String.fromCharCode(v)).join(""));
  const unpack = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
  async function keyFor(phrase, salt) {
    if (phrase.length < 12) throw Error();
    const base = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(phrase),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  }
  async function seal(p, phrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16)),
      iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      await keyFor(phrase, salt),
      new TextEncoder().encode(JSON.stringify(Journey.clean(p))),
    );
    return ["DL20", pack(salt), pack(iv), pack(cipher)].join(".");
  }
  async function openCopy(code, phrase) {
    if (code.length > 96000) throw Error();
    const parts = code.trim().split(".");
    if (parts.length !== 4 || parts[0] !== "DL20") throw Error();
    const [salt, iv, cipher] = parts.slice(1).map(unpack);
    if (salt.length !== 16 || iv.length !== 12) throw Error();
    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      await keyFor(phrase, salt),
      cipher,
    );
    return Journey.clean(JSON.parse(new TextDecoder().decode(data)));
  }
  function endpoint(address) {
    const url = new URL(address);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname.endsWith("/")
    )
      throw Error();
    return url.href;
  }
  api.endpoint = endpoint;
  pages.vault = [
    "Защищённые копии",
    (root, { read, c, save, onStop }) => {
      const online = !document.documentElement.hasAttribute("data-offline");
      const q = draw(
        root,
        "vault",
        "Защищённая копия",
        "Билд, инвентарь, ученики, пути и календарь текущего мага. Журнал и остальные профили не включены. Восстановление добавит отдельный профиль.",
        `<div class="labgrid">
    <section class="sheet"><h2>Код для переноса</h2>
    <label>Имя копии<input id="copyName" maxlength="40" value="Мой маг"></label>
    <label>Пароль копии<input type="password" id="phrase" autocomplete="new-password" maxlength="256"></label><small>Минимум 12 символов. Сохраните пароль отдельно. Восстановить его нельзя. Шифрование AES-GCM выполняется на устройстве.</small>
    <button id="seal">Зашифровать профиль</button>
    <label>Зашифрованный текст<textarea id="encrypted" rows="4" maxlength="96000" spellcheck="false"></textarea></label>
    <button id="clip">Копировать код</button> <button id="unseal">Добавить из кода</button>
    <p id="vaultNote" role="status"></p><a href="#profiles">К профилям</a></section>
    <section class="sheet"><h2>Личный сервер</h2>${
      online
        ? `<p>Для ручной синхронизации нужен свой HTTPS WebDAV с CORS, GET, PUT и поддержкой ETag. Укажите полный адрес файла на доверенном сервере. Используйте отдельный пароль приложения.</p>
    <label>Адрес файла<input id="dest" type="url" placeholder="https://example.org/dav/mage.dl"></label>
    <label>Логин<input id="userDav" autocomplete="off"></label>
    <label>Пароль приложения<input id="authDav" type="password" autocomplete="off"></label>
    <small>Доступы не сохраняются приложением. Загрузка добавляет профиль. Запись отправляет активного мага и создаёт файл, если его нет. Для обновления сначала загрузите файл на этой странице. При изменении файла сервер должен отклонить запись.</small>
    <button id="pull">Загрузить с сервера</button> <button id="push">Записать на сервер</button><div id="copyDiff" hidden></div><p id="remoteNote" role="status"></p>`
        : "В автономной версии используйте код для переноса. Ручная синхронизация доступна на сайте."
    }</section></div>`,
      );
      const ctrl = new AbortController();
      onStop(() => ctrl.abort());
      let last = null;
      const add = (p) => {
        const list = read("people", []);
        if (
          !Array.isArray(list) ||
          list.length >= 25 ||
          !save("people", [p, ...list])
        )
          throw Error();
        return "Добавлен профиль «" + p.name + "»";
      };
      const snapshot = () =>
        Journey.clean({
          schema: 1,
          name: q("copyName").value,
          c,
          ...Object.fromEntries(
            [
              "mapStars",
              "inventory",
              "roster",
              "paths",
              "daily",
              "wallet",
              "allowed",
              "goals",
            ].map((k) => [k, read(k, null)]),
          ),
        });
      const bind = (id, fn, remote = false) => {
        const b = q(id);
        if (!b) return;
        b.onclick = async () => {
          const note = q(remote ? "remoteNote" : "vaultNote");
          note.textContent = "Подготовка…";
          root
            .querySelectorAll("button,input,textarea")
            .forEach((el) => (el.disabled = true));
          try {
            if (!globalThis.crypto?.subtle) {
              note.textContent = "Шифрование недоступно в этом браузере.";
              return;
            }
            note.textContent = await fn(q("phrase").value);
          } catch {
            note.textContent = remote
              ? "Синхронизация не выполнена. Проверьте адрес, пароли, CORS, версию файла и место для профиля."
              : "Проверьте имя, пароль, код и свободное место в профилях.";
          } finally {
            root
              .querySelectorAll("button,input,textarea")
              .forEach((el) => (el.disabled = false));
          }
        };
      };
      bind("seal", async (pass) => {
        q("encrypted").value = await seal(snapshot(), pass);
        return "Код готов";
      });
      bind("clip", async () => {
        if (!q("encrypted").value) return "Сначала подготовьте код";
        try {
          await navigator.clipboard.writeText(q("encrypted").value);
          return "Скопировано";
        } catch {
          return "Выделите и скопируйте код вручную";
        }
      });
      bind("unseal", async (pass) =>
        add(await openCopy(q("encrypted").value, pass)),
      );
      const clearPreview = () => {
        if (q("copyDiff")) {
          q("copyDiff").replaceChildren();
          q("copyDiff").hidden = true;
        }
      };
      for (const id of ["dest","userDav","authDav","phrase"])
        q(id)?.addEventListener("input", () => { last = null; clearPreview(); });
      for (const action of ["push", "pull"])
        bind(
          action,
          async (pass) => {
            clearPreview();
            const url = endpoint(q("dest").value),
              user = q("userDav").value,
              auth = q("authDav").value;
            if (
              !user ||
              user.includes(":") ||
              !auth ||
              auth === pass ||
              pass.length < 12
            )
              throw Error();
            const write = action === "push",
              headers = {
                Authorization:
                  "Basic " + pack(new TextEncoder().encode(user + ":" + auth)),
              };
            if (write) {
              if (last?.url === url && last.user === user && last.tag)
                headers["If-Match"] = last.tag;
              else headers["If-None-Match"] = "*";
            }
            const res = await fetch(url, {
              headers,
              method: write ? "PUT" : "GET",
              body: write ? await seal(snapshot(), pass) : undefined,
              signal: ctrl.signal,
              credentials: "omit",
              referrerPolicy: "no-referrer",
              redirect: "error",
              cache: "no-store",
            });
            if (res.status === 412)
              return "Файл уже существует или изменился. Загрузите копию и сравните профили.";
            if (
              !res.ok ||
              (!write && Number(res.headers.get("content-length")) > 96000)
            )
              throw Error();
            const tag = res.headers.get("etag");
            const version = { url, user, tag: /^"[^"]+"$/.test(tag) ? tag : null };
            if (write) {
              last = version;
              return "Копия отправлена";
            }
            const other = await openCopy(await res.text(), pass);
            const current = snapshot();
            const diff = q("copyDiff");
            diff.hidden = false;
            const summary = p => (p.c.hm ? "ХМ " : "Этап ") + p.c.stage + " · атака " + p.c.attack +
              " · монеты " + p.wallet.coins + " · " + p.c.skills.map(i => Sim.trees[i-1].ru).join(" / ");
            const names = {c:"Билд",wallet:"Запасы",daily:"Доход",goals:"Цели",inventory:"Инвентарь",paths:"Пути",allowed:"Навыки",mapStars:"Звёзды",roster:"Ученики"};
            const changed = Object.keys(names).filter(k => JSON.stringify(other[k]) !== JSON.stringify(current[k]));
            diff.replaceChildren();
            for (const text of ["Сейчас · " + summary(current), "Копия «" + other.name + "» · " + summary(other),
                  changed.length ? "Различаются · " + changed.map(k => names[k]).join(", ") : "Данные профилей совпадают"]) {
              const p = document.createElement("p");
              p.textContent = text;
              diff.append(p);
            }
            const accept = document.createElement("button");
            accept.id = "acceptRemote";
            accept.textContent = "Добавить отдельным профилем";
            accept.onclick = () => {
              try {
                q("remoteNote").textContent = add(other);
                last = version;
                diff.hidden = true;
                diff.replaceChildren();
              } catch { q("remoteNote").textContent = "Нет места для новой копии."; }
            };
            diff.append(accept);
            return "Проверьте различия. Текущий маг сохранится.";
          },
          true,
        );
    },
  ];

  function groups(raw) {
    const map = new Map();
    for (const v of Sim.records(raw)) {
      const key = JSON.stringify([
        v.version,
        v.c.hm,
        v.c.spatial,
        v.c.arena?.mode ?? -1,
        v.c.stack,
      ]);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(v);
    }
    return [...map.values()].map((g) =>
      g.sort((a, b) => a.date.localeCompare(b.date)),
    );
  }
  function deviation(rows, scale) {
    const dif = { wall: 0, kills: 0, seconds: 0 };
    for (const v of rows) {
      const o = Sim.observation(v, scale);
      for (const k of Object.keys(dif))
        dif[k] += Math.abs(o[k] - v[k]) / rows.length;
    }
    return dif;
  }
  api.groups = groups;
  api.deviation = deviation;
  pages.validation = [
    "Серии боёв",
    (root, { read, change, c, esc }) => {
      let series = [];
      try {
        series = groups(read("records", []));
      } catch {}
      const q = draw(
        root,
        "validation",
        "Сверка серий боёв",
        "Выберите сопоставимые записи, которые вы сверили с игрой. В итогах показано среднее абсолютное отклонение от ваших измерений. Оно не означает вероятность победы.",
        `<div class="tokens"><a href="#calibrate">Записать бой</a><a href="#community">Данные игроков</a></div>
    <div id="series">${
      series
        .map((rows, i) => {
          const s = rows[0].c;
          return `<section class="sheet"><h2>${esc(rows[0].version)} · ${s.hm ? "ХМ" : "Обычный"} · ${s.spatial ? "Траектории" : "Классика"}</h2><p>${modes[s.arena?.mode] || "Стандартные волны"} · бонусы ${s.stack ? "умножаются" : "складываются"}</p>
      ${rows.map((v, j) => `<label class="inline"><input type="checkbox" data-row="${i}" value="${j}">${v.date} · этап ${v.c.stage} · ${esc(v.source)} · ${v.wall}% / ${v.kills} / ${v.seconds} с</label>`).join("")}
      <p>При трёх и более отмеченных боях подбираем множитель по всем, кроме последнего по дате. Последний используем только для проверки. При одинаковой дате важен порядок добавления.</p><button id="review${i}">Посчитать отклонение</button><div id="delta${i}"></div></section>`;
        })
        .join("") ||
      "Пока нет записей. Сохраните результат реального боя в журнале."
    }</div>`,
      );
      series.forEach((rows, i) => {
        const out = q("delta" + i),
          checks = [...root.querySelectorAll(`[data-row="${i}"]`)];
        for (const el of checks) el.onchange = () => out.replaceChildren();
        q("review" + i).onclick = () => {
          const chosen = checks
            .filter((el) => el.checked)
            .map((el) => rows[el.value]);
          if (!chosen.length) {
            out.textContent = "Отметьте проверенные записи.";
            return;
          }
          const fmt = (d) =>
            `стена ${d.wall.toFixed(1)} п. п. · убийства ${d.kills.toFixed(1)} · время ${d.seconds.toFixed(1)} с`;
          out.innerHTML = `<p>Записей · ${chosen.length}. Сохранённые настройки · ${fmt(deviation(chosen))}</p>`;
          if (chosen.length < 3) return;
          const fit = Sim.fit(chosen),
            last = chosen.at(-1),
            s = last.c;
          const compatible =
            c.hm === s.hm &&
            c.spatial === s.spatial &&
            c.arena?.mode === s.arena?.mode &&
            c.stack === s.stack;
          out.innerHTML += `<p>Контроль · ${esc(fit.source)}</p><p>Базовые 100% · ${fmt(deviation([last], 100))}</p><p>Подбор ${fit.scale}% · ${fmt(deviation([last], fit.scale))}</p>
        <small>Сравниваем среднее отклонение по стене, убийствам и времени относительно масштаба каждого показателя. Один контрольный бой не гарантирует точность.</small>`;
          if (fit.after < fit.before && compatible) {
            const b = document.createElement("button");
            b.textContent = "Применить к активному магу";
            b.onclick = () => {
              change({ scale: fit.scale });
              location.hash = "calibrate";
            };
            out.append(b);
          } else
            out.append(
              compatible
                ? "Нет улучшения на контрольном бою."
                : "Настройки текущего режима отличаются.",
            );
        };
      });
    },
  ];
  // MORE
  return api;
})();

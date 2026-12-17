// Modules share the active lab profile, but only explicit actions change it.
const Field = (() => {
  const pages = {},
    routes = {};
  const register = (key, ru, en, show) => {
    pages[key] = [ru, en];
    routes[key] = () => {
      main.innerHTML =
        '<section class="studio field">' +
        nav(false, key) +
        '<div id="fieldBody"></div></section>';
      show($("#fieldBody"), Lab.context());
    };
  };
  const nav = (en = false, current = "") =>
    `<nav class="fieldNav" aria-label="${en ? "Tools" : "Инструменты"}">${Object.entries(
      pages,
    )
      .map(
        ([k, labels]) =>
          `<a href="#${k}" ${k === current ? 'aria-current="page"' : ""}>${labels[Number(en)]}</a>`,
      )
      .join("")}</nav>`;
  const note = (root, s) => {
    root.querySelector("[role=status]").textContent = s;
  };
  const keyOf = (c) => c.key;
  function findOrder(keys, clip) {
    const events = battleCards()
      .flatMap((c) =>
        c.seen.filter((s) => s[0] === clip).map((s) => ({ c, s })),
      )
      .sort((a, b) => a.s[1] - b.s[1]);
    const hits = [];
    for (const key of keys) {
      const match = events.find(
        (e) => e.c.key === key && e.s[2] && e.s[1] > (hits.at(-1)?.s[1] || 0),
      );
      if (!match) break;
      hits.push(match);
    }
    return { events, hits };
  }
  const changes = [
    [
      "01.12.2026",
      "Солнечное извержение",
      "Упомянуты изменение коэффициента взрыва и снятие условия для карт. Точная связь не подтверждена.",
      8525763,
      25,
    ],
    [
      "25.11.2025",
      "Жертвенный огненный круг",
      "Книга может появляться в магазине испытаний после ХМ 55.",
      6994644,
      27,
    ],
    [
      "23.09.2025",
      "Извлечение души",
      "Книга 32, «Кровожадное извлечение». Указано восстановление +80, условие срабатывания неизвестно.",
      6700235,
      22,
    ],
    [
      "12.08.2025",
      "Многоглазый древесный демон",
      "Смена босса ассоциации.",
      6513288,
    ],
    [
      "01.07.2025",
      "Чёрная черепаха",
      "Сообщается об исправлении проблемы с пробиванием Призрачного удара по боссу. Постоянный иммунитет не установлен.",
      6274549,
      21,
    ],
    [
      "17.06.2025",
      "Сильный ветер · 강풍",
      "В корейской заметке указан ХМ 50 для навыка и отдельно упомянут ХМ 45 в связи с книгой. Совпадение с Astral Wind предположительное.",
      6208365,
      26,
    ],
    [
      "08.04.2025",
      "Извлечение души",
      "Карта на 20 попаданий удалена по заметке, но её взяли в Solo 120 в 2026 году. Проверяйте версию и режим.",
      5858531,
      22,
    ],
    [
      "04.03.2025",
      "Алая птица и Метель",
      "Новый босс ассоциации и добавление книги Метели в ХМ.",
      5700416,
      23,
    ],
    [
      "25.02.2025",
      "Тарбаган",
      "Исправлены попадания Призрачного удара.",
      5669619,
      21,
    ],
  ];
  register("evidence", "Карты ХМ", "Hard Mode", (root, { esc }) => {
    const cards = battleCards();
    const clips = Object.keys(catalog.hardClips).map(Number);
    root.innerHTML =
      heading(
        "Порядок карт ХМ",
        "Проверьте до шести выборов в одном бою. Выбирать повторно можно и одну карту.",
      ) +
      `<section class="sheet"><label>Навык и улучшение<select id="chooseCard">${cards.map((c) => `<option value="${c.key}">${atlasSkills[c.skill - 1].ru} · ${c.ru}</option>`).join("")}</select></label>
   <div class="tokens"><button class="btn" id="appendCard">Добавить</button><button id="undoCard">Отменить</button><button id="resetCards">Очистить</button></div>
   <div id="chosenOrder" aria-live="polite"></div><small>Проверяются выбранные карты по хронологии. Пропуски между выборами разрешены. Неполное совпадение не доказывает запрет.</small></section>
   <section class="sheet"><h2>Разбор записи</h2><label>Бой<select id="clip">${clips.map((k) => `<option value="${k}">${catalog.sources["solo" + k].title}</option>`).join("")}</select></label>
   <label><input id="taken" type="checkbox" checked> Только взятые карты</label><div id="sequence"></div></section>
   <section class="sheet"><h2>История баланса и встреч</h2><p>Фрагменты опубликованных в Naver корейских заметок. Даты относятся к региону, номер сборки неизвестен. Переводы предварительные.</p>
   ${changes.map(([date, title, desc, post, id]) => `<details class="entry"><summary>${date} · ${title}</summary><p>${desc}</p><a href="${Sim.sourceUrl("naver/" + post)}" rel="noreferrer">Источник ↗</a> · <a href="#${id ? "skill/" + id : "bestiary"}">Справочник →</a></details>`).join("")}</section>
   <section class="sheet"><h2>Что ещё неизвестно</h2><p>В мешке рун остаются без подписи три позиции нижнего ряда. Чтобы подтвердить название, нужен кадр значка рядом с названием. Для проверки запрета важно видеть порядок выбора и сообщение игры.</p>
   <a href="#hard">Все навыки ХМ</a> · <a href="#bestiary">Бестиарий</a></section>`;
    let order = ["24-5", "24-6", "24-4"];
    const showHit = (e) => battleMoment(e.s, e.c.ru);
    function update() {
      $("#appendCard").disabled = order.length >= 6;
      $("#undoCard").disabled = !order.length;
      const matches = clips
        .map((k) => findOrder(order, k).hits)
        .filter((list) => list.length === order.length);
      $("#chosenOrder").innerHTML = order.length
        ? `<ol>${order.map((key) => `<li>${esc(cards.find((c) => c.key === key).ru)}</li>`).join("")}</ol>` +
          (matches.length
            ? "<b>Выбор по порядку подтверждён</b>" +
              matches
                .map((list) => `<p>${list.map(showHit).join(" → ")}</p>`)
                .join("")
            : "<b>Такой порядок не найден в четырёх боях</b>")
        : "<p>Добавьте первую карту.</p>";
    }
    function timeline() {
      const list = findOrder([], Number($("#clip").value)).events;
      $("#sequence").innerHTML = list
        .filter((e) => !$("#taken").checked || e.s[2])
        .map(
          (e) =>
            `<div class="entry"><small>${e.s[2] ? "Взято" : "Предложено"} · ${atlasSkills[e.c.skill - 1].ru}</small><br>${showHit(e)}<p>${e.c.effect}</p><a href="#skill/${e.c.skill}/v${e.c.key.split("-")[1]}">Открыть ветку →</a></div>`,
        )
        .join("");
    }
    $("#clip").value = "100";
    $("#clip").onchange = $("#taken").onchange = timeline;
    $("#appendCard").onclick = () => {
      order.push($("#chooseCard").value);
      update();
    };
    $("#undoCard").onclick = () => {
      order.pop();
      update();
    };
    $("#resetCards").onclick = () => {
      order = [];
      update();
    };
    update();
    timeline();
  });
  const effects = ["Урон", "Защита", "Скорость", "Контроль", "Прочее"];
  const grades = ["Обычная", "Зелёная", "Синяя", "Фиолетовая", "Золотая"];
  function shapes(cells, turn) {
    const options = new Map();
    let points = cells.map((i) => [i % 4, Math.floor(i / 4)]);
    for (let i = 0; i < (turn ? 4 : 1); i++) {
      const left = Math.min(...points.map((p) => p[0])),
        top = Math.min(...points.map((p) => p[1]));
      const norm = points
        .map(([x, y]) => [x - left, y - top])
        .sort(([x, y], [a, b]) => y - b || x - a);
      options.set(JSON.stringify(norm), norm);
      points = points.map(([x, y]) => [-y, x]);
    }
    return [...options.values()];
  }
  const mask = (cells) => cells.reduce((v, i) => v | (1n << BigInt(i)), 0n);
  function placements(r, bag) {
    const list = [],
      locked = mask(bag.blocked);
    for (const form of shapes(r.cells, bag.turn)) {
      const w = Math.max(...form.map((p) => p[0])) + 1,
        h = Math.max(...form.map((p) => p[1])) + 1;
      for (let y = 0; y + h <= bag.h; y++)
        for (let x = 0; x + w <= bag.w; x++) {
          const cells = form.map(([dx, dy]) => (y + dy) * bag.w + x + dx),
            bits = mask(cells);
          if (!(bits & locked)) list.push({ cells, bits });
        }
    }
    return list;
  }
  function pack(bag) {
    const items = bag.items.map((r, i) => ({
      i,
      places: placements(r, bag),
      value: r.value * (r.effect === bag.focus ? 2 : 1),
      size: r.cells.length,
      rank: r.rank,
    }));
    items.sort(
      (a, b) =>
        b.value / b.size - a.value / a.size ||
        b.rank - a.rank ||
        a.places.length - b.places.length,
    );
    const compare = (a, b) =>
      b.score - a.score || b.rank - a.rank || b.picks.length - a.picks.length;
    let pool = [{ bits: 0n, score: 0, rank: 0, picks: [] }],
      pruned = false;
    for (const r of items) {
      const best = new Map(pool.map((x) => [x.bits, x]));
      for (const prev of pool)
        for (const p of r.places) {
          if (prev.bits & p.bits) continue;
          const bits = prev.bits | p.bits;
          const next = {
            bits,
            score: prev.score + r.value,
            rank: prev.rank + r.rank,
            picks: prev.picks.concat({ i: r.i, cells: p.cells }),
          };
          if (!best.has(bits) || compare(next, best.get(bits)) < 0)
            best.set(bits, next);
        }
      // Keep different occupied shapes so later pieces can still fit.
      const sorted = [...best.values()].sort(compare);
      if (sorted.length > 96) pruned = true;
      pool = sorted.slice(0, 96);
    }
    return { pruned, variants: pool.slice(0, 3) };
  }
  function newBag() {
    return { w: 9, h: 8, blocked: [], items: [], turn: false, focus: -1 };
  }
  function bagKey(ctx) {
    return "runeBag";
  }
  register("runebag", "Мешок рун", "Rune bag", (root, ctx) => {
    const { read, save, esc } = ctx,
      key = bagKey(ctx);
    let bag = read(key, newBag()),
      active = [0],
      layouts = [],
      mode = -1,
      history = [];
    const options = (xs) =>
      xs.map((v, i) => `<option value="${i}">${v}</option>`).join("");
    root.innerHTML =
      heading(
        "Мешок рун",
        "Задайте сетку и форму каждой руны по своему снимку. Размеры и бонусы можно менять.",
      ) +
      `<section class="sheet"><div class="fields"><label>Ширина<input id="rw" type="number" min="1" max="10" value="${bag.w}"></label><label>Высота<input id="rh" type="number" min="1" max="10" value="${bag.h}"></label></div><button id="resizeBag">Применить размер</button>
 <label><input id="rotate" type="checkbox" ${bag.turn ? "checked" : ""}> Разрешить поворот при подборе</label>
 <div class="tokens"><button id="lock">Закрыть ячейки</button><button id="rewind">Отменить ход</button></div>
 <div id="board" class="tileGrid"></div><p role="status"></p><div id="rItems"></div></section>
 <section class="sheet"><h2>Добавить руну</h2><label>Название<input id="rName" maxlength="40" placeholder="Например, коготь"></label>
 <div class="fields"><label>Редкость<select id="rRank">${options(grades)}</select></label><label>Свойство<select id="rType">${options(effects)}</select></label></div>
 <label>Ценность в баллах<input type="number" min="1" max="9999" value="10" id="rValue"></label><label>Эффект из игры<input maxlength="80" id="rText" placeholder="Например, урон +4%"></label>
 <p>Закрасьте клетки, занятые руной</p><div id="shape" class="tileGrid"></div><button class="btn" id="addRune">Добавить в мешок</button></section>
 <section class="sheet"><h2>Сравнение раскладок</h2><label>Приоритет ×2<select id="rFocus"><option value="-1">Все свойства равны</option>${options(effects)}</select></label>
 <p>Подбор максимизирует ваши баллы. При равной сумме выше ценится редкость. Баллы не изменяют урон симулятора.</p>
 <button class="btn" id="solveBag">Подобрать раскладку</button><div id="layouts"></div></section>`;
    const grid = (el, w, h, paint) => {
      el.style.setProperty("--cols", w);
      el.innerHTML = Array.from({ length: w * h }, (_, i) => {
        const [text, rank] = paint(i);
        return `<button data-cell="${i}" class="grade${rank}" aria-label="Ряд ${Math.floor(i / w) + 1}, столбец ${(i % w) + 1}, ${text || "пусто"}">${text}</button>`;
      }).join("");
    };
    const renderShape = () =>
      grid($("#shape"), 4, 4, (i) => (active.includes(i) ? ["●", 2] : ["", 0]));
    function draw() {
      grid($("#board"), bag.w, bag.h, (i) => {
        if (bag.blocked.includes(i)) return ["×", "X"];
        const j = bag.items.findIndex((r) => r.placed?.includes(i));
        return j < 0 ? ["", 0] : [String(j + 1), bag.items[j].rank + 1];
      });
      $("#rItems").innerHTML =
        bag.items
          .map(
            (r, i) =>
              `<div class="entry"><b>${i + 1}. ${esc(r.name)}</b> · ${grades[r.rank]} · ${r.value} б. · ${r.cells.length} кл.<div>${effects[r.effect]} ${esc(r.text)} · ${r.placed ? "на поле" : "в запасе"}</div><div class="tokens"><button data-place="${i}">Поставить</button><button data-drop="${i}">Убрать из списка</button></div></div>`,
          )
          .join("") || "Пока нет рун.";
      $("#rw").value = bag.w;
      $("#rh").value = bag.h;
      $("#rFocus").value = bag.focus;
      $("#rotate").checked = bag.turn;
      $("#rewind").disabled = !history.length;
      $("#solveBag").disabled = !bag.items.length;
    }
    function commit(fn, msg) {
      history.push(structuredClone(bag));
      if (history.length > 20) history.shift();
      fn();
      mode = -1;
      layouts = [];
      $("#layouts").replaceChildren();
      draw();
      note(root, save(key, bag) ? msg : "Не удалось сохранить на устройстве");
    }
    $("#rewind").onclick = () => {
      bag = history.pop();
      save(key, bag);
      mode = -1;
      $("#layouts").replaceChildren();
      draw();
      note(root, "Ход отменён");
    };
    $("#resizeBag").onclick = () => {
      let w = +$("#rw").value,
        h = +$("#rh").value;
      if (![w, h].every((x) => Number.isInteger(x) && x >= 1 && x <= 10))
        return note(root, "Размер от 1 до 10");
      commit(() => {
        bag.w = w;
        bag.h = h;
        bag.blocked = [];
        bag.items.forEach((r) => delete r.placed);
      }, "Позиции сброшены, список сохранён");
    };
    $("#lock").onclick = () => {
      mode = -1;
      note(root, "Нажмите свободные ячейки, чтобы закрыть или открыть их");
    };
    $("#board").onclick = (e) => {
      if (!e.target.hasAttribute("data-cell")) return;
      const i = +e.target.dataset.cell;
      if (mode === -1) {
        if (bag.items.some((r) => r.placed?.includes(i)))
          return note(root, "Клетка занята");
        commit(
          () =>
            (bag.blocked = bag.blocked.includes(i)
              ? bag.blocked.filter((j) => j !== i)
              : bag.blocked.concat(i)),
          "Доступных клеток · " +
            (bag.w * bag.h -
              bag.blocked.length +
              (bag.blocked.includes(i) ? 1 : -1)),
        );
      } else {
        const r = bag.items[mode],
          occupied = mask(
            bag.items.flatMap((x) => (x === r ? [] : x.placed || [])),
          );
        const p = placements(r, bag).find(
          (p) => p.cells[0] === i && !(p.bits & occupied),
        );
        if (!p) return note(root, "Руна не помещается. Выберите другую клетку");
        commit(() => (r.placed = p.cells), "Руна размещена");
      }
    };
    $("#shape").onclick = (e) => {
      if (!e.target.hasAttribute("data-cell")) return;
      const i = +e.target.dataset.cell;
      active = active.includes(i)
        ? active.filter((j) => j !== i)
        : active.concat(i);
      renderShape();
    };
    const waiting = read("unshaped", []);
    const importBox = document.createElement("div");
    $("#rName").parentNode.before(importBox);
    function showPending() {
      importBox.innerHTML = waiting
        .map(
          (r, j) =>
            '<button data-wait="' +
            j +
            '">Заполнить · ' +
            esc(r.name) +
            "</button>",
        )
        .join("");
    }
    let pending = null;
    importBox.onclick = (e) => {
      if (e.target.dataset.wait == null) return;
      pending = waiting[+e.target.dataset.wait];
      $("#rName").value = pending.name;
      $("#rText").value = pending.text;
    };
    showPending();
    $("#addRune").onclick = () => {
      const value = +$("#rValue").value;
      if (
        !active.length ||
        !Number.isInteger(value) ||
        value < 1 ||
        value > 9999 ||
        bag.items.length >= 24
      ) {
        note(root, "Нужна форма и от 1 до 9999 баллов. До 24 рун.");
        $("#board").scrollIntoView();
        return;
      }
      commit(
        () =>
          bag.items.push({
            name: $("#rName").value.trim() || "Руна",
            rank: +$("#rRank").value,
            effect: +$("#rType").value,
            text: $("#rText").value.trim(),
            cells: [...active],
            value,
          }),
        "Руна добавлена. Выберите её для размещения или запустите подбор",
      );
      if (pending) {
        waiting.splice(waiting.indexOf(pending), 1);
        save("unshaped", waiting);
        pending = null;
        showPending();
      }
      $("#rName").value = "";
      $("#rText").value = "";
      $("#rItems").lastElementChild.scrollIntoView({ block: "center" });
    };
    $("#rItems").onclick = (e) => {
      if (e.target.dataset.place != null) {
        mode = +e.target.dataset.place;
        note(
          root,
          "Руна " +
            (mode + 1) +
            ". Нажмите позицию первой клетки верхнего ряда фигуры",
        );
        $("#board").scrollIntoView({ block: "center" });
      }
      if (e.target.dataset.drop != null)
        commit(
          () => bag.items.splice(+e.target.dataset.drop, 1),
          "Удалено из мешка",
        );
    };
    $("#rotate").onchange = (e) =>
      commit(() => {
        bag.turn = e.target.checked;
        if (!bag.turn) bag.items.forEach((r) => delete r.placed);
      }, "Условия изменены");
    $("#rFocus").onchange = (e) =>
      commit(() => (bag.focus = +e.target.value), "Приоритет изменён");
    $("#solveBag").onclick = () => {
      const { pruned, variants } = pack(bag);
      layouts = variants;
      $("#layouts").innerHTML =
        `<p>${pruned ? "Поиск ограничен 96 вариантами на шаг. Лучший результат не гарантирован." : "Перебраны все доступные состояния поля."}</p>` +
        layouts
          .map(
            (v, i) =>
              `<div class="entry"><b>№${i + 1} · ${v.score} б.</b><p>Руны · ${v.picks.map((p) => p.i + 1).join(", ") || "нет подходящих"}</p><div id="preview${i}" class="tileGrid"></div><button data-apply="${i}">Применить №${i + 1}</button></div>`,
          )
          .join("");
      layouts.forEach((v, i) => {
        const el = $("#preview" + i);
        grid(el, bag.w, bag.h, (j) => {
          const p = v.picks.find((x) => x.cells.includes(j));
          return p
            ? [p.i + 1, bag.items[p.i].rank + 1]
            : bag.blocked.includes(j)
              ? ["×", "X"]
              : ["", 0];
        });
        el.querySelectorAll("button").forEach((b) => (b.disabled = true));
      });
    };
    $("#layouts").onclick = (e) => {
      if (e.target.dataset.apply == null) return;
      const v = layouts[+e.target.dataset.apply];
      commit(
        () =>
          bag.items.forEach(
            (r, i) => (r.placed = v.picks.find((p) => p.i === i)?.cells),
          ),
        "Раскладка сохранена",
      );
      $("#board").scrollIntoView({ block: "center" });
    };
    renderShape();
    draw();
    note(root, "Нажмите свободную клетку, чтобы заблокировать её");
  });

  const normalize = (s) =>
    String(s)
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[^a-zа-я0-9]+/g, " ")
      .trim();
  function matchScreen(raw) {
    const lines = raw
      .split(/\n/)
      .map(normalize)
      .filter((s) => s.length >= 3);
    const entries = [
      ...atlasSkills.map((t) => [t.ru, t.en, "skill/" + t.source]),
      ...battleCards().map((t) => [
        t.ru,
        t.en,
        "skill/" + t.skill + "/v" + t.key.split("-")[1],
      ]),
      ...Sim.monsters.map(([ru, en]) => [ru, en, "bestiary"]),
    ];
    return entries
      .filter(([ru, en]) =>
        [ru, en].some((s) =>
          lines.some(
            (l) => l === normalize(s) || l.startsWith(normalize(s) + " "),
          ),
        ),
      )
      .slice(0, 15);
  }
  function profileRows(raw, c) {
    const lines = raw
      .replace(/\u00a0/g, " ")
      .replace(/[：]/g, ":")
      .slice(0, 6000);
    const rows = Planner.scan(lines, c).map(([k, v]) => {
      const [type, i, part] = k.split(".");
      let label = {
          attack: "Атака",
          crit: "Крит",
          rampart: "Стена",
          guard: "Броня",
        }[type],
        value = v;
      if (type === "pupils") {
        label =
          "Ученик " + (+i + 1) + (part === "skill" ? " · навык" : " · шаг");
        if (part === "skill") value = Sim.trees[v - 1].ru;
      }
      if (type === "gear") {
        label = Sim.slots[i];
        if (part === "socket")
          value =
            GemBook.items[Math.floor(v / 3)].name + " · " + Sim.ranks[v % 3];
      }
      if (type === "levels") label = Sim.trees[i - 1].ru;
      return { type: "stat", key: k, v, label: label + " · " + value };
    });
    const found = new Map(),
      add = (k, row) => found.set(k, found.has(k) ? null : row);
    for (const line of lines
      .split(/\n/)
      .map((x) => x.trim())
      .filter(Boolean)) {
      const m = line.match(
        /^(монеты|монет|coins?|книги|books|осколки|shards|рунные камни|rune stones|этап|stage)\s*[:=]?\s*([\d ]+)$/i,
      );
      if (m) {
        const key = /этап|stage/i.test(m[1])
          ? "stage"
          : /монет|coin/i.test(m[1])
            ? "coins"
            : /книги|books/i.test(m[1])
              ? "books"
              : /shards|осколки/i.test(m[1])
                ? "shards"
                : "stones";
        const v = +m[2].replace(/ /g, "");
        if (v <= 999999999 && (key !== "stage" || (v >= 1 && v <= 100)))
          add(key, {
            key,
            v,
            type: key === "stage" ? "stat" : "wallet",
            label: (Planner.units[key] || "Этап") + " · " + v,
          });
      }
      const gem = line.match(
        /^(?:(?:самоцвет|gem|камень)\s+)?(.+?)\s+(легендарный|legendary|несравненный|nonpareil|мифический|mythic)(?:\s*[xх×]\s*(\d{1,2}))?$/i,
      );
      if (gem) {
        const j = GemBook.items.findIndex(
          (g) =>
            g &&
            [normalize(g.name), "№" + g.id, "#" + g.id].includes(
              gem[1].startsWith("#") || gem[1].startsWith("№")
                ? gem[1]
                : normalize(gem[1]),
            ),
        );
        const rank = /леген|legend/i.test(gem[2])
          ? 0
          : /несрав|nonpareil/i.test(gem[2])
            ? 1
            : 2;
        const key = 3 * j + rank,
          v = +(gem[3] || 1);
        if (j > 0 && Planner.stock({ [key]: v }).length)
          add("gem" + key, {
            type: "inventory",
            key,
            v,
            label: GemBook.items[j].name + " · " + Sim.ranks[rank] + " × " + v,
          });
      }
      const rune = line.match(
        /^(?:руна|rune)\s*[: ]\s*([^|]{1,40})(?:\|\s*([^|]{1,80}))?(?:\|\s*([01]{1,4}(?:\/[01]{1,4}){0,3}))?\s*$/i,
      );
      if (rune) {
        const name = rune[1].trim(),
          text = (rune[2] || "").trim();
        const cells = (rune[3] || "")
          .split("/")
          .flatMap((s, y) =>
            [...s].flatMap((x, i) => (x === "1" ? [y * 4 + i] : [])),
          );
        if (name)
          rows.push({
            type: "rune",
            label:
              "Руна · " +
              name +
              " · " +
              text +
              (cells.length
                ? " · " + cells.length + " кл."
                : " · задайте форму в мешке"),
            v: { name, text, cells, rank: 0, value: 1, effect: 4 },
          });
      }
    }
    return [...rows, ...[...found.values()].filter(Boolean)];
  }
  function takeProfile(ctx) {
    return {
      hero: Lab.context().c,
      wallet: Planner.budget(ctx.read("wallet", {})),
      inventory: ctx.read("inventory", {}),
      runeBag: ctx.read("runeBag", newBag()),
      unshaped: ctx.read("unshaped", []),
    };
  }
  function storeProfile(ctx, p) {
    const old = takeProfile(ctx);
    const fields = ["wallet", "inventory", "runeBag", "unshaped", "active"];
    const objects = (s) => ({ ...s, active: s.hero });
    if (!fields.every((k) => ctx.save(k, objects(p)[k]))) {
      fields.forEach((k) => ctx.save(k, objects(old)[k]));
      return false;
    }
    ctx.change(p.hero);
    return true;
  }
  function daily(root, ctx) {
    const p = takeProfile(ctx),
      target = root.querySelector("#daily");
    const offers = Planner.offers(p.hero, p.wallet),
      possible = offers.filter((o) => o.affordable);
    const money = (cost) =>
      Object.entries(cost)
        .map(([k, v]) => Planner.units[k] + " " + v)
        .join(" · ");
    target.innerHTML =
      "<h2>План на " + new Date().toLocaleDateString("ru-RU") + "</h2>";
    if (!possible.length) {
      target.innerHTML +=
        "<p>Нет доступного улучшения в рамках бюджета. Для следующих шагов не хватает</p>" +
        offers
          .slice(0, 3)
          .map((o) => "<p>" + o.name + " · " + money(o.missing) + "</p>")
          .join("") +
        '<a href="#advisor">Уточнить запасы →</a>';
      return;
    }
    const baseline = Planner.evaluate(p.hero, 3);
    const ranked = possible
      .map((o) => ({ ...o, result: Planner.evaluate(o.build, 3) }))
      .sort((a, b) => Planner.compare(a.result, b.result));
    const top = ranked[0];
    target.innerHTML +=
      "<p>Сейчас · " +
      Planner.score(baseline) +
      "</p><p><b>" +
      (Planner.compare(top.result, baseline) < 0
        ? "Лучший из доступных шагов"
        : "В трёх пробах улучшение не доказано. Сохраните ресурсы") +
      " </b></p>" +
      ranked
        .slice(0, 3)
        .map(
          (o) =>
            '<div class="entry">' +
            o.name +
            "<p>" +
            money(o.cost) +
            "</p>" +
            Planner.score(o.result) +
            "</div>",
        )
        .join("") +
      '<small>Три одинаковых набора случайных условий для каждого варианта. Сначала победы, затем остаток стены. Ресурсы не списываются.</small><p><a href="#advisor">Подробный расчёт →</a></p>';
  }
  register("account", "Профиль со снимка", "Import profile", (root, ctx) => {
    const { read, save, esc } = ctx;
    root.innerHTML =
      heading(
        "Профиль со снимка",
        "Проверьте распознанные строки. Применяются только отмеченные изменения к активному профилю.",
      ) +
      '<section class="sheet">' +
      ctx.scanBox() +
      "<details><summary>Примеры подписей</summary><p>Атака 381<br>Сосулька ур. 17<br>Посох ур. 20<br>Ученик 1 шаг 8<br>Монеты 14306<br>№2 Легендарный ×6<br>Руна Коготь | Урон +4% | 11/01</p><p>В форме руны 1 означает занятую клетку, 0 — пустую. При отсутствии формы её можно задать отдельно. Количество камней заменяется указанным числом.</p></details>" +
      '<div class="tokens"><button class="btn" id="inspect">Разобрать</button><button id="undoImport">Отменить импорт</button></div><div id="previewRows"></div><p role="status"></p></section>' +
      '<section class="sheet" id="daily"></section><section class="sheet" id="findings"></section>';
    let rows = [];
    const box = $("#scan"),
      out = $("#previewRows");
    function reset() {
      rows = [];
      out.replaceChildren();
      $("#undoImport").disabled = !read("undoAccount", null);
    }
    box.addEventListener("input", reset);
    $("#inspect").onclick = () => {
      rows = profileRows(box.value, Lab.context().c);
      const links = matchScreen(box.value);
      out.innerHTML =
        rows
          .map(
            (r, j) =>
              '<label><input type="checkbox" value="' +
              j +
              '" checked> ' +
              esc(r.label) +
              "</label>",
          )
          .join("") +
        (rows.length
          ? '<button id="useRows" class="btn">Применить отмеченное</button>'
          : "<p>Нет распознанных параметров. Уточните подписи или сохраните находку ниже.</p>") +
        links
          .map(
            ([ru, en, k]) =>
              '<p><a href="#' +
              k +
              '">' +
              esc(ru) +
              " · " +
              esc(en) +
              "</a></p>",
          )
          .join("");
      note(root, "Проверьте значения. Снимки не публикуются.");
      if (!$("#useRows")) return;
      $("#useRows").onclick = () => {
        const before = takeProfile(ctx),
          next = structuredClone(before),
          fields = [];
        const selected = [...out.querySelectorAll("input:checked")].map(
          (x) => rows[+x.value],
        );
        if (!selected.length) return note(root, "Нет отмеченных строк");
        for (const r of selected) {
          if (r.type === "stat") fields.push([r.key, r.v]);
          else if (r.type === "rune") {
            if (next.runeBag.items.length + next.unshaped.length >= 24)
              return note(
                root,
                "В мешке недостаточно места. Уберите лишние руны.",
              );
            (r.v.cells.length ? next.runeBag.items : next.unshaped).push(r.v);
          } else next[r.type][r.key] = r.v;
        }
        next.hero = Planner.applyFields(before.hero, fields);
        if (
          !save("undoAccount", { before, after: next }) ||
          !storeProfile(ctx, next)
        )
          return note(root, "Не удалось сохранить профиль");
        reset();
        note(root, "Сохранено строк · " + selected.length);
        daily(root, ctx);
      };
    };
    $("#undoImport").onclick = () => {
      const snap = read("undoAccount", null);
      if (
        !snap ||
        JSON.stringify(takeProfile(ctx)) !== JSON.stringify(snap.after)
      )
        return note(root, "Профиль уже изменился. Откат отменён.");
      if (storeProfile(ctx, snap.before)) {
        save("undoAccount", null);
        reset();
        daily(root, ctx);
        note(root, "Импорт отменён");
      }
    };
    reset();
    daily(root, ctx);
    findings($("#findings"), ctx);
  });
  function findings(el, { read, save, esc }) {
    const url = "https://github.com/konovar68/doodle-lab-site/issues";
    el.innerHTML =
      "<h2>База находок</h2><p>Новый противник или навык со снимка? Перепишите только нужную подпись, укажите версию и публичное доказательство. Скриншот и исходный текст не отправляются.</p>" +
      '<label>Название<input id="foundName" maxlength="70"></label><label>Что изменилось<textarea id="observation" maxlength="400"></textarea></label><label>Версия игры<input id="patch" maxlength="30"></label><label>Публичная ссылка на подтверждение<input type="url" id="proofUrl" placeholder="https://…"></label>' +
      '<button id="keepFinding">Сохранить локально</button><div id="myFindings"></div><p><button id="checkFindings">Показать находки GitHub</button></p><div id="community"></div>';
    const render = () => {
      const records = read("fieldReports", []);
      $("#myFindings").innerHTML = records
        .map(
          (r, j) =>
            '<div class="entry"><b>' +
            esc(r.name) +
            "</b><p>" +
            esc(r.desc) +
            "</p><small>" +
            esc(r.date + " · " + r.version + " · не проверено") +
            '</small><p><a href="' +
            url +
            "/new?title=" +
            encodeURIComponent("[DL98] " + r.name) +
            "&body=" +
            encodeURIComponent(
              [r.desc, r.version, r.date, r.source].join("\n"),
            ) +
            '" rel="noreferrer" target="_blank">Проверить и отправить через GitHub ↗</a></p><button data-forget="' +
            j +
            '">Удалить</button></div>',
        )
        .join("");
    };
    $("#keepFinding").onclick = () => {
      const name = $("#foundName").value.trim(),
        desc = $("#observation").value.trim(),
        version = $("#patch").value.trim() || "Версия неизвестна",
        source = $("#proofUrl").value.trim();
      if (
        !name ||
        !desc ||
        !/^https:\/\/[^ ]+$/i.test(source) ||
        !$("#proofUrl").checkValidity()
      ) {
        note(el.parentNode, "Нужны название, описание и ссылка HTTPS");
        return;
      }
      if (
        save(
          "fieldReports",
          [
            {
              name,
              desc,
              version,
              source,
              date: new Date().toISOString().slice(0, 10),
            },
            ...read("fieldReports", []),
          ].slice(0, 40),
        )
      )
        render();
    };
    $("#myFindings").onclick = (e) => {
      if (e.target.dataset.forget != null) {
        save(
          "fieldReports",
          read("fieldReports", []).filter(
            (_, j) => j !== +e.target.dataset.forget,
          ),
        );
        render();
      }
    };
    $("#checkFindings").onclick = async () => {
      const list = $("#community");
      list.textContent = "Загрузка…";
      try {
        const res = await fetch(
          "https://api.github.com/repos/konovar68/doodle-lab-site/issues?state=all&per_page=100",
          { credentials: "omit", referrerPolicy: "no-referrer" },
        );
        if (!res.ok) throw Error();
        const posts = (await res.json()).filter(
          (x) =>
            !x.pull_request &&
            x.title.startsWith("[DL98]") &&
            Number.isInteger(x.number),
        );
        list.innerHTML =
          posts
            .map(
              (x) =>
                '<p><a href="' +
                url +
                "/" +
                x.number +
                '">' +
                esc(x.title.slice(6)) +
                "</a> · " +
                (x.labels.some((l) => l.name === "verified")
                  ? "Есть метка verified"
                  : "Ожидает проверки") +
                "</p>",
            )
            .join("") || "Среди последних 100 обсуждений находок пока нет.";
      } catch {
        list.innerHTML =
          '<a href="' + url + '?q=DL98">Открыть GitHub в браузере ↗</a>';
      }
    };
    render();
  }

  // Video-only cards have their own keys and never enter the numeric battle tree.
  function editDistance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++)
        cur[j] = Math.min(
          cur[j - 1] + 1,
          row[j] + 1,
          row[j - 1] + Number(a[i - 1] !== b[j - 1]),
        );
      row = cur;
    }
    return row[b.length];
  }
  function readHM(title, body = "") {
    const clean = (x) =>
      normalize(x)
        .replaceAll(" ", "")
        .replace(
          /[аеорсух]/g,
          (l) =>
            ({ а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x" })[l],
        );
    const term = clean(title),
      desc = clean(body);
    const candidates = battleCards().filter((c) =>
      [c.en, c.ru].some((n) => {
        const k = clean(n);
        return (
          term === k ||
          (k.length >= 9 && term.includes(k) && term.length <= k.length + 4)
        );
      }),
    );
    if (candidates.length === 1) return candidates[0].key;
    if (desc.includes("gravityball") && desc.includes("lightningchain"))
      return "24-5";
    if (desc.includes("gravityball") && desc.includes("wreckingtornado"))
      return "24-6";
    if (term.length >= 9 && term.length <= 40) {
      const ranked = battleCards()
        .map((c) => ({
          key: c.key,
          score: Math.min(
            ...[c.en, c.ru].map(
              (n) => editDistance(term, clean(n)) / clean(n).length,
            ),
          ),
        }))
        .sort((a, b) => a.score - b.score);
      const supported =
        ranked[0].key.startsWith("24-") &&
        editDistance(desc.slice(0, 11), "gravityball") <= 2;
      if (
        ranked[0].score <= (supported ? 0.38 : 0.16) &&
        ranked[1].score - ranked[0].score >= 0.1
      )
        return ranked[0].key;
    }
    return "";
  }
  function menuCards(o) {
    return (o.text || []).map((text, j) =>
      readHM(text, j === o.selected ? o.body : ""),
    );
  }
  function verifiedMenu(o) {
    if (o.confirmed && o.key) return "sim:" + o.key;
    return o.hmChecked ? "hm:" + o.hmChecked : "";
  }
  function mapRun(offers) {
    return offers
      .map((o) => ({ at: o.at, picked: verifiedMenu(o) }))
      .filter((e) => e.picked)
      .sort((a, b) => a.at - b.at);
  }
  function reportDifferences(current, prior) {
    const a = current.map((e) => e.picked),
      b = prior.map((e) => e.picked);
    const i = a.findIndex((v, j) => v !== b[j]);
    const index = i < 0 && a.length < b.length ? a.length : i;
    return { index, missing: [...new Set(b.filter((k) => !a.includes(k)))] };
  }
  function timelineAdvice(r, stage) {
    const list = mapRun(r.offers);
    const combos = [];
    const verified = new Set();
    const all = battleCards();
    const known = (id) => all.find((c) => c.key === id);
    const clock = (t) =>
      Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    const name = (id) =>
      id?.startsWith("hm:")
        ? known(id.slice(3))?.ru
        : id?.startsWith("sim:s")
          ? Sim.trees[+id.slice(5) - 1]?.ru
          : /^sim:\d+\.\d+$/.test(id || "")
            ? Sim.trees[parseInt(id.slice(4)) - 1]?.nodes[+id.split(".")[1] - 1]
                ?.ru
            : "";
    const suggestions = [];
    for (const o of r.offers) {
      const k = verifiedMenu(o);
      if (!k) continue;
      const prior = [...verified];
      verified.add(k);
      if (k.startsWith("hm:"))
        for (const p of prior.filter((p) => p.startsWith("hm:"))) {
          const match = Object.keys(catalog.hardClips)
            .map(Number)
            .map((clip) => findOrder([p.slice(3), k.slice(3)], clip))
            .find((x) => x.hits.length === 2);
          if (match)
            combos.push({
              at: o.at,
              text:
                name(p) +
                " → " +
                name(k) +
                " · такой порядок есть в Solo " +
                match.hits[0].s[0],
            });
        }
      for (const id of menuCards(o).filter(Boolean)) {
        if (
          verified.has("hm:" + id) ||
          list.some((x) => x.picked === "hm:" + id)
        )
          continue;
        const partner = prior.find(
          (p) =>
            p.startsWith("hm:") &&
            known(p.slice(3))?.skill === known(id).skill &&
            Object.keys(catalog.hardClips).some(
              (clip) => findOrder([p.slice(3), id], +clip).hits.length === 2,
            ),
        );
        if (partner)
          suggestions.push({
            at: o.at,
            text:
              "По тексту меню можно было проверить связку " +
              name(partner) +
              " → " +
              known(id).ru +
              ". Сверьте предложение на кадре.",
          });
      }
      for (const alt of o.keys || []) {
        if (
          !/^\d+\.\d+$/.test(alt) ||
          verified.has("sim:" + alt) ||
          list.some((x) => x.picked === "sim:" + alt)
        )
          continue;
        const [skill, idx] = alt.split(".").map(Number),
          tree = Sim.trees[skill - 1];
        const parent = tree?.nodes[idx - 1]?.incoming.find((j) =>
          prior.includes("sim:" + skill + "." + j),
        );
        if (parent)
          suggestions.push({
            at: o.at,
            text:
              "В меню распознано продолжение ветки " +
              tree.nodes[parent - 1].ru +
              " → " +
              tree.nodes[idx - 1].ru +
              ". Проверьте остальные условия в атласе.",
          });
      }
    }
    const notes = [...combos, ...suggestions]
      .sort((a, b) => a.at - b.at)
      .slice(0, 12);
    const history = r.read("coachHistory", []);
    const other =
      stage &&
      r.outcome &&
      !r.demo &&
      Array.isArray(history) &&
      history
        .map((t) => t?.data)
        .find(
          (d) =>
            d &&
            !d.demo &&
            d.stage === stage &&
            d.hm === r.diagnosis.config.hm &&
            d.result === 3 - r.outcome &&
            d.traceId !== r.identity &&
            Array.isArray(d.steps) &&
            d.steps.length,
        );
    if (other && list.length) {
      const comparison = reportDifferences(list, other.steps);
      const event = list[comparison.index];
      const old = other.steps[comparison.index];
      const title = other.result === 1 ? "Победа" : "Поражение";
      notes.unshift({
        at: event?.at ?? list.at(-1).at,
        text:
          comparison.index < 0
            ? "Порядок отмеченных карт совпал при разных исходах. Сверьте экипировку и потери стены."
            : "Первое расхождение · выбор " +
              (comparison.index + 1) +
              ". Сейчас · " +
              (name(event?.picked) || "нет записи") +
              ". " +
              title +
              " · " +
              (name(old?.picked) || "нет записи") +
              (old ? " на " + clock(old.at) : "") +
              ". Это наблюдение, причинная связь не установлена.",
      });
    }
    return notes;
  }
  function replayHM(r, stage) {
    const panel = document.createElement("section");
    panel.className = "sheet field";
    panel.id = "aiReplayHM";
    const all = battleCards();
    const timeline = r.offers
      .map((o, i) => {
        const choices = menuCards(o),
          guess = choices[o.selected],
          candidate = o.hmChecked || guess;
        if (!choices.some(Boolean) && !o.hmChecked && o.confirmed) return "";
        const c = all.find((c) => c.key === candidate);
        return (
          '<details class="entry" ' +
          (c ? "open" : "") +
          "><summary>" +
          Math.floor(o.at / 60) +
          ":" +
          String(Math.floor(o.at % 60)).padStart(2, "0") +
          " · " +
          (o.hmChecked ? "✓ " : "Сверить · ") +
          (c?.ru || "Карта ХМ") +
          "</summary>" +
          '<button data-seek="' +
          (o.pickedAt ?? o.at) +
          '">К моменту выбора</button><p>' +
          (c ? c.effect : "Проверьте карту по записи") +
          '</p><label>Карты в записи Solo<select data-hm-index="' +
          i +
          '"><option value="">Не отмечено</option>' +
          all
            .map(
              (x) =>
                '<option value="' +
                x.key +
                '" ' +
                (candidate === x.key ? "selected" : "") +
                ">" +
                (choices.includes(x.key) ? "В меню · " : "") +
                x.ru +
                "</option>",
            )
            .join("") +
          "</select></label>" +
          (o.confirmed
            ? "<small>В основном меню уже подтверждён выбор. Для замены сначала снимите его.</small>"
            : '<button data-verify="' + i + '">Сохранить отметку ХМ</button>') +
          "</details>"
        );
      })
      .join("");
    const advice = timelineAdvice(r, stage);
    if (!timeline && !advice.length && !r.offers.length) return;
    panel.innerHTML =
      "<h2>Порядок и упущенные связки</h2><p>Сверьте подсказки по кадрам. Отметки ХМ войдут в сохранённый отчёт без начисления урона. Для сравнения сохраните победу и поражение на одном этапе и в одном режиме.</p>" +
      advice
        .map(
          (n) =>
            '<p><button data-seek="' +
            n.at +
            '">▶ ' +
            Math.floor(n.at) +
            " с</button> " +
            r.esc(n.text) +
            "</p>",
        )
        .join("") +
      (advice.length
        ? ""
        : "<p>Пока нет подтверждённых расхождений или связок.</p>") +
      timeline;
    panel.onclick = (e) => {
      const i = e.target.dataset.verify;
      if (i == null) return;
      r.offers[+i].hmChecked = panel.querySelector(
        '[data-hm-index="' + i + '"]',
      ).value;
      r.render();
    };
    r.$("Cards").parentElement.after(panel);
  }

  // Modules
  return {
    routes,
    nav,
    findOrder,
    readHM,
    mapRun,
    timelineAdvice,
    reportDifferences,
    replayHM,
  };
})();

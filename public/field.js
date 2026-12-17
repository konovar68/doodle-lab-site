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

  // Modules
  return { routes, nav, findOrder };
})();

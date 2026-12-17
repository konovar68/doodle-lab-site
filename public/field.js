// Modules share the active lab profile, but only explicit actions change it.
const Field = (() => {
  const pages = {},
    routes = {};
  const register = (key, ru, en, show) => {
    pages[key] = [ru, en];
    routes[key] = () => {
      main.innerHTML =
        '<section class="studio field">' +
        '<details class="toolPicker"><summary>Инструменты · ' +
        ru +
        "</summary>" +
        nav(false, key) +
        "</details>" +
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
  // Normalized crop. Use saturated regions for footprint and an 8x8
  // colour/shape signature for comparison to the owner's examples.
  function itemScan(pixels, w, h) {
    const grids = Array.from({ length: 16 }, () => [0, 0]),
      colors = [0, 0, 0, 0, 0, 0],
      vec = Array(64 * 3).fill(0);
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < 96; x++) {
        const i = 4 * (96 * y + x),
          [r, g, b, a] = pixels.subarray(i, i + 4);
        const cell =
          grids[Math.floor((x * w) / 96) + 4 * Math.floor((y * h) / 96)];
        cell[1]++;
        const k = (Math.floor(y / 12) * 8 + Math.floor(x / 12)) * 3;
        for (let j = 0; j < 3; j++)
          vec[k + j] += (pixels[i + j] * a) / (255 * 144);
        const max = Math.max(r, g, b),
          delta = max - Math.min(r, g, b);
        if (a < 120 || max < 80 || delta < 45 || delta < max * 0.28) continue;
        cell[0]++;
        const hue =
          ((max === r
            ? (g - b) / delta
            : max === g
              ? 2 + (b - r) / delta
              : 4 + (r - g) / delta) *
            60 +
            360) %
          360;
        colors[
          hue < 20 || hue >= 340
            ? 5
            : hue < 70
              ? 4
              : hue < 165
                ? 1
                : hue < 250
                  ? 2
                  : 3
        ]++;
      }
    const cells = grids.flatMap(([n, d], i) => (n / d >= 0.22 ? [i] : []));
    const top = Math.max(...colors);
    return {
      cells,
      color: top > 230 ? colors.indexOf(top) : 0,
      vec: vec.map(Math.round),
    };
  }
  function visualMatch(vec, examples) {
    const matches = examples
      .filter(
        (x) =>
          Array.isArray(x?.vec) &&
          x.vec.length === vec.length &&
          typeof x.name === "string",
      )
      .map((x) => ({
        name: x.name,
        d: Math.sqrt(
          x.vec.reduce((n, c, i) => n + (c - vec[i]) ** 2, 0) / vec.length,
        ),
      }))
      .sort((a, b) => a.d - b.d);
    const best = matches[0];
    if (!best || best.d > 36) return "";
    if (matches.some((x) => x.name !== best.name && x.d - best.d < 5))
      return "";
    return best.name;
  }
  function itemReader(box, ctx, apply) {
    box.innerHTML =
      '<summary>Считать руну или самоцвет со снимка</summary><p>Загрузите снимок и укажите два противоположных угла одной фигуры. Для руны задайте её размер в клетках. Лучше видны яркие фигуры на сером фоне.</p><input type="file" accept="image/*"><canvas hidden></canvas><div class="fields"><label>Предмет<select id="scanType"><option>Руна</option><option>Самоцвет</option></select></label>' +
      ["Ширина", "Высота"]
        .map(
          (s, i) =>
            "<label>" +
            s +
            '<select data-axis="' +
            i +
            '"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>',
        )
        .join("") +
      '</div><button data-read>Распознать область</button><p aria-live="polite"></p><button data-use disabled>Перенести в форму руны</button><label>Название образца<input maxlength="60" type="text"></label><button data-learn disabled>Запомнить образец</button> <button data-erase>Очистить образцы</button><p>Сравнение по цвету и форме работает с вашими примерами. Редкость и бонус требуют проверки. Снимок не сохраняется.</p>';
    const q = (s) => box.querySelector(s),
      canvas = q("canvas"),
      paint = canvas.getContext("2d"),
      status = q("[aria-live]"),
      name = q("[type=text]");
    let img,
      rect,
      start,
      scan,
      job = 0;
    const kind = () => q("#scanType").selectedIndex;
    const bank = () => {
      const v = ctx.read("itemPatterns", []);
      return Array.isArray(v) ? v : [];
    };
    const reset = () => {
      scan = null;
      name.value = "";
      q("[data-use]").disabled = q("[data-learn]").disabled = true;
      status.textContent = "";
    };
    const draw = () => {
      paint.drawImage(img, 0, 0, canvas.width, canvas.height);
      paint.strokeStyle = "#ff397a";
      paint.lineWidth = 3;
      if (rect) paint.strokeRect(...rect);
      if (start) paint.strokeRect(start[0] - 4, start[1] - 4, 8, 8);
    };
    q("[type=file]").onchange = async (e) => {
      const file = e.target.files[0],
        ticket = ++job;
      reset();
      canvas.hidden = true;
      img = rect = start = null;
      if (!file) return;
      const url = URL.createObjectURL(file);
      try {
        const source = new Image();
        source.src = url;
        await source.decode();
        if (ticket !== job) return;
        img = source;
        const k = Math.min(1, 1400 / Math.max(img.height, img.width));
        canvas.width = Math.max(1, img.width * k);
        canvas.height = Math.max(1, img.height * k);
        canvas.hidden = false;
        draw();
        status.textContent = "Выделите фигуру или используйте весь снимок.";
      } catch {
        if (ticket === job)
          status.textContent = "Не удалось прочитать изображение.";
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    canvas.onclick = (e) => {
      reset();
      const b = canvas.getBoundingClientRect(),
        x = ((e.clientX - b.left) * canvas.width) / b.width,
        y = ((e.clientY - b.top) * canvas.height) / b.height;
      if (!start) {
        rect = null;
        start = [x, y];
        status.textContent = "Теперь укажите противоположный угол.";
      } else {
        rect = [
          Math.min(x, start[0]),
          Math.min(y, start[1]),
          Math.abs(x - start[0]),
          Math.abs(y - start[1]),
        ];
        start = null;
      }
      draw();
    };
    box.querySelectorAll("select").forEach((s) => (s.onchange = reset));
    q("[data-read]").onclick = () => {
      reset();
      if (!img || start || (rect && (rect[2] < 5 || rect[3] < 5))) {
        status.textContent = "Загрузите снимок и проверьте границы.";
        return;
      }
      const out = document.createElement("canvas");
      out.width = out.height = 96;
      const c = out.getContext("2d");
      paint.drawImage(img, 0, 0, canvas.width, canvas.height);
      c.drawImage(
        canvas,
        ...(rect || [0, 0, canvas.width, canvas.height]),
        0,
        0,
        96,
        96,
      );
      draw();
      scan = itemScan(
        c.getImageData(0, 0, 96, 96).data,
        ...[...box.querySelectorAll("[data-axis]")].map((x) => +x.value),
      );
      const match = visualMatch(
        scan.vec,
        bank().filter((x) => x?.kind === kind()),
      );
      name.value = match;
      status.textContent =
        ["Цвет неясен", "Зелёный", "Синий", "Фиолетовый", "Жёлтый", "Красный"][
          scan.color
        ] +
        (kind() ? "" : " · клеток " + scan.cells.length) +
        (match ? " · похоже на " + match : " · нет однозначного совпадения");
      q("[data-use]").disabled = !!kind() || !scan.cells.length;
      q("[data-learn]").disabled = false;
    };
    q("[data-use]").onclick = () => {
      apply(scan, name.value.trim());
      status.textContent = "Проверьте форму и редкость перед добавлением.";
    };
    q("[data-learn]").onclick = () => {
      const label = name.value.trim();
      if (!label) {
        status.textContent = "Введите название.";
        return;
      }
      const rows = [
        { name: label, kind: kind(), vec: scan.vec },
        ...bank(),
      ].slice(0, 60);
      status.textContent = ctx.save("itemPatterns", rows)
        ? "Сохранено образцов · " + rows.length
        : "Не удалось сохранить.";
    };
    q("[data-erase]").onclick = () => {
      if (ctx.save("itemPatterns", [])) {
        reset();
        status.textContent = "Образцы удалены.";
      }
    };
  }
  function pack(bag, skills = []) {
    const items = bag.items.map((r, i) => ({
      i,
      places: placements(r, bag),
      value:
        r.value *
        (r.effect === bag.focus ? 2 : 1) *
        (r.skill && skills.includes(r.skill) ? 2 : 1),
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
 <section class="sheet"><h2>Добавить руну</h2><details id="itemReader"></details>
 <label>Усиливает навык<select id="rSkill"><option value="0">Общая или неизвестно</option>${atlasSkills.map((t, i) => '<option value="' + (i + 1) + '">' + t.ru + "</option>").join("")}</select></label><label>Название<input id="rName" maxlength="40" placeholder="Например, коготь"></label>
 <div class="fields"><label>Редкость<select id="rRank">${options(grades)}</select></label><label>Свойство<select id="rType">${options(effects)}</select></label></div>
 <label>Ценность в баллах<input type="number" min="1" max="9999" value="10" id="rValue"></label><label>Эффект из игры<input maxlength="80" id="rText" placeholder="Например, урон +4%"></label>
 <p>Закрасьте клетки, занятые руной</p><div id="shape" class="tileGrid"></div><button class="btn" id="addRune">Добавить в мешок</button></section>
 <section class="sheet"><h2>Сравнение раскладок</h2><label>Приоритет ×2<select id="rFocus"><option value="-1">Все свойства равны</option>${options(effects)}</select></label>
 <label><input id="rProfile" type="checkbox" ${bag.profile ? "checked" : ""}> ×2 за навык текущего профиля</label><p>${ctx.c.skills.map(spellName).join(" · ")}. Вместе с приоритетом свойства множитель ×4.</p>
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
    itemReader($("#itemReader"), ctx, (scan, name) => {
      active = scan.cells.slice();
      $("#rName").value = name;
      if (scan.color > 0 && scan.color <= 4) $("#rRank").value = scan.color;
      renderShape();
      $("#shape").scrollIntoView({ block: "center" });
    });
    function draw() {
      $("#rProfile").checked = !!bag.profile;
      grid($("#board"), bag.w, bag.h, (i) => {
        if (bag.blocked.includes(i)) return ["×", "X"];
        const j = bag.items.findIndex((r) => r.placed?.includes(i));
        return j < 0 ? ["", 0] : [String(j + 1), bag.items[j].rank + 1];
      });
      $("#rItems").innerHTML =
        bag.items
          .map(
            (r, i) =>
              `<div class="entry"><b>${i + 1}. ${esc(r.name)}</b> · ${grades[r.rank]} · ${r.value} б. · ${r.cells.length} кл.<div>${effects[r.effect]} ${esc(r.text)}<label>Навык<select data-bind="${i}"><option value="0">Общая</option>${atlasSkills.map((t, k) => '<option value="' + (k + 1) + '" ' + (r.skill === k + 1 ? "selected" : "") + ">" + t.ru + "</option>").join("")}</select></label> · ${r.placed ? "на поле" : "в запасе"}</div><div class="tokens"><button data-place="${i}">Поставить</button><button data-drop="${i}">Убрать из списка</button></div></div>`,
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
            skill: +$("#rSkill").value,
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
    $("#rItems").onchange = (e) => {
      if (e.target.dataset.bind != null)
        commit(
          () => (bag.items[+e.target.dataset.bind].skill = +e.target.value),
          "Навык изменён",
        );
    };
    $("#rProfile").onchange = (e) =>
      commit(() => (bag.profile = e.target.checked), "Профиль обновлён");
    $("#solveBag").onclick = () => {
      const { pruned, variants } = pack(bag, bag.profile ? ctx.c.skills : []);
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
  function collectFrames(pages, c) {
    const records = new Map();
    for (const { at, text } of pages) {
      for (const r of profileRows(text, c)) {
        const key = r.type + ":" + (r.type === "rune" ? r.v.name : r.key);
        if (!records.has(key)) records.set(key, new Map());
        const group = records.get(key),
          v = JSON.stringify(r.v);
        if (!group.has(v)) group.set(v, { ...r, times: [], source: key });
        const times = group.get(v).times;
        if (!times.includes(at)) times.push(at);
      }
    }
    return [...records.values()].flatMap((group) =>
      [...group.values()].map((x) => ({ ...x, conflict: group.size > 1 })),
    );
  }
  function accountMovie(root, ctx, preview) {
    if (document.documentElement.hasAttribute("data-offline")) return;
    const tool = document.createElement("details");
    tool.id = "profileMovie";
    tool.open = location.hash === "#account/video";
    tool.className = "sheet";
    tool.innerHTML =
      '<summary>Считать профиль из видео</summary><p>Покажите мага, вещи, учеников, книгу и ресурсы. Задерживайтесь на каждой странице. Читаются текстовые подписи на русском и английском. Для значков используйте <a href="#runebag">мешок рун</a>.</p><label>Запись аккаунта<input type="file" accept="video/*"></label><video muted playsinline controls hidden></video><label>Проверить кадров<select><option>4</option><option selected>12</option><option>24</option><option>48</option></select></label><div class="tokens"><button data-read disabled>Разобрать видео</button><button data-frame disabled>Текущий кадр</button><button data-cancel hidden>Остановить</button></div><progress value="0" max="1"></progress><p aria-live="polite"></p><div data-found></div><div data-text></div>';
    root.querySelector(".sheet").before(tool);
    const q = (s) => tool.querySelector(s),
      v = q("video"),
      file = q("input"),
      note = q("[aria-live]"),
      progress = q("progress");
    let url,
      controller,
      pages = [];
    const clock = (t) =>
      Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    const ready = () => Number.isFinite(v.duration) && v.duration > 0;
    const controls = (busy) => {
      q("[data-read]").disabled = q("[data-frame]").disabled = busy || !ready();
      q("[data-cancel]").hidden = !busy;
      file.disabled = busy;
    };
    ctx.onStop(() => {
      controller?.abort();
      v.pause();
      v.removeAttribute("src");
      v.load();
      if (url) URL.revokeObjectURL(url);
    });
    file.onchange = () => {
      if (!file.files[0]) return;
      if (url) URL.revokeObjectURL(url);
      pages = [];
      preview([]);
      q("[data-text]").replaceChildren();
      q("[data-found]").replaceChildren();
      v.src = url = URL.createObjectURL(file.files[0]);
      v.hidden = false;
      controls(true);
      file.disabled = false;
      q("[data-cancel]").hidden = true;
      note.textContent = "Читаю запись…";
    };
    v.onloadedmetadata = () => {
      controls(false);
      note.textContent = ready()
        ? "Длина · " + clock(v.duration)
        : "Не удалось определить длину записи.";
    };
    v.onerror = () => {
      controls(false);
      note.textContent = "Этот браузер не смог открыть запись.";
    };
    function show() {
      const rows = collectFrames(pages, Lab.context().c);
      preview(rows);
      const conflicts = new Set(
        rows.filter((r) => r.conflict).map((r) => r.source),
      );
      q("[data-found]").textContent =
        "Кадров · " +
        pages.length +
        " · значений " +
        rows.length +
        " · спорных полей " +
        conflicts.size +
        ". Сверьте строки ниже перед применением.";
      q("[data-text]").replaceChildren();
      for (const item of pages) {
        const block = document.createElement("details"),
          title = document.createElement("summary"),
          input = document.createElement("textarea"),
          jump = document.createElement("button"),
          fix = document.createElement("button");
        title.textContent = clock(item.at) + " · текст кадра";
        input.value = item.text;
        input.maxLength = 6000;
        input.setAttribute("aria-label", "Текст кадра " + clock(item.at));
        jump.textContent = "Показать";
        jump.onclick = () => {
          v.pause();
          v.currentTime = item.at;
          v.scrollIntoView({ block: "center" });
        };
        fix.textContent = "Учесть исправления";
        fix.onclick = () => {
          item.text = input.value;
          show();
        };
        block.append(title, input, jump, fix);
        q("[data-text]").append(block);
      }
    }
    async function run(single) {
      if (!ready()) return;
      v.pause();
      const pos = v.currentTime;
      controller = new AbortController();
      const { signal } = controller;
      const total = single ? 1 : +q("select").value;
      let worker;
      controls(true);
      progress.max = total;
      progress.value = 0;
      if (!single) pages = [];
      preview([]);
      q("[data-found]").replaceChildren();
      q("[data-text]").replaceChildren();
      const canvas = document.createElement("canvas"),
        g = canvas.getContext("2d");
      const scale = Math.min(2, 1800 / Math.max(v.videoWidth, v.videoHeight));
      canvas.width = Math.max(1, Math.round(v.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(v.videoHeight * scale));
      try {
        note.textContent = "Подготовка локального распознавания…";
        worker = await Reader.create(note);
        for (let i = 0; i < total && !signal.aborted; i++) {
          const at = Math.min(
            Math.max(0, v.duration - 0.04),
            single ? pos : ((i + 0.5) * v.duration) / total,
          );
          await AICoach.seek(v, at, signal);
          if (signal.aborted) break;
          g.drawImage(v, 0, 0, canvas.width, canvas.height);
          const text = (await worker.recognize(canvas)).data.text.slice(
            0,
            6000,
          );
          if (signal.aborted) break;
          pages = pages
            .filter((x) => Math.abs(x.at - at) > 0.01)
            .concat({ at, text })
            .slice(-60);
          progress.value = i + 1;
        }
        note.textContent = "Чтение завершено.";
      } catch {
        note.textContent =
          "Не удалось прочитать все кадры. Проверьте формат и доступность OCR.";
      } finally {
        worker?.terminate();
        if (tool.isConnected) {
          if (signal.aborted)
            note.textContent =
              "Остановлено. Прочитанные строки сохранены для проверки.";
          v.currentTime = pos;
          controls(false);
          show();
        }
      }
    }
    q("[data-read]").onclick = () => run(false);
    q("[data-frame]").onclick = () => run(true);
    q("[data-cancel]").onclick = () => controller?.abort();
  }
  function factIndex() {
    const rows = [];
    for (const t of atlasSkills) {
      const group = t.source > 15 ? "ХМ" : "Обычные навыки",
        path = "skill/" + t.source;
      const names = (ids) =>
        ids.map((id) => t.nodes.find((n) => n.id === id)?.ru).join(", ");
      rows.push({
        group,
        name: t.ru,
        en: t.en,
        body: t.description || t.label || "Открыть схему навыка",
        path,
        refs: t.refs,
        partial: !t.nodes,
        status: "Навык",
      });
      for (const n of t.nodes || []) {
        const rules = [];
        if (n.incoming?.length)
          rules.push("Линии на схеме от " + names(n.incoming));
        if (n.excludes?.length)
          rules.push("Несовместимо с " + names(n.excludes));
        if (n.blockedAfter?.length)
          rules.push("Взять до " + names(n.blockedAfter));
        const prior = t.nodes.filter((x) => x.blockedAfter?.includes(n.id));
        if (prior.length)
          rules.push(
            "Закрывает дальнейший выбор · " + prior.map((x) => x.ru).join(", "),
          );
        rows.push({
          group,
          name: t.ru + " · " + n.ru,
          en: t.en + " · " + n.en,
          body: [
            n.level ? "Ур. " + n.level : "",
            n.detail || n.effect,
            ...rules,
          ]
            .filter(Boolean)
            .join(" · "),
          status: evidence[n.status],
          refs: n.refs,
          partial:
            n.needsCheck ||
            ["stage", "name", "unknown", "scheme", "alias"].includes(n.status),
          rules: !!(
            n.excludes?.length ||
            n.blockedAfter?.length ||
            prior.length
          ),
          path: path + "/" + n.id,
        });
      }
    }
    for (const t of battleCards())
      rows.push({
        group: "ХМ",
        name: atlasSkills[t.skill - 1].ru + " · " + t.ru,
        en: t.en,
        status: evidence.video,
        path: "skill/" + t.skill + "/v" + t.key.split("-")[1],
        refs: t.seen.map(([clip]) => "solo" + clip),
        body:
          t.effect +
          " · " +
          t.seen
            .map(
              ([clip, time, used]) =>
                "Solo " +
                clip +
                " · " +
                time +
                " с · " +
                (used ? "взято" : "предложено"),
            )
            .join(" / "),
      });
    for (const [name, en, kind, body, , , url, date] of Sim.monsters)
      rows.push({
        name,
        en,
        group: "Противники",
        body: kind + " · " + body + " · " + date,
        status: evidence.community,
        url: Sim.sourceUrl(url),
        path: "bestiary",
      });
    for (const g of GemBook.items.filter(Boolean))
      rows.push({
        name: g.name,
        en: g.group,
        group: "Самоцветы",
        body:
          g.detail +
          " · " +
          g.values
            .map(
              (v, i) =>
                Sim.ranks[i] + " " + (v == null ? "нет данных" : v + g.unit),
            )
            .join(" / "),
        partial: g.values.includes(null),
        url: g.source,
        status: evidence.community,
        path: "gems",
      });
    return rows;
  }
  register("facts", "Поиск по фактам", "Sources", (root, { esc }) => {
    const rows = factIndex(),
      options = (key) =>
        [...new Set(rows.map((r) => r[key]))]
          .map((x) => "<option>" + esc(x) + "</option>")
          .join("");
    root.innerHTML =
      heading(
        "Поиск по фактам",
        "Сверка справочника · " +
          catalog.reviewed +
          ". Версия игры у источников может различаться. Стрелки на схеме сами по себе не доказывают обязательность всех условий.",
      ) +
      '<section class="sheet"><label>Название или эффект<input type="search" id="factQ" placeholder="Например, Ледоруб" maxlength="100"></label><label>Раздел<select id="factKind"><option value="">Все разделы</option>' +
      options("group") +
      '</select></label><label>Основание<select id="factStatus"><option value="">Все источники</option>' +
      options("status") +
      '</select></label><label><input id="factRules" type="checkbox"> Порядок и несовместимость</label><label><input id="factPartial" type="checkbox"> Есть пробелы в данных</label><p role="status"></p><div id="factList"></div><button id="factMore">Показать ещё</button></section>';
    let max = 16;
    function render() {
      const query = normalize($("#factQ").value).split(" ").filter(Boolean);
      const matches = rows.filter(
        (r) =>
          (!$("#factRules").checked || r.rules) &&
          (!$("#factPartial").checked || r.partial) &&
          (!$("#factKind").value || r.group === $("#factKind").value) &&
          (!$("#factStatus").value || r.status === $("#factStatus").value) &&
          query.every((w) =>
            normalize([r.name, r.en, r.body].join(" ")).includes(w),
          ),
      );
      note(root, "Найдено " + matches.length + " из " + rows.length);
      $("#factList").innerHTML = matches
        .slice(0, max)
        .map(
          (r) =>
            '<article class="entry"><small>' +
            esc(r.group + " · " + r.status) +
            '</small><h3><a href="#' +
            r.path +
            '">' +
            esc(r.name) +
            "</a></h3><small>" +
            esc(r.en || "") +
            "</small><p>" +
            esc(r.body) +
            "</p>" +
            references(...(r.refs || []).filter((k) => catalog.sources[k])) +
            (r.url
              ? '<a rel="noreferrer" href="' + esc(r.url) + '">Источник ↗</a>'
              : "") +
            "</article>",
        )
        .join("");
      $("#factMore").hidden = matches.length <= max;
    }
    root.oninput = () => {
      max = 16;
      render();
    };
    $("#factMore").onclick = () => {
      max += 16;
      render();
    };
    render();
  });
  function cardPlan(c, goal, owned = []) {
    const order = [],
      issues = new Set(),
      seen = new Set(owned);
    function visit(key) {
      if (seen.has(key)) return;
      seen.add(key);
      const i = +key.split(".")[0],
        card = Sim.card(key);
      if (!c.skills.includes(i))
        issues.add("Добавьте навык «" + Sim.trees[i - 1].ru + "»");
      if (card.levelStatus === "unclear")
        issues.add("Уровень не уточнён · " + card.ru);
      else if (card.level > (c.levels[i] ?? c.level))
        issues.add(Sim.trees[i - 1].ru + " · нужен ур. " + card.level);
      for (const j of card.incoming) {
        const n = Sim.card(i + "." + j);
        if (n.linkedTree) {
          if (!c.skills.includes(n.linkedTree))
            issues.add(
              "Добавьте навык «" + Sim.trees[n.linkedTree - 1].ru + "»",
            );
        } else visit(n.linkedNode?.join(".") || i + "." + j);
      }
      order.push(key);
    }
    visit(goal);
    if (order.length + owned.length > c.limit)
      issues.add("Недостаточно выборов до лимита");
    const probe = owned.slice();
    for (const key of order) {
      if (!Sim.available(c, probe, true).includes(key) && !issues.size)
        issues.add("Проверьте совместимость и порядок · " + Sim.card(key).ru);
      probe.push(key);
    }
    return { order, issues: [...issues] };
  }
  async function cardTrials(c, goal, owned, count, stop) {
    const { order, issues } = cardPlan(c, goal, owned);
    if (issues.length) return { issues };
    const results = [];
    for (const guide of [true, false]) {
      let hits = 0,
        steps = 0;
      for (let run = 0; run < count; run++) {
        const rand = Sim.rng(Math.imul(2654435761, run + 1) ^ c.seed),
          held = owned.slice();
        while (held.length < c.limit && !held.includes(goal)) {
          const pool = Sim.available(c, held, true),
            hand = [];
          if (!pool.length) break;
          while (pool.length && hand.length < 3)
            hand.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
          const pick = guide
            ? order.find((k) => hand.includes(k)) ||
              hand.find(
                (k) =>
                  !order.some(
                    (id) =>
                      id.split(".")[0] === k.split(".")[0] &&
                      [
                        ...Sim.card(id).excludes,
                        ...(Sim.card(id).blockedAfter || []),
                      ].includes(+k.split(".")[1]),
                  ),
              ) ||
              hand[0]
            : hand[0];
          held.push(pick);
        }
        if (held.includes(goal)) {
          hits++;
          steps += held.length - owned.length;
        }
        if (run % 32 === 0) {
          await new Promise((r) => setTimeout(r, 0));
          if (stop()) return null;
        }
      }
      results.push({ hits, steps });
    }
    return { results, issues };
  }
  register("draft", "Выбор карт", "Card draws", (root, { c }) => {
    const choices = c.skills.flatMap((i) =>
      Sim.trees[i - 1].nodes
        .filter((n) => !n.linkedTree && !n.linkedNode && n.role !== "note")
        .map((n) => i + "." + n.id),
    );
    const label = (k) => Sim.card(k).ru + " · " + k;
    const options = (keys) =>
      keys
        .map((k) => '<option value="' + k + '">' + label(k) + "</option>")
        .join("");
    root.innerHTML =
      heading(
        "Как добраться до карты",
        "Навыки текущего профиля. Модель считает все входящие линии обязательными. Для части схем это предположение.",
      ) +
      '<section class="sheet"><label>Цель<select id="drawGoal">' +
      options(choices) +
      '</select></label><div class="tokens">' +
      c.skills
        .map(
          (i) =>
            '<a href="#skill/' +
            i +
            '">' +
            Sim.trees[i - 1].ru +
            " · ур. " +
            (c.levels[i] ?? c.level) +
            "</a>",
        )
        .join("") +
      '</div><label>Уже выбрано в бою<select id="drawAdd"></select></label><div class="tokens"><button id="drawTake">Добавить карту</button><button id="drawBack">Отменить ход</button></div><p id="drawPath"></p><div id="drawAdvice"></div><button id="drawRun" class="btn">Оценить шанс</button><p role="status"></p><small>Две серии по 500 проб. В каждой раздаче до трёх случайных разных карт без весов. Первая стратегия берёт карты ветки и избегает блокировок, вторая выбирает наугад. Это сценарии тренировки, реальные веса игры неизвестны.</small></section>';
    const owned = [];
    let job = 0;
    function draw() {
      job++;
      note(root, "");
      const goal = $("#drawGoal").value,
        legal = Sim.available(c, owned, true),
        { order, issues } = cardPlan(c, goal, owned);
      $("#drawPath").textContent =
        owned.length + " / " + c.limit + " · " + owned.map(label).join(" → ");
      $("#drawAdd").innerHTML = options(legal);
      $("#drawTake").disabled = owned.length >= c.limit || !legal.length;
      $("#drawBack").disabled = !owned.length;
      $("#drawRun").disabled = !order.length || !!issues.length;
      $("#drawAdvice").innerHTML =
        "<p>" +
        (order.length ? order.map(label).join(" → ") : "Цель уже взята") +
        "</p><p>" +
        (issues.join(" · ") ||
          (order.length
            ? "В приоритете сейчас · " +
              order
                .filter((k) => legal.includes(k))
                .map(label)
                .join(", ")
            : "")) +
        "</p>";
    }
    $("#drawTake").onclick = () => {
      owned.push($("#drawAdd").value);
      draw();
    };
    $("#drawBack").onclick = () => {
      owned.pop();
      draw();
    };
    $("#drawGoal").onchange = draw;
    $("#drawRun").onclick = async () => {
      const token = ++job;
      $("#drawRun").disabled = true;
      note(root, "Проверяю обе стратегии…");
      const data = await cardTrials(
        c,
        $("#drawGoal").value,
        owned,
        500,
        () => token !== job || !root.isConnected,
      );
      if (!data || token !== job) return;
      $("#drawRun").disabled = false;
      note(
        root,
        data.results
          .map(
            ({ hits, steps }, i) =>
              (i ? "Наугад" : "К цели") +
              " · " +
              hits +
              "/500 (" +
              (hits / 5).toFixed(1) +
              "%)" +
              (hits
                ? " · в среднем ходов до цели при успехе " +
                  (steps / hits).toFixed(1)
                : ""),
          )
          .join(" / "),
      );
    };
    draw();
  });
  function grown(c, steps) {
    const hero = structuredClone(c);
    for (const { id, n } of steps) {
      const i = +id.slice(1);
      if (id[0] === "s") hero.levels[i] = n;
      if (id[0] === "g") hero.gear[i].level = n;
      if (id[0] === "p") hero.pupils[i].level = n;
      if (id === "wall") hero.rampart = n;
    }
    return Sim.config(hero);
  }
  register("future", "Прогноз развития", "Projections", (root, { c, read }) => {
    const wallet = Planner.budget(read("wallet")),
      daily = Planner.budget(read("daily")),
      prior = read("goals", {}),
      ms = Journey.milestones(c);
    const relevant = (m) =>
      m.id[0] === "s"
        ? c.skills.includes(+m.id.slice(1))
        : m.id[0] !== "p" || !!c.pupils[+m.id.slice(1)].skill;
    const max = ms
      .filter(relevant)
      .map((m) => ({ id: m.id, n: Math.max(m.from, m.max) }));
    const costText = (cost) =>
      Object.entries(cost)
        .filter(([, n]) => n)
        .map(([k, n]) => Planner.units[k] + " " + n.toLocaleString("ru-RU"))
        .join(" · ") || "0";
    root.innerHTML =
      heading(
        "Прогноз без покупок",
        "Сравните запас ресурсов, сроки и результат в одних и тех же боях. Активный профиль не меняется.",
      ) +
      '<section class="sheet"><div class="tokens"><a href="#advisor">Запасы</a><a href="#economy">Цели и доход</a><a href="#returns">Окупаемость</a></div><p>Запас · ' +
      costText(wallet) +
      "</p><p>В день · " +
      costText(daily) +
      '</p><label>Цель<select id="futureGoal"><option value="saved">Сохранённые цели</option><option value="plus">По одному уровню активным навыкам, вещам, ученикам и стене</option><option value="max">До предела таблиц для текущей сборки</option></select></label><div class="fields"><label>Резерв от запасов, %<input id="reserve" type="number" value="0" min="0" max="100" required></label><label>Дней фарма в неделю<input id="farmDays" type="number" value="7" min="0" max="7" required></label></div><button id="forecast" class="btn">Сравнить сроки</button><p role="status"></p><div id="futureList"></div><small>В расчёт входят первые выбранные дни каждой недели. Резерв нельзя тратить. Цены ХМ ограничены 30-м уровнем. Характеристики боя расчётные.</small></section>';
    let job = 0;
    root.oninput = () => {
      job++;
      $("#forecast").disabled = false;
      $("#futureList").replaceChildren();
      note(root, "");
    };
    $("#forecast").onclick = async () => {
      if (!$("#reserve").reportValidity() || !$("#farmDays").reportValidity())
        return;
      const id = ++job,
        mode = $("#futureGoal").value,
        days = +$("#farmDays").value;
      const funds = Object.fromEntries(
        Object.entries(wallet).map(([k, v]) => [
          k,
          Math.floor((v * (100 - $("#reserve").value)) / 100),
        ]),
      );
      const targets = {};
      for (const m of ms)
        if (m.from < m.max) {
          const target =
            mode === "saved"
              ? prior?.[m.id]
              : relevant(m)
                ? mode === "max"
                  ? m.max
                  : m.from + 1
                : null;
          if (Number.isInteger(target) && target > m.from && target <= m.max)
            targets[m.id] = target;
        }
      const list = $("#futureList");
      list.replaceChildren();
      $("#forecast").disabled = true;
      const stats = (hero) => Planner.score(Planner.evaluate(hero, 8));
      const pause = async () => {
        await new Promise((r) => setTimeout(r, 10));
        return id === job && root.isConnected;
      };
      note(root, "Проверяю сборки…");
      if (!(await pause())) return;
      list.innerHTML = "<h3>Сейчас</h3><p>" + stats(c) + "</p>";
      const fmt = (steps) => steps.map((s) => s.name + " → " + s.n).join(" · ");
      for (const n of [7, 30, 90]) {
        if (!(await pause())) return;
        const active = Math.floor(n / 7) * days + Math.min(n % 7, days);
        const p = Journey.agenda(c, targets, funds, daily, active);
        const need = Object.entries(p.deficit)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => [
            k,
            daily[k] && days ? Math.ceil(v / daily[k]) : Infinity,
          ])
          .sort((a, b) => b[1] - a[1]);
        const limit = need.length
          ? Planner.units[need[0][0]] +
            (isFinite(need[0][1])
              ? " · ещё дней фарма " + need[0][1]
              : " · нет дохода")
          : "Цели оплачены";
        const last = [...new Map(p.log.map((x) => [x.id, x])).values()];
        list.insertAdjacentHTML(
          "beforeend",
          '<article class="entry"><h3>День ' +
            n +
            " · покупок " +
            p.log.length +
            "</h3><p>" +
            stats(grown(c, p.log)) +
            "</p><b>" +
            (Object.keys(targets).length ? limit : "Задайте цели") +
            "</b><details><summary>Ресурсы и уровни</summary><p>Фарм · " +
            active +
            " дн. · Осталось улучшений " +
            p.pending +
            "</p><p>До цели не хватает · " +
            costText(p.deficit) +
            "</p><p>Останется сверх резерва · " +
            costText(p.balance) +
            "</p><p>" +
            fmt(last) +
            "</p></details></article>",
        );
      }
      if (!(await pause())) return;
      list.insertAdjacentHTML(
        "beforeend",
        "<h3>Песочница · максимум уровней</h3><p>" +
          stats(grown(c, max)) +
          "</p><small>Без ограничения ресурсов, на тех же навыках и самоцветах.</small>",
      );
      note(root, "По 8 боёв на вариант. Этап " + c.stage);
      $("#forecast").disabled = false;
    };
  });
  function favorites(read) {
    const raw = read("favorites", []);
    return (Array.isArray(raw) ? raw : []).slice(0, 20).flatMap((x) => {
      if (
        !Number.isSafeInteger(x?.id) ||
        x.id < 1 ||
        typeof x.author !== "string" ||
        typeof x.code !== "string" ||
        !/^[a-zA-Z0-9_-]+$/.test(x.code)
      )
        return [];
      const build = Planner.decode(x.code);
      return build && Planner.encode(build) === x.code
        ? [{ id: x.id, author: x.author.slice(0, 50), build, code: x.code }]
        : [];
    });
  }
  register(
    "favorites",
    "Избранное",
    "Favorites",
    (root, { read, save, esc, c }) => {
      function draw() {
        const all = favorites(read);
        root.innerHTML =
          heading(
            "Избранные сборки",
            "До 20 снимков из сообщества на этом устройстве. После сохранения доступны без сети.",
          ) +
          '<section class="sheet"><a href="#community">К публикациям игроков →</a><p role="status"></p>' +
          (all
            .map(
              ({ id, author, build, code }) =>
                '<article class="entry"><h3>' +
                esc(author) +
                " · " +
                (build.hm ? "ХМ " : "Этап ") +
                build.stage +
                "</h3><p>" +
                build.skills.map((k) => Sim.trees[k - 1].ru).join(" · ") +
                "</p><p>" +
                (Journey.borrowSkills(c, build)
                  ? "Подходит по режиму и слотам"
                  : "Проверьте режим и слоты") +
                '</p><div class="tokens"><a href="#hero/' +
                code +
                '">Сравнить</a><a href="https://github.com/konovar68/doodle-lab-site/issues/' +
                id +
                '" rel="noreferrer">Публикация №' +
                id +
                '</a><button data-unkeep="' +
                id +
                '">Убрать</button></div></article>',
            )
            .join("") || "<p>Сохраните сборку в рейтинге сообщества.</p>") +
          "</section>";
        for (const btn of root.querySelectorAll("[data-unkeep]"))
          btn.onclick = () => {
            if (
              save(
                "favorites",
                all
                  .filter((x) => x.id !== +btn.dataset.unkeep)
                  .map(({ id, code, author }) => ({ id, code, author })),
              )
            )
              draw();
            else note(root, "Не удалось обновить список");
          };
      }
      draw();
    },
  );
  register(
    "league",
    "Турнир",
    "Tournament",
    (root, { read, c, esc, onStop }) => {
      const saved = read("builds", []);
      const variants = [
        ["Сейчас", c],
        ...favorites(read).map((x) => [x.author + " №" + x.id, x.build]),
        ...(Array.isArray(saved) ? saved : [])
          .slice(0, 12)
          .filter((x) => x?.c?.skills)
          .map((x) => [String(x.name), x.c]),
      ];
      const names = (build) =>
        build.skills.map((k) => Sim.trees[k - 1].ru).join(" · ");
      const slots = Math.min(c.slots, c.skills.length);
      const choices = Sim.trees.slice(0, c.hm ? 23 : 15);
      const q = (id) => root.querySelector("#" + id);
      const input = (key, title, max, v) =>
        "<label>" +
        title +
        '<input type="number" min="1" max="' +
        max +
        '" id="' +
        key +
        '" value="' +
        v +
        '" required></label>';
      root.innerHTML =
        heading(
          "Турнир сборок",
          "Все участники используют ваш профиль и одинаковую последовательность начальных значений. Меняется только состав навыков. Для отрезка бой начинается с чистого поля и без выбранных улучшений.",
        ) +
        '<section class="sheet"><h2>Участники · от 2 до 6</h2><p>Ваш набор · ' +
        names(c) +
        '</p><label><input id="customTeam" type="checkbox" checked> Свой соперник</label><div class="fields">' +
        Array.from(
          { length: slots },
          (_, i) =>
            "<label>Слот " +
            (i + 1) +
            "<select data-slot>" +
            choices
              .map(
                (t, j) =>
                  '<option value="' +
                  t.source +
                  '" ' +
                  (j === i ? "selected" : "") +
                  ">" +
                  t.ru +
                  "</option>",
              )
              .join("") +
            "</select></label>",
        ).join("") +
        "</div>" +
        variants
          .slice(1)
          .map(([name, b], i) => {
            const eligible = Journey.borrowSkills(c, b);
            return (
              '<label><input data-team="' +
              (i + 1) +
              '" type="checkbox" ' +
              (!eligible ? "disabled" : "") +
              "> " +
              esc(name) +
              (eligible
                ? " · " + names(eligible)
                : " · не подходит по слотам или режиму") +
              "</label>"
            );
          })
          .join("") +
        '<div class="tokens"><a href="#favorites">Избранное</a><a href="#community">Сообщество</a></div></section><form class="sheet" id="leagueForm"><h2>Условия · ' +
        (c.hm ? "ХМ" : "обычный режим") +
        '</h2><div class="fields">' +
        input("leagueStage", "Этап", 100, c.stage) +
        input("leagueStart", "С волны", 20, 1) +
        input("leagueEnd", "По волну", 20, c.waves) +
        input("leagueHp", "Стена на старте, %", 100, 100) +
        input("leagueSeed", "Начальное число", 99999999, c.seed) +
        '<label>Сценарий<select id="leagueMode"><option>Волны этапа</option><option>Боссы</option><option>Мои условия боя</option></select></label><label>Бои на участника<select id="leagueN"><option>10</option><option>50</option><option>200</option><option>1000</option></select></label></div><button id="leaguePlay" class="btn">Начать турнир</button> <button type="button" id="leagueStop" hidden>Остановить</button><progress max="10" value="0"></progress><p role="status"></p><div id="leagueResult"></div><small>Порядок по победам, затем по среднему остатку стены. При равенстве результатов участники равноценны. Разброс зависит от объёма серии. Расчёт экспериментальный.</small></form>';
      if (
        c.skills.join() ==
        choices
          .slice(0, slots)
          .map((t) => t.source)
          .join()
      )
        root.querySelector("[data-slot]").value = String(slots + 1);
      let job = 0,
        worker;
      const progress = root.querySelector("progress");
      function finish() {
        job++;
        worker?.terminate();
        worker = null;
        q("leaguePlay").disabled = false;
        q("leagueStop").hidden = true;
      }
      onStop(finish);
      root.oninput = () => {
        finish();
        note(root, "");
        progress.value = 0;
        q("leagueResult").replaceChildren();
      };
      q("leagueStop").onclick = () => {
        finish();
        note(root, "Остановлено. Неполные серии исключены.");
      };
      q("leagueForm").onsubmit = (e) => {
        e.preventDefault();
        finish();
        const token = job,
          count = +q("leagueN").value,
          mode = q("leagueMode").selectedIndex;
        const teams = [
          variants[0],
          ...[...root.querySelectorAll("[data-team]:checked")].map(
            (x) => variants[+x.dataset.team],
          ),
        ];
        if (q("customTeam").checked)
          teams.push([
            "Соперник",
            {
              skills: [...root.querySelectorAll("[data-slot]")].map(
                (x) => +x.value,
              ),
            },
          ]);
        const opts = {
          startWave: +q("leagueStart").value,
          endWave: +q("leagueEnd").value,
          wallPercent: +q("leagueHp").value,
        };
        if (opts.startWave > opts.endWave)
          return note(root, "Начало позже конца отрезка");
        if (teams.length < 2 || teams.length > 6)
          return note(root, "Нужно от двух до шести участников");
        const builds = teams.map(([, b]) => Journey.borrowSkills(c, b));
        if (builds.some((x) => !x))
          return note(root, "Проверьте повторы навыков и количество слотов");
        const data = {
          count,
          opts,
          builds: builds.map((x) =>
            Sim.config({
              ...x,
              seed: +q("leagueSeed").value,
              stage: +q("leagueStage").value,
              waves: Math.max(2, opts.endWave),
              ...(mode === 2
                ? {}
                : { trial: 0, arena: mode ? { mode: 2, rows: [] } : null }),
            }),
          ),
        };
        q("leaguePlay").disabled = true;
        q("leagueStop").hidden = false;
        progress.max = count;
        progress.value = 0;
        q("leagueResult").replaceChildren();
        const report = (rows) => {
          if (job !== token) return;
          finish();
          progress.value = count;
          note(root, "Завершено боёв · " + count * teams.length);
          q("leagueResult").innerHTML = rows
            .sort((a, b) => b.wins - a.wins || b.wall - a.wall)
            .map(({ i, wins, wall, firstLoss, byWave }) => {
              const waves = Object.entries(byWave),
                weak = waves.slice().sort((a, b) => b[1].lost - a[1].lost)[0];
              return (
                '<article class="entry"><h3>' +
                esc(teams[i][0]) +
                "</h3><p>" +
                names(builds[i]) +
                "</p><b>" +
                wins +
                "/" +
                count +
                " побед · стена " +
                ((100 * wall) / count).toFixed(1) +
                "%</b><p>" +
                (firstLoss
                  ? "Больше всего поражений на волне " +
                    weak[0] +
                    " · первое поражение при числе " +
                    firstLoss
                  : "Серия без поражений") +
                "</p><details><summary>По волнам</summary>" +
                waves
                  .map(
                    ([k, w]) =>
                      "<p>Волна " +
                      k +
                      " · дошли " +
                      w.entered +
                      " · проиграли " +
                      w.lost +
                      " · стена " +
                      ((100 * w.wall) / w.entered).toFixed(1) +
                      "%</p>",
                  )
                  .join("") +
                "</details></article>"
              );
            })
            .join("");
        };
        function local() {
          if (job !== token) return;
          worker?.terminate();
          worker = null;
          note(root, "Расчёт на устройстве…");
          let start = 0,
            rows;
          function next() {
            if (job !== token) return;
            try {
              rows = League.batch(data, start, 1, rows);
              progress.value = ++start;
              if (start === count) report(rows);
              else setTimeout(next, 0);
            } catch {
              finish();
              note(root, "Ошибка расчёта. Проверьте условия боя.");
            }
          }
          next();
        }
        if (document.documentElement.hasAttribute("data-offline"))
          return local();
        try {
          worker = new Worker("league.js");
          note(root, "Фоновый расчёт…");
          worker.onerror = (e) => {
            e.preventDefault();
            local();
          };
          worker.onmessage = ({ data }) => {
            if (token === job) {
              if (data.rows) report(data.rows);
              else progress.value = data.done;
            }
          };
          worker.postMessage(data);
        } catch {
          local();
        }
      };
    },
  );
  let installPrompt;
  window.addEventListener("beforeinstallprompt", (e) => {
    installPrompt = e;
    const b = document.getElementById("installSite");
    if (b) b.hidden = false;
  });
  register("offline", "Без сети", "Offline", (root, { onStop }) => {
    const standalone = document.documentElement.hasAttribute("data-offline");
    root.innerHTML =
      heading(
        "Работа без интернета",
        "Установка и хранение на этом устройстве.",
      ) +
      '<section class="sheet"><h2>Сайт на телефоне</h2><p>На Android откройте меню Chrome и выберите «Установить приложение» или «Добавить на главный экран». На iPhone откройте сайт в Safari и выберите «Поделиться» → «На экран Домой».</p>' +
      (standalone
        ? '<p>Этот файл работает самостоятельно. Видеораспознавание доступно на сайте.</p><a href="https://konovar68.github.io/doodle-lab-site/#offline">Открыть сайт →</a>'
        : '<button id="installSite" hidden>Установить сайт</button><p>Справочник и тренажёры сохраняются автоматически. Для распознавания без сети заранее загрузите дополнительные файлы. Браузер может удалить их при нехватке места или обновлении сайта.</p><div id="readyState"></div><div class="tokens"><button data-pack="ocr">Текст · 12 МБ</button><button data-pack="vision">Анализ фрагмента · 22 МБ</button><button data-pack="check">Проверить</button></div><p role="status"></p><small>Проверяется наличие файлов. Поддержка видео и ускорения зависит от устройства. Для GitHub и WebDAV нужен интернет.</small>') +
      '<p><a href="#download">Скачать отдельный HTML-файл →</a></p></section>';
    if (standalone) return;
    const install = $("#installSite");
    install.hidden = !installPrompt;
    install.onclick = async () => {
      if (installPrompt) {
        const request = installPrompt;
        installPrompt = null;
        install.hidden = true;
        await request.prompt();
      }
    };
    const buttons = [...root.querySelectorAll("[data-pack]")];
    let timer, port;
    function clear() {
      clearTimeout(timer);
      port?.close();
    }
    onStop(clear);
    function finish(text) {
      clear();
      note(root, text);
      buttons.forEach((b) => (b.disabled = false));
    }
    function check(part) {
      const sw = navigator.serviceWorker;
      if (!sw)
        return finish("Кеш сайта недоступен. Используйте автономный файл.");
      const channel = new MessageChannel();
      port = channel.port1;
      buttons.forEach((b) => (b.disabled = true));
      note(root, part === "check" ? "Проверяю файлы…" : "Загрузка…");
      const active = port;
      timer = setTimeout(
        () => finish("Нет ответа. Обновите страницу и повторите проверку."),
        part === "check" ? 12000 : 120000,
      );
      port.onmessage = ({ data }) => {
        if (data.error)
          return finish("Ошибка сохранения. Проверьте сеть и свободное место.");
        if (data.total)
          return note(root, "Загружено " + data.done + " из " + data.total);
        root.querySelector("#readyState").innerHTML = Object.entries({
          base: "Сайт и турнир",
          ocr: "Распознавание текста",
          vision: "Анализ фрагмента",
        })
          .map(
            ([k, label]) =>
              "<p>" +
              label +
              ' · <b data-ready="' +
              k +
              '">' +
              (data[k] ? "готово" : "не загружено полностью") +
              "</b></p>",
          )
          .join("");
        finish(
          data.base
            ? "Проверено на этом устройстве"
            : "Для восстановления файлов откройте сайт с подключением к сети.",
        );
      };
      sw.ready
        .then((r) => {
          if (port === active && root.isConnected)
            r.active.postMessage({ part }, [channel.port2]);
        })
        .catch(() => finish("Обновите сайт и повторите проверку."));
    }
    buttons.forEach((b) => (b.onclick = () => check(b.dataset.pack)));
    check("check");
  });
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
  register("account", "Импорт профиля", "Import profile", (root, ctx) => {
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
    $("#inspect").onclick = () =>
      preview(profileRows(box.value, Lab.context().c), box.value);
    accountMovie(root, ctx, preview);
    function preview(items, raw = "") {
      rows = items;
      const links = matchScreen(raw);
      out.innerHTML =
        rows
          .map(
            (r, j) =>
              '<label><input type="checkbox" value="' +
              j +
              (r.times ? '"> ' : '" checked> ') +
              esc(r.label) +
              (r.times
                ? " · " +
                  (r.conflict ? "разные значения · " : "") +
                  r.times.length +
                  " кадр. · " +
                  r.times[0].toFixed(1) +
                  " с"
                : "") +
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
        const keys = selected.map((x) => x.source).filter(Boolean);
        if (new Set(keys).size !== keys.length)
          return note(
            root,
            "Оставьте одно значение для каждого спорного поля.",
          );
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
    }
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
        if (c && !o.confirmed && (o.hmChecked || !o.key)) {
          const cards = r.$("Cards");
          const text = (o.hmChecked ? "✓ " : "? ") + c.ru + " · ХМ";
          for (const el of [
            cards.querySelectorAll("details > summary")[i],
            cards.querySelector('[data-index="' + i + '"]'),
          ]) {
            if (el)
              el.textContent = el.textContent.split(" · ")[0] + " · " + text;
          }
        }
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
    if (!timeline && !advice.length && !r.offers.length && !stage) return;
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
    if (stage > 0 && stage <= 100) {
      const link = document.createElement("a");
      link.textContent = "Рассчитать план на этот этап →";
      link.href =
        "#guide100/from/" +
        stage +
        "/" +
        Number(r.diagnosis.config.hm) +
        "/" +
        (r.diagnosis.foe || 0);
      panel.append(link);
    }
    r.$("Cards").parentElement.after(panel);
  }

  function stageOpponents(stage, hm) {
    return [
      ...new Set(
        Creatures.sightings
          .filter(([n, , , , hard]) => n === stage && !!hard === hm)
          .flatMap(([, ids]) => ids),
      ),
    ];
  }
  const spellName = (id) => Sim.trees[id - 1].ru;
  const upgradeName = (key) =>
    spellName(parseInt(key)) + " · " + Sim.card(key).ru;
  async function planCards(c, start, check) {
    const path = [...start],
      steps = [];
    while (path.length < Math.min(c.limit, c.waves - 1, 8)) {
      const legal = Sim.available(c, path);
      if (!legal.length) break;
      const ranked = [];
      for (const key of legal) {
        ranked.push({
          key,
          result: Planner.evaluate(c, 2, { fixed: true, path: [...path, key] }),
        });
        if (
          ranked.length % 5 === 0 &&
          !(await check("Сравнение карт · шаг " + (path.length + 1)))
        )
          return null;
      }
      ranked.sort(
        (a, b) =>
          Planner.compare(a.result, b.result) || b.result.dps - a.result.dps,
      );
      steps.push(ranked.map((x) => x.key));
      path.push(ranked[0].key);
    }
    return steps;
  }
  function pairedForecast(before, build, steps, count = 32) {
    const seed = 1 + ((build.seed + 300) % 99999999),
      options = { priority: steps };
    const prior = [],
      planned = [],
      automatic = [];
    const base = Planner.evaluate(
      { ...before, seed },
      count,
      undefined,
      (won) => prior.push(won),
    );
    const candidate = Planner.evaluate(
      { ...build, seed },
      count,
      options,
      (won) => planned.push(won),
    );
    const without = Planner.evaluate(
      { ...build, seed },
      count,
      undefined,
      (won) => automatic.push(won),
    );
    const changed = (a, b) => a.filter((won, i) => won && !b[i]).length;
    return {
      base,
      candidate,
      without,
      gained: changed(planned, prior),
      lost: changed(prior, planned),
      helped: changed(planned, automatic),
      hurt: changed(automatic, planned),
    };
  }
  register("guide100", "План прохождения", "Stage plan", (root, ctx) => {
    const { c, read, change, onStop } = ctx;
    const allowed = read("allowed", null);
    const known = Array.isArray(allowed) ? allowed : c.skills;
    let job = 0;
    onStop(() => job++);
    root.innerHTML =
      heading(
        "План прохождения",
        "Подберите навыки под защиту противника. План использует текущие вещи, уровни, учеников и настройки боя.",
      ) +
      `<section class="sheet" id="planInputs">
 <div class="fields"><label>Этап<input type="number" id="targetStage" min="1" max="100" value="${c.stage}"></label>
 <label>Режим<select id="targetMode"><option value="0">Обычный</option><option value="1" ${c.hm ? "selected" : ""}>ХМ</option></select></label></div>
 <label>Противник<select id="targetMob"><option value="0">Смешанные волны модели</option>${Sim.monsters.map((m, i) => '<option value="' + (i + 1) + '">' + m[0] + "</option>").join("")}</select></label><div id="targetInfo"></div>
 <div class="fields"><label>Мест под навыки<input id="planSlots" type="number" min="1" max="5" value="${c.skills.length}"></label>
 <label>Лимит карт ХМ<input id="planLimit" type="number" min="0" max="19" value="${c.hm ? c.limit : 4}"></label>
 <label>Снижение урона ХМ, %<input id="planReduction" type="number" min="0" max="85" value="${c.hm ? c.reduction : 20}"></label></div>
 <details id="planPool"><summary>Доступные навыки</summary><p>Если список доступных навыков не задан, отмечены навыки текущего билда. Добавьте открытые навыки и закрепите те, которые должны войти в каждый вариант. Выбор действует только на этот расчёт.</p>
 ${Sim.trees.map((t) => '<div class="planSkill"><label><input type="checkbox" data-owned="' + t.source + '" ' + (known.includes(t.source) ? "checked" : "") + "> " + t.ru + " · ур. " + (c.levels[t.source] ?? c.level) + '</label><button type="button" aria-label="Закрепить · ' + t.ru + '" aria-pressed="false" data-pin="' + t.source + '">Закрепить</button></div>').join("")}</details>
 <p id="poolInfo"></p><small>Проверяются только навыки с моделью боя. Противник задаётся для всех волн. Пользовательская расстановка волн заменяется на время расчёта. Баллы мешка рун в урон не входят.</small>
 <div class="tokens"><button class="btn" id="planRun">Рассчитать план</button><button id="planStop" hidden>Остановить</button></div>
 <p role="status"></p></section><div id="planResult"></div><p><a href="#account">Импорт профиля и рекомендации на сегодня</a> · <a href="#aicoach">Разобрать видео</a> · <a href="#mission">Мои ограничения</a></p>`;
    const q = (s) => root.querySelector("#" + s),
      out = q("planResult");
    const checked = () =>
      [...root.querySelectorAll("[data-owned]:checked:not(:disabled)")].map(
        (el) => +el.dataset.owned,
      );
    const pinned = () =>
      [...root.querySelectorAll("[data-pin][aria-pressed=true]:enabled")].map(
        (b) => +b.dataset.pin,
      );
    for (const btn of root.querySelectorAll("[data-pin]")) {
      btn.onclick = () => {
        const active = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(active));
        btn.textContent = active ? "Снять" : "Закрепить";
        refresh(false);
      };
    }
    const busy = (state) => {
      q("planRun").disabled = state;
      q("planStop").hidden = !state;
    };
    const cancel = () => {
      job++;
      busy(false);
      out.replaceChildren();
      note(root, "");
    };
    function refresh(reset) {
      cancel();
      const hard = q("targetMode").value === "1",
        stage = +q("targetStage").value;
      const ids = stageOpponents(stage, hard);
      if (reset) q("targetMob").value = String(ids.length === 1 ? ids[0] : 0);
      const foe = +q("targetMob").value;
      q("planLimit").disabled = q("planReduction").disabled = !hard;
      q("planSlots").max = hard && c.hm ? c.slots : 5;
      const profile = Sim.traits(foe),
        blocked = [];
      for (const el of root.querySelectorAll("[data-owned]")) {
        const id = +el.dataset.owned,
          hide = !hard && id > 15;
        el.closest(".planSkill").hidden = hide;
        el.disabled =
          hide || (!!profile && Sim.traitResistance(profile, id) >= 100);
        const btn = root.querySelector('[data-pin="' + id + '"]');
        btn.disabled = el.disabled || !el.checked;
        if (btn.disabled) {
          btn.setAttribute("aria-pressed", "false");
          btn.textContent = "Закрепить";
        }
        if (!hide && el.disabled && el.checked) blocked.push(spellName(id));
      }
      q("poolInfo").textContent =
        "Доступно для расчёта · " +
        checked().length +
        (pinned().length
          ? ". Закреплено · " + pinned().map(spellName).join(", ")
          : "") +
        (blocked.length
          ? ". Исключены из-за иммунитета · " + blocked.join(", ")
          : "");
      q("targetInfo").innerHTML =
        "<p>" +
        (ids.length
          ? "Замечены по данным игроков · " +
            ids.map((id) => Sim.monsters[id - 1][0]).join(", ")
          : "Нет подтверждённого состава этапа. Выберите противника вручную.") +
        "</p>" +
        (foe
          ? "<p>" +
            Planner.trialInfo(foe) +
            ' · <a href="' +
            Sim.sourceUrl(Sim.monsters[foe - 1][6]) +
            '">Источник ↗</a></p>'
          : "");
    }
    q("targetMob").value = String(c.trial);
    const [, , recorded, mode, enemy] = location.hash.split("/");
    if (+recorded >= 1 && +recorded <= 100 && ["0", "1"].includes(mode)) {
      q("targetStage").value = recorded;
      q("targetMode").value = mode;
      if (Sim.traits(+enemy)) q("targetMob").value = enemy;
      refresh(!Sim.traits(+enemy));
    } else refresh(!c.trial);
    q("planInputs").oninput = (e) =>
      refresh(["targetStage", "targetMode"].includes(e.target.id));
    q("planStop").onclick = () => {
      cancel();
      note(root, "Расчёт остановлен");
    };
    q("planRun").onclick = async () => {
      cancel();
      const token = job;
      const stage = +q("targetStage").value,
        hm = q("targetMode").value === "1",
        trial = +q("targetMob").value;
      const size = +q("planSlots").value,
        pool = checked();
      if (
        [
          ...q("planInputs").querySelectorAll('input[type="number"]:enabled'),
        ].some((el) => el.value === "" || !el.checkValidity())
      )
        return note(root, "Проверьте этап, число мест и ограничения");
      if (pool.length < size) {
        q("planPool").open = true;
        return note(root, "Отметьте ещё навыки или уменьшите число мест");
      }
      const locked = pinned();
      if (locked.length > size) {
        q("planPool").open = true;
        return note(
          root,
          "Закреплено больше навыков, чем мест. Снимите закрепление или добавьте места.",
        );
      }
      // Never compare a full team with a partial one. Prefer the active skills
      // and use the order of the catalogue only to fill remaining slots.
      const current = Lab.context().c;
      const reference = [
        ...new Set([
          ...locked,
          ...current.skills.filter((id) => pool.includes(id)),
          ...pool,
        ]),
      ]
        .slice(0, size)
        .sort((a, b) => a - b);
      const adjusted =
        reference.length !== current.skills.length ||
        reference.some((id) => !current.skills.includes(id));
      const base = Sim.config({
        ...c,
        skills: reference,
        target: -1,
        stage,
        hm,
        trial,
        arena: null,
        slots: hm && c.hm ? c.slots : 5,
        limit: +q("planLimit").value,
        reduction: +q("planReduction").value,
      });
      const check = async (msg) => {
        if (job !== token) return false;
        note(root, msg);
        await new Promise((resolve) => setTimeout(resolve, 1));
        return job === token;
      };
      busy(true);
      try {
        const found = await Planner.search(
          base,
          pool,
          size,
          (n) => check("Сравниваю наборы · " + n),
          locked,
        );
        if (!found || job !== token) return;
        const candidates = found.results
          .map((x) => Planner.evaluate(x.build, 8))
          .sort(Planner.compare);
        if (!candidates.length)
          return note(root, "Проверьте доступные навыки.");
        const best = candidates[0].build;
        let applied = false;
        async function render(path) {
          busy(true);
          const steps = await planCards(best, path, check);
          if (!steps || job !== token) return;
          const plan = [...path.map((key) => [key]), ...steps];
          if (!(await check("Проверяю приоритеты на 32 новых наборах волн")))
            return;
          const {
            base: ref,
            candidate,
            without,
            gained,
            lost,
            helped,
            hurt,
          } = pairedForecast(base, best, plan);
          if (job !== token) return;
          const records = read("coachHistory", []);
          const relevant = Array.isArray(records)
            ? records
                .map((x) => x?.data)
                .filter(
                  (d) =>
                    d &&
                    !d.demo &&
                    d.stage === stage &&
                    d.hm === hm &&
                    [1, 2].includes(d.result) &&
                    Array.isArray(d.skills) &&
                    d.skills.length === best.skills.length &&
                    best.skills.every((k) => d.skills.includes(k)),
                )
            : [];
          const real = [
            ...new Map(
              relevant
                .filter((d) => d.traceId != null)
                .map((d) => [d.traceId, d]),
            ).values(),
          ];
          const names = best.skills.map(spellName).join(" + ");
          const explain = real.length
            ? "Сохранённые бои с этими навыками · " +
              real.filter((x) => x.result === 1).length +
              " побед из " +
              real.length +
              ". Снаряжение и противники могли отличаться."
            : "Сохранённых боёв с этим набором на этапе нет.";
          const backup = candidates.find((x) =>
            x.build.skills.some((i) => !best.skills.includes(i)),
          );
          out.innerHTML = `<section class="sheet"><small>${hm ? "ХМ" : "Этап"} ${stage} · ${trial ? Sim.monsters[trial - 1][0] : "Смешанные волны"} · проверено наборов ${found.trials}</small>
    <h2>${names}</h2><p><b>${candidate.wins} из 32 побед в модели</b> · средний остаток стены ${Math.round(candidate.wall * 100)}%</p>
    <p id="planReference">${adjusted ? "Состав для сравнения" : "Текущие навыки"} · ${base.skills.map(spellName).join(" + ")} · ${ref.wins}/32.</p>
    ${adjusted ? "<p>Для равного числа мест сначала взяты закреплённые навыки, затем доступные из текущего набора. Свободные места заполнены по порядку справочника.</p>" : ""}
    <h3>32 пары боёв на одинаковых волнах</h3>
    <div id="planDelta"><span><strong>${gained}</strong>Победил только план</span><span><strong>${32 - gained - lost}</strong>Исход совпал</span><span><strong>${lost}</strong>Победил только второй состав</span></div>
    <p>Новый набор без приоритета карт · ${without.wins}/32. ${helped + hurt ? "Благодаря приоритету карт побед добавилось · " + helped + ". Потеряно · " + hurt + "." : "Приоритет карт не изменил исход ни одной пары."}</p>
    ${hurt > helped ? "<strong>В этих боях автоматический выбор дал больше побед. Порядок ниже стоит пересмотреть.</strong>" : ""}
    <p>${explain}</p><small>Достоверность для игры ограничена. Это результат симулятора на 32 начальных состояниях, не вероятность победы в игре. Поиск сохраняет шесть лучших частичных наборов. На каждом шаге карты сравниваются в двух пробах с доступными улучшениями со старта. В итоговой проверке карты берутся только при появлении в меню.</small>
    ${backup ? "<p>Запасной состав · " + backup.build.skills.map(spellName).join(" + ") + "</p>" : ""}
    <div class="tokens"><button class="btn" id="equipPlan">Применить состав</button><a href="#lab">Открыть бой</a></div>
    <small>Применение заменит активный набор, режим и условия волн. Порядок карт остаётся подсказкой.</small></section>
    <section class="sheet"><h2>Порядок выбора</h2><p>До восьми первых выборов. Если основной карты нет, перестройте дальнейшие шаги с запасной.</p>
    ${
      plan
        .map(
          (keys, i) =>
            '<div class="entry"><b>' +
            (i + 1) +
            ". " +
            upgradeName(keys[0]) +
            "</b><p>" +
            Sim.card(keys[0]).effect +
            '</p><a href="#skill/' +
            keys[0].replace(".", "/") +
            '">Условия →</a>' +
            (keys.length > 1
              ? '<label>Если карта не выпала<select data-option-at="' +
                i +
                '">' +
                keys
                  .slice(1)
                  .map(
                    (k) =>
                      '<option value="' +
                      k +
                      '">' +
                      upgradeName(k) +
                      "</option>",
                  )
                  .join("") +
                '</select></label><button data-branch="' +
                i +
                '">Перестроить с заменой</button>'
              : "") +
            "</div>",
        )
        .join("") ||
      "При текущих ограничениях нет доступных карт с эффектом в модели."
    }
    ${path.length ? '<button id="originalPlan">Вернуть исходный план</button>' : ""}</section>`;
          const equip = q("equipPlan");
          const updateEquip = () =>
            (equip.textContent = applied
              ? "Отменить применение"
              : "Применить состав");
          updateEquip();
          equip.onclick = () => {
            change(applied ? current : best);
            applied = !applied;
            updateEquip();
            note(
              root,
              applied
                ? "Состав применён в лаборатории"
                : "Прежний состав и условия боя восстановлены",
            );
          };
          const redraw = async (prefix) => {
            out
              .querySelectorAll("button")
              .forEach((el) => (el.disabled = true));
            try {
              await render(prefix);
            } finally {
              if (job === token) busy(false);
            }
          };
          if (q("originalPlan")) q("originalPlan").onclick = () => redraw([]);
          for (const button of out.querySelectorAll("[data-branch]"))
            button.onclick = () => {
              const k = +button.dataset.branch;
              redraw(
                plan
                  .slice(0, k)
                  .map((row) => row[0])
                  .concat(
                    out.querySelector('[data-option-at="' + k + '"]').value,
                  ),
              );
            };
          note(
            root,
            path.length
              ? "План перестроен. Предыдущие выборы сохранены."
              : "Расчёт выполнен",
          );
        }
        await render([]);
      } catch (e) {
        if (token === job)
          note(root, "Расчёт не завершён. Проверьте настройки.");
        console.error(e);
      } finally {
        if (token === job) busy(false);
      }
    };
  });

  // Modules
  return {
    routes,
    collectFrames,
    nav,
    pack,
    itemScan,
    visualMatch,
    findOrder,
    readHM,
    mapRun,
    timelineAdvice,
    reportDifferences,
    replayHM,
  };
})();

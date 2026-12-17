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
  // Modules
  return { routes, nav, findOrder };
})();

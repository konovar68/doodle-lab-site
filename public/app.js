const $ = (s) => document.querySelector(s);
const trees = catalog.trees,
  main = $("main");
const sections = {
  atlas: "Навыки",
  calc: "Калькулятор",
  enemies: "Противники",
  gems: "Самоцветы",
};
const unique = (t) => t.nodes.filter((n) => n.perk && !n.linkedNode);
const saveKey = "doodle-lab-favorites";
let marked = new Set();
try {
  marked = new Set(JSON.parse(localStorage.getItem(saveKey)));
} catch {}
const state = { filter: "all", bookmarks: false, query: "", sort: "default" };
const button = (href, label) => `<a class="btn" href="${href}">${label}</a>`;
const back = `<a class="back" href="#atlas">${icon("back")} Все навыки</a>`;
const text = (name) => name.toLowerCase().replaceAll("ё", "е");
const nav = $("nav");
nav.innerHTML = Object.entries(sections)
  .map(([k, v]) => `<a href="#${k}">${icon(k)}${v}</a>`)
  .join("");
$(".get").insertAdjacentHTML("afterbegin", icon("download"));
function heading(title, body) {
  return `<h1>${title}</h1><p class="lead">${body}</p>`;
}
function atlas() {
  main.innerHTML = `<section class="hero">
 <img src="assets/mage.svg" alt="">
 <div class="intro"><h1>Атлас навыков</h1>
 <p>15 навыков, 174 улучшения и интерактивные схемы</p>
 <label class="search">${icon("search", 23)}<input type="search" placeholder="Найти навык или улучшение…" aria-label="Поиск по русским и английским названиям"><kbd>/</kbd></label></div>
 </section>
 <div class="toolbar"><div class="filters">${Object.entries(elements)
   .map(
     ([k, [name, c]]) =>
       `<button data-filter="${k}" style="--ink:${c}">${icon(k, 17)}${name}</button>`,
   )
   .join("")}</div>
 <button id="saved">${icon("bookmark", 17)}Избранное</button></div>
 <div class="sub"><h2 aria-live="polite" id="count"></h2>
 <label class="sort">${icon("sort", 16)}<select aria-label="Сортировка"><option value="default">По умолчанию</option><option value="abc">По алфавиту</option><option value="count">По числу карт</option></select></label></div>
 <div class="grid" id="cards"></div>`;
  const input = $(".search input");
  input.value = state.query;
  input.oninput = () => {
    state.query = input.value;
    results();
  };
  $(".sort select").value = state.sort;
  $(".sort select").onchange = (e) => {
    state.sort = e.target.value;
    results();
  };
  $(".filters").onclick = (e) => {
    const btn = e.target.closest("button");
    if (btn) {
      state.filter = btn.dataset.filter;
      results();
    }
  };
  $("#saved").onclick = () => {
    state.bookmarks = !state.bookmarks;
    results();
  };
  results();
}
function results() {
  document
    .querySelectorAll("[data-filter]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", state.filter === b.dataset.filter),
    );
  $("#saved").setAttribute("aria-pressed", state.bookmarks);
  const term = text(state.query.trim());
  const found = [];
  for (const t of trees) {
    const k = family[t.source];
    if (
      (state.filter !== "all" && state.filter !== k) ||
      (state.bookmarks && !marked.has(t.source))
    )
      continue;
    const match = (n) => text(n.ru + " " + n.en).includes(term);
    if (match(t)) found.push({ t });
    else for (const n of t.nodes.filter(match)) found.push({ t, n });
  }
  if (state.sort === "abc")
    found.sort((a, b) => (a.n || a.t).ru.localeCompare((b.n || b.t).ru, "ru"));
  if (state.sort === "count")
    found.sort((a, b) => unique(b.t).length - unique(a.t).length);
  $("#count").innerHTML =
    `${term ? "Результаты поиска" : state.bookmarks ? "Избранное" : state.filter === "all" ? "Все навыки" : elements[state.filter][0]} <small>${found.length}</small>`;
  $("#cards").innerHTML =
    found
      .map(({ t, n }) => {
        const k = family[t.source],
          i = t.source,
          m = unique(t).length,
          active = marked.has(i);
        return `<article class="card" style="--ink:${elements[k][1]}">
   <a href="#skill/${i}${n ? "/" + n.id : ""}"><div class="art">${drawing(i)}</div>
   <div><h3>${(n || t).ru}</h3><div class="en">${n ? t.ru : t.en}</div></div>
   <div class="line"><span>${icon("branch", 16)}${n ? n.effect : `${m} ${m % 10 === 1 && m !== 11 ? "улучшение" : m % 10 >= 2 && m % 10 <= 4 && (m < 12 || m > 14) ? "улучшения" : "улучшений"}`}</span>${icon("go")}</div></a>
   <button class="mark" data-id="${i}" aria-pressed="${active}" aria-label="${active ? "Убрать из избранного" : "В избранное"} · ${t.ru}">${icon("bookmark", 20)}</button>
   </article>`;
      })
      .join("") ||
    `<div class="sheet empty"><h3>${state.bookmarks ? "Здесь пока нет подходящих закладок" : "Ничего не найдено"}</h3><p>${state.bookmarks ? "Сохраняйте навыки значком закладки на карточке." : "Попробуйте другое название на русском или английском."}</p><button class="btn" id="clear">Сбросить фильтры</button></div>`;
  if ($("#clear"))
    $("#clear").onclick = () => {
      state.filter = "all";
      state.query = "";
      state.bookmarks = false;
      atlas();
    };
  $("#cards").onclick = (e) => {
    const b = e.target.closest("button.mark");
    if (!b) return;
    const id = +b.dataset.id;
    marked.has(id) ? marked.delete(id) : marked.add(id);
    try {
      localStorage.setItem(saveKey, JSON.stringify([...marked]));
    } catch {}
    results();
    $(`button.mark[data-id="${id}"]`)?.focus({ preventScroll: true });
  };
}
function skill(t, id) {
  const i = t.source;
  const path = `charts/${t.kind.toLowerCase()}.svg`;
  main.innerHTML = `${back}<div class="title">${drawing(i)}<div><h1>${t.ru}</h1><div class="en">${t.en}</div></div>${button("#calc/" + i, icon("calc") + " Рассчитать билд")}</div>
 <section class="sheet chart">
 <div class="sub"><b>Нажмите на блок, чтобы узнать эффект</b>
 <div class="controls"><button aria-label="Уменьшить" id="minus">−</button><button id="fit">По ширине</button><button aria-label="Увеличить" id="plus">+</button>
 <a href="${path}" download aria-label="Скачать SVG">${icon("download")}</a></div></div>
 <div id="graph"><img alt="Дерево навыка" src="${path}"></div></section>
 <div id="detail" class="sheet" aria-live="polite"></div><h2>Все блоки схемы</h2>
 <div class="grid nodes">${t.nodes.map((n) => `<a href="#skill/${i}/${n.id}" class="sheet" data-node="${n.id}"><b>${n.ru}</b><div class="en">${n.en}</div><span class="effect">${n.effect}</span></a>`).join("")}</div>`;
  const graph = $("#graph");
  let zoom = 1;
  function resize(factor) {
    const old = zoom;
    zoom = Math.min(6, Math.max(1, factor));
    graph.firstElementChild.style.width = zoom * 100 + "%";
    for (const [offset, key] of [
      ["scrollLeft", "clientWidth"],
      ["scrollTop", "clientHeight"],
    ]) {
      const half = graph[key] / 2;
      graph[offset] = ((graph[offset] + half) * zoom) / old - half;
    }
  }
  $("#fit").onclick = () => resize(1);
  $("#plus").onclick = () => resize(zoom * 1.5);
  $("#minus").onclick = () => resize(zoom / 1.5);
  graph.innerHTML = charts[t.kind];
  const svg = graph.firstElementChild;
  svg.removeAttribute("height");
  svg.removeAttribute("width");
  for (const g of svg.querySelectorAll("g[data-card]")) {
    const index = Number(g.dataset.card.split(",")[1]);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "link");
    g.setAttribute("aria-label", t.nodes[index - 1].ru);
    g.onclick = () => {
      if (location.hash === `#skill/${i}/${index}`) detail(t, index);
      else location.hash = `skill/${i}/${index}`;
    };
    g.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        g.onclick();
      }
    };
  }
  detail(t, id);
}
function detail(t, id) {
  const n = t.nodes[id - 1] || t.nodes[0];
  const url = `#skill/${t.source}/`;
  const link = (k) => `<a href="${url + k}">${t.nodes[k - 1].ru}</a>`;
  const level = n.level
    ? `Ур. ${n.level}`
    : n.levelStatus === "unclear"
      ? "Уровень неизвестен"
      : "";
  const next = t.nodes
    .filter((v) => v.incoming.includes(n.id))
    .map((v) => v.id);
  const other = n.linkedTree || n.linkedNode?.[0];
  $("#detail").innerHTML =
    `<div class="sub"><h2>${n.ru}</h2><b>${level}</b></div>
 <div class="en">${n.en}</div><span class="effect">${n.effect}${n.example ? " · " + n.example : ""}</span>
 <p>${n.detail}</p>
 ${n.incoming.length ? `<p>Требуется ${n.incoming.map(link).join(" + ")}</p>` : ""}
 ${next.length ? `<p>Открывает ${next.map(link).join(", ")}</p>` : ""}
 ${n.excludes.length ? `<p class="warn">Несовместимо с ${n.excludes.map(link).join(", ")}</p>` : ""}
 ${["FIREBLAST", "SERIAL_FIREBALLS"].includes(n.perk) ? "<p>Огненный взрыв и серия совместимы с уровня 25 по допущению модели.</p>" : ""}
 <div class="actions">${other ? button(`#skill/${other}` + (n.linkedNode ? "/" + n.linkedNode[1] : ""), trees[other - 1].ru + " ↗") : n.perk ? button(`#calc/${t.source}/${n.id}`, "Проверить сочетание") : ""}
 <button id="locate">Показать на схеме ↑</button></div>`;
  for (const el of document.querySelectorAll("[data-card],[data-node]"))
    el.classList.toggle(
      "selected",
      el.dataset.card === `${t.source},${n.id}` || +el.dataset.node === n.id,
    );
  $("#locate").onclick = () => {
    const svgNode = $("#graph .selected");
    for (let i = 0; i < 5 && svgNode.getBoundingClientRect().width < 155; i++)
      $("#plus").click();
    svgNode.scrollIntoView({ block: "center", inline: "center" });
    svgNode.focus({ preventScroll: true });
  };
  if (id) $("#detail").scrollIntoView({ block: "start" });
}

// The graph is ordered by dependency. A linked node is a requirement in another tree.
function pathTo(t, id, ids = new Set()) {
  const n = t.nodes[id - 1];
  if (!ids.has(id)) {
    for (const parent of n.incoming) pathTo(t, parent, ids);
    ids.add(id);
  }
  return ids;
}
function blocked(t, ids, level) {
  for (const id of ids) {
    const n = t.nodes[id - 1];
    if (n.levelStatus === "unclear")
      return `Уровень карты «${n.ru}» не подтверждён`;
    if (n.level > level) return `Нужен уровень ${n.level} для карты «${n.ru}»`;
    for (const k of n.excludes)
      if (ids.has(k)) return `Несовместимы «${n.ru}» и «${t.nodes[k - 1].ru}»`;
  }
  if (
    t.kind === "FIRE" &&
    level < 25 &&
    ["FIREBLAST", "SERIAL_FIREBALLS"].every((p) =>
      t.nodes.some((n) => n.perk === p && ids.has(n.id)),
    )
  )
    return "Огненный взрыв и серия совместимы с уровня 25 по допущению модели";
  return "";
}
function stats(t, ids) {
  const s = t.stats;
  const result = {
    DAMAGE: s.power,
    HASTE: s.cooldown,
    SHOTS: s.technique.shots,
    RADIUS: Math.round(s.radius * 100),
    STUN: s.technique.stun,
    FREEZE: s.freeze,
    PUSH: s.technique.push,
    PIERCE: s.technique.pierce,
    BURN: s.technique.burn,
  };
  for (const n of unique(t))
    if (ids.has(n.id))
      result[n.modifier] += n.amount * (n.modifier === "HASTE" ? -1 : 1);
  result.HASTE = Math.max(1, result.HASTE);
  return result;
}
function calculator(t, id) {
  const i = t.source;
  const targets = new Set();
  const all = () =>
    [...targets].reduce((set, k) => pathTo(t, k, set), new Set());
  main.innerHTML =
    heading(
      "Калькулятор улучшений",
      "Выберите цель. Калькулятор добавит обязательные карты и покажет, какие ещё навыки нужно включить в приложении.",
    ) +
    `<div class="columns"><div class="sheet"><div class="configs"><label>Навык<select id="spell">${trees.map((v) => `<option value="${v.source}" ${v === t ? "selected" : ""}>${v.ru}</option>`).join("")}</select></label>
 <label>Уровень<select id="level">${Array.from({ length: 30 }, (_, j) => `<option>${j + 1}</option>`).join("")}</select></label></div>
 <div id="options"></div></div>
 <aside class="sheet"><div class="sub"><h2>Итог</h2><button id="reset">Сбросить</button></div><div id="total" aria-live="polite"></div>
 <p class="hint">Базовые параметры Doodle Lab до множителей героя, уровня и защиты. Уровень здесь влияет на доступность карт. Лимиты ХМ не применяются.</p>
 <a href="#skill/${i}">Посмотреть схему →</a></aside></div>`;
  const level = $("#level");
  level.value = 30;
  if (t.nodes[id - 1]?.perk && !t.nodes[id - 1].linkedNode) targets.add(id);
  function render() {
    const ids = all();
    const reason = blocked(t, ids, +level.value);
    if (reason) {
      targets.clear();
      ids.clear();
    }
    $("#options").innerHTML = unique(t)
      .map((n) => {
        const selected = ids.has(n.id);
        const issue = blocked(t, pathTo(t, n.id, new Set(ids)), +level.value);
        return `<label class="choice"><input type="checkbox" value="${n.id}" ${selected ? "checked" : ""} ${issue ? "disabled" : ""}>
   <span><b>${n.ru}</b> ${n.level ? `· Ур. ${n.level}` : ""}<br>${n.effect}${issue ? `<span class="warn">${issue}</span>` : ""}</span></label>`;
      })
      .join("");
    const base = stats(t, new Set()),
      now = stats(t, ids);
    const fields = {
      DAMAGE: ["Сила удара"],
      HASTE: ["Период", 20, " с"],
      SHOTS: ["Снаряды"],
      RADIUS: ["Радиус", 100, " поля"],
      STUN: ["Оглушение", 20, " с"],
      FREEZE: ["Заморозка", 20, " с"],
      PUSH: ["Отброс", 1, "% пути"],
      PIERCE: ["Доп. цели"],
      BURN: ["Горение", 1, "%/с"],
    };
    const external = t.nodes.filter(
      (n) => ids.has(n.id) && (n.linkedTree || n.linkedNode),
    );
    $("#total").innerHTML =
      (reason ? `<p class="warn">${reason}. Выбор сброшен.</p>` : "") +
      `<p>Карт в ветке · ${ids.size - external.length}</p>` +
      Object.entries(fields)
        .map(([k, [name, d = 1, unit = ""]]) => {
          const val = (x) => (x[k] / d).toLocaleString("ru") + unit;
          if (!base[k] && !now[k]) return "";
          return `<div class="stat"><span>${name}</span><b>${now[k] === base[k] ? val(now) : `${val(base)} → <em>${val(now)}</em>`}</b></div>`;
        })
        .join("") +
      (external.length
        ? `<p>Также требуется</p>${external.map((n) => `<a class="need" href="#skill/${n.linkedNode?.join("/") || n.linkedTree}">${n.ru} ↗</a>`).join("")}`
        : "");
  }
  $("#spell").onchange = (e) => (location.hash = "calc/" + e.target.value);
  $("#options").onchange = (e) => {
    const k = +e.target.value;
    if (e.target.checked) targets.add(k);
    else
      for (const child of targets)
        if (pathTo(t, child).has(k)) targets.delete(child);
    render();
    $(`#options input[value="${k}"]`).focus({ preventScroll: true });
  };
  level.onchange = () => {
    for (const k of targets)
      if (blocked(t, pathTo(t, k), +level.value)) targets.delete(k);
    render();
  };
  $("#reset").onclick = () => {
    targets.clear();
    render();
  };
  render();
}
function enemies() {
  const names = {
    GEL: "Капля",
    BAT: "Крылан",
    GOLEM: "Гранит",
    FROST: "Кристалл",
    EMBER: "Искра",
    WARDEN: "Страж",
  };
  const controls = {
    PUSH: "отброс",
    STUN: "оглушение",
    SLOW: "замедление",
    FREEZE: "заморозка",
  };
  const types = {
    NOVA: "Вспышка",
    RAY: "Луч",
    ICE: "Иней",
    SOLAR: "Солнечная вспышка",
    PULSE: "Импульс",
  };
  main.innerHTML =
    heading(
      "Противники",
      "Шесть экспериментальных профилей Doodle Lab. Здоровье, скорость и удар по стене указаны относительно обычного противника.",
    ) +
    `<div class="grid">${catalog.enemies
      .map(
        (e) => `<section class="sheet"><h2>${names[e.species]}</h2>
 ${[
   ["Здоровье", e.hp + "%"],
   ["Скорость", e.speed + "%"],
   ["Удар", e.impact + "%"],
   ["Щиты", e.shields],
 ]
   .map(([k, v]) => `<div class="stat">${k}<b>${v}</b></div>`)
   .join("")}
 <p>${e.immune.length ? "Иммунитет · " + e.immune.map((x) => controls[x]).join(", ") : "Нет иммунитетов"}</p>
 ${
   Object.entries(e.resistance)
     .map(
       ([k, v]) =>
         `<div class="stat">${types[k]}<b class="${v > 0 ? "warn" : "benefit"}">${v > 0 ? "−" : "+"}${Math.abs(v)}% урона</b></div>`,
     )
     .join("") || "Нет сопротивлений"
 }</section>`,
      )
      .join("")}</div>`;
}
function gems() {
  const info = {
    RUBY: ["Рубин", "Атака", "attack", "#e4446b"],
    JADE: ["Нефрит", "Прочность стены", "wall", "#0a9c87"],
    OPAL: ["Опал", "Шанс крита", "crit", "#8065e9"],
  };
  main.innerHTML =
    heading(
      "Самоцветы",
      "Бонусы за один камень в свободном гнезде предмета. Значения из базового профиля Doodle Lab.",
    ) +
    `<div class="grid">${Object.entries(info)
      .map(([gem, [name, label, key, color]]) => {
        const amount = catalog.gems[gem][key];
        return `<section class="sheet"><span style="color:${color}">${icon("gems", 52)}</span><h2>${name}</h2><p>${label}</p><div class="effect">+${amount}${key === "crit" ? " п. п." : ""}</div></section>`;
      })
      .join("")}</div>`;
}
function downloads() {
  const file = (suffix, title) =>
    `<a class="file" href="files/DoodleLab-3.1-${suffix}" download>${icon("download")} ${title}</a>`;
  main.innerHTML =
    heading(
      "Скачать Doodle Lab",
      "Версия 3.1.0 · Android 8 и новее. Для большинства современных телефонов подходит ARM64.",
    ) +
    `<div class="grid"><section class="sheet"><h2>Android</h2>${file("arm64-v8a.apk", "ARM64 · 8,5 МБ")}${file("armeabi-v7a.apk", "ARM 32 · 8,2 МБ")}
 <p class="hint">Тестовая сборка с отладочной подписью. Устанавливается отдельно от основной версии. Включено распознавание текста.</p></section>
 <section class="sheet"><h2>Схемы и описания</h2>${file("diagrams.pdf", "Все схемы · PDF")}${file("PNG.zip", "15 изображений · ZIP")}${file("guide.html", "Офлайн-справочник · HTML")}</section>
 <section class="sheet"><h2>Проверка файлов</h2><p>Сравните контрольную сумму скачанного файла со значением из списка.</p><a href="files/SHA256SUMS">Суммы SHA-256 ↗</a></section></div>`;
}
function updates() {
  main.innerHTML =
    heading("История версий", "Изменения в приложении и на сайте Doodle Lab.") +
    `<section class="sheet"><h2>3.1 · Атлас навыков</h2><p>Добавлены 15 схем и 174 карты. Поиск понимает русские и английские названия. На сайте доступны избранное и расчёт характеристик для сочетаний карт.</p>
 <h2>3.0 · Исследования</h2><p>Появились повторы боёв, сравнение билдов и распознавание текста на устройстве.</p>
 <h2>2.0 · Противники</h2><p>Добавлены шесть видов противников, сопротивления, щиты и ограничения сложного режима.</p>
 <h2>Источники и допущения</h2><p>Названия и связи перенесены с 15 схем Advanced Skill Info. Версия игры неизвестна. Переводы рабочие. Модель требует все входящие связи. Десять неясных порогов уровня исключены из расчётов. Сочетание Fireblast и Serial Fireballs разрешено с 25-го уровня по допущению модели.</p><p>Бонусы, противники и самоцветы описывают экспериментальный баланс Doodle Lab 3.1.0. Данные сверены с моделью ${catalog.reviewed}.</p></section>`;
}
let current = "";
function route() {
  const [page, key, card] = location.hash.slice(1).split("/");
  const t = trees[+key - 1] || trees[0];
  const id = t.nodes[+card - 1]?.id;
  const pages = {
    atlas,
    calc: () => calculator(t, id),
    skill: () => skill(t, id),
    gems,
    enemies,
    download: downloads,
    updates,
  };
  const active = Object.hasOwn(pages, page) ? page : "atlas";
  const name = active === "skill" ? "atlas" : active;
  for (const a of nav.children)
    a.setAttribute("aria-current", a.hash === "#" + name ? "page" : "false");
  const next = active + "/" + t.source;
  if (active === "skill" && current === next && id) {
    detail(t, id);
    return;
  }
  current = next;
  window.scrollTo(0, 0);
  pages[active]();
  document.title = $("h1").textContent + " · Doodle Lab";
}
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.ctrlKey &&
    !e.metaKey &&
    $(".search input") &&
    e.target.tagName !== "INPUT"
  ) {
    e.preventDefault();
    $(".search input").focus();
  }
});
window.addEventListener("hashchange", route);
route();

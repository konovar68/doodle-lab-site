const $ = (s) => document.querySelector(s);
const trees = catalog.trees,
  allTrees = [...trees, ...catalog.hard],
  hardSkills = [...catalog.hard, ...catalog.hardExtras],
  atlasSkills = [...trees,...hardSkills],
  main = $("main");
function skillIcon(id) {
  return Creatures.thumbnail("skill-"+id,id <= allTrees.length ? drawing(id) : '<span class="spell hm-label">ХМ</span>');
}
const sections = {
  atlas: "Навыки",
  lab: "Бой",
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
  .map(
    ([k, v]) => `<a href="#${k === "calc" ? "upgrade" : k}">${icon(k)}${v}</a>`,
  )
  .join("");
$(".get").insertAdjacentHTML("afterbegin", icon("download"));
function heading(title, body) {
  return `<h1>${title}</h1><p class="lead">${body}</p>`;
}
let hardMode = false;
function atlas(hard = false) {
  if (hardMode !== hard) {
    Object.assign(state, { filter: "all", query: "", bookmarks: false });
    hardMode = hard;
  }
  main.innerHTML = `<section class="hero">
 <img src="assets/mage.svg" alt="">
 <div class="intro"><h1>${hard ? "Навыки ХМ" : "Атлас навыков"}</h1>
 <p>${hard ? "Hard Mode · 12 навыков · 14 мест в мешке рун" : "15 навыков и 174 улучшения"} · <a class="benefit" href="#updates">Источники</a> · <a class="benefit" href="#advisor">Помощник →</a></p>
 <label class="search">${icon("search", 23)}<input type="search" placeholder="Найти навык или улучшение…" aria-label="Поиск по русским и английским названиям"><kbd>/</kbd></label></div>
 </section>
 <div class="calc-tabs atlas-tabs"><a href="#atlas" ${hard ? "" : 'aria-current="page"'}>Обычные · ${trees.length}</a><a href="#hard" ${hard ? 'aria-current="page"' : ""}>ХМ · ${hardSkills.length}</a></div>
 ${
   hard
     ? `<div class="hard-note">Пунктирные стрелки показывают пути, которые описали игроки. В книге указаны уровни навыка, в бою — эффекты карт. <a class="benefit" href="#updates/pending">Что ещё проверить →</a>
 <details><summary>Что удалось проверить</summary><p>В четырёх записях Solo удалось прочитать 31 карту улучшений. На странице навыка можно выбрать пару карт и сверить порядок по видео. <a href="#skill/24">Гравитационная молния и торнадо →</a> В карточку каждого навыка можно добавить скриншот из игры.</p>
 <p>Для ХМ доступен <a href="#equipment">расчёт стоимости до 30-го шага</a>. <a href="#hmplan/16">Проверить сочетания ХМ →</a> На снимке первый уровень Серповидного импульса стоит 112 осколков и 750 монет. Общая таблица мага к нему не подходит.</p>${references(...catalog.hardRefs, catalog.hard[0].guide,"gravity","gravityBuild","solarPatch","soulPatch")}</details></div>${runeIndex()}`
     : ""
 }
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
  if(hard) patchReader();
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
  for (const t of hardMode ? hardSkills : trees) {
    const k = family[t.source] || "all";
    if (
      (state.filter !== "all" && state.filter !== k) ||
      (state.bookmarks && !marked.has(t.source))
    )
      continue;
    const match = (n) =>
      text(n.ru + " " + n.en + " " + (n.alias || "")).includes(term);
    if (match(t)) found.push({ t });
    else {
      const cards = catalog.hardVideo[t.source] || [];
      cards.forEach((card, j) => {
        if (match(card)) found.push({ t, n: { ...card, id: "v" + j, status: "video" } });
      });
      for (const n of (t.nodes || []).filter(match))
        if (!cards.some((card) => card.en === n.en && match(card))) found.push({ t, n });
    }
  }
  const count = (t) => catalog.hardVideo[t.source]?.length || (!t.nodes ? 0 : t.hard ? t.nodes.length : unique(t).length);
  if (state.sort === "abc")
    found.sort((a, b) => (a.n || a.t).ru.localeCompare((b.n || b.t).ru, "ru"));
  if (state.sort === "count") found.sort((a, b) => count(b.t) - count(a.t));
  $("#count").innerHTML =
    `${term ? "Результаты поиска" : state.bookmarks ? "Избранное" : state.filter === "all" ? "Все навыки" : elements[state.filter][0]} <small>${found.length}</small>`;
  $("#cards").innerHTML =
    found
      .map(({ t, n }) => {
        const k = family[t.source] || "all",
          i = t.source,
          m = count(t),
          active = marked.has(i);
        return `<article class="card" style="--ink:${elements[k][1]}">
   <a href="#skill/${i}${n ? "/" + n.id : ""}"><div class="art">${skillIcon(i)}</div>
   <div><h3>${(n || t).ru}</h3><div class="en">${n ? t.ru : t.en}</div>${n ? badge(n) : ""}</div>
   <div class="line"><span>${icon("branch", 16)}${n ? n.effect : catalog.hardVideo[i] ? `Карты в бою · ${m}` : t.label ? t.label : t.hard ? (t.nodes.some((node) => node.role === "card") ? `Карты и эффекты · ${m}` : `Связи · ${m}`) : `${m} ${m % 10 === 1 && m !== 11 ? "улучшение" : m % 10 >= 2 && m % 10 <= 4 && (m < 12 || m > 14) ? "улучшения" : "улучшений"}`}</span>${icon("go")}</div></a>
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
      atlas(hardMode);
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
function patchReader() {
  const box = $("#patchReader");
  if (!box) return;
  const [before, after] = box.querySelectorAll("textarea");
  const out = box.querySelector("[role]");
  const tidy = s => s.trim().toLowerCase().replace(/\s+/g," ");
  const lines = input => input.value.split(/\n+/).map(tidy).filter(Boolean);
  const aliases = {23:["눈보라"],25:["염양 붕파","炎陽崩破"],26:["강풍"],27:["제물 염진"]};
  function scan() {
    out.replaceChildren();
    const old = new Set(lines(before)), now = new Set(lines(after));
    const delta = [...now].filter(t=>!old.has(t));
    const removed = [...old].filter(t=>!now.has(t));
    if(!now.size) return;
    let count = 0;
    for(const text of [...delta,...removed]){
      const matches = atlasSkills.filter(s=>[s.ru,s.en,...(aliases[s.source]||[])].some(n=>n&&text.includes(tidy(n))));
      if(!matches.length&&!/skill|dmg|damage|cooldown|immune|buff|nerf|урон|навык|иммун|перезаряд|совмест|оглуш|замороз|효과|스킬|技能|차원 큐브|次元立方/i.test(text))continue;
      if(++count>30)break;
      const item=document.createElement("article");
      const p=document.createElement("p");
      p.textContent=(now.has(text)?"В новой версии · ":"В прежней версии · ")+text;
      item.append(p);
      for(const s of matches){
        const link=document.createElement("a");
        link.href="#skill/"+s.source;
        link.textContent=s.ru+" ↗ ";
        item.append(link);
      }
      out.append(item);
    }
    const label=document.createElement("strong");
    label.textContent=count?"Проверьте изменения · "+Math.min(30,count)+(count>30?"+":""):"Изменений по ключевым словам не найдено.";
    out.prepend(label);
  }
  before.oninput=after.oninput=scan;
}

function runeIndex() {
  const unknown = ["Тёмное пламя", "Вихрь с молнией", "Искра в ромбе"];
  const row = (ids, offset) =>
    ids
      .map((id, j) => {
        const n = offset + j;
        return id
          ? `<a href="#skill/${id}"><b>${n}</b> ${atlasSkills[id - 1].ru}</a>`
          : `<span><b>${n} ?</b> ${unknown[n - 12]}</span>`;
      })
      .join("");
  return `<section class="sheet rune-map"><h2>Значки в мешке рун</h2><a href="#runebag">Расставить руны →</a><p><a class="btn" href="#evidence">Порядок карт и обновления →</a></p>
  <p>Порядок слева направо по снимку игрока. Считаем только значки с 0/1. Номера обозначают места на снимке, уровни открытия неизвестны.</p>
  <div class="rune-row">${row([16, 17, 18, 19, 20], 1)}</div>
  <div class="rune-row">${row([21, 22, 24, 23, 26, 27, 0, 0, 0], 6)}</div>
  <small>Первые 11 сопоставлены по виду значков. Последние три подписи описывают рисунок. Для <a href="#skill/25">Солнечного извержения</a> известно условие открытия, место на снимке уточняется.</small>
  <details id="cubeEvidence"><summary>Что известно о «Пространственном кубе»</summary>
  <p>В патче 1.22.1 от 30.11.2026 упомянуты чертежи самоцветов для 차원 큐브 / 次元立方. Рабочий перевод — «Пространственный куб». В корейской заметке от 01.12.2026 есть исправление эффекта при взрыве куба. Версия этой заметки не указана.</p>
  <p>Источники не устанавливают номер значка, уровень открытия, ветку или совместимость. В расчёты куб не добавлен.</p>
  <a href="https://apps.apple.com/kr/app/id6467103305">App Store · Корея ↗</a> · <a href="https://apps.apple.com/tw/app/id6467103305">App Store · Тайвань ↗</a> · <a href="${Sim.sourceUrl("naver/8525763")}">Naver ↗</a></details>
  <details id="patchReader"><summary>Что изменилось в игре?</summary>
  <p>В App Store Кореи и Тайваня для 1.22.1 указаны ХМ 181–190, девятая ячейка шляпы для бессмертного самоцвета и чертежи куба. В США для того же номера повторена заметка о Солнечном извержении из 1.21.1. Сверено 17.12.2026. Содержимое конкретной сборки уточняйте в игре.</p>
  <p><a href="https://apps.apple.com/us/app/id6467103305">США ↗</a> · <a href="https://apps.apple.com/kr/app/id6467103305">Корея ↗</a> · <a href="https://apps.apple.com/tw/app/id6467103305">Тайвань ↗</a></p>
  <p>Вставьте по одному изменению на строку. Сравнение выделит отличия по названиям навыков и ключевым словам. Текст остаётся на устройстве и не меняет расчёты.</p>
  <label>Прежние заметки<textarea maxlength="12000"></textarea></label>
  <label>Новые заметки<textarea maxlength="12000"></textarea></label>
  <div role="status"></div></details>
  </section>`;
}
function battleMoment([clip, seconds], label) {
  const time =
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0");
  return `<a target="_blank" rel="noopener noreferrer" href="https://v.redd.it/${catalog.hardClips[clip]}/CMAF_480.mp4#t=${seconds}">${label} · Solo ${clip} · ${time} ↗</a>`;
}
function battleCards() {
  return Object.entries(catalog.hardVideo).flatMap(([id, cards]) =>
    cards.map((card, j) => ({ ...card, skill: +id, key: id + "-" + j })),
  );
}
function regionalNotes(id) {
  const notes = catalog.hardNotes[id];
  if (!notes) return "";
  return `<aside class="regional-notes"><h3>Сверка с корейскими обновлениями</h3>
    <small>Доступны фрагменты заметок в поиске Naver. Перевод рабочий, номер сборки неизвестен.</small>
    ${notes.map(([key, body]) => `<p>${body}</p>${references(key)}`).join("")}</aside>`;
}
function battleBranches(id) {
  const learn = catalog.hardLearn[id],
    cards = catalog.hardVideo[id];
  const link = learn ? battleMoment(learn, "Карта изучения") : "";
  if (!cards) return link ? `<p>${link}</p>` : "";
  const name = atlasSkills[id - 1].ru;
  const clips = [...new Set(cards.flatMap((c) => c.seen.map((s) => s[0])))];
  return `<section class="sheet film-tree">
    <h2>Карты в бою · ${cards.length}</h2><p>${link}</p>
    <p>Линии объединяют карты одного навыка. Они не задают порядок открытия. Нажмите на карту, чтобы сверить выбор по записи.</p>
    <div class="film-path"><strong>${name}</strong>
    ${cards
      .map(
        (
          c,
          j,
        ) => `<details id="battle-${id}-${j}"><summary>${c.ru}<small>${c.en}</small><span>${c.effect}</span></summary>
    ${c.seen.map((s) => battleMoment(s, s[2] ? "Взято" : "Предложено")).join("")}</details>`,
      )
      .join("")}</div>
    <p><a download="DoodleLab-HM-${id}.svg" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(branchImage(name, cards))}">Скачать схему SVG ↓</a></p>
    <h2>Можно ли взять вместе?</h2>
    <p>Проверка по четырём записям Solo. Выберите карты в желаемом порядке.</p>
    <div class="fields"><label>Сначала<select id="battle-first"></select></label><label>Затем<select id="battle-next"></select></label></div>
    <div id="battle-proof" aria-live="polite"></div>
    <small>Показаны примеры для конкретных боёв. В других режимах и версиях правила могут отличаться. Версии игры и уровни книги не видны. Числа с карт не используются в расчёте урона.</small>
    <p>${clips
      .map((k) => {
        const s = catalog.sources["solo" + k];
        return `<a href="${s.url}">${s.title}</a>`;
      })
      .join(" · ")}</p></section>`;
}
function branchImage(name, cards) {
  const blocks = cards
    .map((c, j) => {
      const lines = [];
      for (const word of c.effect.split(" ")) {
        if (!lines.length || (lines.at(-1) + " " + word).length > 47)
          lines.push(word);
        else lines[lines.length - 1] += " " + word;
      }
      const y = 114 + j * 170;
      return `<path d="M22 ${j ? y - 100 : 80} V${y + 70} H46" stroke="#674ac6" stroke-width="3" fill="none"/>
      <rect x="46" y="${y}" width="620" height="154" rx="14" fill="white"/>
      <text x="64" y="${y + 30}" font-weight="bold">${c.ru}</text>
      <text x="64" y="${y + 55}" font-size="17" fill="#6040be">${c.en}</text>
      ${lines.map((l, i) => `<text x="64" y="${y + 84 + i * 25}">${l}</text>`).join("")}`;
    })
    .join("");
  const height = 120 + cards.length * 170;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="684" height="${height}" viewBox="0 0 684 ${height}" font-family="sans-serif" font-size="20" fill="#23233b"><rect width="100%" height="100%" fill="#f3f0ff"/><text x="20" y="35" font-size="25" font-weight="bold">Doodle Lab · ${name}</text><text x="20" y="66" font-size="17">Карты одного навыка · обязательный порядок не установлен</text>${blocks}</svg>`;
}
function mountBattle(id, focus) {
  if (!catalog.hardVideo[id]) return;
  const cards = battleCards(),
    first = $("#battle-first"),
    next = $("#battle-next");
  const pair = { 21: [5, 6], 22: [7, 10], 24: [5, 6], 26: [1, 4] }[id];
  const group = [
    id,
    ...Object.keys(catalog.hardVideo)
      .map(Number)
      .filter((x) => x !== id),
  ];
  for (const [i, input] of [first, next].entries()) {
    input.innerHTML = group
      .map(
        (k) =>
          `<optgroup label="${atlasSkills[k - 1].ru}">${cards
            .filter((c) => c.skill === k)
            .map((c) => `<option value="${c.key}">${c.ru}</option>`)
            .join("")}</optgroup>`,
      )
      .join("");
    input.value = id + "-" + pair[i];
    input.onchange = update;
  }
  function update() {
    const a = cards.find((c) => c.key === first.value),
      b = cards.find((c) => c.key === next.value);
    const proof = [];
    for (const s of a.seen)
      for (const t of b.seen) {
        if (s[0] !== t[0] || s[1] === t[1]) continue;
        const [x, y] = s[1] < t[1] ? [s, t] : [t, s];
        if (!x[2]) continue;
        const title = y[2] ? "Взяты вместе" : "Вторая карта только предложена";
        const names = x === s ? [a, b] : [b, a];
        proof.push({
          rank: (y[2] ? 2 : 0) + (x === s ? 1 : 0),
          html: `<p><b>${title}${x !== s ? " · обратный порядок" : ""}</b><br>${battleMoment(x, names[0].ru)} → ${battleMoment(y, names[1].ru)}</p>`,
        });
      }
    proof.sort((x, y) => y.rank - x.rank);
    $("#battle-proof").innerHTML = proof.length
      ? proof.map((p) => p.html).join("") +
        (proof.some((p) => p.rank === 3)
          ? ""
          : "<p>Выбор обеих карт в запрошенном порядке не подтверждён.</p>")
      : "<p>Совместный выбор не найден. Данных о запрете нет.</p>";
  }
  update();
  const card = document.getElementById("battle-" + id + "-" + focus);
  if (card) {
    card.open = true;
    card.scrollIntoView({ block: "center" });
  }
}

function skill(t, id, focus) {
  const i = t.source;
  if (!t.nodes) {
    main.innerHTML = `<a class="back" href="#hard">${icon("back")} Навыки ХМ</a>
      <div class="title">${skillIcon(i)}<div><h1>${t.ru}</h1><div class="en">${t.en}</div></div></div>
      <section class="sheet"><h2>${t.label}</h2><p>${t.description}</p>${references(...t.refs)}${regionalNotes(i)}
      <p>Русское название рабочее. Для расчёта боя пока недостаточно данных.</p>
      ${Creatures.photo("skill-"+i)}</section>${battleBranches(i)}`;
    mountBattle(i,focus);
    Creatures.mount();
    return;
  }
  const file = t.kind.toLowerCase() + ".svg";
  const path = document.documentElement.hasAttribute("data-offline")
    ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(charts[t.kind])
    : "charts/" + file;
  main.innerHTML = `${t.hard ? `<a class="back" href="#hard">${icon("back")} Навыки ХМ</a>` : back}<div class="title">${skillIcon(i)}<div><h1>${t.ru}</h1><div class="en">${t.en}</div></div>${t.hard ? button("#hmplan/" + i, "Сочетания ХМ") : button("#calc/" + i, icon("calc") + " Проверить сочетания")}</div>
 <div class="summary"><p>${t.description}</p>${t.hard ? references(t.guide, ...t.refs) : references("base", ...(i === 1 ? ["june"] : []), t.guide)}<a class="benefit" href="#updates">Как читать схемы →</a></div>
 ${battleBranches(i)}
 ${i===23 ? regionalNotes(i) : ""}
 ${i===22 ? `<section class="sheet"><h2>Кровожадное извлечение</h2><p>Bloodthirsty Extraction появилось в книге «Извлечение души» в версии 1.8.1. Условия и эффект в описании обновления не указаны. Связь с красной формой требует проверки.</p>${references("soulPatch")}${regionalNotes(i)}</section>` : ""}
 ${t.hard ? Creatures.photo("skill-"+i) : ""}
 <section class="sheet chart">
 <div class="sub"><b>Нажмите на блок, чтобы узнать эффект</b>
 <div class="controls"><button aria-label="Уменьшить" id="minus">−</button><button id="fit">По ширине</button><button aria-label="Увеличить" id="plus">+</button>
 <a href="${path}" download="${file}" aria-label="Скачать SVG">${icon("download")}</a></div></div>
 <div id="graph"></div></section>
 <div id="detail" class="sheet" aria-live="polite"></div><h2>Все блоки схемы</h2>
 <div class="grid nodes">${t.nodes.map((n) => `<a href="#skill/${i}/${n.id}" class="sheet" data-node="${n.id}"><b>${n.ru}</b><div class="en">${n.en}</div>${badge(n)}<div class="node-label">${n.effect}</div></a>`).join("")}</div>`;
  if(t.hard) Creatures.mount();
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
    if (Locale.english()) {
      const title = t.nodes[index - 1].en;
      const lines = [...g.querySelectorAll('text[font-size="18"]')];
      if (title && lines.length) {
        lines[0].textContent = title;
        for (const extra of lines.slice(1)) extra.remove();
      }
      for (const line of g.querySelectorAll("text")) {
        line.textContent = Locale.translate(line.textContent);
        if (line.getComputedTextLength() > 270) {
          line.setAttribute("lengthAdjust", "spacingAndGlyphs");
          line.setAttribute("textLength", "270");
        }
      }
    }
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
  mountBattle(i,focus);
}
function detail(t, id) {
  const n = t.nodes[id - 1] || t.nodes[0];
  const url = `#skill/${t.source}/`;
  const link = (k) => `<a href="${url + k}">${t.nodes[k - 1].ru}</a>`;
  const level = n.level
    ? `Ур. ${n.level}${n.levelStatus === "community" ? " · по данным игроков" : ""}`
    : n.levelStatus === "unclear"
      ? "Уровень неизвестен"
      : "";
  const next = t.nodes
    .filter((v) => v.incoming.includes(n.id))
    .map((v) => v.id);
  const other = n.linkedTree || n.linkedNode?.[0];
  const relations=t.nodes.filter(x=>x.id!==n.id).map(x=>{
    const verdict=n.excludes.includes(x.id)||x.excludes.includes(n.id)?"Несовместимы":
      n.blockedAfter?.includes(x.id)?"Сначала «"+n.ru+"»":x.blockedAfter?.includes(n.id)?"Сначала «"+x.ru+"»":
      n.incoming.includes(x.id)?"По схеме раньше":x.incoming.includes(n.id)?"По схеме позже":"Нет прямого ограничения";
    return `<tr><td>${x.ru}</td><td>${verdict}</td></tr>`;
  }).join("");
  $("#detail").innerHTML =
    `<div class="sub"><h2>${n.ru}</h2><b>${level}</b></div>
 <div class="en">${n.en}</div>${badge(n)}<div class="node-label">${n.effect}</div>
 <p>${n.detail}</p>
 <details id="cardRules"><summary>Совместимость и порядок выбора</summary>
 <p>Прямые связи по данным ветки. Другие требования, уровень и режим могут ограничивать выбор.</p>
 <table class="gemMatrix"><tbody>${relations}</tbody></table>
 <a href="#archive/${t.source}/${n.id}">История сведений и поправки</a></details>
 ${references(...n.refs, ...next.map((k) => t.nodes[k - 1].pathRef).filter(Boolean), t.guide)}
 ${t.hard && (n.incoming.length || next.length || n.excludes.length) ? "<p>Связи указаны по схеме игроков. Полный набор условий пока неизвестен.</p>" : ""}
 ${n.incoming.length ? `<p>По схеме перед этой картой · ${n.incoming.map(link).join(t.hard ? ", " : " + ")}</p>` : ""}
 ${next.length ? `<p>Далее по схеме · ${next.map(link).join(", ")}</p>` : ""}
 ${n.excludes.length ? `<p class="warn">${t.hard ? "По данным игроков, несовместимо с" : "Несовместимо с"} ${n.excludes.map(link).join(", ")}</p>` : ""}
 <div class="actions">${other ? button(`#skill/${other}` + (n.linkedNode ? "/" + n.linkedNode[1] : ""), allTrees[other - 1].ru + " ↗") : n.perk ? button(`#calc/${t.source}/${n.id}`, "Проверить сочетание") : ""}
 ${n.level && n.role === "upgrade" ? `<a class="cost-link" href="#upgrade/mage/0/${n.level}">Стоимость до ур. ${n.level} →</a>` : ""}
 ${t.hard ? button("#hmplan/" + t.source + "/" + n.id, "Проверить путь") : ""}${!other && n.role !== "note" ? button("#buildpath/" + t.source + "/" + n.id, "В конструктор") : ""}<a href="https://github.com/konovar68/doodle-lab-site/issues/new?title=${encodeURIComponent(t.ru + " · " + n.ru)}&body=${encodeURIComponent(location.href.split("#")[0].startsWith("https://konovar68.github.io/") ? location.href + "\nВерсия игры, порядок карт и скриншот" : t.source + "." + n.id + " · Версия игры, порядок карт и скриншот")}">Сообщить об ошибке ↗</a><a class="en-link" href="#en/${t.source}/${n.id}">English</a><button id="locate">Показать на схеме ↑</button></div>`;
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
  const earlier = new Set();
  for (const id of ids) {
    const n = t.nodes[id - 1];
    const prior = n.blockedAfter?.find((k) => earlier.has(k));
    if (prior)
      return `«${n.ru}» нужно взять до карты «${t.nodes[prior - 1].ru}». Снимите её, чтобы поменять порядок.`;
    earlier.add(id);
    if (n.levelStatus === "unclear")
      return `Уровень карты «${n.ru}» не подтверждён`;
    if (n.level > level) return `Нужен уровень ${n.level} для карты «${n.ru}»`;
    for (const k of n.excludes)
      if (ids.has(k)) return `Несовместимы «${n.ru}» и «${t.nodes[k - 1].ru}»`;
  }
  return "";
}

// The order here is the acquisition route, including prerequisites added by pathTo.
function selectionNotes(t, ids, level) {
  const has = (id) => ids.has(id);
  const before = (a, b) => [...ids].indexOf(a) < [...ids].indexOf(b);
  const notes = [];
  if (t.source === 15 && has(9)) {
    if (level >= 25)
      notes.push(
        "Книга указывает снятие ограничений Огненного взрыва. Шаги усиления урона и области оставлены как путь по схеме. Обязательность этих шагов с уровня 25 неясна.",
      );
    else if (has(10)) {
      notes.push(
        before(10, 9)
          ? "Серия до Взрыва. В мае 2024 года игрок сообщал о блокировке. В октябре игроки описали двойной взрыв с одним дополнительным пуском. Порядок на снимке не виден."
          : "Взрыв до Серии. До уровня 25 двойной взрыв наблюдали, но получение Серии именно после Взрыва не подтверждено.",
      );
      if (has(11))
        notes.push(
          "Совместимость с несколькими дополнительными пусками не проверена.",
        );
    }
  }
  if (t.source === 1 && has(8)) {
    if (!has(1))
      notes.push(
        "По схеме достаточно урона и продления. Игроки расходятся в том, нужен ли ещё Сильный разряд.",
      );
    if (has(3))
      notes.push(
        before(3, 8)
          ? "Игрок получил Проводимость после Напряжения плазмы."
          : "Обратный порядок проверен игроком. Получение Напряжения плазмы после Проводимости требует проверки.",
      );
  }
  if (t.source === 3 && has(11))
    notes.push(
      "В ноябре 2024 года игроки сообщили об объединении урона и расширения Магнитной бури. Список и счётчик следуют старой схеме с двумя картами.",
    );
  if (t.source === 7 && has(7) && has(8))
    notes.push(
      "Игрок сообщил о потере финального вихря при выборе Грозового торнадо. Неизвестно, влияет ли порядок на этот эффект.",
    );
  if (t.source === 11 && has(10))
    notes.push(
      "Путь со Сфокусированным лазером указан по схеме. Есть сообщение об открытии без него. Самоцвет может запускать обстрел отдельно.",
    );
  if (t.source === 17) {
    if (has(13))
      notes.push(
        "Путь к Залпу через Горение и Превращение предложен игроком. Возврат и Увеличение могут помешать выбору. Это не проверено.",
      );
    if (has(8) && has(2))
      notes.push(
        "Схема отмечает конфликт в обоих направлениях. Игрок описал только блокировку Пылающего шара после Возврата.",
      );
  }
  return notes.map((text) => `<p class="warn">${text}</p>`).join("");
}
function hardPlan(t, start) {
  const selected = new Set();
  if (t.nodes[start - 1]) selected.add(start);
  main.innerHTML =
    `<a class="back" href="#hard">← Навыки ХМ</a>` +
    heading(
      "Сочетания ХМ",
      "Выберите одну или несколько целей. Проверка учитывает известные стрелки и запреты. Игроки отметили часть условий предположительно.",
    ) +
    (catalog.hardVideo[t.source] ? `<p><a href="#skill/${t.source}">Проверить порядок боевых карт по записи →</a></p>` : "") +
    `<section class="studio"><div class="labgrid"><section class="sheet">
  <div class="fields"><label>Навык<select id="hm-tree">${hardSkills.map((v) => `<option value="${v.source}" ${v === t ? "selected" : ""}>${v.ru}</option>`).join("")}</select></label>
  <label>Уровень книги<input id="hm-level" type="number" min="0" max="40" value="1"></label></div>
  <div id="hm-goals">${t.nodes.map((n) => `<button class="talent" data-goal="${n.id}">${n.ru} · ${n.effect}<small>${evidence[n.status]}${n.level ? " · ур. " + n.level : ""}</small></button>`).join("")}</div></section>
  <aside class="sheet"><div class="sub"><h2>Путь по схеме</h2><button id="clear-hm">Сбросить</button></div><div id="hm-result" aria-live="polite"></div><a href="#skill/${t.source}">Открыть схему →</a></aside></div></section>`;
  const level = $("#hm-level"),
    out = $("#hm-result");
  function update() {
    const ids = new Set();
    selected.forEach((id) => pathTo(t, id, ids));
    document
      .querySelectorAll("[data-goal]")
      .forEach((el) =>
        el.setAttribute("aria-pressed", selected.has(+el.dataset.goal)),
      );
    if (!level.value || !level.checkValidity()) {
      out.textContent = "Укажите уровень от 0 до 40.";
      return;
    }
    if (!ids.size) {
      out.textContent = "Выберите цель слева или сверху.";
      return;
    }
    const nodes = [...ids].map((id) => t.nodes[id - 1]),
      goal = Math.max(...nodes.map((n) => n.level || 0));
    const conflict = blocked(t, ids, Infinity);
    const cost =
      goal > +level.value ? Planner.magicCost(true, +level.value, goal) : null;
    out.innerHTML = `<ol>${nodes.map((n) => `<li><a href="#skill/${t.source}/${n.id}">${n.ru}</a> · ${n.effect}${selected.has(n.id) ? " ✓" : ""}</li>`).join("")}</ol>
    <p class="${conflict ? "warn" : ""}">${conflict || "В выбранных связях нет известных конфликтов."}</p>
    ${selectionNotes(t, ids, +level.value)}
    ${goal ? `<p>Наибольший известный порог · ур. ${goal}${nodes.some((n) => n.level === goal && n.levelStatus === "community") ? " по данным игроков" : ""}</p>` : ""}
    ${cost ? `<p>До порога потребуется <strong>${formatCost(cost.coins)} монет · ${formatCost(cost.shards)} осколков</strong></p>` : ""}
    <small>Галочкой отмечены цели. Стрелки указывают предполагаемые предпосылки. Блок без стрелок не гарантирует свободное открытие. Цены ХМ взяты из <a href="#equipment">таблицы до шага 30</a>.</small>`;
  }
  $("#hm-tree").onchange = (e) => (location.hash = "hmplan/" + e.target.value);
  $("#clear-hm").onclick = () => {
    selected.clear();
    update();
  };
  $("#hm-goals").onclick = (e) => {
    const button = e.target.closest("[data-goal]");
    if (!button) return;
    const id = +button.dataset.goal;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    update();
  };
  level.oninput = update;
  update();
}
function calculator(t, id) {
  const i = t.source;
  const targets = new Set();
  const all = () =>
    [...targets].reduce((set, k) => pathTo(t, k, set), new Set());
  main.innerHTML =
    calculatorTabs("calc", "#calc/" + i) +
    heading(
      "Сочетания карт",
      "Выберите цель. Калькулятор добавит все карты по входящим стрелкам и проверит совместимость по схеме. Урон не рассчитывается.",
    ) +
    `<div class="columns"><div class="sheet"><div class="configs"><label>Навык<select id="spell">${trees.map((v) => `<option value="${v.source}" ${v === t ? "selected" : ""}>${v.ru}</option>`).join("")}</select></label>
 <label>Уровень<select id="level">${Array.from({ length: catalog.costs.coins.length }, (_, j) => `<option>${j + 1}</option>`).join("")}</select></label></div>
 <div id="options"></div></div>
 <aside class="sheet"><div class="sub"><h2>Итог</h2><button id="reset">Сбросить</button></div><div id="total" aria-live="polite"></div>
 <p class="hint">Уровень влияет на доступность карт. Карты с неразборчивым порогом отключены. Ограничения сложного режима не учитываются. <a href="#updates">Источники и допущения</a></p>
 <a href="#skill/${i}">Посмотреть схему →</a></aside></div>`;
  const level = $("#level");
  level.value = catalog.costs.coins.length;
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
   <span><b>${n.ru}</b> ${n.level ? `· Ур. ${n.level}` : ""}<br>${n.effect}${n.status === "unknown" ? "" : " · " + evidence[n.status]}${issue ? `<span class="warn">${issue}</span>` : ""}</span></label>`;
      })
      .join("");

    const chosen = [...ids].map((k) => t.nodes[k - 1]);
    const cards = chosen.filter((n) => !n.linkedTree && !n.linkedNode);
    const external = chosen.filter((n) => n.linkedTree || n.linkedNode);
    const gate = Math.max(0, ...cards.map((n) => n.level || 0));
    $("#total").innerHTML =
      (reason ? `<p class="warn">${reason}. Выбор сброшен.</p>` : "") +
      `<p>Карт в ветке · ${cards.length}</p>` +
      (cards.length
        ? `<ol class="route">${cards.map((n) => `<li><a href="#skill/${i}/${n.id}">${n.ru}</a>${n.level ? ` · Ур. ${n.level}` : ""}</li>`).join("")}</ol>`
        : "<p>Отметьте улучшение, чтобы увидеть путь к нему.</p>") +
      (cards.some((n) => n.blockedAfter?.some((k) => ids.has(k)))
        ? "<p>Соблюдайте порядок в списке. Уже выбранный Залп сохраняется после Ледоруба.</p>"
        : "") +
      selectionNotes(t, ids, +level.value) +
      (gate ? `<p>Самый высокий указанный порог · ур. ${gate}</p>` : "") +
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
    `<p><a class="btn" href="#bestiary">Бестиарий игры →</a></p><div class="grid">${catalog.enemies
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
  Lab.enemies();
}
function downloads() {
  const file = (suffix, title) =>
    `<a class="file" href="${document.documentElement.hasAttribute("data-offline") ? "https://konovar68.github.io/doodle-lab-site/" : ""}files/DoodleLab-${suffix.endsWith(".zip")||suffix.endsWith(".pdf")?"95.0":suffix.endsWith(".apk")?"110.0":catalog.doodleLab.slice(0,-2)}-${suffix}" download>${icon("download")} ${title}</a>`;
  main.innerHTML =
    heading(
      "Скачать Doodle Lab",
      "Веб-версия обновляется автоматически. Последние Android-сборки 110.0 доступны в архиве.",
    ) +
    `<div class="grid"><section class="sheet"><h2>Сайт · ${catalog.doodleLab.slice(0,-2)}</h2><p><a href="#offline">Установить на телефон и подготовить распознавание →</a></p>${file("guide.html", "Автономный справочник · HTML")}<details><summary>Предыдущие веб-версии</summary>
 ${Array.from({length:8},(_,i)=>190-10*i).map(v=>`<a class="file" href="files/DoodleLab-${v}.0-guide.html" download>Выпуск ${v}.0 · HTML</a>`).join("")}</details></section><section class="sheet"><h2>Архив Android · 110.0</h2>${file("arm64-v8a.apk", "ARM64 · с распознаванием")}${file("armeabi-v7a.apk", "ARM 32 · с распознаванием")}
 <p class="hint">Тестовые сборки с отладочной подписью. Выберите один вариант. Для лаборатории нужен Android System WebView 104 или новее. В нативной тренировке сохранены экспериментальные прибавки. Обновлённый справочник доступен через кнопку «Лаборатория».</p>
 <p><a href="https://github.com/konovar68/doodle-lab-site/releases/tag/apk-archive-60">Архив APK 3.1–60.0 · GitHub Releases ↗</a></p><p>На телефоне можно установить сайт из меню браузера. После первой загрузки и завершения кеширования лаборатория работает без интернета.</p></section>
 <section class="sheet"><h2>Схемы и описания</h2>${file("diagrams.pdf", "Все схемы · PDF")}${file("PNG.zip", `${allTrees.length + Object.keys(catalog.hardVideo).length} изображений · ZIP`)}</section>
 <section class="sheet"><h2>Выпуски тренера</h2><p>Автономные справочники 82.0–110.0 без подключения к сети</p>
 ${Array.from({length:29},(_,i)=>`<a class="file" href="${document.documentElement.hasAttribute("data-offline")?"https://konovar68.github.io/doodle-lab-site/":""}files/DoodleLab-${82+i}.0-guide.html" download>Выпуск ${82+i}.0 · HTML</a>`).join("")}</section>
 <section class="sheet"><h2>Проверка файлов</h2><p>Сравните контрольную сумму скачанного файла со значением из списка.</p><a href="${document.documentElement.hasAttribute("data-offline") ? "https://konovar68.github.io/doodle-lab-site/" : ""}files/SHA256SUMS">Суммы SHA-256 ↗</a></section></div>`;
}

const evidence = {
  video: "Видео боя",
  stage: "Ступень не уточнена",
  alias: "Расхождение названий",
  screen: "Снимок игры",
  patch: "Заметки об обновлении",
  community: "По данным сообщества",
  name: "По названию",
  scheme: "По схеме",
  unknown: "Только название и связи",
};
function badge(n) {
  return `<span class="badge ${n.status} ${n.needsCheck ? "unclear" : ""}">${evidence[n.status]}${n.needsCheck && n.status === "community" ? " · требуется проверка" : ""}</span>`;
}
function references(...keys) {
  return `<div class="refs">${[...new Set(keys)]
    .map((key) => {
      const ref = catalog.sources[key];
      return `<a href="${ref.url}" target="_blank" rel="noopener noreferrer">${ref.title}&nbsp;${icon("external", 13)}</a>`;
    })
    .join("")}</div>`;
}
function updates() {
  const allCards = allTrees.flatMap((t) =>
    (t.hard ? t.nodes : unique(t)).map((n) => ({ t, n })),
  );
  const highlights = allCards.filter(
    ({ n }) => n.refs.length && n.status !== "unknown",
  );
  const pending = allCards.filter(
    ({ t, n }) => !t.hard && (n.status === "unknown" || n.needsCheck),
  );
  const reviewList = (
    label,
    cards,
    id,
  ) => `<details class="sheet breakdown" id="${id}">
    <summary>${label} · ${cards.length}</summary>
    ${cards.map(({ t, n }) => `<a class="file" href="#skill/${t.source}/${n.id}"><span>${t.ru} · ${n.ru}<br><small>${n.en} · ${evidence[n.status]}</small></span> →</a>`).join("")}</details>`;
  const byName = allCards.filter(({ t, n }) => !t.hard && n.status === "name");
  const branches = allCards.filter(({ t, n }) => t.hard && n.role === "branch");
  main.innerHTML =
    back +
    heading(
      "Источники и проверка",
      "За основу взяты записи боёв, скриншоты и публикации 2023–2026 годов. Номер версии игры виден не во всех материалах.",
    ) +
    `<section class="sheet"><h2>Как читать атлас</h2>
    <p>Ссылки на кадры ведут к моменту выбора карты. Если плеер открыл начало ролика, перемотайте к указанному времени. Снимки игры и заметки об обновлениях показывают, как работал навык на дату публикации. Изменения между версиями не считаются прибавкой за выбор карты. Сведения сообщества отмечены отдельно.</p>
    <p>В разделе <a href="#hard">ХМ</a> показаны только найденные фрагменты схем. Пунктирные стрелки, несовместимости и уровни со знаком вопроса взяты из схем игроков. Даже если эффект виден на снимке, условия его открытия могут требовать проверки. Уровень в книге показывает момент открытия или изменения карты. Числа в бою могут зависеть от прокачки.</p>
    <p>При повторении названий пометка «Ступень не уточнена» означает, что на видео показан один выбор. Нельзя автоматически начислять такой же бонус на каждом шаге. Если названия в записи и схеме расходятся, это отмечено отдельно.</p>
    <p><a href="#upgrade">Калькулятор прокачки</a> использует две таблицы стоимости. Для мага доступны уровни 1–40, для ученика 1–19. Каждая строка задаёт затраты на достижение соответствующего уровня одного навыка.</p>
    <p>Если известно только название, в карточке указано возможное направление улучшения. Схемы Advanced Skill Info показывают связи, уровни и несовместимости. По ним нельзя вычислить урон. Переводы названий рабочие.</p>
    <p>При проверке сочетаний обычных навыков учитываются все входящие стрелки. По схемам не всегда понятно, достаточно ли одной. Четыре карты с неразборчивым уровнем отключены. Если источники расходятся, калькулятор показывает предупреждение. Возможность выбора в плане не гарантирует выпадение карты в игре.</p>
    ${references("base", "guide1", "guide2", "guide3", "guide4")}</section>
    <section class="sheet" id="review"><h2>Что ещё проверить</h2>
    <p>В основном списке есть карты без точной подсказки, включая наблюдения игроков и спорные названия. Отдельно собраны описания по названию и ветки ХМ без снимка эффекта.</p>
    ${reviewList("Обычные навыки · ждут проверки", pending, "pending")}
    ${reviewList("Обычные навыки · описаны по названию", byName, "by-name")}
    ${reviewList("ХМ · ветки по схемам игроков", branches, "hard-branches")}</section>
    <h2 class="group-title">Карты с дополнительными источниками</h2>
    <div class="configs source-filter"><label>Навык<select id="source-skill"><option value="">Все навыки</option>${allTrees.map((t) => `<option value="${t.source}">${t.ru}</option>`).join("")}</select></label></div>
    <div class="grid">${highlights.map(({ t, n }) => `<section class="sheet" data-source="${t.source}">${badge(n)}<h3><a href="#skill/${t.source}/${n.id}">${n.ru} →</a></h3><div class="en">${t.ru}</div><p>${n.detail}</p>${references(...n.refs)}</section>`).join("")}</div>
    <h2 class="group-title">История версий</h2>
    <section class="sheet"><h2>200.0 · Главная и работа без сети</h2><p>Главная объединяет пять разделов, быстрые действия и поиск по картам ХМ. В разделе «Без сети» можно заранее загрузить распознавание текста и модель анализа фрагментов, затем проверить наличие файлов.</p></section>
    <section class="sheet"><h2>190.0 · Турнир сборок</h2><p>Сравните до шести составов по 10–1000 боёв на участника. Доступны волны этапа, боссы и свои условия. Для каждой волны видны число дошедших, поражения и остаток стены.</p></section>
    <section class="sheet"><h2>180.0 · Сборки сообщества и копии</h2><p>Проверьте навыки другого игрока со своими вещами и сохраните сборку в избранное для доступа без сети. Перед добавлением копии с WebDAV сайт показывает различия двух профилей.</p></section>
    <section class="sheet"><h2>170.0 · Прогноз на 7, 30 и 90 дней</h2><p>Укажите число дней фарма в неделю и неприкосновенный запас. Сайт покажет покупки, дефицит и результат восьми боёв на каждом сроке. Песочница сравнит со сборкой на предельных уровнях без изменения профиля.</p></section>
    <section class="sheet"><h2>160.0 · Тренажёр выбора карт</h2><p>Задайте цель и уже взятые карты. Тренажёр проверит порядок, уровень и лимит, затем сравнит две стратегии по 500 проб. В чате тренера можно спросить, какие карты чаще предлагали на записи.</p></section>
    <section class="sheet"><h2>150.0 · Справочник с источниками</h2><p>В поиске по фактам собраны 27 навыков, карты ХМ с отметками времени, 49 противников и самоцветы. Можно отдельно найти несовместимые карты, ограничения порядка и неполные данные.</p></section>
    <section class="sheet"><h2>140.0 · Профиль из видео</h2><p>В разделе «Аккаунт» выберите запись, проверьте до 48 кадров или прочитайте отдельный момент. Исправляйте текст по времени, сверяйте разные значения и применяйте только отмеченные строки.</p></section>
    <section class="sheet"><h2>130.0 · Сверка волн с записью</h2><p>Для волн 1–20 тренер переносит первые наблюдения противников в пространственную модель. Сравните остаток стены по видео, обычному сценарию и сценарию с наблюдаемыми позициями, скоростью и временем появления.</p></section>
    <section class="sheet"><h2>120.0 · Видео и траектории</h2><p>Поиск мобов в тренере работает в Web Worker. В разделе скорости видны остановки, замедления и отступления. Можно перейти к нужному кадру и проверить гипотезу.</p></section>
    <section class="sheet"><h2>110.0 · Единый план следующей попытки</h2><p>После анализа видео откройте план под тремя шагами. Тренер покажет спорные места, бесплатные замены, цену улучшения и недостающие ресурсы. Быстрые переходы ведут к тренировке, контролю и истории.</p></section>
    <section class="sheet"><h2>109.0 · Проверка советов на следующих боях</h2><p>Сохраните отчёт после поражения и после новой попытки. Тренер сопоставит предложенную замену с последующим составом и покажет частоту поражений с каждым риском и без него.</p></section>
    <section class="sheet"><h2>108.0 · Тренировка и альтернативный маршрут</h2><p>После подтверждения улучшений пересмотрите момент перед меню, выберите карту и сравните решения. Можно изменить несколько выборов до спада HP и посмотреть остаток стены по волнам.</p></section>
    <section class="sheet"><h2>107.0 · Раскладка под навыки и снимки предметов</h2><p>В мешке рун можно привязать фигуры к навыкам и удвоить приоритет рун активного состава. Загрузите снимок, выделите предмет и проверьте цвет и форму. Самоцветы сопоставляются с вашими подписанными примерами.</p></section>
    <section class="sheet"><h2>106.0 · Вклад контроля в бой</h2><p>В тренере откройте «Что даёт контроль?» и сравните 12 пар боёв отдельно для заморозки, оглушения с параличом, замедления и отбрасывания.</p></section>
    <section class="sheet"><h2>105.0 · Состав волн и опасные зоны</h2><p>В разборе волны можно перейти к максимальному скоплению и первой отметке босса. Карта опасных зон объединяет до 40 записей с фильтром по этапу, режиму и проверенным мобам.</p></section>
    <section class="sheet"><h2>104.0 · Перепроверка силуэтов</h2><p>При просмотре кадра тренер показывает мнение второй нейросети для четырёх базовых видов. Противоречивые рамки можно исправить вручную.</p></section>
    <section class="sheet"><h2>103.0 · Разбор волн</h2><p><a href="#aicoach">Тренер</a> показывает спады здоровья по волнам и сравнивает замену одного навыка после поражения. В проверке мобов можно отобрать кадры для обучения и проверить личную базу.</p></section>
    <section class="sheet"><h2>102.0 · Мобы у стены</h2><p>Откройте эпизод потери HP в <a href="#aicoach">тренере</a>, проверьте моба по трём кадрам и вернитесь к спаду. Повторные встречи учитываются только после проверки. В <a href="#hard">справочнике ХМ</a> добавлены сведения о кубе.</p></section>
    <section class="sheet"><h2>101.0 · Проверка выбора</h2><p>В <a href="#aicoach">тренере</a> спорные кадры можно просмотреть и вернуть в разбор. В <a href="#guide100">плане прохождения</a> закрепляйте обязательные навыки и сравнивайте равные по размеру составы.</p></section>
    <section class="sheet"><h2>100.0 · План прохождения</h2><p><a href="#guide100">Подбор навыков</a> с запасными картами и проверкой на 32 вариантах боя.</p>
    <p>99.0 · <a href="#aicoach">Разбор меню ХМ по видео</a>. 98.0 · <a href="#account">Импорт профиля и база находок</a>. 97.0 · <a href="#runebag">Мешок рун</a>. 96.0 · <a href="#evidence">История изменений и совместимость</a>.</p></section>
    <section class="sheet"><h2>95.0 · Порядок выбора карт ХМ</h2><p><a href="#hard">Значки мешка рун</a> и 31 карта из записей боёв. Проверьте сочетания для <a href="#skill/21">Призрачного шага</a>, <a href="#skill/22">Извлечения души</a>, <a href="#skill/24">Гравитационного шара</a> и <a href="#skill/26">Астрального ветра</a>. В бестиарии появились Белый тигр, Тарбаган и Забытый.</p></section>
    <section class="sheet"><h2>94.0 · Карточки противников из игры</h2><p>В <a href="#bestiary">бестиарии</a> включите «Есть снимок в источнике». Сверьте сопротивления и откройте «Что учитывается в бою». В <a href="#skill/25">карточке Солнечного извержения</a> добавлена запись боя с этажа 130.</p>${references("solarVideo")}</section>
    <section class="sheet"><h2>93.0 · Навыки ХМ и бестиарий</h2><p><a href="#skill/24">Гравитационный шар</a> · <a href="#skill/25">Солнечное извержение</a> · <a href="#skill/22">Кровожадное извлечение</a></p>${references("gravity","gravityBuild","solarPatch","soulPatch")}<p>В <a href="#bestiary">бестиарии</a> добавлено 17 записей. В карточках мобов и навыков ХМ можно сохранить фрагмент игрового скриншота на устройстве.</p></section>
    <section class="sheet"><h2>92.0 · Быстрый поиск и проверка совпадений</h2><p><a href="#aicoach">Разберите видео</a> и откройте «Мобы по кадрам». Отберите длинные следы, проверьте вид под нужной рамкой и вернитесь к тому же моменту.</p></section>
    <section class="sheet"><h2>91.0 · Мобы по кадрам</h2><p><a href="#aicoach">Разберите видео</a> и выберите вид в разделе «Мобы по кадрам». Стрелки переключают совпадения. Пунктиром выделены находки по части силуэта.</p></section>
    <section class="sheet"><h2>90.0 · Три шага на следующий бой</h2><p><a href="#aicoach">Разберите видео</a>, сверьте этап и выберите один из трёх советов. Тренер покажет эпизод потери HP, карту или прогноз. В «Аккаунте» есть подбор по личным боям. Примеры для распознавания сохраняются только по вашему выбору.</p></section>
    <section class="sheet"><h2>81.0 · Проверка мобов</h2><p>Откройте <a href="#aicoach">тренера</a> и разберите запись. В разделе «Проверка мобов» сравните три кадра, уточните тип противника или исключите ошибку. Правку можно отменить.</p></section>
    <section class="sheet"><h2>80.0 · Doodle AI Coach 3.0</h2><p><a href="#aicoach">Тренер</a> сравнивает три карты по снимку, отмечает скопления и предлагает альтернативы по волнам. В «Аккаунте» есть копии профиля, ограничения ХМ, план с резервом ресурсов и проверка на 48 боях. Результаты симуляции зависят от экспериментальных правил.</p></section>
    <section class="sheet"><h2>70.0 · Тренер и аккаунт</h2><p><a href="#aicoach">Открыть тренера</a> → «Аккаунт». Рассчитайте план на неделю по своему профилю. Для разбора видео можно выбрать до шести записей, проверить маршрут прокачки и создать карточку PNG. В «Истории» доступны графики и сравнение отчётов.</p></section>
    <section class="sheet"><h2>60.0 · Тренер по видео</h2><p><a href="#aicoach">Загрузите бой</a>, сверьте этап, карты и урон. Сравните синхронные повторы и оцените покупки до траты ресурсов. Личная модель работает на устройстве по проверенным отчётам. <a href="#archive/wins">Победы сообщества</a> · <a href="#profiles">Перенос профиля по QR</a>.</p></section>
    <section class="sheet"><h2>50.0 · План тренировок</h2><p><a href="#aicoach">Разобрать запись</a> и задать вопрос по своему бою. Выберите отрывок, сверьте этап, режим и карты, затем сравните сборки.</p><p>41–45 · Итоги и режим с экрана, личные примеры мобов, импорт сборки, маршрут карт и защита противников.</p><p>46–49 · Повторы, сравнение пропущенных карт, подбор до 200 сборок и история побед по этапам.</p></section>
    <section class="sheet"><h2>40.1 · Видео боя</h2><p>В <a href="#aicoach">AI Coach</a> можно запустить пример, прочитать этап с видео, выбрать последние секунды боя и исправить замеры HP.</p></section>
    <section class="sheet"><h2>40.0 · Doodle AI Coach</h2><p><a href="#aicoach">Разобрать видео</a> на устройстве. Проверьте шкалу стены, волны, карты и предположения о мобах. Сравните замены на 12 боях и сохраните личный отчёт.</p></section>
    <section class="sheet"><h2>30.0 · Карта прохождения и синергии</h2><p><a href="#film">Разбор видео</a> с прогнозом замен. <a href="#map">Карта этапов</a>, <a href="#synergy">синергии</a>, <a href="#events">события и обмен</a>.</p>
    <p>29.0 · Бой 4.0, ввод волн и замер HP по видео. 28.0 · <a href="#odds">Шанс победы</a> и <a href="#returns">план покупок</a>. 27.0 · <a href="#mirror">Снимок мага</a>. 26.0 · <a href="#intel">Проверка данных</a>.</p><h2>25.0 · Архив сообщества</h2><p><a href="#archive">Профили авторов, победы и проверка механик</a>. Переключатель RU / EN запоминает язык на устройстве.</p><p>24.0 · <a href="#physics">Проверка модели по видео и поведение боссов</a>. Сравнение на ХМ 19 не подтвердило точность подбора для базового мага.</p><p>23.0 · <a href="#coach">Выбор карт</a> с учётом последовательности. 22.0 · <a href="#impact">Вклад каждого камня</a> и таблица семи редкостей. 21.0 · <a href="#campaign">Этапы и ограничения ХМ</a>.</p></section>
    <section class="sheet"><h2>20.0 · Моя лаборатория</h2><p><a href="#home">Главная</a> и поиск, <a href="#solver">стратегия</a>, <a href="#vault">защищённые копии</a>, <a href="#validation">сверка серий</a>. По умолчанию ничего не отправляется на личный сервер.</p>
    <p>18.0–18.5 · Марафон, боссы, отмена карты и <a href="#heat">карты боя</a>.</p><p>17.0–17.5 · <a href="#arena">Волны</a>, Бездна, стена и сопротивления. Механики экспериментальные.</p><p>15.5–16.5 · <a href="#audit">Проверка условий</a>, ячейки камней и школа учеников.</p></section>
    <section class="sheet"><h2>15.0 · Сообщество</h2><p><a href="#community">Публикации и голосование</a> через GitHub. <a href="#calibrate">Сверка</a> принимает текст или скриншот с результатом.</p>
    <p>14.0 · <a href="#economy">Календарь</a> на неделю и месяц. 13.0 · <a href="#mission">Рекомендации</a> с контролем бюджета.</p></section>
    <section class="sheet"><h2>10.1–11.0 · Маг и противники</h2><a href="#profiles">Профили</a> · <a href="#jewels">Проверка камней</a> · <a href="#bestiary">19 профилей противников</a></section>
    <section class="sheet"><h2>12.0 · Повтор и графики</h2><p>Разбор прорывов стены и переход к опасной волне. <a href="#lab">Бой 3.0</a></p></section><section class="sheet"><h2>10.0 · Бой с траекториями</h2><p>Включите «Бой 2.0» на <a href="#lab">экране боя</a>. Доступны снаряды, пробивание, переходы цепи, взрывы и периодический урон. Геометрия и скорости экспериментальные. В <a href="#analysis">анализе</a> доступны серии до 10 000 боёв на вариант. Для сравнения с записями используйте <a href="#calibrate">сверку</a>.</p><p><a href="#en">English skill atlas</a> · Все 23 ветки с кратким описанием эффектов и указанием источников.</p></section>
<section class="sheet"><h2>Изменения в игре</h2><p>Только опубликованные исправления из источников атласа. Номер версии игры не установлен.</p>
${Object.entries(catalog.sources)
  .map(([id]) => {
    const notes = allTrees.flatMap((t) =>
      t.nodes
        .filter((n) => n.status === "patch" && n.refs[0] === id)
        .map(
          (n) =>
            `<p><a href="#skill/${t.source}/${n.id}">${n.ru}</a> · ${n.detail}</p>`,
        ),
    );
    return notes.length
      ? `<details><summary>${catalog.sources[id].title}</summary>${notes.join("")}${references(id)}</details>`
      : "";
  })
  .join("")}</section>
<section class="sheet"><h2>9.0 · Помощник прохождения</h2><p><a href="#mission/35/1">Подберите план на этап</a> или откройте <a href="#library">библиотеку билдов</a>. Номера учебных этапов от 1 до 100 задают сложность модели. Состав и уровни из игры требуют отдельного подтверждения.</p>
<p>В 8.0 появились мастерская и распознавание скриншотов в браузере, в 7.0 — иллюстрации и встречи в бестиарии, в 6.5 — общий маршрут для нескольких навыков.</p></section>
<section class="sheet"><h2>6.4 · Порядок выбора</h2>
    <p>У <a href="#calc/15/9">Огненной сферы</a> снят запрет на Серию до уровня 25. На снимках игрока с уровнем 13 виден двойной взрыв. Порядок карт неизвестен. Выберите уровень и отметьте карты по очереди, чтобы увидеть предупреждения.</p>
    <p>Уточнены <a href="#skill/1/8">Проводимость тока</a>, <a href="#skill/3/12">Магнитная буря</a>, <a href="#skill/7/7">финальный вихрь Торнадо</a>, <a href="#skill/11/10">Лазерный обстрел</a> и <a href="#hmplan/17/13">путь к Залпу рывка в ХМ</a>. Для <a href="#skill/12/13">Поджога бревна</a> и Лазерного обстрела сохранены запреты со схем. Исключения по порядку не подтверждены.</p>
    <p>В лаборатории Залп импульсов добавляет три снаряда к каждому пуску. Разлагающий луч усиливает только Лазерный импульс.</p></section>
    <section class="sheet"><h2>6.3 · Ледяная сосулька</h2><p><a href="#skill/10/10">Расщепление сосульки</a> открывает ветку осколков. По уточнению игрока Залп добавляет один снаряд. Сначала возьмите Залп, затем Ледоруб. Пробивание и серия совместимы с Залпом. <a href="#calc/10/6">Проверить порядок →</a></p></section>
    <section class="sheet"><h2>6.2 · Навыки ХМ и сверка</h2><p><a href="#hmplan/19/11">Проверить сочетания и стоимость</a> по схемам ХМ. В лаборатории доступны 20 волн, дополнительные попадания пилы, Огненной бури и Метели. <a href="#calibrate">Сравнить с записями ХМ 15 и 19 →</a></p></section>
    <section class="sheet"><h2>6.1 · Бестиарий</h2><p>15 противников для пробного боя. Уклонения, иммунитеты и уязвимости видны в отчёте. Характеристики и допущения указаны в карточках.</p><a href="#bestiary">Выбрать противника →</a></section>
    <section class="sheet"><h2>6.0 · Помощник</h2><p>Подбор билда под этап, импорт экипировки и учеников, планирование затрат и сравнение по QR-коду.</p><a href="#advisor">Открыть помощника →</a></section><section class="sheet"><h2>5.2–5.5 · Планировщик</h2><p>Ученики, затраты на усиление, инвентарь самоцветов и проверка уязвимостей.</p><a href="#pupils">В планировщик →</a></section><section class="sheet"><h2>5.1 · Самоцветы</h2><p>В справочнике 99 свойств из двух таблиц игроков от 29.02.2024. В лаборатории можно сравнить два камня на одном предмете. Поддерживаются 37 свойств.</p><a href="#gems">Подобрать самоцвет →</a></section>
    <section class="sheet"><h2>5.0 · Лаборатория</h2><p>Тренировочные бои, герой, сравнение билдов и журнал для проверки расчётов. Баланс экспериментальный. Реальная точность пока не измерена.</p><a href="#lab">Открыть лабораторию →</a></section>
    <section class="sheet"><h2>3.1 · Атлас навыков</h2><p>В веб-справочнике пересмотрены 174 улучшения. Вместо экспериментальных прибавок показаны описания с источниками. В разделе ХМ добавлены пути развития пяти навыков и записи ещё о трёх. Калькулятор считает затраты на прокачку и проверяет сочетания карт. Противники и самоцветы остаются примерами из симулятора.</p>
    <h2>3.0 · Исследования</h2><p>Появились повторы боёв, сравнение билдов и распознавание текста на устройстве.</p>
    <h2>2.0 · Противники</h2><p>Добавлены шесть видов противников, сопротивления, щиты и ограничения сложного режима.</p></section>`;
  if (location.hash === "#updates/pending") {
    $("#pending").open = true;
    $("#review").scrollIntoView();
  }
  $("#source-skill").onchange = (e) => {
    for (const card of document.querySelectorAll("[data-source]"))
      card.hidden = !!e.target.value && card.dataset.source !== e.target.value;
  };
}

let current = "";
function route() {
  Lab.dispose();
  const [page, key, card] = location.hash.slice(1).split("/");
  const t = (page === "skill" ? atlasSkills : trees)[+key - 1] || trees[0];
  const id = t.nodes?.[+card - 1]?.id;
  const pages = {
    ...Object.fromEntries(
      Object.keys(Planner.tabs).map((k) => [k, () => Lab.plan(k)]),
    ),
    ...Object.fromEntries(
      Object.keys(Toolkit.pages).map((k) => [
        k,
        () => Toolkit.show(k, key, card),
      ]),
    ),
    ...Field.routes,
    atlas,
    lab: Lab.battle,
    calibrate: Lab.calibrate,
    analysis: Lab.analysis,
    hero: () => Lab.hero(key),
    hard: () => atlas(true),
    hmplan: () => catalog.hardExtras.some((v) => v.source === +key) ? skill(atlasSkills[+key - 1]) :
      hardPlan(
        catalog.hard.find((v) => v.source === +key) || catalog.hard[0],
        +card,
      ),
    upgrade: upgrades,
    calc: () => calculator(t, id),
    skill: () => skill(t, id, /^v[0-9]+$/.test(card) ? card.slice(1) : null),
    gems: () => Lab.gems(key),
    growth: Lab.growth,
    enemies,
    download: downloads,
    updates,
  };
  const active = Object.hasOwn(pages, page) ? page : "home";
  const name = ["skill", "hard", "hmplan"].includes(active)
    ? "atlas"
    : [
          ...Object.keys(Planner.tabs),
          "growth",
          "hero",
          "analysis",
          "calibrate",
        ].includes(active)
      ? "lab"
      : active;
  for (const a of nav.children)
    a.setAttribute(
      "aria-current",
      a.hash === "#" + (name === "calc" ? "upgrade" : name) ? "page" : "false",
    );
  $("#dock").innerHTML = [
    ["home", "Главная", "search"],
    ["campaign", "Этапы", "atlas"],
    ["lab", "Бой", "lab"],
    ["aicoach", "Тренер", "video"],
    ["profiles", "Профиль", "gems"],
  ]
    .map(
      ([key, title, kind]) =>
        `<a href="#${key}" aria-current="${active === key ? "page" : "false"}">${icon(kind, 21)}${title}</a>`,
    )
    .join("");
  const next = active + "/" + t.source;
  if (active === "skill" && current === next && id) {
    detail(t, id);
    return;
  }
  current = next;
  window.scrollTo(0, 0);
  pages[active]();
  $("#tools").innerHTML = Toolkit.menu(active);
  $("#sourcesBar").replaceChildren();
  $("#correction").href =
    "https://github.com/konovar68/doodle-lab-site/issues/new?body=" +
    encodeURIComponent(
      "Раздел " +
        active +
        (active === "skill" ? " " + t.ru + " / " + (id || "") : "") +
        "\nЧто исправить\n\nВерсия игры и источник (можно прикрепить скриншот)\n",
    );
  if (active !== "en") {
    const label = [
      "lab",
      "arena",
      "heat",
      "solver",
      "walls",
      "sockets",
      "school",
      "growth",
      "hero",
      "advisor",
      "analysis",
      "calibrate",
      "stages",
      "mission",
      "workshop",
      "jewels",
      "buildpath",
      "calc",
    ].includes(active)
      ? "model"
      : ["profiles", "scan", "inventory"].includes(active)
        ? "personal"
        : [
              "community",
              "bestiary",
              "library",
              "pupils",
              "equipment",
              "gems",
              "economy",
              "upgrade",
            ].includes(active)
          ? "community"
          : null;
    const hint = {
      model:
        "Результаты зависят от параметров симуляции. Вероятность победы в игре не установлена.",
      personal:
        "Изображения обрабатываются на устройстве. Проверьте числа перед применением.",
      community:
        "Учитывайте версию игры и дату источника. Прогнозы получены на модели Doodle Lab.",
    };
    const names = {
      model: "Экспериментальная модель",
      personal: "Личные данные",
      community: "Материалы игроков и расчёты",
    };
    const intro = label
      ? `<span class="badge ${label}">${names[label]}</span> · ${hint[label]}`
      : "Сведения приведены по источникам разной точности.";
    $("#sourcesBar").insertAdjacentHTML(
      "beforeend",
      `<details class="proof"><summary>Источники и точность</summary><p>${intro}</p>
    <div class="tokens">${[
      ["screen", "Снимок игры"],
      ["video", "Видео"],
      ["community", "Сообщество"],
      ["model", "Расчёт"],
      ["unclear", "Требует проверки"],
      ["unknown", "Нет точных данных"],
    ]
      .map(([k, t]) => `<span class="badge ${k}">${t}</span>`)
      .join("")}</div>
    <a href="#updates">Источники и история исправлений</a> · <a href="#community">Предложить скриншот</a></details>`,
    );
  }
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
Locale.init();
window.addEventListener("hashchange", route);
route();
function darkMode(enabled) {
  document.documentElement.classList.toggle("night", enabled);
  $("#night").setAttribute("aria-pressed", enabled);
  $("#night").textContent = enabled ? "☀" : "☾";
}
let night = matchMedia("(prefers-color-scheme: dark)").matches;
try {
  night = JSON.parse(localStorage.getItem("lab.dark")) ?? night;
} catch {}
darkMode(night);
$("#night").onclick = () => {
  darkMode((night = !night));
  try {
    localStorage.setItem("lab.dark", JSON.stringify(night));
  } catch {}
};
if (
  !document.documentElement.hasAttribute("data-offline") &&
  window.isSecureContext &&
  "serviceWorker" in navigator
) {
  const controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (controlled) $("#refresh").hidden = false;
  });
  $("#refresh").onclick = () => location.reload();
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => {});
}

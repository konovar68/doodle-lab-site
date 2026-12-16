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
      `<a href="https://www.reddit.com/r/Doodle_Magic/comments/${url}/" rel="noreferrer">${text} ↗</a>`,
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
  // MORE
  return api;
})();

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
  // MORE
  return api;
})();

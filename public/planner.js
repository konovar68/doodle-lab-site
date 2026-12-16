const Planner = (() => {
  const tabs = { pupils: "Ученики" };
  const source = (id, label) =>
    `<a href="https://www.reddit.com/r/Doodle_Magic/comments/${id}/">${label}</a>`;
  function render(tab, ctx) {
    const {
      c,
      change,
      read,
      save,
      select,
      num,
      btn,
      each,
      shell,
      esc,
      tree,
      skillList,
      refresh,
    } = ctx;
    const show = (body) =>
      shell(
        "pupils",
        `<div class="switcher planTabs">${Object.entries(tabs)
          .map(
            ([k, title]) =>
              `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ""}>${title}</a>`,
          )
          .join("")}</div>${body}`,
      );
    const skills = [[0, "Нет"], ...skillList().map((t) => [t.source, t.ru])];
    const field = (k) => main.querySelector(`[data-option="${k}"]`);
    const action = (k, fn) => {
      main.querySelector(`[data-act="${k}"]`).onclick = fn;
    };
    const valid = (el) =>
      el.value !== "" && el.checkValidity() && Number.isInteger(+el.value);
    if (tab === "pupils") {
      const i = read("student", 0) === 1 ? 1 : 0,
        p = c.pupils[i];
      const update = (v) => {
        change({
          pupils: c.pupils.map((x, j) => (i === j ? { ...x, ...v } : x)),
        });
        refresh();
      };
      const labels = {
        cd: "Перезарядка",
        damage: "Урон",
        fresh: "Урон по цели выше 70% HP",
        boss: "Урон по элите и боссам",
        early: "Урон в волнах 1–5",
      };
      const paths = read("paths", {}),
        path = Array.from({ length: 19 }, (_, n) => +paths?.[i]?.[n] || 0);
      const r = Sim.run(c),
        plain = Sim.run({
          ...c,
          pupils: c.pupils.map((x, j) => (i === j ? { ...x, talents: [] } : x)),
        });
      show(`<div class="labgrid"><div>
      <section class="sheet"><div class="sub"><h2>Ученики</h2><a href="#hero">К герою →</a></div>
      <div class="fields">${select(
        "student",
        "Слот",
        [
          [0, "Первый"],
          [1, "Второй"],
        ],
        i,
      )}${select("skill", "Стартовый навык", skills, p.skill)}
      ${num("level", "Открыто за книги", 0, 19, p.level)}${num("goal", "Цель · до 19", p.level, 19, 19)}</div>
      <p class="stat">Нужно книг <b id="need"></b></p>
      <p>Один начальный навык бесплатный. Ещё 19 позиций открываются по порядку. Это отдельная шкала от уровня самого ученика.</p>
      <details><summary>Мой путь · позиции 2–20</summary><p>Запишите навыки из своей последовательности. Список хранится на этом устройстве отдельно для каждого слота.</p>
      ${path.map((v, n) => `<div class="stat">${select("path" + n, n + 2 + " · " + (n < p.level ? "открыто" : catalog.costs.books[n] + " кн."), [[0, "Не указано"], ...Sim.trees.map((t) => [t.source, t.ru])], v)}</div>`).join("")}</details></section>
      <section class="sheet"><h2>Вклад талантов</h2>${p.skill ? `<p>Этап ${c.stage} · без талантов этого ученика → с ними</p>${[...c.skills, "p" + (i + 1)].map((k) => `<div class="stat">${typeof k === "number" ? tree(k).ru : "Ученик"} <b>${formatCost(plain.stats[k].damage)} → ${formatCost(r.stats[k].damage)}</b></div>`).join("")}<small>Суммарный урон по целям при одинаковом seed. <a href="#lab">Открыть бой →</a></small>` : "Выберите стартовый навык, чтобы включить ученика в бой."}
      <p>В модели ученик применяет один навык. Каждый шаг прибавляет 2 процентных пункта к его множителю урона. Записи в пути служат для планирования.</p></section>
      <section class="sheet"><h2>Как открыть</h2><p>По руководству 2024 года слоты открываются после этапов 30 и 40. Стартовая атака 300–1000, рост 3–6. Редкость определяет число талантов от 1 до 7.</p>
      <small>Данные сообщества · ${source("1afegx9", "31.01.2024")} · ${source("1boy6oj", "таланты 27.03.2024")} · ${source("1omn8cd", "книги 02.11.2025")}. Версия игры неизвестна.</small></section></div>
      <section class="sheet"><h2>Зелёные таланты · ${p.talents.length}/7</h2><p>Отметьте таланты мага и выбранного ученика. В модели бонусы складываются, для «Правителя» учитывается только босс.</p>
      ${Sim.talents.map(([title, key, v, ids], n) => `<button class="talent" data-talent="${n}" aria-pressed="${p.talents.includes(n)}" ${p.talents.length >= 7 && !p.talents.includes(n) ? "disabled" : ""}><b>${p.talents.includes(n) ? "✓ " : ""}${title}</b> · ${labels[key]} ${v > 0 ? "+" : ""}${v.toLocaleString("ru-RU")}%<small>${ids?.map((id) => tree(id).ru).join(" · ") || "Все навыки"}</small></button>`).join("")}</section></div>`);
      field("student").onchange = (e) => {
        save("student", +e.target.value);
        refresh();
      };
      for (const k of ["level", "skill"])
        field(k).onchange = (e) =>
          valid(e.target) ? update({ [k]: +e.target.value }) : refresh();
      const goal = field("goal");
      goal.oninput = () =>
        ($("#need").textContent = valid(goal)
          ? formatCost(costBetween("books", p.level, +goal.value))
          : "Проверьте цель");
      goal.oninput();
      each(
        "[data-talent]",
        (el) =>
          (el.onclick = () => {
            const n = +el.dataset.talent;
            update({
              talents: p.talents.includes(n)
                ? p.talents.filter((x) => x !== n)
                : [...p.talents, n],
            });
          }),
      );
      path.forEach(
        (v, n) =>
          (field("path" + n).onchange = (e) => {
            path[n] = +e.target.value;
            save("paths", { ...paths, [i]: path });
          }),
      );
    }
  }
  return { tabs, render };
})();

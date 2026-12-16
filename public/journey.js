// Snapshots include a complete simulation, resource balances and pupil paths.
// Imports are projected onto known fields before reaching either storage or HTML.
const Journey = (() => {
  const pages = { profiles: ["Профили", profiles] };
  const title = (i) => Sim.trees[i - 1].ru,
    fmt = (n) => n.toLocaleString("ru-RU"),
    level = (c, i) => c.levels[i] ?? c.level;
  const field = (name, id, v, min = 0, max = 999999999) =>
    `<label>${name}<input required type="number" id="${id}" min="${min}" max="${max}" value="${v}"></label>`;
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  function clean(p) {
    if (
      p?.schema !== 1 ||
      typeof p.name !== "string" ||
      !p.name.trim() ||
      !Array.isArray(p.c?.skills) ||
      !p.c.skills.length ||
      !Array.isArray(p.c.gear) ||
      p.c.gear.length !== 6
    )
      throw Error("Проверьте формат копии");
    const paths = [0, 1].map((i) =>
      Array.from({ length: 19 }, (_, j) => {
        const x = p.paths?.[i]?.[j];
        return Number.isInteger(x) && x >= 1 && x <= 23 ? x : 0;
      }),
    );
    return {
      schema: 1,
      name: p.name.trim().slice(0, 40),
      c: Sim.config(p.c),
      wallet: Planner.budget(p.wallet),
      inventory: Object.fromEntries(
        Planner.stock(p.inventory).map((x) => [x.id, x.qty]),
      ),
      paths,
    };
  }
  function profiles(root, { c, change, read, save, esc }) {
    const stored = read("people", []),
      people = Array.isArray(stored)
        ? stored
            .flatMap((x) => {
              try {
                return [clean(x)];
              } catch {
                return [];
              }
            })
            .slice(0, 25)
        : [];
    const snapshot = (name, c) =>
      clean({
        schema: 1,
        name,
        c,
        inventory: read("inventory", {}),
        wallet: read("wallet", {}),
        paths: read("paths", []),
      });
    const header = `<h1>Профили магов</h1><p>Профиль хранит настройки боя, снаряжение, запас камней, пути учеников и бюджет на этом устройстве. После изменений сохраните новый снимок.</p>
 <div class="tokens"><a href="#hero">Вещи и стена</a><a href="#pupils">Ученики</a><a href="#scan">Со скриншота</a><a href="#inventory">Камни</a><a href="#advisor">Бюджет</a></div>`;
    const stat = (p) =>
      `${p.c.hm ? "ХМ" : "Этап"} ${p.c.stage} · атака ${fmt(p.c.attack)} · стена ${p.c.rampart} · ${fmt(p.wallet.coins)} монет`;
    root.innerHTML =
      header +
      `<div class="labgrid"><section class="sheet"><h2>Текущий маг</h2><p>${stat(snapshot("Маг", c))}</p><form id="person"><label>Название<input id="alias" maxlength="40" value="Маг ${people.length + 1}" required></label>
 <div class="fields">${field("Базовая атака", "powerBase", c.attack, 1, 100000)}${field("Крит, %", "critRate", c.crit, 0, 100)}${field("Уровень стены", "wallLvl", c.rampart, 1, 100)}${field("Броня", "defRate", c.guard, 0, 50)}</div>
 <details open><summary>Уровни магии · 23</summary><div class="fields">${Sim.trees.map((t) => `<label>${t.source > 15 ? "ХМ · " : ""}${t.ru}<input data-skill-level="${t.source}" type="number" required min="1" max="40" value="${level(c, t.source)}"></label>`).join("")}</div></details>
 <button class="btn" id="savePerson">Сохранить и применить</button></form></section>
 <div><section class="sheet"><h2>Мои профили · ${people.length}/25</h2><p id="notice" role="status"></p><div id="people"></div></section>
 <section class="sheet"><h2>Перенос между устройствами</h2><p>Скопируйте текст текущего профиля и сохраните у себя. Импорт добавляет копию, не меняя активного мага.</p><button id="exportPerson">Подготовить копию</button>
 <label>Код профиля<textarea rows="4" id="backup" maxlength="64000"></textarea></label><div class="switcher"><button id="copyPerson">Копировать</button><button id="importPerson">Импортировать</button></div><small id="transfer" role="status"></small></section></div></div>`;
    const q = (id) => root.querySelector("#" + id),
      notify = (s) => {
        q("notice").textContent = s;
        q("transfer").textContent = s;
      };
    function draw() {
      q("people").innerHTML =
        people
          .map(
            (
              p,
              i,
            ) => `<article class="entry"><h3>${esc(p.name)}</h3><p>${stat(p)}</p><small>${p.c.skills.map(title).join(" · ")}</small>
 <div class="switcher"><button data-restore="${i}">Загрузить</button><button data-backup="${i}">Код</button><button data-remove="${i}">Удалить</button></div></article>`,
          )
          .join("") || "Пока нет сохранений";
    }
    const encode = (p) => {
      q("backup").value = JSON.stringify(p);
      q("backup").select();
      notify("Код готов");
    };
    function insert(p) {
      if (people.length >= 25 || !save("people", [p, ...people])) {
        notify("Нет места. Сохраните копию и освободите место.");
        return false;
      }
      people.unshift(p);
      draw();
      return true;
    }
    const input = () =>
      snapshot(
        q("alias").value,
        Sim.config({
          ...c,
          attack: +q("powerBase").value,
          crit: +q("critRate").value,
          rampart: +q("wallLvl").value,
          guard: +q("defRate").value,
          levels: Object.fromEntries(
            [...root.querySelectorAll("[data-skill-level]")].map((e) => [
              e.dataset.skillLevel,
              +e.value,
            ]),
          ),
        }),
      );
    function apply(p) {
      const prev = snapshot("До загрузки", c);
      const keys = ["inventory", "wallet", "paths"];
      if (
        !save("lastPerson", prev) ||
        !keys.every((k) => save(k, p[k])) ||
        !save("active", p.c)
      ) {
        for (const k of keys) save(k, prev[k]);
        notify("Не удалось сохранить профиль");
        return;
      }
      change(p.c);
      profiles(root, Lab.context());
      root.querySelector("#notice").textContent =
        "Загружен профиль «" + p.name + "»";
      root.querySelector("#alias").value = p.name;
    }
    q("person").onsubmit = (e) => {
      e.preventDefault();
      if (!q("alias").value.trim()) return notify("Введите название");
      const p = input();
      if (insert(p)) apply(p);
    };
    q("people").onclick = (e) => {
      const d = e.target.dataset;
      if (d.restore) apply(people[d.restore]);
      if (d.backup) encode(people[d.backup]);
      if (d.remove) {
        if (e.target.textContent === "Удалить") {
          e.target.textContent = "Точно удалить?";
          return;
        }
        const next = people.filter((_, i) => i !== +d.remove);
        if (save("people", next)) {
          people.splice(+d.remove, 1);
          draw();
        }
      }
    };
    if (read("lastPerson", null)) {
      const b = document.createElement("button");
      b.textContent = "Вернуть предыдущие настройки";
      b.onclick = () => apply(clean(read("lastPerson")));
      q("people").before(b);
    }
    q("exportPerson").onclick = () => {
      if (q("person").reportValidity() && q("alias").value.trim())
        encode(input());
    };
    q("importPerson").onclick = () => {
      try {
        if (insert(clean(JSON.parse(q("backup").value))))
          notify("Копия добавлена");
      } catch {
        notify("Проверьте формат и версию копии");
      }
    };
    q("copyPerson").onclick = async () => {
      q("backup").select();
      try {
        await navigator.clipboard.writeText(q("backup").value);
        notify("Скопировано");
      } catch {
        notify("Выделенный текст можно скопировать вручную");
      }
    };
    draw();
  }
  // MODULES
  return { pages, clean };
})();

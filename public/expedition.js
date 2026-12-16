// Public evidence and local experiments are kept separate.
const Expedition = (() => {
  const pages = {},
    api = { pages };
  const tree = (i) => Sim.trees[i - 1],
    link = (id, label) =>
      `<a rel="noreferrer" href="https://www.reddit.com/r/Doodle_Magic/comments/${id}/">${label} ↗</a>`;
  const select = (label, id, opts, value) =>
    `<label>${label}<select id="${id}">${opts.map(([v, t]) => `<option value="${v}" ${v === value ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  const opts = (arr) => arr.map((t, i) => [i, t]),
    pause = () => new Promise((r) => setTimeout(r, 0)),
    mount = (root, title, desc, html) => {
      root.innerHTML = heading(title, desc) + html;
      return (id) => root.querySelector("#" + id);
    };

  // Video time (seconds), wave number, in-game clock, observed event.
  const videoRows = {
    15: [
      [5, 15, 352, "Скопление мелких и крупных целей"],
      [25, 16, 369, "Группа пауков"],
      [55, 17, 391, "Несколько рядов целей"],
      [75, 18, 408, "Смешанная группа"],
      [105, 19, 434, "Крупные цели и пауки"],
      [145, 20, 468, "В центре крупный бронированный противник"],
      [165, 20, 488, "Одиночная крупная цель"],
    ],
    19: [
      [5, 17, 396, "Плотная группа у входа"],
      [25, 18, 414, "Крупные розовые цели"],
      [45, 19, 432, "Плотная группа, видны пауки"],
      [85, 20, 468, "Финальная группа"],
      [95, 20, 478, "Крупные розовые цели"],
    ],
  };
  const sightings = () => [
    ...Creatures.sightings,
    [35, [12], "1b64rjh/comment/kteyrwi", "05.03.24"],
    [10, [7], "1fc4s67/comment/lm62161", "08.09.24", true],
    [15, [7], "1glrvni/comment/lvztfoz", "08.11.24", true],
  ];
  const plans = () => [
    ...Toolkit.examples,
    [
      35,
      false,
      [13, 2, 7],
      "1cyadl4/comment/l58kxne",
      "22.05.2024",
      "Игрок выделяет повторный пуск Урагана и малые вихри при первом попадании.",
    ],
    [
      10,
      true,
      [2, 13, 7, 8],
      "1glrvni/comment/lvztfoz",
      "08.11.2024",
      "Сначала несколько улучшений вспышки и Шаровая молния, затем Ураган.",
    ],
  ];
  function chapter(n, hm) {
    const found = sightings().filter((x) => x[0] === n && !!x[4] === hm),
      ids = [...new Set(found.flatMap((x) => x[1]))];
    return {
      found,
      ids,
      plans: plans().filter((x) => x[0] === n && x[1] === hm),
      sample: hm && Sim.samples.find((x) => x.stage === n),
      events: (hm && videoRows[n]) || [],
    };
  }
  api.chapter = chapter;
  pages.campaign = [
    "Этапы",
    (root, { c, change, read, save, esc }, stage, mode) => {
      const n =
          stage >= 1 && stage <= 100 && Number.isInteger(stage)
            ? stage
            : c.stage,
        hm = mode === 1 || (!Number.isInteger(mode) && c.hm);
      const a = chapter(n, hm),
        key = "chapter." + Number(hm) + "." + n,
        prior = read(key, {}),
        pass = a.sample;
      const facts = [
        ...new Set([
          ...sightings()
            .filter((v) => !!v[4] === hm)
            .map((x) => x[0]),
          ...plans()
            .filter((v) => v[1] === hm)
            .map((x) => x[0]),
        ]),
      ].sort((a, b) => a - b);
      const q = mount(
        root,
        "Энциклопедия этапов",
        "В справочнике отмечены отдельные встречи. Точное число врагов и версия игры могут быть неизвестны. Данные обычного режима и ХМ хранятся отдельно.",
        `<div class="sheet"><div class="fields">${select("Режим", "chapMode", opts(["Обычный", "ХМ"]), +hm)}${select(
          "Этап",
          "chapter",
          Array.from({ length: 100 }, (_, i) => [
            i + 1,
            i + 1 + (facts.includes(i + 1) ? " · есть данные" : ""),
          ]),
          n,
        )}</div>
  <div class="tokens">Есть данные ${facts.map((i) => `<a href="#campaign/${i}/${+hm}">${i}</a>`).join("")}</div></div>
  <div class="labgrid"><div><section class="sheet"><h2>${hm ? "ХМ" : "Этап"} ${n} · противники</h2>
  ${
    a.ids
      .map(
        (i) =>
          `<details open><summary>${Sim.traits(i).name}</summary><p>${Planner.trialInfo(i)}</p>${Sim.monsters[i - 1][5].map((k) => `<a href="#skill/${k}">${tree(k).ru}</a>`).join(" · ")}<p>${a.found
            .filter((v) => v[1].includes(i))
            .map((v) => link(v[2], v[3]))
            .join(
              " · ",
            )}</p><button data-foe-id="${i}">Испытать против этой цели</button></details>`,
      )
      .join("") || "Вид противников не установлен."
  }
  ${!hm && n === 41 ? `<p>Игрок описывает первого босса как огненного. Точный вид не установлен. ${link("1c4z4z1/comment/kzum1dx", "16.04.2024")}</p>` : ""}
  <h3>Волны</h3>${pass ? a.events.map(([at, w, time, txt]) => `<p><b>${w} · ${clock(time)}</b> ${txt} · <a href="https://v.redd.it/${pass.video}/DASH_720.mp4#t=${at}">Видео ${clock(at)}</a></p>`).join("") : "Записи этой волны пока нет."}
  <a href="#arena">Настроить учебные волны</a></section>
  <section class="sheet"><h2>Мои наблюдения</h2><form id="notes">
  <label>Состав волн, босс и источник<textarea maxlength="1200" rows="3" id="waveMemo">${esc(String(prior?.memo || ""))}</textarea></label>
  ${
    hm
      ? `<p>По сообщениям игроков, в ХМ ослабевают телепортация и мгновенное убийство. ${link("1derahv/comment/l8g46f3", "13.06.2024")} Точные ограничения этапа неизвестны. Укажите свои значения. При пустых полях действуют параметры вашей модели.</p><div class="fields">${[
          ["slots", "Слоты", 1, 5],
          ["limit", "Лимит карт", 0, 19],
          ["reduction", "Срез, %", 0, 85],
        ]
          .map(
            ([k, t, min, max]) =>
              `<label>${t}<input id="${k}" type="number" min="${min}" max="${max}" value="${Number.isInteger(prior?.[k]) ? prior[k] : ""}"></label>`,
          )
          .join("")}</div>`
      : ""
  }
  <button>Сохранить на устройстве</button><p role="status" id="stored"></p></form></section></div>
  <section class="sheet"><h2>Варианты прохождения</h2><p>Запуск сбрасывает свои волны и общий профиль врага. Настройки ХМ берутся из сохранённой заметки или из модели.</p>
  ${a.plans.map(([, , skills, url, date, note], i) => `<article class="entry"><small>${pass ? "Победа на видео · " + clock(pass.seconds) : "Рассказ игрока"} · ${link(url, date)}</small><h3>${skills.map((id) => tree(id).ru).join(" · ")}</h3><p>${note}</p><button data-play="${i}">Взять навыки и открыть бой</button></article>`).join("") || "Нет записанного прохождения."}
  <div class="tokens"><a href="#mission/${n}/${+hm}">Подобрать свой билд</a><a href="#community">Добавить результат</a></div><p id="chapNotice"></p></section></div>`,
      );
      q("chapMode").onchange = q("chapter").onchange = () =>
        (location.hash =
          "campaign/" + q("chapter").value + "/" + q("chapMode").value);
      q("notes").onsubmit = (e) => {
        e.preventDefault();
        const p = { memo: q("waveMemo").value };
        if (hm)
          for (const k of ["slots", "limit", "reduction"])
            if (q(k).value !== "") p[k] = +q(k).value;
        q("stored").textContent = save(key, p)
          ? "Сохранено"
          : "Ошибка сохранения";
      };
      function play(trial, skills) {
        const rules = read(key, {}),
          cfg = Sim.config({
            ...c,
            stage: n,
            hm,
            skills,
            trial,
            arena: null,
            target: -1,
            slots:
              rules?.slots ??
              (hm && c.hm ? c.slots : Math.max(4, skills.length)),
            limit: rules?.limit ?? (c.hm ? c.limit : 19),
            reduction: rules?.reduction ?? (c.hm ? c.reduction : 20),
          });
        if (
          cfg.skills.length !== skills.length ||
          skills.some((x) => !cfg.skills.includes(x))
        ) {
          q("chapNotice").textContent =
            "Билд не проходит ограничения. Проверьте режим и число слотов.";
          return;
        }
        change(cfg);
        location.hash = "lab";
      }
      root
        .querySelectorAll("[data-play]")
        .forEach(
          (b) => (b.onclick = () => play(0, a.plans[+b.dataset.play][2])),
        );
      root
        .querySelectorAll("[data-foe-id]")
        .forEach((b) => (b.onclick = () => play(+b.dataset.foeId, c.skills)));
    },
  ];
  const clock = (n) =>
    Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");

  // MORE
  return api;
})();

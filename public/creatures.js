// Original study silhouettes in a 100 × 100 local coordinate system.
// Sightings are reports of a particular encounter, never an exhaustive spawn table.
const Creatures = (() => {
  const sightings = [
    [26, [3], "1ars8ox/comment/kqodzsn", "16.02.24"],
    [43, [4], "1be13u1/comment/kuqgqe1", "13.03.24"],
    [66, [7], "1d54ow7", "31.05.24"],
    [14, [16, 17, 18], "18bgf65/comment/kc5wc7f", "06.12.23"],
    [1, [19], "1bpho19/comment/kwzwn21", "28.03.24", true],
    [35, [5], "1be13u1/comment/kur5fcj", "13.03.24"],
    [35, [4], "1d52jdf/comment/l6o2e2q", "01.06.24"],
    [41, [5], "19f7u7x/comment/kjhuqkf", "25.01.24"],
    [55, [1], "1g4ac3b", "15.10.24"],
    [64, [4], "1fg0hym/comment/ln14nxx", "14.09.24"],
    [65, [4, 10], "1boh00w/comment/kwoxrm8", "26.03.24"],
    [66, [7, 8], "1bpgnuk", "27.03.24"],
    [67, [4], "1ermgrn", "13.08.24"],
    [67, [7], "1g3zkdh", "15.10.24"],
    [10, [7], "1glrvni/comment/lvzsp1x", "08.11.24", true],
  ];
  const ink = "#201c40",
    colors = [
      "#47d9be",
      "#b090ff",
      "#e2a861",
      "#68cdf8",
      "#75dfef",
      "#b790fb",
      "#fdb44b",
      "#ee789f",
      "#ff7740",
      "#ede0bc",
      "#ffac46",
      "#e3e1ff",
      "#99b9ff",
      "#f9d548",
      "#cd87ff",
      "#4fcbfb",
      "#ffa641",
      "#c9b0ff",
      "#f19759",
    ];
  function paint(g, id, x, y, size, phase = 0) {
    const color = colors[id - 1] || colors[0],
      dark = ink;
    g.save();
    g.translate(x, y);
    g.scale(size / 100, size / 100);
    g.translate(-50, -50);
    g.lineWidth = 3.4;
    g.lineJoin = "round";
    g.lineCap = "round";
    function path(d, fill = color, stroke = dark) {
      const p = new Path2D(d);
      if (fill) {
        g.fillStyle = fill;
        g.fill(p);
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.stroke(p);
      }
    }
    function oval(x, y, r, h, fill, outline = true) {
      g.beginPath();
      g.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
      g.fillStyle = fill;
      g.fill();
      if (outline) {
        g.strokeStyle = dark;
        g.stroke();
      }
    }
    const step = Math.sin(phase) * 4;
    oval(50, 87, 31, 5, "#201c4026", false);
    for (const side of [-1, 1]) {
      g.save();
      g.translate(50, 0);
      g.scale(side, 1);
      if ([7, 8].includes(id)) {
        for (let k = 0; k < 4; k++)
          path(
            `M16 ${45 + k * 5} L${29 + k * 5} ${23 + k * 14} L${38 + k * 3} ${34 + k * 16 + step * side}`,
            null,
          );
      } else if (id === 2 || id === 14 || id === 18) {
        path(`M16 45 Q28 23 48 ${22 + step * 2} L42 58 Q32 51 24 72 L14 56Z`);
      } else if (![9, 11, 13, 15, 16, 17, 19].includes(id)) {
        oval(14, 79 + side * step, 10, 7, dark);
        if (id !== 5) path("M18 45 L35 35 L45 56 L40 70 L26 68Z");
      }
      g.restore();
    }
    g.translate(0, Math.abs(step) * -0.55);
    const body = [
      "M20 33 L34 24 L28 9 L50 18 L72 9 L66 24 L80 33 L70 75 L50 86 L30 75Z",
      "M23 22 L41 34 L59 34 L77 22 L73 63 Q50 94 27 63Z",
      "M20 38 L35 21 L62 18 L81 41 L75 74 L32 78Z",
      "M21 45 L18 22 L39 30 L50 5 L62 30 L83 16 L77 71 L52 82 L26 70Z",
      "M28 34 L40 34 L50 12 L60 34 L74 33 L71 62 L81 78 L19 78 L29 62Z",
      "M20 39 L40 23 L50 5 L60 23 L80 39 L74 70 L50 82 L26 70Z",
      "M32 46 Q50 12 68 46 Q86 76 50 77 Q14 76 32 46Z",
      "M18 47 Q12 9 50 12 Q88 9 82 47 L75 73 Q50 86 25 73Z",
      "M18 49 L26 18 L39 36 L51 4 L62 31 L79 15 L82 57 Q77 88 50 82 Q15 84 18 49Z",
      "M21 42 L11 12 L39 27 L61 27 L89 12 L79 42 L74 63 L64 65 L62 79 L38 79 L36 65 L26 63Z",
      "M24 50 Q30 35 33 23 L41 36 Q53 29 51 9 Q87 44 73 66 Q70 85 48 80 Q15 77 24 50Z",
      "M22 48 Q18 18 50 20 Q82 18 78 48 L74 63 L64 65 L62 79 L38 79 L36 65 L26 63Z",
      "M14 79 L24 31 Q47 7 77 16 L72 28 L86 79 L64 73 L50 87 L36 73Z",
      "M23 21 L43 33 L59 33 L82 15 L73 50 L76 63 L50 81 L24 63 L27 50Z",
      "M13 68 Q21 24 47 29 L64 9 L63 30 Q80 34 87 69 Q86 87 50 80 Q14 87 13 68Z",
      "M50 5 Q46 19 29 38 Q4 76 48 85 Q94 80 74 40 Q53 13 50 5Z",
      "M18 45 L27 10 L43 31 L61 6 L69 35 L80 23 L84 57 L68 81 L29 78Z",
      "M21 45 L29 22 L44 38 L58 38 L75 21 L77 59 L50 84 L24 61Z",
      "M18 13 L43 34 L57 34 L82 13 L77 48 L89 57 L51 85 L11 57 L23 47Z",
    ];
    path(body[id - 1]);
    if (id === 16) oval(39, 37, 5, 7, "#daffff", false);
    if (id === 19) path("M30 63 L50 69 L70 63 L51 83Z", "#fff7d9");
    path("M28 53 Q49 40 72 53 L67 64 L34 64Z", dark);
    for (const u of [40, 60]) oval(u, 55, 4, 5, "#fcffda", false);
    if ([1, 3, 4, 5, 6, 9, 14].includes(id))
      path("M44 34 L50 23 L56 34 L50 42Z", "#fff7b2");
    if (id === 8 || id === 7) {
      oval(44, 68, 3, 6, "white");
      oval(56, 68, 3, 6, "white");
    }
    if (id === 12 || id === 10) path("M44 75 V70 M55 75 V70", null);
    if (id === 6) path("M49 48 L51 48 L53 73 L50 76 L47 73Z", "#fff");
    if (id === 15) oval(35, 40, 6, 4, "#fff9", false);
    g.restore();
  }
  function mount() {
    for (const canvas of document.querySelectorAll("canvas[data-beast]"))
      paint(canvas.getContext("2d"), +canvas.dataset.beast, 100, 100, 186);
  }
  function gemHints(id, skills) {
    const profile = Sim.traits(id);
    const useful = skills.filter((k) => !profile?.blocked.includes(k));
    const gemFor = { bolt: 9, ice: 7, fire: 8, wind: 10 };
    const picks = [
      ...new Set([
        ...(profile?.weak === "fire" && useful.includes(15) ? [8] : []),
        ...useful.map((k) => gemFor[Sim.schools[k]]).filter(Boolean),
        14,
        17,
        2,
      ]),
    ];
    return picks
      .slice(0, 3)
      .map((k) => `<a href="#gems/${k}">${GemBook.rows[k - 1].name}</a>`)
      .join(" · ");
  }
  function dossier(id, skills) {
    const m = Sim.monsters[id - 1],
      trait = Sim.traits(id);
    const controls = [
      ["FREEZE", "Заморозка"],
      ["STUN", "Оглушение"],
      ["PUSH", "Отбрасывание"],
    ];
    const places = sightings
      .filter((s) => s[1].includes(id))
      .map(
        ([stage, , url, date, hm]) =>
          `<a href="https://www.reddit.com/r/Doodle_Magic/comments/${url}/">${hm ? "ХМ" : "Обычный"} ${stage} · ${date}</a>`,
      );
    const pool = m[5].length
      ? m[5]
      : [...new Set([...skills, 15, 3, 5, 7])]
          .filter((k) => !m[4].includes(k))
          .slice(0, 3);
    return `<canvas width="200" height="200" class="portrait" data-beast="${id}" role="img" aria-label="Образ Doodle Lab · ${m[0]}"></canvas><div class="matrix">${controls.map(([key, label]) => `<span>${label}</span><b>${trait.immune.includes(key) ? (id >= 13 && id <= 15 ? "Под вопросом" : "Иммунитет") : id === 9 && key === "STUN" ? "Действует" : "Нет данных"}</b>`).join("")}</div>
 <p>Замечен · ${places.join(" · ") || "этап неизвестен"}</p><p>Для пробы · ${pool.map((j) => `<a href="#skill/${j}">${Sim.trees[j - 1].ru}</a>`).join(" · ")}</p>
 <p>Самоцветы под эти навыки · ${gemHints(id, pool)}</p>`;
  }
  // Categories for grouping practice fights, not a confirmed in-game roster.
  const role = (id) =>
    [1, 6, 9, 13, 14, 15].includes(id)
      ? "Босс"
      : [8, 10].includes(id)
        ? "Элита"
        : id === 19
          ? "Не уточнено"
          : "Обычный";
  return { role, dossier, mount, paint, sightings, gemHints };
})();

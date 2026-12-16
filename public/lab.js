const Lab = (() => {
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (v) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[v],
    );
  const read = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem("lab." + k)) ?? f;
    } catch {
      return f;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem("lab." + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
  let c = Sim.config(read("active", { skills: [10, 13, 15], stage: 10 })),
    speed = 5,
    manual = true,
    stop = () => {};
  const tree = (i) => Sim.trees[i - 1];
  const num = (k, title, min, max, value = c[k]) =>
    `<label>${title}<input type="number" min="${min}" max="${max}" data-option="${k}" value="${value}"></label>`;
  const select = (k, title, options, value = c[k]) =>
    `<label>${title}<select data-option="${k}">${options.map(([i, name]) => `<option value="${i}" ${value === i ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>`;
  const btn = (action, title, cls = "") =>
    `<button type="button" class="${cls}" data-act="${action}">${title}</button>`;
  const each = (s, f) => main.querySelectorAll(s).forEach(f);
  const skillList = () => Sim.trees.slice(0, c.hm ? 23 : 15);
  const tabs = {
    lab: "Бой",
    hero: "Герой",
    analysis: "Анализ",
    growth: "Развитие",
    advisor: "Планировщик",
    calibrate: "Сверка",
  };
  function change(v) {
    c = Sim.config({ ...c, ...v });
    save("active", c);
  }
  function dispose() {
    stop();
    stop = () => {};
  }
  function shell(tab, body) {
    dispose();
    main.innerHTML = `<section class="studio"><div class="sub"><h1>Лаборатория</h1><span class="labtag">DL · 20.0</span></div>
 <div class="switcher">${Object.entries(tabs)
   .map(
     ([k, name]) =>
       `<a href="#${k}" ${tab === k ? 'aria-current="page"' : ""}>${name}</a>`,
   )
   .join("")}</div>
 ${body}<details class="sheet"><summary>Условия эксперимента</summary><p>Учебная модель Doodle Lab от 16.12.2026. Уровни, здоровье, базовый урон, дальность, скорость, критические удары и состав волн экспериментальные. Один шаг равен 0,1 с. Атаки выбирают ближайших к стене врагов. Площадь и пробивание меняют лимит целей. Полёт на рисунке показывает уже рассчитанное попадание. Множитель контроля босса · ${c.bossControl}%. В каждой второй волне появляется Страж.</p><p>Учитывается часть эффектов из атласа. Залп добавляет один снаряд к каждому пуску, в том числе повторному. Ледоруб закрывает дальнейший выбор Залпа. Число дочерних сосулек Ледоруба неизвестно, их урон отдельно не начисляется. Расщепление даёт три малые сосульки при уроне по первой цели. В модели каждая получает силу основного удара, а отбрасывание Удара сосульки задано экспериментально. В ХМ Устойчивая пила даёт до 10 дополнительных попаданий по одной живой цели за удар. Для двух малых шаров после бури берётся базовый удар Огненной сферы. Для Морозного взрыва Метели шанс 30% проверяется раз за пуск, урон и контроль взяты у Морозной вспышки первого уровня. Дополнительные попадания происходят сразу. Момент, выбор целей и сила дополнительных атак экспериментальные. Карты без правил расчёта не выпадают. При нехватке доступных карт выбор сокращается. Условия ХМ задаются вручную. Источник и точные формулировки смотрите в атласе. Результат относится только к симулятору.</p></details></section>`;
  }
  function settings() {
    return `<section class="sheet"><div class="sub"><h2>Сценарий</h2><a href="#stages">Подобрать билд →</a><label class="inline"><input id="hm" type="checkbox" ${c.hm ? "checked" : ""}> ХМ</label></div>
 <div class="tokens"><a href="#arena">${c.arena ? "Свои волны активны · изменить" : "Настроить волны"}</a><a href="#matrix">Сопротивления</a><a href="#walls">Стена</a></div>
 <div class="fields">${num("stage", "Этап · 1–100", 1, 100)}${num("waves", "Волны · 2–20", 2, 20)}
 ${num("level", "Ур. навыков", 1, 40)}${num("seed", "Seed", 1, 99999999)}
 ${select("trial", "Бестиарий", [[0, "Учебные профили"], ...Sim.monsters.map((m, i) => [i + 1, m[0]])])}
 ${c.trial ? `<small>${Planner.trialInfo(c.trial)}. Свойства для волн без своих настроек. <a href="#bestiary">Источники →</a></small>` : select("target", "Враги", [[-1, "Смешанные"], ...Sim.names.slice(0, 5).map((v, i) => [i, v])])}
 ${c.hm ? num("slots", "Навыки · 1–5", 1, 5) + num("reduction", "Срез урона, %", 0, 85) + num("limit", "Лимит карт", 0, 19) : ""}</div>
 <small><a href="#advisor">Уровни по навыкам →</a> ${Object.keys(c.levels).length ? "Изменение общего уровня сбросит индивидуальные." : ""}</small><div class="sub"><h2>Навыки · ${c.skills.length}/${c.slots}</h2></div>
 <div class="spells">${skillList()
   .map(
     (t) =>
       `<button data-spell="${t.source}" aria-pressed="${c.skills.includes(t.source)}" title="${t.en}">${drawing(t.source)}${t.ru}${c.levels[t.source] ? " · " + c.levels[t.source] : ""}</button>`,
   )
   .join("")}</div>
 <small id="hint" role="status">Изменения перезапускают бой.</small></section>`;
  }
  function bindSettings(render) {
    $("#hm").onchange = (e) => {
      change({ hm: e.target.checked, slots: 4, reduction: 20, limit: 4 });
      render();
    };
    each(
      "[data-option]",
      (el) =>
        (el.onchange = () => {
          const v = el.valueAsNumber ?? Number(el.value);
          if (el.value === "" || !el.checkValidity() || !Number.isInteger(v)) {
            el.value = c[el.dataset.option];
            return;
          }
          change({
            [el.dataset.option]: v,
            ...(el.dataset.option === "level" ? { levels: {} } : {}),
          });
          render();
        }),
    );
    each(
      "[data-spell]",
      (el) =>
        (el.onclick = () => {
          const i = +el.dataset.spell,
            active = c.skills.includes(i);
          if (active ? c.skills.length === 1 : c.skills.length >= c.slots) {
            $("#hint").textContent = active
              ? "Оставьте хотя бы один навык."
              : "Сначала снимите один из навыков.";
            return;
          }
          change({
            skills: active ? c.skills.filter((x) => x !== i) : [...c.skills, i],
          });
          render();
        }),
    );
  }
  const colors = {
    bolt: "#ffda61",
    fire: "#ff8656",
    wind: "#74efbf",
    rock: "#ffc696",
    ice: "#8adfff",
    arc: "#eb9aff",
  };
  function paint(canvas, result, index) {
    const ctx = canvas.getContext("2d"),
      f = result.frames[index],
      w = 620,
      h = 410;
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const fill = (color, x, y, ww, hh) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, ww, hh);
    };
    const dot = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    };
    const line = (color, width, ...coords) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.moveTo(coords[0], coords[1]);
      for (let j = 2; j < coords.length; j += 2)
        ctx.lineTo(coords[j], coords[j + 1]);
      ctx.stroke();
    };
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#182044");
    grad.addColorStop(1, "#303761");
    fill(grad, 0, 0, w, h);
    for (let y = 0; y < 355; y += 35)
      for (let x = 14; x < w; x += 37)
        dot(x + (y % 2) * 18, y + 12, 1.4, "#ffffff28");
    for (let i = 0; i < 34; i++) {
      const x = (i * 157) % w,
        y = (i * 83) % 340;
      dot(x, y, 1 + Math.sin(f.tick * 0.05 + i), "#99cfff70");
    }
    for (let x = 0; x < w; x += 46) {
      fill("#8886bd", x, 353, 44, 21);
      fill("#c8c3f6", x, 353, 44, 4);
      fill("#625f95", x - 23, 376, 44, 22);
      fill("#afa8eb", x, 340, 23, 14);
    }
    fill("#101632", 0, 395, w, 15);
    fill("#74efbf", 0, 396, (w * f.wall) / f.maxWall, 9);
    ctx.lineCap = "round";
    function enemy(m) {
      const x = m.x * w,
        y = 35 + m.y * 294;
      ctx.save();
      ctx.translate(x, y + 2 * Math.sin(f.tick * 0.4 + m.id));
      if (m.type === 5) ctx.scale(1.35, 1.35);
      if (m.fired) {
        ctx.strokeStyle = "#ffab61";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 354 - y);
        ctx.stroke();
      }
      dot(0, 4, 20, "#0f142c85");
      if (result.spatial || f.trial) {
        Creatures.paint(
          ctx,
          f.trial || [15, 2, 3, 4, 11, 6][m.type],
          0,
          0,
          49,
          m.cc ? 0 : f.tick * 0.45 + m.id,
        );
        if (m.fire) {
          dot(12, -10, 7, "#ff6a21");
          dot(12, -12, 4, "#ffe97b");
        }
      } else {
        const col = [
          "#8be2ac",
          "#d1a3ff",
          "#dcb78f",
          "#9fdcff",
          "#ff936c",
          "#ffd665",
        ][m.type];
        if (m.type === 1)
          for (const d of [-1, 1])
            line(
              col,
              6,
              d * 10,
              0,
              d * 31,
              -12 + 6 * Math.cos(f.tick),
              d * 25,
              6,
            );
        if (m.type === 5)
          line(col, 6, -13, -10, -15, -24, 0, -13, 15, -24, 13, -10);
        if (m.type === 2 || m.type === 3) {
          ctx.rotate(0.2);
          fill(col, -15, -15, 30, 30);
          ctx.rotate(-0.2);
        } else dot(0, 0, 17, col);
        dot(-7, -8, 4, "#ffffff80");
        for (const d of [-1, 1]) {
          dot(6 * d, 1, 4.7, "#232446");
          dot(6 * d - 1, 2, 1.5, "white");
        }
      }
      if (m.effects.includes("freeze")) {
        ctx.fillStyle = "#77ecff63";
        ctx.beginPath();
        ctx.moveTo(-26, 12);
        ctx.lineTo(-17, -18);
        ctx.lineTo(7, -24);
        ctx.lineTo(27, 4);
        ctx.lineTo(10, 21);
        ctx.closePath();
        ctx.fill();
      }
      if (m.effects.includes("stun"))
        for (let k = 0; k < 3; k++)
          dot(
            15 * Math.sin(f.tick * 0.5 + 2 * k),
            -17 + 3 * Math.cos(f.tick * 0.5 + 2 * k),
            3,
            "#ffe384",
          );
      if (m.effects.includes("paralysis"))
        line("#fff597", 3, -23, 14, -10, -3, -5, 6, 9, -18, 10, -7, 22, -16);
      if (m.effects.includes("pushed"))
        line("#b2fcd3", 4, -11, 28, 0, 20, 11, 28);
      if (m.effects.includes("rageUntil")) {
        ctx.strokeStyle = "#ff5c60";
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, 7);
        ctx.stroke();
      }
      if (m.cc || m.shield) {
        ctx.strokeStyle = m.cc ? "#67e2ff" : "#f8e988";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, 7);
        ctx.stroke();
      }
      fill("#131829", -17, -25, 34, 4);
      fill("#99f8b4", -17, -25, 34 * m.hp, 4);
      ctx.restore();
    }
    for (const m of f.mobs) enemy(m);
    for (const s of f.shots) {
      const x = s.x,
        y = s.y + 35,
        col = colors[Sim.schools[s.i]];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(s.vy, s.vx));
      line(col + "65", 9, -31, 0, 0, 0);
      line(col, 4, -21, 0, 0, 0);
      dot(0, 0, 8, col);
      dot(2, -1, 4, "white");
      ctx.restore();
    }
    for (let j = Math.max(index - 4, 0); j <= index; j++)
      for (const a of result.frames[j].fx) {
        const x = a.x * w,
          y = 35 + a.y * 294,
          k = (index - j) / 5,
          color = colors[Sim.schools[a.i]];
        ctx.globalAlpha = 1 - k;
        if (a.radius) {
          ctx.beginPath();
          ctx.arc(x, y, a.radius, 0, Math.PI * 2);
          ctx.fillStyle = color + "25";
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (
          k < 0.4 &&
          (!result.spatial || [1, 8, 11, 14, 20, 21].includes(a.i))
        ) {
          line(
            color,
            3,
            a.from ? a.from[0] * w : 310,
            a.from ? 35 + a.from[1] * 294 : 332,
            (x + (a.from ? a.from[0] * w : 310)) / 2 + Math.sin(a.i * 5) * 14,
            (y + (a.from ? 35 + a.from[1] * 294 : 332)) / 2,
            x,
            y,
          );
          dot(x, y, 6, color);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 5 + k * (a.kill ? 50 : 29), 0, 7);
        ctx.stroke();
        ctx.font = "800 18px sans-serif";
        ctx.fillStyle = color;
        const text = a.dealt || (a.shielded ? "Щит" : "0");
        const tx = Math.min(w - ctx.measureText(text).width - 4, x + 8),
          ty = Math.max(18, y - 6 - 40 * k);
        ctx.strokeStyle = "#101632";
        ctx.strokeText(text, tx, ty);
        ctx.fillText(text, tx, ty);
        ctx.globalAlpha = 1;
      }
    dot(310, 345, 24, "#272152");
    dot(310, 346, 15, "#f8d3b1");
    dot(306, 347, 2, "#242343");
    dot(314, 347, 2, "#242343");
    ctx.fillStyle = "#a58afe";
    ctx.beginPath();
    ctx.moveTo(283, 340);
    ctx.lineTo(316, 303);
    ctx.lineTo(335, 340);
    ctx.fill();
    line("#ffe394", 5, 285, 340, 334, 340);
  }
  function report(r) {
    return `<section class="sheet"><h2>${r.offers.length ? "Промежуточный итог" : r.won ? "Победа" : "Стена пала"} · ${(r.tick / 10).toFixed(1)} с</h2><p>${r.kills} уничтожено · ${r.escaped} прорвалось · ${r.damage} урона</p>
 ${r.spatial ? `<div class="trial"><h3>Траектории</h3><p>Запуски · ${r.events.launches} · Промахи · ${r.events.misses}</p><p>Сквозные попадания · ${r.events.pierces} · Переходы цепи · ${r.events.bounces}</p><p>Урон от горения · ${r.events.burn} (входит в итог)</p></div>` : ""}
 ${c.fort ? `<a href="#walls">Стена · предотвращено ${r.events.blocked} · восстановлено ${r.events.restored} · остановок ${r.events.pulses}</a>` : ""}${c.trial ? `<div class="trial"><h3>${Sim.traits(c.trial).name}</h3><div class="stat">Уклонения <b>${r.events.dodges}</b></div><div class="stat">Удары без урона из-за иммунитета <b>${r.events.immune}</b></div><div class="stat">Контроль отклонён <b>${r.events.denied}</b></div><div class="stat">Дополнительный урон от уязвимости <b>${r.events.bonus}</b></div>${r.events.rages ? `<p>Ярость · ${r.events.rages} раз, отражено ударов · ${r.events.protected}</p>` : ""}</div>` : ""}
 <div class="scroll"><table><thead><tr><th>Навык</th><th>Урон</th><th>DPS</th><th>Убито</th><th>Контроль</th><th>Отражено</th><th>Атак</th></tr></thead><tbody>${Object.entries(
   r.stats,
 )
   .map(
     ([i, v]) =>
       `<tr><td>${i.startsWith("p") ? "Ученик " + i[1] + " · " + tree(c.pupils[+i[1] - 1].skill).ru : tree(i).ru}</td><td>${v.damage}</td><td>${((10 * v.damage) / r.tick).toFixed(1)}</td><td>${v.kills}</td><td>${v.control}</td><td>${v.blocked}</td><td>${v.casts}</td></tr>`,
   )
   .join("")}</tbody></table></div>
 ${Object.entries(r.stats)
   .filter(([, v]) => v.extras)
   .map(
     ([id, v]) =>
       `<p>${tree(+id).ru} · дополнительных срабатываний по живым целям ${v.extras}, урон ${v.extraDamage} (включён в итог)</p>`,
   )
   .join("")}
 <small>Контроль — число наложенных эффектов. Остановки суммарно по целям · ${(r.stopped / 10).toFixed(1)} с.</small>
 <details><summary>Волны и карты</summary>${r.history.map((h) => `<p>${h.wave} · ${h.wall} HP · ${h.damage} урона · ${r.decisions.find((d) => d.tick === h.tick)?.pick ? Sim.card(r.decisions.find((d) => d.tick === h.tick).pick).ru : "—"}</p>`).join("")}</details></section>`;
  }
  const builds = () => {
    const v = read("builds", []);
    return Array.isArray(v)
      ? v.filter((x) => x?.c && typeof x.name === "string").slice(0, 12)
      : [];
  };
  const scanBox = () =>
    `<label>Текст со скриншота<textarea id="scan" rows="3" maxlength="6000" placeholder="Текст на русском или английском"></textarea></label>${location.hostname === "doodlelab.invalid" && location.pathname === "/ocr" ? '<a class="btn" href="lab-ocr://pick">Выбрать скриншот</a>' : Reader.picker()}`;
  function hero(code) {
    const b = Sim.bonuses(c),
      list = builds();
    const shared = Planner.decode(code);
    const match = shared && Planner.versus(c, shared);
    shell(
      "hero",
      `${code ? `<section class="sheet">${shared ? `<h2>Билд по ссылке</h2>${shared.trial ? Sim.traits(shared.trial).name : ""}<p>Этап ${shared.stage} · ${shared.skills.map((i) => tree(i).ru).join(" + ")}</p>${match ? `<p>Одинаковые условия отправителя · ${shared.hm ? "ХМ" : "Обычный"} · ${shared.waves} волн</p><p>Мой · ${Planner.score(match[0])}</p><p>По ссылке · ${Planner.score(match[1])}</p>` : "Текущий билд не проходит ограничения отправителя."}${btn("use", "Применить", "btn")}` : "Ссылка повреждена."}</section>` : ""}
    <div class="labgrid"><div>
    <section class="sheet"><div class="sub"><h2>Маг и стена</h2><a href="#lab">К бою →</a></div>
    <div class="fields">${num("attack", "Базовая атака", 1, 100000)}${num("crit", "Крит. шанс, %", 0, 100)}${num("rampart", "Ур. стены · 1–100", 1, 100)}${num("guard", "Броня · 0–50", 0, 50)}</div>
    <div class="stat">Атака <b>${b.attack}</b></div><div class="stat">Крит. шанс <b>${Math.min(100, b.crit)}%</b></div><div class="stat">Стена <b>${b.hp} HP · броня ${b.guard}</b></div>
    <details><summary>Импорт параметров</summary><a href="#scan">Распознать вещи и учеников →</a>${scanBox()}${btn("scan", "Проверить")}<div id="preview"></div></details>
    </section>
    <section class="sheet"><div class="sub"><h2>Экипировка</h2><a href="#equipment">Стоимость →</a><a href="#gems">Самоцветы →</a></div>
    <p><a href="#sockets">Дополнительные ячейки →</a> Уровень добавляет 1 к атаке. Каждый уровень стены после первого даёт 60 HP. Броня вычитается из удара. Это правила лаборатории.</p>
    ${c.gear
      .map(
        ({ level, gem, rank }, i) =>
          `<details ${openSlots.has(i) ? "open" : ""} data-slot="${i}"><summary>${Sim.slots[i]} · ${level} &nbsp; ${gem ? esc(gemName(gem, rank)) : "＋"}</summary><div class="fields">${num("gear." + i + ".level", "Уровень", 0, 200, level)}${select(
            "gear." + i + ".rank",
            "Редкость",
            Sim.ranks
              .map((v, k) => [k, v])
              .filter(([k]) => GemBook.available(gem, i, k)),
            rank,
          )}</div>${select(
            "gear." + i + ".gem",
            "Камень",
            Sim.gems
              .map((g, k) => [k, gemName(k, rank)])
              .filter(([k]) => GemBook.available(k, i, rank)),
            gem,
          )}</details>`,
      )
      .join("")}
    <small>Значения камней · <a href="https://www.reddit.com/r/Doodle_Magic/comments/1b2plzg/comment/ksp1jvr/">таблица сообщества 29.02.2024</a>. Версия игры неизвестна.</small></section></div>
    <div><section class="sheet"><h2>Ученики</h2><a href="#pupils">Таланты и книги →</a><p>Атакуют отдельно без карт. Множитель урона модели от 18% до 56%.</p>
    ${c.pupils.map(({ skill, level }, i) => `<div class="fields">${select("pupils." + i + ".skill", "Ученик " + (i + 1), [[0, "Нет"], ...skillList().map((t) => [t.source, t.ru])], skill)}${num("pupils." + i + ".level", "Шаг · 0–19", 0, 19, level)}</div>`).join("")}</section>
    <section class="sheet"><h2>Мои билды · ${list.length}/12</h2><p>${c.skills.map((i) => tree(i).ru).join(" · ")}</p>
    <label>Название<input id="buildname" maxlength="40" placeholder="Этап ${c.stage}"></label>
    ${btn("save", "Сохранить", "btn")} ${btn("share", "Ссылка и QR")}<div id="output" role="status"></div>
    ${list.map(({ name }, i) => `<div class="stat"><button data-load="${i}">${esc(name)}</button><button data-del="${i}" aria-label="Удалить ${esc(name)}">×</button></div>`).join("")}
    <details><summary>Сравнить по ссылке</summary><label>Ссылка на билд<input id="friend" maxlength="3100"></label>${btn("friend", "Сравнить")}</details><small>Сохранение на устройстве. В ссылке только числовые параметры и режим.</small></section></div></div>`,
    );
    if (shared)
      $("[data-act=use]").onclick = () => {
        change(shared);
        location.hash = "hero";
      };
    each(
      "[data-option]",
      (el) =>
        (el.onchange = () => {
          if (!el.value || !el.checkValidity()) {
            el.value = el.defaultValue;
            return;
          }
          const [k, i, key] = el.dataset.option.split(".");
          if (i === undefined) change({ [k]: +el.value });
          else
            change({
              [k]: c[k].map((item, j) =>
                j === +i ? { ...item, [key]: +el.value } : item,
              ),
            });
          openSlots = new Set(
            [...main.querySelectorAll("[data-slot][open]")].map(
              (e) => +e.dataset.slot,
            ),
          );
          hero();
        }),
    );
    $("[data-act=save]").onclick = () => {
      if (list.length === 12) {
        $("#output").textContent = "Удалите один из билдов.";
        return;
      }
      if (
        save("builds", [
          { name: $("#buildname").value.trim() || "Этап " + c.stage, c },
          ...list,
        ])
      )
        hero();
      else $("#output").textContent = "Хранилище недоступно.";
    };
    $("[data-act=friend]").onclick = () => {
      const v = $("#friend").value.trim().split("#hero/")[1];
      if (Planner.decode(v)) location.hash = "hero/" + v;
      else $("#output").textContent = "Не удалось прочитать ссылку.";
    };
    $("[data-act=share]").onclick = () => {
      const link =
        "https://konovar68.github.io/doodle-lab-site/#hero/" +
        Planner.encode(c);
      const qr = qrcode(0, "M");
      qr.addData(link);
      qr.make();
      $("#output").innerHTML =
        '<label>Скопируйте ссылку<input readonly></label><div id="qr">' +
        qr.createSvgTag({
          cellSize: 5,
          margin: 20,
          scalable: true,
          title: "Билд Doodle Lab",
        }) +
        "</div><small>QR-код содержит только билд и сценарий. Сканируйте камерой телефона.</small>";
      const field = $("#output input");
      field.value = link;
      field.select();
      navigator.clipboard?.writeText(link).catch(() => {});
    };
    each(
      "[data-load]",
      (el) =>
        (el.onclick = () => {
          change(Sim.config(list[+el.dataset.load].c));
          hero();
        }),
    );
    each(
      "[data-del]",
      (el) =>
        (el.onclick = () => {
          if (
            confirm("Удалить билд?") &&
            save(
              "builds",
              list.filter((_, i) => i !== +el.dataset.del),
            )
          )
            hero();
        }),
    );
    $("[data-act=scan]").onclick = () => {
      const text = $("#scan").value,
        v = {};
      const atk = +text.match(/(?:атака|attack|atk)[\s:+=]*(\d{1,6})/i)?.[1],
        crit = +text.match(
          /(?:крит|crit)(?:\.|ический)?(?: шанс| rate)?[\s:+=]*(\d{1,3})/i,
        )?.[1];
      if (atk > 0 && atk <= 100000) v.attack = atk;
      if (crit >= 0 && crit <= 100) v.crit = crit;
      $("#preview").innerHTML = Object.keys(v).length
        ? `Атака ${v.attack ?? "—"} · Крит ${v.crit ?? "—"} ${btn("accept", "Применить")}`
        : "Не найдены атака или шанс крита.";
      if ($("[data-act=accept]"))
        $("[data-act=accept]").onclick = () => {
          change(v);
          hero();
        };
    };
  }
  let openSlots = new Set();
  function gemName(k, r) {
    const g = GemBook.items[k];
    return g ? g.name + " " + GemBook.value(g, r) : "Пусто";
  }
  function variants() {
    const items = [["Текущий", c]];
    for (const { name, c: v } of builds()) {
      const other = Sim.config(v);
      if (
        other.skills.length <= c.slots &&
        other.skills.every((i) => i <= (c.hm ? 23 : 15)) &&
        other.pupils.every((p) => p.skill <= (c.hm ? 23 : 15))
      )
        items.push([
          name,
          {
            ...other,
            spatial: c.spatial,
            hm: c.hm,
            slots: c.slots,
            stage: c.stage,
            waves: c.waves,
            reduction: c.reduction,
            scale: c.scale,
            stack: c.stack,
            pierce: c.pierce,
            bypass: c.bypass,
            bossControl: c.bossControl,
            limit: c.limit,
            trial: c.trial,
            target: c.target,
          },
        ]);
    }
    const replace = c.skills.at(-1),
      alt = [13, 15, 3, 7, 10, 1, 6].find((i) => !c.skills.includes(i));
    items.push([
      tree(alt).ru + " вместо " + tree(replace).ru,
      { ...c, skills: [...c.skills.slice(0, -1), alt] },
    ]);
    for (const gem of [2, 11]) {
      if (c.gear[0].gem === gem) continue;
      items.push([
        "Посох · " + gemName(gem, c.gear[0].rank),
        { ...c, gear: [{ ...c.gear[0], gem }, ...c.gear.slice(1)] },
      ]);
    }
    const levels = { ...c.levels };
    let coins = 0,
      shards = 0,
      known = true;
    for (const i of c.skills) {
      const n = levels[i] ?? c.level;
      const cost = n < 40 && Planner.magicCost(i > 15, n, n + 1);
      if (!cost) {
        known = false;
        break;
      }
      coins += cost.coins;
      shards += cost.shards;
      levels[i] = n + 1;
    }
    if (known)
      items.push([
        "Все навыки +1 · " +
          formatCost(coins) +
          " монет, " +
          formatCost(shards) +
          " оск.",
        { ...c, levels },
      ]);
    for (const [i, p] of c.pupils.entries())
      if (p.skill && p.level < 19)
        items.push([
          "Ученик " +
            (i + 1) +
            " +1 · " +
            catalog.costs.books[p.level] +
            " книг",
          {
            ...c,
            pupils: c.pupils.map((v, k) =>
              k === i ? { ...v, level: v.level + 1 } : v,
            ),
          },
        ]);
    return items.map(([name, config], id) => ({
      name,
      id,
      config: Sim.config({ ...config, seed: c.seed }),
      wins: 0,
      wall: 0,
      kills: 0,
      time: 0,
      escaped: 0,
      blocked: 0,
      failures: Array(c.waves).fill(0),
    }));
  }
  function analysis() {
    const items = variants();
    shell(
      "analysis",
      `<section class="sheet"><div class="sub"><h2>Сравнение билдов</h2><a href="#lab">Изменить бой →</a></div>
    <p>${c.hm ? "ХМ" : "Обычный"} · этап ${c.stage} · ${c.waves} волн · seed ${c.seed}</p>
    <p>${c.skills.map((i) => tree(i).ru + " · " + (c.levels[i] ?? c.level)).join(" + ")}</p>
    <div class="fields">${select(
      "n",
      "Боёв на вариант",
      [10, 100, 1000, 10000].map((n) => [n, n]),
      100,
    )}${select("pair", "Соперник", [[0, "Все варианты"], ...items.slice(1).map((x) => [x.id, x.name])], 0)}</div>
    <div class="switcher">${btn("compare", "Сравнить", "btn")}${btn("cancel", "Остановить")}</div>
    <progress id="progress" max="1" value="0"></progress> <small id="status" role="status">Режим · ${c.spatial ? "Бой 3.0" : "классический"}. Интервал Уилсона отражает разброс в симуляции. Точность относительно игры неизвестна. Каждая пара получает одинаковые волны. Автовыбор первой карты. Несовместимые билды исключены.</small>
    <div id="ranking"></div></section>
    <section class="sheet"><h2>Совет по трём картам</h2><p>Сравните стартовые улучшения для текущих навыков. Оценка с первой волны, без учёта уже взятых карт. В бою подсказка учитывает историю выбора.</p>
    ${scanBox()}${btn("detect", "Найти карты")}<p id="found" role="status"></p><div id="choices"></div>${btn("suggest", "Оценить", "btn")}<div id="advice"></div></section>`,
    );
    const status = $("#status"),
      start = $("[data-act=compare]"),
      rank = $("#ranking");
    const cancel = $("[data-act=cancel]");
    cancel.hidden = true;
    start.onclick = () => {
      const count = +$("[data-option=n]").value,
        pair = +$("[data-option=pair]").value;
      const rows = variants().filter((x) => !pair || !x.id || x.id === pair),
        total = count * rows.length;
      let j = 0,
        task;
      start.disabled = true;
      cancel.hidden = false;
      rank.innerHTML = "";
      each("select[data-option]", (el) => (el.disabled = true));
      const finish = () => {
        clearTimeout(task);
        start.disabled = false;
        cancel.hidden = true;
        each("select[data-option]", (el) => (el.disabled = false));
      };
      stop = finish;
      cancel.onclick = () => {
        finish();
        status.textContent = "Остановлено";
      };
      function batch() {
        const before = performance.now();
        do {
          const row = rows[j % rows.length],
            seed = 1 + ((c.seed - 1 + Math.floor(j / rows.length)) % 99999999);
          const r = Sim.run({ ...row.config, seed });
          row.wins += +r.won;
          row.kills += r.kills;
          row.time += r.tick / 10;
          row.wall += (100 * r.wall) / r.maxWall;
          row.escaped += r.escaped;
          row.blocked += Object.values(r.stats).reduce(
            (a, v) => a + v.blocked,
            0,
          );
          if (!r.won) row.failures[r.wave - 1]++;
          j++;
        } while (j < total && performance.now() - before < 25);
        $("#progress").value = j / total;
        status.textContent = j + " / " + total + " боёв";
        if (j < total) {
          task = setTimeout(batch, 4);
          return;
        }
        finish();
        const base = rows[0],
          f = base.failures,
          peak = Math.max(...f),
          avg = (x) => (x / count).toFixed(1);
        rows.sort(
          (a, b) =>
            b.wins - a.wins ||
            b.wall - a.wall ||
            b.kills - a.kills ||
            a.time - b.time,
        );
        rank.innerHTML = `<h3>Лидер · ${esc(rows[0].name)}</h3><p>По победам, остатку стены, убийствам и времени. Показаны средние по серии. При равенстве остаётся первый вариант.</p>
        <div class="scroll"><table><tr><th>Билд</th><th>Победы и интервал 95%</th><th>Стена</th><th>Убито</th><th>Время</th></tr>${rows
          .map(
            (x) =>
              `<tr><td>${x.id ? `<button data-apply="${x.id}">${esc(x.name)} →</button>` : "Текущий"}</td><td>${avg(x.wins * 100)}%<small>${Sim.interval(
                x.wins,
                count,
              )
                .map((n) => (100 * n).toFixed(1))
                .join(
                  "–",
                )}%</small></td><td>${avg(x.wall)}%</td><td>${avg(x.kills)}</td><td>${avg(x.time)} с</td></tr>`,
          )
          .join("")}</table></div>
        <p>Текущий билд · ${peak ? "чаще всего стена падает на волне " + (f.indexOf(peak) + 1) + " (" + peak + " раз)." : "без поражений."} В среднем ${avg(base.escaped)} прорыва за бой. Щиты и защита поглотили в среднем ${avg(base.blocked)} урона. ${peak ? (base.blocked > 0 ? "Проверьте сопротивления и смену школы в разделе «Противники»." : "Проверьте заморозку и запас HP стены.") : ""}</p>
        <small>Нажмите на вариант, чтобы перенести его в бой. Оценка ограничена проверенными вариантами и выбранными волнами.</small>`;
        each(
          "[data-apply]",
          (e) =>
            (e.onclick = () => {
              change(items[+e.dataset.apply].config);
              location.hash = "lab";
            }),
        );
      }
      batch();
    };
    const pool = c.limit ? Sim.available(c, []) : [];
    const showCards = (ids) =>
      ($("#choices").innerHTML = [0, 1, 2]
        .map((i) =>
          select(
            "card" + i,
            "Карта " + (i + 1),
            [[-1, "Не выбрана"], ...pool.map((id, k) => [k, Sim.card(id).ru])],
            ids[i] === undefined ? -1 : pool.indexOf(ids[i]),
          ),
        )
        .join(""));
    showCards(pool);
    $("[data-act=detect]").onclick = () => {
      const ids = Sim.matchCards(pool, $("#scan").value);
      showCards(ids);
      $("#found").textContent =
        "Найдено " + ids.length + " из 3. Проверьте выбор вручную.";
    };
    $("[data-act=suggest]").onclick = () => {
      const ids = [
        ...new Set(
          [...main.querySelectorAll("#choices select")]
            .map((e) => pool[+e.value])
            .filter(Boolean),
        ),
      ];
      $("#advice").innerHTML =
        ids.length >= 2
          ? advice(ids, (id) => Sim.run(c, { initial: id }))
          : "Выберите минимум две разные доступные карты. Проверьте лимит ХМ.";
    };
  }
  function advice(ids, test) {
    const results = ids
      .map((id) => ({ id, r: test(id) }))
      .sort(
        (a, b) =>
          b.r.wall - a.r.wall || b.r.kills - a.r.kills || a.r.tick - b.r.tick,
      );
    return (
      "<p>Прогноз до конца боя · дальше выбирается первая карта. Сначала больше HP, затем убийств, затем меньше времени.</p>" +
      results
        .map(
          ({ id, r }, i) =>
            `<div class="stat">${i ? "" : "★ "}${Sim.card(id).ru}<b>${r.wall} HP · ${r.kills} уб. · ${(r.tick / 10).toFixed(1)} с</b></div>`,
        )
        .join("")
    );
  }
  function gems(key) {
    const { rows, items, slots, ranks, pages, value, available } = GemBook;
    const groups = [...new Set(rows.map((g) => g.group))];
    const slotOptions = slots.map((x, i) => [i, x]),
      rankOptions = ranks.map((x, i) => [i, x]);
    const lower = ["Обычный", "Улучшенный", "Редкий", "Эпический"];
    const epic = {
      7: "+16%",
      11: "+16%",
      14: "+12%",
      24: "+40%",
      39: "Огненная сфера",
      42: "+20% в пределах 400",
      50: "9% HP",
      52: "Урон −30%, залп +1",
      85: "Поле на 1 с",
      91: "Есть",
    };
    const lowerData = (id, r) =>
      id === 1 && r >= 5
        ? r === 5
          ? "Атака +30"
          : "Атака +50"
        : id === 52 && r === 5
          ? "Урон −60%, залп +1"
          : r === 6
            ? epic[id]
            : r === 5 && id === 48
              ? "3 HP"
              : null;
    const lowerSource = (r) =>
      r === 5 ? "1o3ncnz/comment/nn74yrz" : "1awd2oc";
    const noteKey = (id) => "gemNote." + id + "." + rank();
    const ranksAll = [...lower.map((v, i) => [i + 3, v]), ...rankOptions];
    const singles = rows.filter((g) => String(g.id) === key);
    const saved = read("gemFavorites", []),
      favorites = new Set(Array.isArray(saved) ? saved : []);
    const query = (field) =>
      main.querySelector('[data-option="' + field + '"]');
    const slot = () => +query("slot").value,
      rank = () => +query("rank").value;
    const normalize = (s) => s.toLowerCase().replaceAll("ё", "е").trim();
    const indexed = rows.map((g) =>
      normalize(
        [
          g.name,
          g.detail,
          g.group,
          g.skill ? tree(g.skill).ru + " " + tree(g.skill).en : "",
          g.key || "",
        ].join(" "),
      ),
    );
    main.innerHTML = `<section class="studio jewel">
      <div class="jewelHead"><div><h1>Самоцветы</h1><p>${rows.length} свойств · ${items.length - 1} в симуляторе</p></div><a href="#hero">Мой герой →</a></div>
      <section class="sheet jewelTools">
      <div class="jewelSearch">${icon("search", 21)}<input type="search" aria-label="Поиск самоцветов" placeholder="Название, навык или №" id="gemQuery" value="${singles.length ? "№" + singles[0].id : ""}"></div>
      <div class="fields">${select("slot", "Предмет", [[-1, "Все"], ...slotOptions], -1)}${select("rank", "Редкость", ranksAll, 0)}${select("group", "Раздел", [[-1, "Все"], ...groups.map((x, i) => [i, x])], -1)}${select(
        "bySpell",
        "Навык",
        [
          [-1, "Все"],
          ...Sim.trees
            .slice(0, 15)
            .filter((t) => rows.some((g) => g.skill === t.source))
            .map((t) => [t.source, t.ru]),
        ],
        -1,
      )}</div>
      <div class="jewelBtns"><button data-toggle="usable" aria-pressed="false">Для боя</button><button data-toggle="favorite" aria-pressed="false">${icon("bookmark", 16)} Избранное</button>${btn("resetGems", "Сбросить")}</div>
      <small>Для четырёх младших редкостей известны только отдельные наблюдения. При выборе такой редкости можно записать свой эффект. Записи хранятся на устройстве и не участвуют в расчёте.</small><small>Выберите предмет, чтобы примерить камень. Прочерк означает, что в таблице нет значения.</small>
      <details><summary>Источники и правила расчёта</summary>
      <p>Таблицы игроков от 29.02.2024 · <a href="${pages[0]}">№ 1–66 ↗</a> и <a href="${pages[1]}">№ 67–99 ↗</a>. Версия игры неизвестна. Номера относятся к строкам таблиц.</p>
      <p><a href="#sockets">Дополнительные ячейки →</a> Одинаковые бонусы суммируются. Для разных усилений урона доступен выбор в разделе <a href="#calibrate">«Сверка»</a>. Например, при +20% и +30% удар в 100 единиц даст 150 или 156. Шансы контроля проверяются на каждом попадании с уроном. Эти правила экспериментальные.</p></details></section>
      <section id="tryGem" class="sheet" hidden></section>
      <div class="jewelLine"><b id="foundGems" role="status"></b><a href="#hero">К экипировке →</a></div>
      <div id="gemlist"></div></section>`;
    const list = $("#gemlist"),
      preview = $("#tryGem");
    const pressed = (key) =>
      $("[data-toggle=" + key + "]").getAttribute("aria-pressed") === "true";
    function cardHtml(g) {
      const k = items.indexOf(g),
        usable = k > 0 && g.values[rank()] != null;
      return `<article class="sheet gemCard" data-row="${g.id}"><div class="gemTop"><span class="gemArt tone${groups.indexOf(g.group)}">${g.skill ? drawing(g.skill) : icon(g.group === "Стена" ? "enemies" : g.group === "Стартовые" ? "atlas" : "gems", 28)}</span>
      <div><small>№ ${g.id} · ${g.skill ? `<a href="#skill/${g.skill}">${tree(g.skill).ru}</a>` : g.group}</small><h2><a href="#gems/${g.id}">${g.name}</a></h2></div>
      <button data-star="${g.id}" aria-pressed="${favorites.has(g.id)}" aria-label="В избранное · ${g.name}">${icon("bookmark", 20)}</button></div>
      <p>${g.detail}</p><small class="gemSlots">${g.parts ? g.parts.map((i) => slots[i]).join(" · ") : "Все предметы"}</small>
      ${rank() >= 3 ? `<div class="kit"><b>${lower[rank() - 3]} · ${lowerData(g.id, rank()) || "Нет данных"}</b> ${lowerData(g.id, rank()) ? `<a href="https://www.reddit.com/r/Doodle_Magic/comments/${g.id === 1 ? "1b0tdiu/comment/ksa9q5i" : g.id === 52 && rank() === 5 ? "18usy19/comment/kfulb3y" : lowerSource(rank())}/">Игрок · ${g.id === 1 ? "26.02.2024" : g.id === 52 && rank() === 5 ? "01.01.2024" : rank() === 5 ? "05.11.2025" : "21.02.2024"}</a>` : ""}<label>Моя подсказка<input maxlength="120" data-personal="${g.id}" value="${esc(read(noteKey(g.id), ""))}"></label></div>` : ""}
      <div class="rarities">${ranks.map((name, i) => `<div class="r${i} ${rank() === i ? "focusRank" : ""}"><span>${name}</span><b>${value(g, i)}</b></div>`).join("")}</div>
      <div class="jewelBtns"><a href="${g.source}" title="Открыть источник">${usable ? "В модели" : k > 0 ? "Нет значения" : "Справочно"} ↗</a>
      ${slot() >= 0 && usable ? btn("try" + k, "Примерить") + btn("equip" + k, "Надеть", "btn") : ""}</div></article>`;
    }
    function render() {
      const term = normalize($("#gemQuery").value),
        id = term.match(/^№?\s*(\d+)$/)?.[1];
      const group = groups[+query("group").value],
        skill = +query("bySpell").value;
      const found = rows.filter(
        (g, i) =>
          (id ? g.id === +id : indexed[i].includes(term)) &&
          (!group || g.group === group) &&
          (skill < 0 || skill === g.skill) &&
          (!pressed("favorite") || favorites.has(g.id)) &&
          (slot() < 0 || !g.parts || g.parts.includes(slot())) &&
          (!pressed("usable") || (g.key && g.values[rank()] != null)),
      );
      $("#foundGems").textContent = "Найдено · " + found.length;
      list.innerHTML =
        found.map(cardHtml).join("") ||
        '<p class="sheet">Совпадений нет. Измените фильтры или сбросьте поиск.</p>';
    }
    list.addEventListener("input", (e) => {
      if (e.target.dataset.personal)
        save(noteKey(e.target.dataset.personal), e.target.value.slice(0, 120));
    });
    function equip(k, r) {
      if (slot() < 0 || !available(k, slot(), r)) return;
      change({
        gear: c.gear.map((item, i) =>
          i === slot() ? { ...item, gem: k, rank: r } : item,
        ),
      });
      openSlots = new Set([slot()]);
      location.hash = "hero";
    }
    function closeTest() {
      dispose();
      preview.hidden = true;
      preview.innerHTML = "";
    }
    function tryGem(k, r) {
      closeTest();
      const s = slot(),
        item = c.gear[s];
      const candidates = [
        { gem: item.gem, rank: item.rank },
        { gem: k, rank: r },
      ];
      preview.hidden = false;
      preview.innerHTML = `<div class="sub"><h2>Примерка · ${slots[s]}</h2>${btn("hideTry", "Закрыть")}</div>
      <small>А — текущий камень, Б — выбранная замена. Можно изменить оба варианта.</small>
      ${candidates
        .map(
          ({ gem, rank }, i) =>
            `<div class="fields">${select(
              "k" + i,
              (i ? "Б" : "А") + " · Свойство",
              items
                .map((g, j) => [j, g ? g.name : "Пусто"])
                .filter(([j]) => available(j, s, rank)),
              gem,
            )}${select("r" + i, "Редкость", rankOptions, rank)}</div>`,
        )
        .join("")}
      <p>Этап ${c.stage} · ${c.hm ? "ХМ" : "обычный"} · ${c.waves} волн · ${c.skills.map((i) => tree(i).ru).join(" + ")}</p>
      <div class="jewelBtns">${btn("startTry", "Сравнить · 50 боёв", "btn")}${btn("applyTry", "Надеть Б")}</div>
      <div id="pairResult" role="status"></div><small>Одинаковые 50 сценариев для каждого варианта. Автовыбор первой карты. Расчёт относится только к модели.</small>`;
      const result = $("#pairResult"),
        start = $("[data-act=startTry]");
      const settings = (i) => ({
        gem: +query("k" + i).value,
        rank: +query("r" + i).value,
      });
      $("[data-act=hideTry]").onclick = closeTest;
      $("[data-act=applyTry]").onclick = () =>
        equip(settings(1).gem, settings(1).rank);
      for (const i of [0, 1]) {
        query("r" + i).onchange = () => {
          const { gem, rank } = settings(i),
            valid = available(gem, s, rank);
          query("k" + i).innerHTML = items
            .map((g, j) =>
              available(j, s, rank)
                ? `<option value="${j}">${g ? g.name : "Пусто"}</option>`
                : "",
            )
            .join("");
          query("k" + i).value = valid ? gem : 0;
          result.textContent = valid
            ? ""
            : "Для этой редкости нет значения. Выберите другой камень.";
        };
        query("k" + i).onchange = () => (result.textContent = "");
      }
      start.onclick = () => {
        const configs = [0, 1].map((i) => ({
          ...c,
          gear: c.gear.map((v, j) => (j === s ? { ...v, ...settings(i) } : v)),
        }));
        const totals = configs.map(() => [0, 0, 0, 0, 0]);
        let n = 0,
          task;
        function lock(v) {
          start.disabled = v;
          each("#tryGem select", (el) => (el.disabled = v));
        }
        lock(true);
        stop = () => {
          clearTimeout(task);
          lock(false);
        };
        function batch() {
          const before = performance.now();
          do {
            const seed = 1 + ((c.seed - 1 + n) % 99999999);
            configs.forEach((v, i) => {
              const r = Sim.run({ ...v, seed });
              [Number(r.won), r.wall, r.kills, r.escaped, r.tick / 10].forEach(
                (value, k) => (totals[i][k] += value),
              );
            });
            n++;
          } while (n < 50 && performance.now() - before < 20);
          result.textContent = n + " / 50 пар";
          if (n < 50) {
            task = setTimeout(batch, 4);
            return;
          }
          lock(false);
          const format = (x, i) => (i ? (x / 50).toFixed(1) : String(x));
          result.innerHTML = `<div class="scroll"><table><thead><tr><th>За серию</th><th>А</th><th>Б</th><th>Б − А</th></tr></thead><tbody>${[
            "Победы",
            "Среднее HP стены",
            "Убийства",
            "Прорывы",
            "Время, с",
          ]
            .map((label, i) => {
              const a = totals[0][i],
                b = totals[1][i],
                d = +(Number(format(b, i)) - Number(format(a, i))).toFixed(1);
              return `<tr><td>${label}</td><td>${format(a, i)}</td><td>${format(b, i)}</td><td>${d > 0 ? "+" : ""}${d}</td></tr>`;
            })
            .join(
              "",
            )}</tbody></table></div><p>${totals[0].every((v, i) => v === totals[1][i]) ? "Показатели совпали. Проверьте, есть ли нужный навык и выполняются ли условия эффекта." : "Победы указаны из 50, остальные показатели усреднены."}</p>`;
        }
        batch();
      };
      preview.scrollIntoView({ block: "start" });
    }
    list.onclick = (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.star) {
        const id = +button.dataset.star;
        favorites.has(id) ? favorites.delete(id) : favorites.add(id);
        save("gemFavorites", [...favorites]);
        button.setAttribute("aria-pressed", favorites.has(id));
        if (pressed("favorite")) render();
        return;
      }
      const a = button.dataset.act;
      if (a?.startsWith("equip")) equip(+a.slice(5), rank());
      if (a?.startsWith("try")) tryGem(+a.slice(3), rank());
    };
    each(
      ".jewelTools select",
      (el) =>
        (el.onchange = () => {
          closeTest();
          render();
        }),
    );
    each(
      "[data-toggle]",
      (el) =>
        (el.onclick = () => {
          el.setAttribute("aria-pressed", !pressed(el.dataset.toggle));
          render();
        }),
    );
    $("#gemQuery").oninput = render;
    $("[data-act=resetGems]").onclick = () => {
      if (key) location.hash = "gems";
      else gems();
    };
    render();
  }
  function enemies() {
    const schoolNames = {
      wind: "ветер",
      rock: "камень",
      arc: "магия",
      ice: "лёд",
      fire: "огонь",
      bolt: "молния",
    };
    const el = document.createElement("section");
    el.className = "studio";
    el.innerHTML = `<section class="sheet"><h2>Проверка урона</h2><div class="fields">${select(
      "skill",
      "Навык",
      skillList().map((t) => [t.source, t.ru]),
      c.skills[0],
    )}${num("power", "Урон до защиты", 1, 100000, 100)}</div><p>Один удар после снятия щитов. Учтены пробитие (${c.pierce} п. п.), сопротивление и текущий срез ХМ (${c.reduction}%). Без крита и самоцветов.</p><div id="versus"></div></section>`;
    main.insertBefore(el, main.querySelector(".grid"));
    function update() {
      const i = +$("[data-option=skill]").value,
        hit = $("[data-option=power]");
      if (!hit.value || !hit.checkValidity()) {
        $("#versus").textContent = "Укажите урон от 1 до 100 000.";
        return;
      }
      $("#versus").innerHTML = catalog.enemies
        .map((m, k) => {
          const resist = Sim.resistance(m, i),
            total = Sim.mitigate(
              +hit.value,
              c.reduction,
              Sim.defense(resist, c.pierce, false),
            );
          return `<div class="stat"><div>${Sim.names[k]} · ${schoolNames[Sim.schools[i]]}<small>${m.shields ? "Щит поглотит ударов · " + m.shields : "Без щита"}</small></div><b>${total}</b>${k === 5 ? "Босс" : btn("target" + k, "В бой")}</div>`;
        })
        .join("");
      each(
        "[data-act^=target]",
        (e) =>
          (e.onclick = () => {
            change({
              trial: 0,
              target: +e.dataset.act.slice(6),
              skills: [i, ...c.skills],
            });
            location.hash = "lab";
          }),
      );
    }
    each("[data-option]", (e) => (e.oninput = update));
    update();
  }
  // 2024-01-06. Two sequential costs per row, last cell is the total, not level 34.
  const stones = Planner.stones;
  const unlocks = [
    "Бревно у стены",
    "Снижение урона по стене",
    "Стена огня",
    "Огненное бревно",
    "Ответный урон",
    "Копьё маны",
    "Ряд гранат",
    "Отражение снаряда",
    "Мины",
    "Отмена попадания",
    "Зубчатая ловушка",
    "Паралич",
    "Разряд ловушки",
    "Лазерная стена",
    "Телепортация врага",
    "Лазерный обстрел",
    "Оглушение обстрелом",
  ];
  function growth() {
    shell(
      "growth",
      `<div class="labgrid"><section class="sheet"><h2>Стена · рунные камни</h2>
    <p>Стоимость достижения уровня. На нечётных уровнях открываются умения, доступность зависит от материала стены.</p>
    <div class="fields">${num("from", "Уже есть", 0, 33, 0)}${num("to", "Цель", 0, 33, 33)}</div>
    <div id="stones"></div>
    <a href="#walls">Способности и расчёт стены</a><details><summary>Материалы и ядра</summary><p>Земля · этап 20. Камень · ур. 10 и 20 000 монет. Сталь · ур. 20 и 50 000. Магия · ур. 30 и 120 000. Для одного умения уровни 2, 3 и 4 стоят 25, 100 и 500 ядер. Всего 625.</p></details>
    <small><a href="https://www.reddit.com/r/Doodle_Magic/comments/1904we1/comment/kgm3jrk/">Таблица сообщества от 06.01.2024 ↗</a> · версия игры неизвестна. Расчёт ресурсов не меняет параметры боя.</small>
    </section>
    <section class="sheet"><h2>Путь ученика</h2><p>Выберите целевой уровень. Под ним показана стоимость шага в книгах.</p>
    <div class="path">${catalog.costs.books.map((n, i) => `<button data-lvl="${i + 1}">Ур. ${i + 1}<small>+${n}</small></button>`).join("")}</div>
    <p id="books"></p><small>Источник · таблица игрока, уровень означает достигнутую ступень. Данных о разных ветках учеников пока нет.</small>
    <a href="#upgrade">Все расчёты прокачки →</a></section></div>`,
    );
    function update() {
      const a = $("[data-option=from]"),
        b = $("[data-option=to]");
      $("#stones").innerHTML =
        !a.value ||
        !b.value ||
        !a.checkValidity() ||
        !b.checkValidity() ||
        +b.value < +a.value
          ? "Укажите диапазон от 0 до 33."
          : `<h3>${formatCost(stones.slice(+a.value, +b.value).reduce((x, y) => x + y, 0))} рунных камней</h3>${stones.map((n, i) => (i >= +a.value && i < +b.value ? `<div class="stat">Ур. ${i + 1} · ${i % 2 ? "Укрепление" : unlocks[i / 2]}<b>${n}</b></div>` : "")).join("")}`;
    }
    each("[data-option]", (e) => (e.oninput = update));
    update();
    each(
      "[data-lvl]",
      (e) =>
        (e.onclick = () => {
          const n = +e.dataset.lvl;
          each("[data-lvl]", (v) =>
            v.setAttribute("aria-pressed", +v.dataset.lvl <= n),
          );
          $("#books").textContent =
            "До уровня " +
            n +
            " с нуля · " +
            formatCost(costBetween("books", 0, n)) +
            " книг";
        }),
    );
    $('[data-lvl="19"]').click();
  }
  function showReference() {
    const sample = Sim.samples[$("#reference").selectedIndex];
    const { scenario, result, observed, predicted } = Sim.benchmark(c, sample);
    const time = (seconds) =>
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    const percent = (x) =>
      x === null ? "—" : (x * 100).toFixed(1).replace(".", ",") + "%";
    const delta = result.tick / 10 - sample.seconds;
    $("#reference-result").innerHTML =
      `<p><b>Запись · победа за ${time(sample.seconds)}</b> · 20 волн<br>
    Модель · ${result.won ? `победа за ${result.tick / 10} с (${delta > 0 ? "+" : ""}${delta.toFixed(1)} с)` : `стена пала на волне ${result.wave} за ${result.tick / 10} с`}</p>
    <h3>Доля в уроне мага</h3>
    ${sample.skills.map((i, k) => `<p><a href="#skill/${i}">${tree(i).ru}</a><br>Запись ${percent(observed[k])} · модель ${percent(predicted[k])}<br><small>На экране · ${(sample.damage[k] * 1000).toLocaleString("ru-RU")} урона</small></p>`).join("")}
    <p>Доли рассчитаны без учеников, до конца каждого боя. Значения на экране округлены. Навыки определены по значкам.${sample.stage === 19 ? " Ледоруб учтён в ветке Сосульки. В записи есть сопротивления ветру, замедлению и отбрасыванию. Их точные величины неизвестны." : ""}</p>
    <p><a href="https://www.reddit.com/r/Doodle_Magic/comments/${sample.post}/">Публикация ${sample.date}</a> · <a href="https://v.redd.it/${sample.video}/DASH_720.mp4#t=${sample.at}">Итоговый кадр ${time(sample.at)}</a></p>
    <small>Версия игры, снаряжение и весь порядок карт неизвестны. Модель использует вашего героя, учебные волны, срез ${scenario.reduction}% и лимит ${scenario.limit} карт. Примеры не участвуют в подборе урона.</small><p>${btn("sample", "Загрузить сценарий в бой")}</p>`;
    $("[data-act=sample]").onclick = () => {
      change(scenario);
      location.hash = "lab";
    };
  }
  function calibrate() {
    let rows = [];
    try {
      rows = Sim.records(read("records", []));
    } catch {}
    const demo = Sim.run(c),
      loss = (v) => (v * 100).toFixed(1) + "%";
    shell(
      "calibrate",
      `<div class="labgrid"><div><section class="sheet"><div class="sub"><h2>Параметры модели</h2><a href="#validation">Сверить серию боёв</a><a href="#lab">К бою →</a></div>
    <div class="fields">${num("scale", "Урон · 50–200%", 50, 200)}${select(
      "stack",
      "Бонусы камней",
      [
        [0, "Сложение"],
        [1, "Умножение"],
      ],
    )}
    ${num("pierce", "Пробитие, п. п.", 0, 100)}${num("bypass", "Обход иммунитета, %", 0, 100)}${num("bossControl", "Контроль босса, %", 0, 100)}</div>
    ${btn("model", "Применить", "btn")} ${btn("resetModel", "По умолчанию")}
    <details><summary>Как считается урон</summary><p>Базовый удар с уровнем и бонусами карт умножается на долю атаки, коэффициент урона, усиления от камней, крит и уязвимость. Два разных бонуса +20% и +30% дают ×1,50 или ×1,56. Копии одного свойства сначала суммируются.</p>
    <p>Пробитие уменьшает положительное сопротивление до нуля. Обход иммунитета влияет только на контроль. У босса длительность умножается на указанный процент, ноль отключает контроль. Срез ХМ и сопротивление перемножаются. Итог округляется до ближайшего целого. Щит поглощает попадание целиком.</p></details></section>
    <section class="sheet"><h2>Сверить бой</h2><p>Сначала настройте <a href="#lab">этап</a> и <a href="#hero">героя</a> по записи. Сейчас этап ${c.stage} · ${c.waves} волн · seed ${c.seed}. Первая карта выбирается автоматически.</p>
    <div class="stat">Прогноз<b>${Math.round((100 * demo.wall) / demo.maxWall)}% стены · ${demo.kills} уб. · ${demo.tick / 10} с</b></div>
    <details id="scanReport"><summary>Распознать итог боя</summary>
    <p>Одна строка на показатель. Например, «Стена 75%», «Убито 108», «Время 02:45». Повторы с разными значениями будут пропущены.</p>
    ${scanBox()}<button id="analyzeReport">Заполнить пустые поля</button><p id="scanNote" role="status"></p></details>
    <form id="record">
    <label>Ссылка или уникальный код боя<input name="source" required maxlength="180"></label>
    <div class="fields"><label>Версия игры<input name="version" required maxlength="40"></label><label>Дата боя<input type="date" name="date" required></label>
    <label>Осталось стены, %<input type="number" step="0.1" min="0" max="100" name="wall" required></label>
    <label>Убито<input type="number" min="0" max="100000" name="kills" required></label>
    <label>Время, с<input type="number" step="0.1" min="0.1" max="36000" name="seconds" required></label></div>
    <button class="btn">Добавить запись</button></form>
    <small>Данные хранятся на устройстве. Включайте только сопоставимые бои одной версии. Различия в волнах и выборе карт влияют на вывод.</small>
    </section></div>
    <div><section class="sheet"><h2>Бои из прохождений</h2>
    <label>Этап и навыки<select id="reference">${Sim.samples.map((v) => `<option value="${v.stage}">ХМ ${v.stage} · ${tree(v.skills[0]).ru} и ещё ${v.skills.length - 1}</option>`).join("")}</select></label>
    <div id="reference-result" aria-live="polite"></div></section>
    <section class="sheet"><h2>Журнал · ${rows.length}/30</h2><a href="#community">Поделиться прохождением →</a>
    <p>Для подбора коэффициента нужны минимум два боя и ещё один для проверки. Последняя добавленная запись остаётся контрольной.</p>
    ${btn("fit", "Подобрать урон", "btn")}<div id="validation" role="status"></div>
    <small>Ошибка — среднее из абсолютной разницы долей HP и относительных ошибок по времени и убийствам. Для нуля убийств делитель равен 1. Меньше — лучше. Подбор от 60 до 140% с шагом 10 и уточнением вокруг лучшего значения с шагом 1.</small>
    <details><summary>Перенос журнала</summary><label>JSON с параметрами боёв<textarea id="records" rows="4" maxlength="120000"></textarea></label>${btn("copy", "Экспорт")} ${btn("import", "Добавить из JSON")}</details>
    <div id="message" role="alert"></div>
    ${rows
      .slice()
      .reverse()
      .map((v, index) => {
        const r = Sim.observation(v);
        return `<details><summary>${esc(v.source)} · ${loss(r.loss)}</summary><small>${esc(v.version)} · ${esc(v.date)} · этап ${v.c.stage} · урон ${v.c.scale}%</small>
      <p>Запись · ${v.wall}% стены · ${v.kills} уб. · ${v.seconds} с</p><p>Модель · ${r.wall.toFixed(1)}% стены · ${r.kills} уб. · ${r.seconds} с</p>
      <p>Отклонение модели · ${(r.wall - v.wall).toFixed(1)} п. п. стены · ${r.kills - v.kills} убито · ${(r.seconds - v.seconds).toFixed(1)} с</p>
      ${btn("restore" + index, "Повторить")} ${btn("forget" + index, "Удалить")}</details>`;
      })
      .join("")}
    </section></div></div>`,
    );
    $("#reference").onchange = showReference;
    showReference();
    function persist(next) {
      try {
        if (!save("records", Sim.records(next)))
          throw Error("Хранилище недоступно");
        calibrate();
      } catch (e) {
        $("#message").textContent = e.message;
        $("#message").scrollIntoView();
      }
    }
    $("#analyzeReport").onclick = () => {
      let count = 0;
      for (const [k, v] of Object.entries(Journey.results($("#scan").value))) {
        const f = $("#record").elements.namedItem(k);
        if (!f.value) {
          f.value = v;
          count++;
        }
      }
      $("#scanNote").textContent =
        `Заполнено полей · ${count}. Сверьте значения с игрой, укажите версию, дату и источник.`;
    };
    $("#record").onsubmit = (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(e.target));
      for (const k of ["kills", "seconds", "wall"]) v[k] = Number(v[k]);
      persist([...rows, { ...v, c }]);
    };
    $("[data-act=model]").onclick = () => {
      const inputs = [...main.querySelectorAll("[data-option]")];
      if (inputs.some((el) => !el.value || !el.reportValidity())) return;
      change(
        Object.fromEntries(inputs.map((el) => [el.dataset.option, +el.value])),
      );
      calibrate();
    };
    $("[data-act=resetModel]").onclick = () => {
      change({ scale: 100, pierce: 0, bypass: 0, bossControl: 45, stack: 0 });
      calibrate();
    };
    $("[data-act=fit]").onclick = () => {
      const box = $("#validation");
      try {
        const f = Sim.fit(rows);
        const sameModel = c.spatial === f.spatial;
        box.innerHTML = `<h3>Урон · ${f.scale}%</h3><p>Подбор · ${loss(f.base)} → ${loss(f.error)}</p><p>Проверка · ${esc(f.source)} · ${loss(f.before)} → ${loss(f.after)}</p>${!sameModel ? `Для применения переключите режим боя на «${f.spatial ? "Бой 3.0" : "Классический"}».` : f.after < f.before ? btn("applyScale", "Применить к текущему бою") : "На контрольном бое улучшения нет."}`;
        box.insertAdjacentHTML(
          "beforeend",
          `<div class="scroll"><table><thead><tr><th>Показатель</th><th>Запись</th><th>До</th><th>После</th></tr></thead><tbody>${[
            ["wall", "Стена, %"],
            ["kills", "Убито"],
            ["seconds", "Время, с"],
          ]
            .map(
              ([key, title]) =>
                `<tr><td>${title}</td>${[f.expected, f.baseline, f.predicted].map((row) => `<td>${+row[key].toFixed(1)}</td>`).join("")}</tr>`,
            )
            .join("")}</tbody></table></div>`,
        );
        if (sameModel && f.after < f.before)
          $("[data-act=applyScale]").onclick = () => {
            change({ scale: f.scale });
            calibrate();
          };
      } catch (e) {
        box.textContent = e.message;
      }
    };
    $("[data-act=copy]").onclick = () => {
      const el = $("#records");
      el.value = JSON.stringify(rows);
      el.select();
      navigator.clipboard?.writeText(el.value).catch(() => {});
    };
    $("[data-act=import]").onclick = () => {
      try {
        persist([...rows, ...Sim.records(JSON.parse($("#records").value))]);
      } catch (e) {
        $("#message").textContent = e.message;
      }
    };
    each(
      "[data-act^=forget]",
      (e) =>
        (e.onclick = () => {
          if (confirm("Удалить запись?"))
            persist(
              rows.filter(
                (_, k) =>
                  k !== rows.length - 1 - Number(e.dataset.act.slice(6)),
              ),
            );
        }),
    );
    each(
      "[data-act^=restore]",
      (e) =>
        (e.onclick = () => {
          change(rows[rows.length - 1 - Number(e.dataset.act.slice(7))].c);
          manual = false;
          location.hash = "lab";
        }),
    );
  }
  function timeline(r, seek) {
    const series = [];
    for (let i = 0; i < r.frames.length; i += 10) {
      const f = r.frames[Math.min(i + 9, r.frames.length - 1)],
        prev = r.frames[i - 1];
      series.push({
        dps: ((f.damage - (prev?.damage || 0)) * 10) / (f.tick - i),
        ratio:
          (f.controlledTicks - (prev?.controlledTicks || 0)) /
          Math.max(1, f.activeTicks - (prev?.activeTicks || 0)),
      });
    }
    const peak = Math.max(1, ...series.map((v) => v.dps));
    const steps = (key) =>
      series
        .map(
          (v, j) =>
            `${(j * 600) / series.length},${108 - (100 * v[key]) / (key === "dps" ? peak : 1)} ${((j + 1) * 600) / series.length},${108 - (100 * v[key]) / (key === "dps" ? peak : 1)}`,
        )
        .join(" ");
    $("#trend").innerHTML =
      `<div class="hud"><b id="perSec"></b><span id="held"></span></div>
    <svg viewBox="0 0 600 116" aria-label="Урон в секунду и доля контроля по секундам" id="curve"><path stroke="#b1b8dc45" d="M0 8H600M0 58H600M0 108H600"/><polyline fill="none" stroke="#ad95ff" stroke-width="4" points="${steps("dps")}"/><polyline fill="none" stroke="#67efca" stroke-width="3" points="${steps("ratio")}"/><path id="cursor" stroke="white" stroke-width="2" d="M0 0V116"/></svg>
    <small>Пик DPS · ${Math.round(peak)}. Контроль · доля времени живых целей под остановкой или замедлением. Нажмите на график для перехода.</small>
    <div class="tokens">${r.history.map((h, j) => `<button data-seek="${r.history[j - 1]?.tick || 0}">Волна ${h.wave}</button>`).join("")}</div>`;
    $("#curve").onclick = (e) => {
      const box = e.currentTarget.getBoundingClientRect();
      seek(
        Math.floor(((e.clientX - box.left) / box.width) * 10 * series.length),
      );
    };
    each("[data-seek]", (b) => (b.onclick = () => seek(+b.dataset.seek)));
    return (pos) => {
      const d = series[Math.floor(pos / 10)];
      $("#perSec").textContent = "DPS " + Math.round(d.dps);
      $("#held").textContent = "Контроль " + Math.round(100 * d.ratio) + "%";
      $("#cursor").setAttribute(
        "transform",
        "translate(" + (600 * pos) / (series.length * 10) + " 0)",
      );
    };
  }
  function breakdown(r) {
    if (r.offers.length) return "";
    const waves = r.history.map((v, j) => {
      const a = r.history[j - 1] || { escaped: 0, wallLoss: 0, tick: 0 };
      return {
        ...v,
        loss: v.wallLoss - a.wallLoss,
        leaks: v.escaped - a.escaped,
        start: a.tick,
      };
    });
    const peak = waves.sort((a, b) => b.loss - a.loss || b.leaks - a.leaks)[0];
    return `<section class="sheet"><h3>${r.won ? "Самая опасная волна" : r.timeout ? "Истекло время волны" : "Почему пала стена"}</h3>
   <p>${r.timeout ? "За 150 секунд на поле остались живые цели." : ""} Волна ${peak.wave} · прорывов ${peak.leaks} · потеряно ${peak.loss} HP до восстановления.</p>
   <p>Замедление и остановка · ${Math.round((100 * r.controlledTicks) / Math.max(1, r.activeTicks))}% времени целей. Промахи · ${r.events.misses}. Уклонения · ${r.events.dodges}. Отказы контроля · ${r.events.denied}.</p>
   ${r.events.immune ? `<p>Иммунитет заблокировал ${r.events.immune} попаданий. <a href="#bestiary">Проверить уязвимости</a></p>` : ""}
   <button id="reviewWave" data-start="${peak.start}">К началу волны ${peak.wave}</button></section>`;
  }
  function battle() {
    shell(
      "lab",
      `<div class="labgrid"><div><section class="arena">
 <label class="inline"><input id="spatial" type="checkbox" ${c.spatial ? "checked" : ""}> Бой 3.0 · траектории и столкновения</label>
 <div class="hud"><b id="wave"></b><b id="hp"></b><span id="clock"></span></div>
 <canvas width="1240" height="820" aria-label="Бой на стене"></canvas>
 <div class="hud"><span id="score"></span><span>Учебная модель</span></div>
 <input id="timeline" aria-label="Шаг боя" type="range" min="0" value="0">
 <div class="transport">${btn("play", "Старт", "btn")}${btn("redo", "Сначала")}${[1, 2, 5, 10].map((v) => btn("x" + v, "×" + v)).join("")}</div>
 <label class="inline"><input type="checkbox" id="manual" ${manual ? "checked" : ""}> Выбирать улучшения между волнами</label>
 <div id="trend"></div></section><details class="sheet"><summary>Как устроен бой 3.0</summary>
 <p>Голубая льдинка означает заморозку, искры — оглушение, жёлтый разряд — паралич. Зелёная стрелка показывает отбрасывание, огонёк — горение. Оглушение и паралич используют общую механику остановки.</p><p>Полетевший снаряд пересекает поле за несколько шагов и может промахнуться. Пробивание учитывает разные цели на линии полёта. Цепь переходит к ближайшей цели в пределах дальности. Взрыв поражает противников внутри круга. Пересечение двух взрывов даёт два попадания.</p>
 <p>Для Огненной сферы с уровня 21 и Обжигающего импульса включено горение на 2 секунды. В модели каждые полсекунды наносится 10% прошедшего урона. Повторный удар обновляет время действия. Коэффициенты, размеры и скорости экспериментальные. <a href="#skill/15/13">Книга огня</a> · <a href="#skill/16/7">Импульс</a></p>
 <p>Снятие флажка возвращает прежнюю модель. Для сверки записей используйте один режим.</p></details><div id="picks"></div><div id="result"></div></div>${settings()}</div>`,
    );
    bindSettings(battle);
    $("#spatial").onchange = (e) => {
      change({ spatial: e.target.checked });
      battle();
    };
    let timer = 0,
      r = Sim.run(c, { capture: true, manual }),
      pos = 0;
    const play = $("[data-act=play]"),
      slider = $("#timeline"),
      canvas = $(".arena canvas");
    function pause() {
      clearInterval(timer);
      timer = 0;
      play.textContent = pos === r.frames.length - 1 ? "Повтор" : "Старт";
    }
    stop = pause;
    const seek = (i) => {
      pause();
      pos = Math.min(r.frames.length - 1, Math.max(0, i));
      show();
    };
    let plot = timeline(r, seek);
    function show() {
      const f = r.frames[pos];
      slider.max = r.frames.length - 1;
      slider.value = pos;
      $("#wave").textContent = "Волна " + f.wave + " / " + c.waves;
      $("#hp").textContent = f.wall + " / " + f.maxWall + " HP";
      $("#clock").textContent = (f.tick / 10).toFixed(1) + " с";
      $("#score").textContent = f.kills + " убито · " + f.damage + " урона";
      paint(canvas, r, pos);
      plot(pos);
      const end = pos === r.frames.length - 1;
      $("#result").hidden = $("#picks").hidden = !end;
      if (!end) return;
      pause();
      $("#result").innerHTML =
        (manual && r.chosen.length
          ? '<button id="undoPick">Изменить последнюю карту</button>'
          : "") +
        (c.arena
          ? `<p>Дальние удары · ${r.events.ranged} / призывы · ${r.events.summons}</p>`
          : "") +
        (c.arena?.mode === 3 && c.arena.floor < 999 && r.won
          ? `<button id="repeatWave">Раунд ${c.arena.floor + 1}</button>`
          : "") +
        breakdown(r) +
        report(r);
      if ($("#repeatWave"))
        $("#repeatWave").onclick = () => {
          change({
            arena: { ...c.arena, floor: c.arena.floor + 1 },
            seed: (c.seed % 99999999) + 1,
          });
          battle();
        };
      if ($("#undoPick"))
        $("#undoPick").onclick = () => {
          r = Sim.run(c, {
            capture: true,
            manual: true,
            choices: r.chosen.slice(0, -1),
          });
          plot = timeline(r, seek);
          seek(r.frames.length - 1);
        };
      if (!r.offers.length) {
        Ultimate.review = { code: Planner.encode(c), chosen: r.chosen };
        $("#result").insertAdjacentHTML(
          "afterbegin",
          '<a class="btn" href="#heat">Карта боя и варианты выбора</a>',
        );
      }
      const review = $("#reviewWave");
      if (review)
        review.onclick = () => {
          seek(+review.dataset.start);
          canvas.scrollIntoView({ block: "center" });
        };
      $("#picks").innerHTML = r.offers.length
        ? `<section class="sheet"><h2>Выберите карту</h2><div class="offers">${r.offers.map((id) => `<button data-pick="${id}">${drawing(+id.split(".")[0])}<b>${Sim.card(id).ru}</b><span>${Sim.card(id).effect}</span></button>`).join("")}</div><details><summary>Что выбрать?</summary>${advice(r.offers, (id) => Sim.run(c, { choices: [...r.chosen, id] }))}</details></section>`
        : "";
      each(
        "[data-pick]",
        (el) =>
          (el.onclick = () => {
            r = Sim.run(c, {
              capture: true,
              manual,
              choices: [...r.chosen, el.dataset.pick],
            });
            plot = timeline(r, seek);
            slider.max = r.frames.length - 1;
            resume();
          }),
      );
    }
    function resume() {
      pause();
      if (pos >= r.frames.length - 1) pos = 0;
      play.textContent = "Пауза";
      timer = setInterval(() => {
        pos++;
        show();
      }, 100 / speed);
    }
    function markSpeed() {
      each("[data-act^=x]", (el) =>
        el.setAttribute("aria-pressed", el.dataset.act === "x" + speed),
      );
    }
    markSpeed();
    show();
    play.onclick = () => (timer ? pause() : resume());
    slider.oninput = () => {
      pause();
      pos = +slider.value;
      show();
    };
    $("[data-act=redo]").onclick = battle;
    $("#manual").onchange = (e) => {
      manual = e.target.checked;
      battle();
    };
    each(
      "[data-act^=x]",
      (el) =>
        (el.onclick = () => {
          speed = +el.dataset.act.slice(1);
          markSpeed();
          if (timer) resume();
        }),
    );
  }
  function plan(tab) {
    Planner.render(tab, {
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
      scanBox,
      gemName,
      refresh: () => plan(tab),
      onStop: (fn) => {
        stop = fn;
      },
    });
  }
  return {
    plan,
    context: () => ({
      c,
      scanBox,
      gemName,
      change,
      read,
      save,
      esc,
      onStop: (fn) => {
        stop = fn;
      },
    }),
    calibrate,
    gems,
    enemies,
    growth,
    analysis,
    hero,
    battle,
    dispose,
  };
})();

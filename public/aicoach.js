// On-device analysis. Frames never leave the decoder/canvas pipeline.
const AICoach = (() => {
  const api = {},
    stages = [];
  function band(p, w, h, lock) {
    let best = null,
      score = 0;
    for (
      let y = lock ? Math.max(0, lock.y - 2) : h > w ? Math.floor(h * 0.64) : 0;
      y < (lock ? Math.min(h, lock.y + 3) : h);
      y++
    ) {
      let first = -1,
        last = -1,
        count = 0;
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const g = p[i + 1];
        if (g > 58 && g - p[i] > 19 && g - p[i + 2] > 8) {
          if (first < 0) first = x;
          if (last >= 0 && x - last > w * 0.16) break;
          last = x;
          count++;
        }
      }
      if (
        count < (lock ? 0.04 : 0.13) * w ||
        first > w * 0.2 ||
        count < 0.65 * (last - first)
      )
        continue;
      const quality = count - (lock ? Math.abs(y - lock.y) : 0);
      if (quality > score) {
        score = quality;
        best = { x: first, y, end: last + 1, count };
      }
    }
    return best;
  }
  function health(samples, w) {
    const anchor = samples
      .filter((s) => s.bar)
      .sort((a, b) => b.bar.count - a.bar.count)[0]?.bar;
    if (!anchor) return samples.map((s) => [s.at, null]);
    const x = anchor.x < w * 0.04 ? 0 : anchor.x,
      end = x === 0 ? w : anchor.end;
    return samples.map(({ at, bar: b }) => [
      at,
      b && Math.abs(b.y - anchor.y) <= 4 && Math.abs(b.x - x) < w * 0.07
        ? Math.min(100, Math.round(((b.end - x) * 100) / (end - x)))
        : null,
    ]);
  }
  const stamp = (t) =>
    Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  async function seek(v, t, signal) {
    if (v.readyState >= 2 && Math.abs(v.currentTime - t) < 0.001 && !v.seeking)
      return;
    await new Promise((ok, no) => {
      const finish = (e) => {
        clearTimeout(timer);
        v.removeEventListener("seeked", done);
        signal.removeEventListener("abort", stop);
        e ? no(e) : ok();
      };
      const done = () => finish(),
        stop = () => finish(Error("seek"));
      const timer = setTimeout(stop, 8000);
      signal.addEventListener("abort", stop);
      v.addEventListener("seeked", done);
      v.currentTime = t;
    });
  }
  function show(root, { c, esc, read, save, onStop }) {
    root.innerHTML =
      heading(
        "Doodle AI Coach",
        "Выберите запись боя. Анализ выполняется на устройстве, видео остаётся у вас.",
      ) +
      `<div class="labgrid coach"><section class="sheet"><h2>Запись боя</h2><p>До 10 минут за раз. Для точного разбора выберите 30–90 секунд до потери HP.</p><input id="aiFile" aria-label="Запись боя" type="file" accept="video/*"><video controls playsinline muted id="aiPlayer"></video><div class="fields"><label>Начало, с<input type="number" id="aiStart" min="0" value="0"></label><label>Длительность, с<input id="aiLen" type="number" min="1" max="600" value="90"></label></div><div id="aiOptions"></div><div class="tokens"><button class="btn" id="aiGo" disabled>Разобрать бой</button><button class="btn" id="aiStop" disabled>Остановить</button><a href="#film">Ручной разбор</a></div><progress id="aiProgress" value="0" max="1"></progress><p role="status" id="aiState">Лучше всего подходит полная запись экрана без обрезки.</p><div id="aiEditor"></div></section><div id="aiResult"><section class="sheet"><h2>Как получить совет</h2><ol><li>Загрузите видео и нажмите «Разобрать бой».</li><li>Проверьте события на ленте. В разделе выбора навыков подтвердите карту в каждом меню.</li><li>Укажите противника и сравните варианты сборки.</li></ol><p>Распознавание мобов экспериментальное. Лучше всего читаются светлое поле, зелёная полоска стены и красная панель с таймером.</p></section></div></div>`;
    const $ = (id) => root.querySelector("#ai" + id),
      v = $("Player"),
      prior = $("Result").innerHTML;
    let url, job, report;
    const stop = () => {
      report?.abort();
      report = null;
      job?.abort();
      job = null;
      $("Go").disabled = !v.videoWidth;
      $("Stop").disabled = true;
      v.controls = true;
    };
    onStop(() => {
      report?.abort();
      job?.abort();
      v.pause();
      v.removeAttribute("src");
      v.load();
      if (url) URL.revokeObjectURL(url);
    });
    const info = (t) => ($("State").textContent = t);
    const env = { $, v, c, esc, read, save, info };
    for (const m of stages) m.setup?.(env);
    $("File").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      stop();
      $("Result").innerHTML = prior;
      $("Go").disabled = true;
      if (url) URL.revokeObjectURL(url);
      v.src = url = URL.createObjectURL(file);
      $("Start").value = 0;
      $("Progress").value = 0;
      for (const m of stages) m.reset?.(env);
      info("Читаю запись…");
    };
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration) && v.duration > 0) {
        $("Go").disabled = false;
        info("Запись готова · " + stamp(v.duration));
      } else info("Не удалось определить длину записи.");
    };
    v.onerror = () => {
      if (!root.contains(v)) return;
      stop();
      $("Go").disabled = true;
      info("Не удалось открыть запись. Попробуйте MP4 или WebM.");
    };
    $("Stop").onclick = () => {
      stop();
      info("Анализ остановлен.");
    };
    $("Go").onclick = async () => {
      const start = Math.max(0, +$("Start").value),
        len = Math.min(600, v.duration - start, Math.max(1, +$("Len").value));
      if (!(len > 0)) return info("Начало за пределами видео.");
      stop();
      job = new AbortController();
      const { signal } = job;
      v.pause();
      v.controls = false;
      $("Go").disabled = true;
      $("Stop").disabled = false;
      $("Result").innerHTML = "";
      const canvas = document.createElement("canvas"),
        w = (canvas.width = Math.min(480, v.videoWidth)),
        h = (canvas.height = Math.min(
          1280,
          Math.round((v.videoHeight * w) / v.videoWidth),
        )),
        ctx = canvas.getContext("2d", { willReadFrequently: true });
      const samples = [],
        n = Math.min(240, Math.ceil(len * 2)),
        run = { ...env, signal, w, h, canvas, ctx, samples, start, len };
      try {
        for (const m of stages) m.init?.(run);
        let lock;
        for (let i = 0; i < n; i++) {
          const at = start + (i * len) / n;
          await seek(v, at, signal);
          if (signal.aborted) return;
          ctx.drawImage(v, 0, 0, w, h);
          const p = ctx.getImageData(0, 0, w, h).data;
          const bar = band(p, w, h, lock) || band(p, w, h);
          if (bar?.count > w * 0.39) lock = bar;
          const sample = { at, bar };
          samples.push(sample);
          for (const m of stages) m.frame?.(run, sample, p, i);
          if (sample.menu) sample.bar = null;
          $("Progress").value = (i + 1) / n;
          info("Кадр " + (i + 1) + " / " + n);
        }
        run.points = health(samples, w);
        run.marks = [];
        for (const m of stages) {
          await m.finish?.(run);
          if (signal.aborted) return;
        }
        run.render = () => {
          const { clean, rows, gaps } = (run.summary = Expedition.filmSummary(
            run.points,
            run.marks,
          ));
          const plot = clean
            .map(
              ([t, hp]) =>
                `<circle cx="${((t - start) / len) * 300 + 4}" cy="${104 - hp}" r="2.5"/>`,
            )
            .join("");
          $("Result").innerHTML =
            `<section class="sheet"><h2>Здоровье стены</h2>${
              clean.length
                ? `<strong>${clean[0][1]}% → ${clean.at(-1)[1]}%</strong><svg viewBox="0 0 308 108" fill="currentColor" style="color:var(--purple)">${plot}</svg><p>Оценка по длине зелёной полосы. Пропущено кадров · ${gaps} / ${n}</p>${rows
                    .slice(0, 6)
                    .map(
                      (r) =>
                        `<button data-seek="${r.at}">${stamp(r.at)} · −${r.drop} п. п.</button>`,
                    )
                    .join("")}`
                : "Шкала не найдена. Проверьте область вручную."
            }</section>`;
          for (const m of stages) m.render?.(run);
        };
        env.refresh = () => {
          if (!signal.aborted) run.render();
        };
        run.render();
        info("Разбор готов.");
        $("Result").scrollIntoView({ block: "start" });
        v.currentTime = start;
      } catch (e) {
        if (!signal.aborted) {
          console.error(e);
          info(
            "Не удалось прочитать фрагмент. Попробуйте более короткую запись.",
          );
        }
      } finally {
        if (!signal.aborted) {
          const completed = job;
          job = null;
          stop();
          report = completed;
        }
      }
    };
    $("Result").onclick = (e) => {
      const b = e.target.closest("[data-seek]");
      if (b && v.controls) {
        v.currentTime = +b.dataset.seek;
        v.scrollIntoView({ block: "center" });
      }
    };
  }
  Object.assign(api, { show, band, health, stamp });
  // Digit occupancy sampled from the in-game timer, 1igg4s6 and 1ifzll8.
  const glyphs = [
    "079970550055550055900009900009520055590095079950",
    "005999595599000099000099000099000099000099000099",
    "297970900059000059000075002920057000590000999999",
    "599970500075000050005570000575200059900099599950",
    "000790009290059090090090520090975797000090000090",
    "999990900000900000955970500059200059900059299950",
    "079970550022500000959770950055520027550055079970",
    "999999000059000090000570002900009500005000092000",
    "279770550055550055075570275272900059550055279772",
    "079970550055900055550079279729000055550095079950",
  ];
  function digit(white, x1, x2, y) {
    let a = x2,
      b = 0,
      c = y + 11,
      d = 0;
    for (let i = x1; i < x2; i++)
      for (let j = y - 9; j < y + 10; j++)
        if (white(i, j)) {
          a = Math.min(a, i);
          b = Math.max(b, i + 1);
          c = Math.min(c, j);
          d = Math.max(d, j + 1);
        }
    if (d - c < 9 || b - a < 3) return null;
    if ((b - a) / (d - c) < 0.49) return 1;
    const scores = glyphs.map(() => 0);
    for (let i = 0; i < 48; i++) {
      const x = (k) => a + Math.round((((i % 6) + k) * (b - a)) / 6),
        row = (k) => c + Math.round(((Math.floor(i / 6) + k) * (d - c)) / 8);
      let count = 0,
        n = 0;
      for (let u = x(0); u < x(1); u++)
        for (let v = row(0); v < row(1); v++) {
          n++;
          count += +white(u, v);
        }
      for (let j = 0; j < 10; j++)
        scores[j] += Math.abs(glyphs[j][i] - (9 * count) / Math.max(1, n));
    }
    const min = Math.min(...scores);
    return min > 136 ? null : scores.indexOf(min);
  }
  function hud(p, w, h) {
    if (h < w || w < 245) return null;
    const id = (x, y) =>
        (Math.floor((y * w) / 480) * w + Math.floor((x * w) / 480)) * 4,
      white = (x, y) => {
        const i = id(x, y);
        return p[i] > 173 && p[i + 1] > 173 && p[i + 2] > 173;
      };
    let best = 0,
      y = 0;
    for (let j = 12; j < Math.min(190, (h * 110) / w); j++) {
      let score = 0;
      for (let x = 220; x < 380; x += 4) {
        const i = id(x, j);
        if (p[i] > 105 && p[i] - p[i + 1] > 44 && p[i] - p[i + 2] > 36) score++;
      }
      for (let x = 299; x < 312; x += 2)
        for (let k = -6; k <= 6; k += 3) score += +white(x, j + k);
      if (score > best) {
        best = score;
        y = j;
      }
    }
    if (best < 39) return null;
    const read = (x, z) => digit(white, x, z, y);
    const l = read(215, 226),
      r = read(226, 241),
      wave = l === null || r === null ? null : 10 * l + r;
    const ds = [
      [323, 336],
      [336, 349],
      [353, 366],
      [366, 379],
    ].map((a) => read(...a));
    const time =
      ds.includes(null) || ds[2] > 5
        ? null
        : ds[0] * 600 + ds[1] * 60 + ds[2] * 10 + ds[3];
    return {
      y,
      wave:
        read(219, 232) === 2 && read(233, 246) === 0
          ? 20
          : wave >= 1 && wave <= 20
            ? wave
            : null,
      time,
    };
  }
  function consensus(samples) {
    const marks = [],
      clocks = [];
    for (let i = 0; i < samples.length - 1; i++) {
      const { hud: h, at } = samples[i],
        other = samples[i + 1].hud;
      if (!h || !other) continue;
      if (h.wave && h.wave === other.wave && h.wave > (marks.at(-1)?.[1] || 0))
        marks.push([at, h.wave]);
      if (
        h.time !== null &&
        other.time !== null &&
        other.time >= h.time &&
        other.time - h.time <= (samples[i + 1].at - at) * 4 + 2 &&
        (!clocks.length ||
          (h.time >= clocks.at(-1)[1] &&
            h.time - clocks.at(-1)[1] < (at - clocks.at(-1)[0]) * 4 + 3))
      )
        clocks.push([at, h.time]);
    }
    return { marks, clocks };
  }
  stages.push({
    frame({ w, h }, s, p) {
      s.hud = hud(p, w, h);
    },
    finish(r) {
      Object.assign(r, consensus(r.samples));
    },
    render(r) {
      const { $, marks, clocks } = r;
      $("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet"><h2>Волны и таймер</h2><p>${clocks.length ? stamp(clocks[0][1]) + " → " + stamp(clocks.at(-1)[1]) : "Таймер не распознан"}</p><p>Оценка по панели боя, проверьте номера волн.</p><div>${marks.map(([at, num]) => `<button data-seek="${at}">${stamp(at)} · Волна ${num}</button>`).join("")}</div><form id="aiMark"><label>Волна на текущем кадре<input type="number" min="1" max="99" required></label><button>Отметить</button><button type="button" id="aiClear">Сбросить волны</button></form></section>`,
      );
      $("Clear").onclick = () => {
        r.marks = [];
        r.render();
      };
      $("Mark").onsubmit = (e) => {
        e.preventDefault();
        const at = r.v.currentTime;
        r.marks = marks
          .filter((m) => Math.abs(m[0] - at) > 0.25)
          .concat([[at, +e.target.elements[0].value, true]])
          .sort((a, b) => a[0] - b[0]);
        r.render();
      };
    },
  });
  Object.assign(api, { hud, consensus });
  // Compare the bright centres with the gutters of three/four card layouts.
  function panels(p, w, h, cols) {
    const values = [];
    for (let k = 0; k < cols; k++) {
      let inside = 0,
        n = 0,
        edge = 0,
        m = 0;
      for (let j = 0; j < 38; j++)
        for (let i = 0; i < 24; i++) {
          const a =
            4 *
            (Math.floor(h * 0.5 + ((j - 19) * w * 0.015 * 3) / cols) * w +
              Math.floor((w * (k + (i + 0.5) / 24)) / cols));
          const bright = (p[a] + p[a + 1] + p[a + 2]) / 3;
          if (i < 2 || i > 21) {
            edge += bright;
            m++;
          } else if (i >= 5 && i <= 18) {
            inside += bright;
            n++;
          }
        }
      values.push(inside / n - edge / m);
    }
    return values;
  }
  function pick(values) {
    const sorted = [...values].sort((a, b) => b - a);
    return sorted[0] >= 30 && sorted[0] - sorted[1] >= 21 && sorted[1] < 28
      ? values.indexOf(sorted[0])
      : -1;
  }
  const ids = () =>
    Sim.trees.flatMap((t) => t.nodes.map((n) => t.source + "." + n.id));
  const names = () =>
    ids()
      .map((id) => [id, Sim.card(id).ru + " · " + id])
      .concat(Sim.trees.map((t) => ["s" + t.source, t.ru + " · " + t.en]));
  const label = (id) =>
    names().find((a) => a[0] === id)?.[1] || "Не определено";
  function identify(text) {
    const plain = (s) =>
      s
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-я0-9]/g, "");
    const a = plain(text);
    if (!a) return "";
    const matches = ids().filter((id) =>
      [Sim.card(id).en, Sim.card(id).ru].some((n) => n && plain(n) === a),
    );
    if (matches.length) return matches.length === 1 ? matches[0] : "";
    const base = Sim.trees.find((t) =>
      [t.en, t.ru].some(
        (n) => n && plain(n) === a.replace(/^(learn|изучить)/, ""),
      ),
    );
    return base ? "s" + base.source : "";
  }
  const offline = () => document.documentElement.hasAttribute("data-offline");
  function capture(r, count) {
    const { w, h, v } = r,
      imgs = [];
    for (let k = 0; k < count; k++) {
      const tmp = document.createElement("canvas");
      tmp.width = 380;
      tmp.height = 122;
      const ctx = tmp.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 380, 122);
      const width = v.videoWidth / count;
      ctx.drawImage(
        v,
        (k + 0.5) * width - width * 0.32,
        v.videoHeight / 2 - width * 0.9,
        width * 0.64,
        width * 0.23,
        25,
        6,
        330,
        110,
      );
      const img = ctx.getImageData(0, 0, 380, 122);
      for (let y = 6; y < 116; y++)
        for (let x = 25; x < 355; x++) {
          const i = (y * 380 + x) * 4,
            d = img.data;
          d[i] =
            d[i + 1] =
            d[i + 2] =
              Math.min(d[i], d[i + 1], d[i + 2]) > 150 ? 0 : 255;
        }
      ctx.putImageData(img, 0, 0);
      imgs.push(tmp);
    }
    return imgs;
  }
  const bundledOCR = () =>
    location.origin === "https://doodlelab.invalid" &&
    location.pathname === "/ocr";
  async function localOCR(init, signal) {
    let timer, abort;
    try {
      return await Promise.race([
        init,
        new Promise((_, fail) => {
          abort = () => fail(Error("OCR timeout"));
          timer = setTimeout(abort, 45000);
          signal.addEventListener("abort", abort, { once: true });
        }),
      ]);
    } catch (e) {
      init.then((w) => w?.terminate?.()).catch(() => {});
      throw e;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    }
  }
  async function scanCards(r) {
    const { $, v, w, h, ctx, signal, offers } = r;
    if (!offers.length) return;
    let worker;
    try {
      if ($("OCR")?.checked) {
        try {
          const status = document.createElement("span");
          r.info("Читаю названия карт…");
          worker = await localOCR(Reader.create(status), signal);
          if (signal.aborted) return;
          await worker.setParameters({ tessedit_pageseg_mode: "6" });
        } catch {
          r.ocrFailed = true;
        }
      }
      for (const offer of offers) {
        if (signal.aborted) return;
        r.info(
          "Меню карт · " + (offers.indexOf(offer) + 1) + " / " + offers.length,
        );
        const { slots, last, after } = offer;
        if (after) {
          for (
            let q = last + 0.09;
            q <= Math.min(v.duration - 0.01, after + 0.2);
            q += 0.09
          ) {
            await seek(v, q, signal);
            if (signal.aborted) return;
            ctx.drawImage(v, 0, 0, w, h);
            const selected = pick(
              panels(ctx.getImageData(0, 0, w, h).data, w, h, slots),
            );
            if (selected !== -1) {
              offer.selected = selected;
              offer.pickedAt = q;
              break;
            }
          }
        }
        offer.text = [];
        if (worker && !r.ocrFailed)
          for (const img of offer.imgs) {
            if (signal.aborted) return;
            try {
              const t = (
                await localOCR(worker.recognize(img), signal)
              ).data.text
                .trim()
                .slice(0, 80);
              offer.text.push(t);
              offer.keys.push(identify(t));
            } catch {
              r.ocrFailed = true;
              break;
            }
          }
        delete offer.imgs;
        offer.key = offer.keys[offer.selected] || "";
      }
    } finally {
      if (worker) await worker.terminate();
    }
  }
  function choices(o) {
    const ordered = [...new Set(o.keys.filter(Boolean))];
    return (
      `<option value="">Не выбрано</option>` +
      [
        ...ordered.map((id) => [id, label(id)]),
        ...names().filter((a) => !ordered.includes(a[0])),
      ]
        .map(
          ([id, t]) =>
            `<option value="${id}" ${id === o.key ? "selected" : ""}>${t}</option>`,
        )
        .join("")
    );
  }
  stages.push({
    setup({ $ }) {
      $("Options").innerHTML =
        offline() && !bundledOCR()
          ? "<small>Текст карт можно распознать на сайте. Здесь доступен ручной выбор.</small>"
          : `<label><input id="aiOCR" type="checkbox" checked> Читать названия карт на устройстве ${bundledOCR() ? "" : "(первая загрузка около 12 МБ)"}</label>`;
    },
    init(r) {
      r.offers = [];
    },
    frame(r, s, p) {
      const { w, h, offers } = r;
      if (h < w * 1.35) return;
      const last = offers.at(-1),
        slots = [3, 4].find((k) => {
          const values = panels(p, w, h, k);
          return (
            Math.min(...values) > 23 && values.reduce((a, b) => a + b) / k > 38
          );
        });
      if (slots) {
        s.menu = true;
        if (last && !last.after) {
          last.last = s.at;
          return;
        }
        if (offers.length < 16)
          offers.push({
            slots,
            at: s.at,
            last: s.at,
            imgs: capture(r, slots),
            selected: -1,
            keys: [],
          });
      } else if (last && !last.after) last.after = s.at;
    },
    finish: scanCards,
    render(r) {
      const { $, esc, offers } = r;
      $("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet"><h2>Выбор навыков · ${offers.length}</h2><p>${r.ocrFailed ? "Не удалось прочитать текст. " : ""}Проверяйте выбор по анимации. Подтвердите карту перед расчётом.</p><div id="aiCards"></div><button id="aiAdd">Добавить выбор на этом кадре</button></section>`,
      );
      const wrap = $("Cards");
      offers.forEach((o, i) => {
        const block = document.createElement("details");
        block.open = !!o.open;
        block.innerHTML = `<summary>${stamp(o.at)} · ${o.confirmed ? "✓ " : ""}${label(o.key)}</summary><button data-seek="${o.pickedAt ?? o.at}">К кадру</button><p>${o.selected >= 0 ? "По анимации · " + (1 + o.selected) : "Выбор не распознан"}</p><ol>${(o.text || []).map((t, k) => `<li translate="no">${esc(t) || "?"} · ${label(o.keys[k])}</li>`).join("")}</ol><label>Выбранная карта<select>${choices(o)}</select></label><button data-ok>Подтвердить</button><button data-del>Удалить</button>`;
        block.querySelector("[data-ok]").onclick = () => {
          o.key = block.querySelector("select").value;
          o.confirmed = !!o.key;
          o.open = false;
          r.render();
        };
        block.querySelector("[data-del]").onclick = () => {
          offers.splice(i, 1);
          r.render();
        };
        wrap.append(block);
      });
      $("Add").onclick = () => {
        if (offers.length >= 32) return r.info("Достигнут предел записей.");
        offers.push({
          at: r.v.currentTime,
          open: true,
          keys: [],
          selected: -1,
        });
        offers.sort((a, b) => a.at - b.at);
        r.render();
      };
    },
  });
  Object.assign(api, { panels, pick, identify });
  function region(x, y, size, w, h, at, foe) {
    const side = Math.round(Math.min(w, h, size));
    if (
      !Number.isFinite(at) ||
      at < 0 ||
      !Number.isInteger(foe) ||
      foe < 0 ||
      foe > Sim.monsters.length ||
      ![x, y, w, h, side].every(Number.isFinite) ||
      side < 4
    )
      return null;
    return {
      at: +at.toFixed(3),
      x: Math.min(w - side, Math.max(0, Math.round(x - side / 2))),
      y: Math.min(h - side, Math.max(0, Math.round(y - side / 2))),
      side,
      w,
      h,
      foe,
    };
  }
  function transfer(wrap, title, data, file) {
    const text = document.createElement("textarea");
    text.readOnly = true;
    text.value = data;
    text.setAttribute("translate", "no");
    text.setAttribute("aria-label", title);
    text.onclick = () => text.select();
    wrap.replaceChildren(text);
    if (!offline()) {
      const link = document.createElement("a");
      link.download = file;
      link.textContent = title;
      link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(data);
      wrap.prepend(link);
    }
  }
  function drawNotes({ $, notes }) {
    $("Notes").innerHTML = notes
      .map(
        (n, i) =>
          `<div><button data-frame="${n.at}">${stamp(n.at)} · ${Sim.monsters[n.foe - 1]?.[0] || "Фон"}</button><button data-undo="${i}" aria-label="Удалить отметку">×</button></div>`,
      )
      .join("");
    $("Data").replaceChildren();
  }
  stages.push({
    setup(env) {
      const { $, v } = env;
      env.notes = [];
      $("Editor").innerHTML =
        `<details><summary>Разметить моба на кадре</summary><p>Снимите кадр, выберите размер рамки и коснитесь центра цели. Метки хранятся до замены записи или закрытия страницы.</p><button id="aiSnap">Снять кадр</button><div class="fields"><label>Класс<select id="aiClass"><option value="0">Фон</option>${Sim.monsters.map((m, i) => `<option value="${i + 1}">${m[0]}</option>`).join("")}</select></label><label>Размер рамки, % ширины<input id="aiSize" type="range" min="4" max="35" value="13"></label></div><canvas id="aiBox" style="max-height:none;display:none;cursor:crosshair"></canvas><button id="aiSave" disabled>Сохранить отметку</button><div id="aiNotes"></div><button id="aiExport">Разметка JSON</button><div id="aiData"></div></details>`;
      const box = $("Box"),
        ctx = box.getContext("2d"),
        still = document.createElement("canvas");
      let at, x, y, n;
      function draw() {
        const { width: w, height: h } = box;
        if (at === undefined) return;
        n = region(
          x,
          y,
          (w * +$("Size").value) / 100,
          w,
          h,
          at,
          +$("Class").value,
        );
        ctx.drawImage(still, 0, 0);
        if (!n) return;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#00ffad";
        ctx.strokeRect(n.x, n.y, n.side, n.side);
        $("Save").disabled = false;
      }
      env.clearNote = () => {
        at = undefined;
        n = null;
        box.style.display = "none";
        $("Save").disabled = true;
      };
      $("Snap").onclick = () => {
        if (!v.controls || v.readyState < 2 || v.seeking)
          return env.info("Дождитесь загрузки кадра.");
        v.pause();
        at = v.currentTime;
        box.style.display = "block";
        box.width = still.width = 480;
        box.height = still.height = Math.min(
          1280,
          Math.round((480 * v.videoHeight) / v.videoWidth),
        );
        still.getContext("2d").drawImage(v, 0, 0, box.width, box.height);
        x = box.width / 2;
        y = box.height / 2;
        draw();
      };
      box.onclick = (e) => {
        const b = box.getBoundingClientRect();
        x = ((e.clientX - b.left) * box.width) / b.width;
        y = ((e.clientY - b.top) * box.height) / b.height;
        draw();
      };
      $("Size").oninput = $("Class").onchange = draw;
      $("Save").onclick = () => {
        if (!n || env.notes.length >= 200)
          return env.info("До 200 отметок за раз.");
        env.notes.push(n);
        drawNotes(env);
        env.refresh?.();
        $("Save").disabled = true;
      };
      $("Notes").onclick = (e) => {
        if (e.target.dataset.undo !== undefined) {
          env.notes.splice(+e.target.dataset.undo, 1);
          drawNotes(env);
          env.refresh?.();
        } else if (v.controls && e.target.dataset.frame)
          v.currentTime = +e.target.dataset.frame;
      };
      $("Export").onclick = () =>
        transfer(
          $("Data"),
          "Скачать разметку",
          JSON.stringify(
            {
              format: "doodle-box-1",
              classes: ["background", ...Sim.monsters.map((m) => m[1])],
              boxes: env.notes,
            },
            null,
            2,
          ),
          "doodle-boxes.json",
        );
    },
    reset(env) {
      env.notes.length = 0;
      env.clearNote();
      drawNotes(env);
    },
  });
  Object.assign(api, { region });
  // 12 x 12 grayscale patch classifier. The score is not a calibrated probability.
  function classify(gray, x, y, side, vec, hidden) {
    let sum = 0,
      sq = 0,
      k = 0;
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 12; i++) {
        const a =
          Math.floor(y + ((j - 5.5) * side) / 12 - 0.5) * 240 +
          Math.floor(x + ((i - 5.5) * side) / 12 - 0.5);
        const value =
          (gray[a] + gray[a + 1] + gray[a + 240] + gray[a + 241]) * 0.25;
        sum += value;
        sq += value * value;
        vec[k++] = value;
      }
    const mean = sum / 144;
    if (mean < 135 || sq / 144 - mean * mean < 165) return null;
    for (let i = 0; i < 144; i++) vec[i] = (vec[i] - mean) / 48;
    const [[weights, bias], [output, base]] = CoachModel.layers;
    for (let i = 0; i < hidden.length; i++) {
      const row = weights[i];
      let val = bias[i];
      for (let j = 0; j < 144; j++) val += row[j] * vec[j];
      hidden[i] = Math.max(0, val);
    }
    const logits = base.slice();
    let winner = 0;
    for (let i = 0; i < base.length; i++) {
      for (let j = 0; j < hidden.length; j++)
        logits[i] += output[i][j] * hidden[j];
      if (logits[i] > logits[winner]) winner = i;
    }
    if (!winner || (side === 36) !== (winner === 1)) return null;
    const score =
      1 / logits.reduce((s, v) => s + Math.exp(v - logits[winner]), 0);
    return score >= 0.95
      ? { foe: CoachModel.ids[winner], x, y, side, score }
      : null;
  }
  function detect(gray, h) {
    if (h < 310) return [];
    const vec = new Float32Array(144),
      hidden = new Float32Array(CoachModel.layers[0][1].length),
      hits = [];
    for (const side of [24, 36])
      for (let y = Math.ceil(h * 0.14); y < h * 0.765; y += 4)
        for (let x = side / 2; x <= 240 - side / 2; x += 4) {
          const p = classify(gray, x, y, side, vec, hidden);
          if (p) hits.push(p);
        }
    const found = [];
    for (const obj of hits.sort((a, b) => b.score - a.score)) {
      if (
        found.some(
          (b) => Math.hypot(obj.x - b.x, obj.y - b.y) < obj.side * 0.72,
        )
      )
        continue;
      if (
        !hits.some(
          (b) =>
            b !== obj &&
            obj.foe === b.foe &&
            Math.hypot(obj.x - b.x, obj.y - b.y) <= 6,
        )
      )
        continue;
      found.push(obj);
      if (found.length === 20) break;
    }
    return found;
  }
  stages.push({
    setup({ $ }) {
      $("Options").insertAdjacentHTML(
        "beforeend",
        `<label><input id="aiDetect" type="checkbox" checked> Искать мобов · бета</label>`,
      );
    },
    init(r) {
      r.detect = r.$("Detect").checked;
      const cv = document.createElement("canvas");
      cv.width = 240;
      r.height = cv.height = Math.round((r.h * 240) / r.w);
      r.small = cv.getContext("2d", { willReadFrequently: true });
    },
    frame(r, s) {
      if (!r.detect || s.menu || r.height < 310) return;
      const { small, height } = r;
      small.drawImage(r.canvas, 0, 0, 240, height);
      const data = small.getImageData(0, 0, 240, height).data,
        gray = new Uint8Array(240 * height);
      for (let i = 0, j = 0; i < gray.length; i++, j += 4)
        gray[i] = Math.round(
          data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114,
        );
      s.objects = detect(gray, height);
      const previous = r.samples.at(-2);
      for (const o of previous?.objects || []) o.flash = flash(data, o);
    },
    render(r) {
      const { $, samples } = r;
      if (!r.detect) return;
      const candidates = CoachModel.ids
        .slice(1)
        .map((foe) => [
          foe,
          samples.filter((s) => s.objects?.some((o) => o.foe === foe)),
        ]);
      $("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet"><h2>Кандидаты · бета</h2><p>Модель ищет три силуэта на светлом поле. Это число кадров с совпадениями. Проверьте рамки перед выводами.</p>${candidates.map(([foe, frames]) => `<button data-seek="${frames[0]?.at || 0}" ${frames.length ? "" : "disabled"}>${Sim.monsters[foe - 1][0]} · ${frames.length}</button>`).join("")}<button id="aiInspect">Показать рамки на ближайшем кадре</button><canvas id="aiOverlay" style="display:none;max-height:none"></canvas></section>`,
      );
      $("Inspect").onclick = async () => {
        const s = samples.reduce((a, b) =>
          Math.abs(a.at - r.v.currentTime) < Math.abs(b.at - r.v.currentTime)
            ? a
            : b,
        );
        const box = $("Overlay");
        r.v.pause();
        try {
          await seek(r.v, s.at, r.signal);
        } catch {
          return;
        }
        box.width = 480;
        box.height = r.height * 2;
        const ctx = box.getContext("2d");
        ctx.drawImage(r.v, 0, 0, 480, box.height);
        ctx.lineWidth = 3;
        ctx.font = "bold 14px sans-serif";
        for (const o of s.objects || []) {
          const x = o.x * 2 - o.side,
            y = o.y * 2 - o.side;
          ctx.strokeStyle = "#8625f1";
          ctx.strokeRect(x, y, o.side * 2, o.side * 2);
          ctx.fillStyle = "#312048";
          ctx.fillRect(x, y - 18, 124, 18);
          ctx.fillStyle = "white";
          ctx.fillText(Sim.monsters[o.foe - 1][0], x + 1, y - 4, 120);
        }
        box.style.display = "block";
      };
    },
  });
  Object.assign(api, { detect, classify });
  function flash(data, o) {
    let n = 0,
      total = 0;
    for (let y = o.y - 7; y <= o.y + 7; y += 2)
      for (let x = o.x - 7; x <= o.x + 7; x += 2) {
        const i = 4 * (y * 240 + x);
        if (data[i] > 150 && data[i + 1] < 65 && data[i + 2] < 65) n++;
        total++;
      }
    return n >= total * 0.24;
  }
  // Greedy nearest-neighbour matching with one observation per track per sample.
  function follow(samples, height) {
    const all = [];
    let active = [];
    for (const s of samples) {
      const next = [];
      for (const obj of s.objects || []) {
        let nearest = null,
          dist = Infinity;
        for (const t of active) {
          const last = t.path.at(-1),
            dt = s.at - last.at;
          if (t.foe !== obj.foe || dt <= 0 || dt > 1.25) continue;
          const d = Math.hypot(last.x - obj.x, last.y - obj.y);
          if (d < dist && d <= 6 + dt * 28) {
            dist = d;
            nearest = t;
          }
        }
        if (!nearest) {
          nearest = { foe: obj.foe, path: [] };
          all.push(nearest);
        } else active.splice(active.indexOf(nearest), 1);
        nearest.path.push({ ...obj, at: s.at });
        next.push(nearest);
      }
      active = next;
    }
    return all
      .filter((t) => t.path.length >= 3)
      .map((t) => {
        const p = t.path,
          a = p[0],
          b = p.at(-1),
          dt = b.at - a.at;
        const advance = Math.round(((b.y - a.y) * 100) / height);
        const still =
          dt >= 1 && p.every((q) => Math.hypot(q.x - a.x, q.y - a.y) <= 5);
        return {
          ...t,
          at: a.at,
          end: b.at,
          advance,
          still,
          hit: p.find((q) => q.flash)?.at,
          close: p.some((q) => q.y >= height * 0.69),
        };
      })
      .sort((a, b) => b.path.length - a.path.length);
  }
  stages.push({
    finish(r) {
      r.tracks = follow(r.samples, r.height);
    },
    render(r) {
      if (!r.detect) return;
      const tracks = r.tracks;
      r.$("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet"><h2>Движение · ${tracks.length}</h2><p>От трёх кадров подряд. Путь указан в процентах высоты экрана. Остановка может быть паузой, красная вспышка — эффектом навыка. По ним нельзя измерить точный урон или длительность контроля.</p>${
          tracks.length
            ? tracks
                .slice(0, 8)
                .map(
                  (t) =>
                    `<div><button data-seek="${t.at}">${stamp(t.at)}–${stamp(t.end)} · ${Sim.monsters[t.foe - 1][0]}</button><p>${t.still ? "Без движения" : t.advance + "% ↓"}${t.close ? " · у стены" : ""}</p>${t.hit !== undefined ? `<button data-seek="${t.hit}">Возможное попадание</button>` : ""}</div>`,
                )
                .join("")
            : "Нет устойчивых совпадений. Попробуйте фрагмент до 90 секунд."
        }</section>`,
      );
    },
  });
  Object.assign(api, { follow, flash });
  function chronology({ marks, summary, offers, tracks, notes, start, len }) {
    const events = [];
    const add = (at, type, text, source) =>
      events.push({ at: +at.toFixed(3), type, text, source });
    for (const [at, n, manual] of marks)
      add(at, "wave", "Волна " + n, manual ? "Игрок" : "Панель");
    for (const { at, drop } of summary.rows)
      add(at, "wall", "−" + drop + " п. п. HP", "Шкала");
    for (const o of offers)
      add(
        o.pickedAt ?? o.at,
        "skill",
        o.key ? label(o.key) : "Меню карт",
        o.confirmed ? "Игрок" : "Проверить",
      );
    for (const t of tracks) {
      const name = Sim.monsters[t.foe - 1][0];
      add(t.at, "mob", name + (t.still ? " · остановка" : ""), "Гипотеза");
      if (t.hit !== undefined)
        add(t.hit, "mob", name + " · вспышка", "Гипотеза");
    }
    for (const n of notes)
      if (n.foe && n.at >= start && n.at < start + len)
        add(n.at, "mob", Sim.monsters[n.foe - 1][0], "Игрок");
    return events.sort((a, b) => a.at - b.at);
  }
  stages.push({
    render(r) {
      const { $ } = r,
        events = (r.events = chronology(r));
      $("Result").insertAdjacentHTML(
        "afterbegin",
        `<section class="sheet"><h2>Лента боя · ${events.length}</h2><p>Нажмите на событие для перехода к кадру.</p><div id="aiFilters" class="tokens"></div><div id="aiFeed"></div><button id="aiLog">Выгрузить события</button><div id="aiLogData"></div></section>`,
      );
      const tabs = [
        ["", "Все"],
        ["wave", "Волны"],
        ["wall", "Стена"],
        ["skill", "Карты"],
        ["mob", "Мобы"],
      ];
      const filter = (key) => {
        r.filter = key;
        $("Filters").innerHTML = tabs
          .map(
            ([id, text]) =>
              `<button data-tab="${id}" aria-pressed="${key === id}">${text}</button>`,
          )
          .join("");
        $("Feed").innerHTML =
          events
            .filter((e) => !key || e.type === key)
            .map(
              (e) =>
                `<button class="aiEvent" data-type="${e.type}" data-seek="${e.at}"><time>${stamp(e.at)}</time><span>${e.text}</span><small>${e.source}</small></button>`,
            )
            .join("") || "<p>Событий нет</p>";
      };
      $("Filters").onclick = (e) => {
        if (e.target.dataset.tab !== undefined) filter(e.target.dataset.tab);
      };
      filter(r.filter || "");
      $("Log").onclick = () =>
        transfer(
          $("LogData"),
          "Скачать события",
          JSON.stringify(
            { format: "doodle-events-1", start: r.start, len: r.len, events },
            null,
            2,
          ),
          "doodle-events.json",
        );
    },
  });
  Object.assign(api, { chronology });
  const spell = (id) => Sim.trees[id - 1].ru;
  function confirmed(c, offers) {
    const chosen = offers
        .filter((o) => o.confirmed && o.key)
        .sort((a, b) => a.at - b.at),
      problems = [],
      path = [];
    const observed = [
      ...new Set(chosen.map((o) => parseInt(o.key.replace(/^s/, ""), 10))),
    ];
    const hm = c.hm || observed.some((i) => i > 15);
    const config = Sim.config({
      ...c,
      hm,
      skills: observed.length ? observed : c.skills,
    });
    if (config.skills.length < observed.length)
      problems.push(
        "Проверьте число слотов в профиле. Часть навыков не помещается.",
      );
    for (const o of chosen) {
      const id = o.key;
      if (id.startsWith("s")) continue;
      const tree = parseInt(id, 10),
        n = Sim.card(id);
      const blocked = n.blockedAfter?.find((k) =>
        path.includes(tree + "." + k),
      );
      const conflict = n.excludes.find((k) => path.includes(tree + "." + k));
      if (blocked)
        problems.push(
          n.ru +
            " · после «" +
            Sim.card(tree + "." + blocked).ru +
            "» карта недоступна. Измените порядок.",
        );
      else if (conflict)
        problems.push(
          n.ru + " · конфликт с «" + Sim.card(tree + "." + conflict).ru + "».",
        );
      else if (path.length >= config.limit)
        problems.push(n.ru + " · достигнут лимит улучшений.");
      else if (!Sim.available(config, path, true).includes(id))
        problems.push(
          n.ru + " · проверьте уровень, требуемые карты и начало записи.",
        );
      else path.push(id);
    }
    return { config, path, problems, observed };
  }
  function diagnosis(r) {
    const { config, path, problems, observed } = confirmed(r.c, r.offers);
    const { rows, clean } = r.summary,
      peak = rows[0],
      findings = [],
      tips = [];
    const foe = r.foe || 0,
      bad = foe
        ? config.skills.filter((id) => Sim.monsters[foe - 1][4].includes(id))
        : [];
    let scenario = r.scenario || 0;
    if (peak) {
      const prior = clean.filter((p) => p[0] < peak.at).at(-1)?.[0] ?? peak.at;
      findings.push(
        stamp(prior) +
          "–" +
          stamp(peak.at) +
          " · самый резкий спад на " +
          peak.drop +
          " п. п." +
          (peak.wave ? " · волна " + peak.wave : ""),
      );
      if (peak.at - prior > Math.max(1.5, r.summary.step * 1.6))
        findings.push(
          "В этом интервале есть пропуск. Потеря могла накопиться за несколько ударов.",
        );
      const threats = r.notes.filter(
        (n) =>
          n.foe &&
          n.at >= Math.max(r.start, prior - 2) &&
          n.at <= peak.at &&
          n.y + n.side / 2 > n.h * 0.65,
      );
      if (threats.length)
        tips.push(
          "Перед спадом вы отметили цель у стены. Проверьте, когда на ней закончился контроль.",
        );
      const burst = rows.filter((e) => e.at <= peak.at && peak.at - e.at <= 6);
      if (burst.length >= 3 && !scenario)
        tips.push(
          "Несколько потерь подряд. Проверьте, выдерживает ли сборка длинную волну между перезарядками.",
        );
      if (!tips.length)
        tips.push(
          "Посмотрите две секунды до спада. Если врагов у стены нет, проверьте дальние атаки.",
        );
    } else
      findings.push(
        clean.length >= 2
          ? "Между соседними замерами нет спада от трёх процентных пунктов."
          : "Слишком мало замеров HP для оценки потерь.",
      );
    if (foe) {
      const m = Sim.monsters[foe - 1];
      findings.push(m[0] + " · " + m[3]);
      if (bad.length)
        tips.unshift(
          "Проверьте замену против " +
            m[0] +
            " для навыков «" +
            bad.map(spell).join("», «") +
            "».",
        );
    }
    if (!r.outcome)
      tips.push(
        "Исход боя не указан. Конец ролика может не совпадать с концом боя.",
      );
    else if (r.outcome === 2 && !peak)
      tips.push(
        "Вы отметили поражение. Добавьте последние секунды со шкалой HP, чтобы локализовать момент потери.",
      );
    if (scenario)
      tips.push(
        [
          "",
          "Попробуйте урон по площади или замедление на подходе к стене.",
          "Сравните урон по одиночной цели и по боссам.",
          "Сравните ранний урон и отталкивание до первого выстрела.",
          "Сравните прямые попадания с атаками по площади.",
        ][scenario],
      );
    return {
      config,
      path,
      problems,
      observed,
      peak,
      foe,
      bad,
      findings,
      tips,
      scenario,
    };
  }
  const outcome = ["Неизвестно", "Победа", "Поражение"],
    scenarios = [
      "Без уточнения",
      "Группа у стены",
      "Босс",
      "Дальняя атака",
      "Промахи",
    ];
  const options = (items, selected) =>
    items
      .map(
        (s, i) =>
          `<option value="${i}" ${i === (selected || 0) ? "selected" : ""}>${s}</option>`,
      )
      .join("");
  const lines = (items) => items.map((t) => `<p>${t}</p>`).join("");
  stages.push({
    render(r) {
      const { $ } = r,
        d = (r.diagnosis = diagnosis(r));
      $("Result").insertAdjacentHTML(
        "afterbegin",
        `<section class="sheet" id="aiReview"><h2>Разбор потерь</h2><div class="fields"><label>Исход боя<select id="aiOutcome">${options(outcome, r.outcome)}</select></label><label>Что происходило<select id="aiScenario">${options(scenarios, r.scenario)}</select></label></div><label>Подтверждённый противник<select id="aiFoe">${options(["Не определён", ...Sim.monsters.map((m) => m[0])], r.foe)}</select></label><p>${d.observed.length ? "По подтверждённым картам" : "Из профиля"} · ${d.config.skills.map(spell).join(" · ")}</p><h3>Наблюдения</h3>${lines(d.findings)}${d.peak ? `<button data-seek="${Math.max(r.start, d.peak.at - 2)}">Перед спадом HP</button>` : ""}${d.problems.length ? "<h3>Проверьте порядок</h3>" + lines(d.problems) : ""}<h3>Что проверить</h3>${lines(d.tips)}<small>Причину нельзя установить по одной шкале HP. Выводы зависят от ваших отметок и данных справочника.</small></section>`,
      );
      for (const id of ["Outcome", "Scenario", "Foe"])
        $(id).onchange = (e) => {
          r[id.toLowerCase()] = +e.target.value;
          r.render();
          $(id).focus({ preventScroll: true });
        };
    },
  });
  Object.assign(api, { confirmed, diagnosis });
  // Compare the next legal upgrade with the same build and the same twelve seeds.
  async function nextUpgrade(build, path, check) {
    if (path.length >= build.limit) return null;
    const options = Sim.available(build, path);
    if (!options.length) return null;
    const test = (ids) =>
      Planner.evaluate(build, 12, { fixed: true, path: ids });
    const base = test(path);
    let best;
    for (const id of options) {
      if (!(await check())) return null;
      const alt = { ...test([...path, id]), id };
      if (!best || Planner.compare(alt, best) < 0) best = alt;
    }
    if (
      best.wins < base.wins ||
      (best.wins === base.wins && best.wall <= base.wall + 0.005)
    )
      return null;
    return { best, base };
  }
  function score(result) {
    return result.wins + "/12 · HP " + Math.round(result.wall * 100) + "%";
  }
  function simulationText({ current, better, next }) {
    return [
      "Победы и среднее здоровье стены за 12 боёв",
      "Текущий набор · " + score(current),
      better
        ? spell(better.from) + " → " + spell(better.to) + " · " + score(better)
        : "Выигрыш от замены навыка не найден.",
      next
        ? "Если появится «" +
          label(next.best.id) +
          "» · " +
          score(next.base) +
          " → " +
          score(next.best)
        : "Нет подтверждённого моделью преимущества следующей карты.",
    ];
  }
  stages.push({
    render(r) {
      const { $, diagnosis: d } = r;
      const key = JSON.stringify([
        d.config.skills,
        d.path,
        d.problems,
        d.foe,
        d.scenario,
      ]);
      if (key !== r.trialKey) {
        r.trial = null;
        r.trialKey = key;
      }
      $("Review").insertAdjacentHTML(
        "afterend",
        `<section class="sheet" id="aiTrials"><h2>Проверка замен</h2><p>Профиль · этап ${d.config.stage} · ${d.config.hm ? "Hard Mode" : "Обычный"} · ${d.config.skills.map(spell).join(" / ")}</p><p>Навыки сравниваются с автоматической прокачкой, следующая карта — отдельно с фиксированным порядком подтверждённых улучшений. Расчёт приблизительный. Параметры берутся из профиля.</p><button id="aiTry" class="btn">Сравнить варианты</button><div id="aiCompare" role="status"></div></section>`,
      );
      const out = $("Compare");
      const display = () => {
        const { better, next } = r.trial;
        out.innerHTML =
          lines(simulationText(r.trial)) +
          (better
            ? `<a href="#hero/${Planner.encode({ ...better.build, seed: d.config.seed })}">Открыть вариант без сохранения</a>`
            : "") +
          (next
            ? `<p><a href="#skill/${next.best.id.replace(".", "/")}">Как открыть улучшение</a></p>`
            : "");
      };
      if (r.trial) display();
      $("Try").onclick = async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        out.textContent = "Сравниваю на одинаковых сериях…";
        const check = async () => {
          await new Promise((ok) => setTimeout(ok, 0));
          return !r.signal.aborted && out.isConnected;
        };
        try {
          const trial = await Expedition.filmTrial(
            d.config,
            d.foe,
            d.scenario,
            r.read("allowed", null),
            check,
          );
          if (!trial || !(await check())) return;
          trial.next = d.problems.length
            ? null
            : await nextUpgrade(trial.current.build, d.path, check);
          if (!(await check())) return;
          r.trial = trial;
          display();
          r.refreshReport?.();
        } catch (e) {
          out.textContent = "Не удалось сравнить варианты.";
          console.error(e);
        } finally {
          btn.disabled = false;
        }
      };
    },
  });
  Object.assign(api, { simulationText });
  function personal(r) {
    const { diagnosis: d, summary: s, offers } = r;
    const count = offers.filter((o) => o.confirmed).length;
    const hp =
      s.clean.length >= 2
        ? s.clean[0][1] + "% → " + s.clean.at(-1)[1] + "%"
        : "недостаточно данных";
    const title = `${outcome[r.outcome || 0]} · ${d.config.hm ? "ХМ" : "Этап"} ${d.config.stage} · HP ${hp}`;
    const notes = [
      "Doodle AI Coach 40.0 · " + title,
      stamp(r.start) +
        "–" +
        stamp(r.start + r.len) +
        " · " +
        scenarios[d.scenario],
      "Замеры HP · " + s.clean.length + " / " + r.samples.length,
      "Подтверждено карт · " + count + " / " + offers.length,
      (d.observed.length ? "Навыки по картам" : "Навыки из профиля") +
        " · " +
        d.config.skills.map(spell).join(", "),
      d.path.length ? "Порядок · " + d.path.map(label).join(" → ") : "",
      "",
      ...d.findings,
      ...d.problems,
      ...d.tips,
      "",
      ...(r.trial
        ? ["Приблизительный прогноз симулятора", ...simulationText(r.trial)]
        : ["Сравнение замен не запускалось."]),
      "",
      "События · время записи",
      ...r.events.map((e) => stamp(e.at) + " · " + e.text + " · " + e.source),
      "Оценки по видео могут быть неточны. Время, противника и порядок карт стоит проверить вручную.",
    ];
    return { title, body: notes.join("\n") };
  }
  function history(env) {
    const { $, read, save } = env,
      list = read("coachHistory", []);
    const items = Array.isArray(list)
      ? list
          .filter(
            (v) => typeof v?.title === "string" && typeof v.body === "string",
          )
          .slice(0, 10)
      : [];
    const wrap = $("History");
    wrap.replaceChildren();
    for (const [i, t] of items.entries()) {
      const row = document.createElement("details"),
        head = document.createElement("summary"),
        remove = document.createElement("button"),
        body = document.createElement("div");
      head.textContent = t.title;
      remove.textContent = "Удалить";
      remove.onclick = () => {
        if (
          save(
            "coachHistory",
            items.filter((_, k) => k !== i),
          )
        )
          history(env);
        else env.info("Не удалось изменить историю.");
      };
      row.ontoggle = () => {
        if (row.open && !body.childElementCount)
          transfer(body, "Скачать отчёт", t.body, "coach.txt");
      };
      row.append(head, body, remove);
      wrap.append(row);
    }
    if (!items.length) wrap.textContent = "Сохранённых отчётов нет.";
    return items;
  }
  stages.push({
    setup(env) {
      env
        .$("Editor")
        .insertAdjacentHTML(
          "beforeend",
          `<details id="aiArchive"><summary>Мои отчёты</summary><p>До десяти последних сохранённых разборов на этом устройстве. Видео и кадры не сохраняются.</p><div id="aiHistory"></div></details>`,
        );
      history(env);
    },
    render(r) {
      const { $, offers } = r,
        open = offers.filter((o) => !o.confirmed).length;
      $("Result").insertAdjacentHTML(
        "afterbegin",
        `<section class="sheet aiTop"><small>DOODLE AI COACH · 40.0</small><h2>Итоги боя</h2><p id="aiTitle"></p><div class="aiStats"><div><b>${r.summary.clean.length}/${r.samples.length}</b>замеров HP</div><div><b>${offers.length - open}/${offers.length}</b>карт проверено</div><div><b>${r.tracks.length}</b>траекторий</div></div><div class="tokens" id="aiJump"><button data-go="Feed">Лента</button><button data-go="Cards">Карты · ${open}</button><button data-go="Trials">Замены</button><button data-go="Player">К видео</button></div><div class="tokens"><button id="aiKeep" class="btn">Сохранить отчёт</button><button id="aiText">Получить текст</button></div><small role="status" id="aiSaved"></small><div id="aiOutput"></div></section>`,
      );
      $("Jump").onclick = (e) => {
        const target = e.target.dataset.go;
        if (target) {
          const el = $(target);
          (el.closest("section") || el).scrollIntoView({ block: "start" });
        }
      };
      r.refreshReport = () => {
        const result = personal(r);
        $("Title").textContent = result.title;
        $("Saved").textContent = "";
        $("Output").replaceChildren();
        $("Text").onclick = () =>
          transfer(
            $("Output"),
            "Скачать отчёт",
            result.body,
            "Doodle-Coach-40.txt",
          );
        $("Keep").onclick = () => {
          const entries = history(r).filter((t) => t.body !== result.body);
          const ok = r.save(
            "coachHistory",
            [
              {
                ...result,
                title: new Date().toLocaleDateString() + " · " + result.title,
              },
              ...entries,
            ].slice(0, 10),
          );
          $("Saved").textContent = ok
            ? "Сохранено в «Мои отчёты»."
            : "Нет места. Получите текст отчёта.";
          if (ok) history(r);
        };
      };
      r.refreshReport();
    },
  });
  Object.assign(api, { personal });
  // MORE
  return api;
})();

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
  function interval(duration, start, length) {
    if (
      ![duration, start, length].every(Number.isFinite) ||
      start < 0 ||
      start >= duration ||
      length <= 0 ||
      length > 1800
    )
      return null;
    return { start, len: Math.min(duration - start, length) };
  }
  function tail(duration, seconds) {
    return interval(duration, Math.max(0, duration - seconds), seconds);
  }
  function measurements(original, edits) {
    return original.map(([time, hp], i) =>
      edits.has(i) ? [time, edits.get(i), true] : [time, hp],
    );
  }
  function quality(r) {
    const { clean, noise } = r.summary;
    const tips = [];
    if (r.demo)
      tips.push(
        "Демо на тестовой шкале. В исходной записи HP падает вдвое на второй секунде.",
      );
    if (clean.length < 2)
      tips.push("Недостаточно замеров. Укажите HP хотя бы на двух кадрах.");
    else if (clean.length < r.samples.length * 0.7)
      tips.push(
        "На многих кадрах шкала скрыта. Сверьте начало и конец потери HP.",
      );
    if (noise)
      tips.push(
        "Одиночные провалы исключены из расчёта. Их можно вернуть вручную.",
      );
    if (r.edits?.size) tips.push("Ручных поправок HP · " + r.edits.size);
    if (r.offers.some((o) => !o.confirmed))
      tips.push("Неподтверждённые карты не участвуют в сравнении.");
    return tips;
  }
  function corrections(r) {
    const { $, v, points, edits } = r;
    const panel = $("HealthEdit");
    const fmt = (t) => stamp(t) + "." + Math.floor((t * 10) % 10);
    panel.innerHTML = `<summary>Проверить и исправить HP</summary><p>Выберите замер. Можно заменить значение или исключить кадр с перекрытой шкалой.</p>
    <label>Момент записи<select id="aiMoment">${points.map(([t, h, manual], i) => `<option value="${i}">${fmt(t)} · ${h === null ? "—" : h + "%"}${manual ? " ✓" : ""}</option>`).join("")}</select></label>
    <canvas id="aiSample" aria-label="Кадр записи"></canvas>
    <div class="tokens"><button id="aiPrev">← Назад</button><button id="aiNext">Вперёд →</button></div>
    <form id="aiSetHP"><label>HP стены, %<input id="aiValue" type="number" inputmode="numeric" min="0" max="100" step="1" required></label>
    <div class="tokens"><button class="btn">Применить</button><button type="button" id="aiSkip">Исключить</button><button type="button" id="aiUndo">Вернуть замер</button></div></form><small role="status" id="aiEdited"></small>`;
    const select = $("Moment"),
      img = $("Sample");
    img.width = r.w;
    img.height = r.h;
    const preview = async () => {
      const i = (r.moment = +select.value);
      $("Prev").disabled = i === 0;
      $("Next").disabled = i === points.length - 1;
      $("Value").value = points[i][1] ?? "";
      $("Undo").disabled = !edits.has(i);
      $("Edited").textContent = "";
      v.pause();
      img.hidden = true;
      try {
        await seek(v, points[i][0], r.signal);
        if (
          !panel.isConnected ||
          r.signal.aborted ||
          i !== r.moment ||
          Math.abs(v.currentTime - points[i][0]) > 0.05
        )
          return;
        img.getContext("2d").drawImage(v, 0, 0, img.width, img.height);
        img.hidden = false;
      } catch {
        if (panel.isConnected) $("Edited").textContent = "Кадр недоступен.";
      }
    };
    select.onchange = preview;
    $("Prev").onclick = () => {
      select.selectedIndex--;
      preview();
    };
    $("Next").onclick = () => {
      select.selectedIndex++;
      preview();
    };
    const apply = (value) => {
      const i = +select.value;
      if (value === undefined) edits.delete(i);
      else edits.set(i, value);
      r.moment = i;
      r.editOpen = true;
      r.render();
      $("HealthEdit").scrollIntoView({ block: "nearest" });
    };
    $("SetHP").onsubmit = (e) => {
      e.preventDefault();
      apply($("Value").valueAsNumber);
    };
    $("Skip").onclick = () => apply(null);
    $("Undo").onclick = () => apply(undefined);
    panel.ontoggle = () => {
      if (!panel.isConnected) return;
      if (panel.open) {
        select.selectedIndex =
          r.moment ??
          points.reduce(
            (best, p, i) =>
              Math.abs(p[0] - v.currentTime) <
              Math.abs(points[best][0] - v.currentTime)
                ? i
                : best,
            0,
          );
        preview();
        if (r.editOpen) $("Edited").textContent = "Расчёт обновлён.";
      } else r.moment = undefined;
      r.editOpen = false;
    };
    if (r.editOpen) panel.open = true;
  }
  function show(root, { c, esc, read, save, onStop, scanBox, gemName }) {
    root.innerHTML =
      heading(
        "Doodle AI Coach 3.0",
        "Проверьте бой или составьте план для аккаунта. Видео остаётся на устройстве.",
      ) +
      `<div class="labgrid coach"><section class="sheet">
      <div id="aiDrop">
        <label id="aiPicker">
          <input id="aiFile" multiple type="file" accept="video/*" aria-label="Выбрать видео">
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="26" height="22" rx="5"/><path d="M13 11l8 5-8 5z"/></svg>
          <span id="aiPickText">Выбрать видео</span>
          <span id="aiFilename" translate="no"></span>
          <span id="aiHint">До 6 записей · MP4, WebM</span>
        </label>
        <div id="aiExample"><button id="aiDemo">Попробовать на примере</button><small>4 секунды · тестовая шкала HP</small></div>
      </div>
      <div id="aiQueue" hidden></div><p role="status" id="aiState"></p>
      <div id="aiClip" hidden>
        <video controls playsinline muted id="aiPlayer"></video>
        <fieldset id="aiRange"><legend>Сколько взять с конца записи?</legend>
        <div id="aiPresets"><button aria-label="Последние 30 секунд" data-last="30">30 с</button><button aria-label="Последние 60 секунд" data-last="60">60 с</button><button aria-label="Последние 90 секунд" data-last="90">90 с</button><button data-last="0">Всё видео</button></div>
        <p id="aiSpan"></p>
        <details id="aiCustom"><summary>Задать свой интервал</summary>
          <div class="fields"><label>Начало, с<input type="number" id="aiStart" min="0" step="any" value="0"></label><label>Длительность, с<input id="aiLen" type="number" step="any" min="0" max="1800" value="90"></label></div>
          <button id="aiBefore">До текущего кадра · 60 с</button><small>Можно разобрать до 30 минут за раз. На длинной записи проверяйте короткие меню вручную.</small>
        </details></fieldset>
        <div class="tokens"><button class="btn" id="aiGo" disabled>Разобрать бой</button><button id="aiStop" hidden disabled>Остановить</button></div>
        <progress id="aiProgress" value="0" max="1" hidden></progress>
        <div id="aiOptions"></div>
      </div>
      <details id="aiLoadout"><summary>Загрузить сборку со скриншотов</summary></details><div id="aiEditor"></div>
      <a href="#film">Ручной разбор</a>
      </section>
      <div id="aiResult"><section class="sheet"><h2>Как получить совет</h2>
      <ol class="aiSteps"><li>Выберите запись боя. По умолчанию разберём последние 90 секунд.</li>
      <li>Нажмите «Разобрать бой». Проверьте потери HP и подтвердите выбранные карты.</li>
      <li>Проверьте этап на миниатюре, укажите противника и сравните сборки.</li></ol>
      <small>Лучше всего читаются светлое поле, зелёная шкала стены и красная панель с таймером. Распознавание мобов экспериментальное.</small></section></div></div>`;
    const $ = (id) => root.querySelector("#ai" + id),
      v = $("Player"),
      prior = $("Result").innerHTML;
    let url,
      job,
      report,
      preset = 90,
      demo = false;
    const selection = () =>
      interval(v.duration, $("Start").valueAsNumber, $("Len").valueAsNumber);
    const buttons = [...$("Presets").querySelectorAll("button")];
    const updateRange = () => {
      const segment = selection();
      $("Go").disabled = !segment || !!job || !!v.error;
      $("Span").textContent = segment
        ? (preset ? "Конец боя" : "Фрагмент") +
          " · " +
          stamp(segment.start) +
          " – " +
          stamp(segment.start + segment.len)
        : "Укажите начало в пределах видео и длительность до 1800 секунд.";
      for (const b of buttons) {
        const seconds = Number(b.dataset.last);
        b.disabled = seconds === 0 ? v.duration > 1800 : v.duration <= seconds;
        b.setAttribute("aria-pressed", String(seconds === preset));
      }
    };
    function choose(segment, key) {
      if (!segment) return;
      preset = key;
      $("Start").value = segment.start;
      $("Len").value = segment.len;
      updateRange();
    }
    $("Presets").onclick = (e) => {
      const b = e.target.closest("[data-last]");
      if (!b || b.disabled) return;
      const seconds = Number(b.dataset.last);
      choose(tail(v.duration, seconds || v.duration), seconds);
    };
    $("Start").oninput = $("Len").oninput = () => {
      preset = null;
      updateRange();
    };
    $("Before").onclick = () => {
      v.pause();
      if (v.currentTime <= 0)
        return info("Перемотайте видео к концу нужного фрагмента.");
      choose(tail(v.currentTime, 60), null);
      info("Выбрано до текущего кадра.");
    };
    function busy(active) {
      $("Stop").hidden = $("Stop").disabled = !active;
      $("Progress").hidden = !active;
      $("Range").disabled = active;
      for (const input of $("Options").querySelectorAll("input"))
        input.disabled = active;
      v.controls = !active;
      updateRange();
    }
    const stop = () => {
      report?.abort();
      report = null;
      job?.abort();
      job = null;
      busy(false);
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
    const env = { $, v, c, esc, read, save, info, scanBox, gemName };
    for (const m of stages) m.setup?.(env);
    function loadVideo(file, isExample = false) {
      if (file && file.type && !file.type.startsWith("video/"))
        return info("Выберите видео в формате MP4 или WebM.");
      stop();
      demo = isExample;
      $("Result").innerHTML = prior;
      $("Clip").hidden = true;
      $("Go").disabled = true;
      $("Custom").open = false;
      $("PickText").textContent = "Выбрать другое видео";
      $("Filename").textContent = demo ? "Демо · HP" : file.name;
      $("Hint").hidden = $("Example").hidden = true;
      $("Drop").classList.add("picked");
      $("Progress").value = 0;
      for (const m of stages) m.reset?.(env);
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file);
      info("Читаю запись…");
      v.src = url;
    }
    let files = [],
      current = 0,
      batch = false,
      results = [];
    function displayQueue() {
      const box = $("Queue");
      box.hidden = files.length < 2;
      if (box.hidden) {
        box.replaceChildren();
        return;
      }
      box.innerHTML = `<h3>Очередь · ${current + 1} / ${files.length}</h3>
      <p>Пакетный разбор использует конец каждой записи, до 90 секунд. Сводки остаются до смены очереди. Перед переключением сохраните нужные правки в «Мои отчёты».</p>
      ${files.map((f, i) => `<button data-index="${i}" aria-pressed="${current === i}" ${batch ? "disabled" : ""}><b>${i + 1} · ${esc(f.name)}</b><br>${esc(results[i] || "Открыть")}</button>`).join("")}
      <button id="aiBatch" class="btn">${batch ? "Остановить очередь" : "Разобрать все"}</button>`;
      box
        .querySelectorAll("[data-index]")
        .forEach((b) => (b.onclick = () => openAt(+b.dataset.index)));
      $("Batch").onclick = () => {
        if (batch) {
          batch = false;
          stop();
          displayQueue();
          info("Очередь остановлена.");
          return;
        }
        batch = true;
        results = [];
        openAt(0);
      };
    }
    function openAt(index) {
      current = index;
      loadVideo(files[index]);
      displayQueue();
    }
    function enqueue(list) {
      const chosen = Array.from(list);
      if (!chosen.length) return;
      if (
        chosen.length > 6 ||
        chosen.some((x) => x.type && !x.type.startsWith("video/"))
      )
        return info("Выберите от одной до шести видеозаписей.");
      files = chosen;
      batch = false;
      results = [];
      openAt(0);
    }
    $("File").onchange = (e) => {
      enqueue(e.target.files);
      e.target.value = "";
    };
    $("Picker").ondragover = (e) => {
      e.preventDefault();
      $("Picker").classList.add("drag");
    };
    $("Picker").ondragleave = () => $("Picker").classList.remove("drag");
    $("Picker").ondrop = (e) => {
      e.preventDefault();
      $("Picker").classList.remove("drag");
      enqueue(e.dataTransfer.files);
    };
    $("Demo").onclick = async (e) => {
      batch = false;
      files = [];
      displayQueue();
      const btn = e.currentTarget,
        previous = url;
      btn.disabled = true;
      try {
        const response = await fetch("assets/coach-demo.webm");
        if (!response.ok) throw Error();
        const sample = await response.blob();
        if (btn.isConnected && url === previous) loadVideo(sample, true);
      } catch {
        if (btn.isConnected && url === previous)
          info("Пример недоступен. Выберите свою запись.");
      } finally {
        btn.disabled = false;
      }
    };
    v.onloadedmetadata = () => {
      if (
        !Number.isFinite(v.duration) ||
        v.duration <= 0 ||
        !v.videoWidth ||
        !v.videoHeight
      ) {
        batch = false;
        displayQueue();
        info("Не удалось прочитать видео. Попробуйте другую запись.");
        $("Example").hidden = false;
        return;
      }
      $("Clip").hidden = false;
      choose(tail(v.duration, 90), v.duration > 90 ? 90 : 0);
      info("Запись готова · " + stamp(v.duration));
      if (demo || batch) $("Go").click();
      else if (innerWidth < 740) $("State").scrollIntoView({ block: "start" });
    };
    v.onerror = () => {
      if (!root.contains(v)) return;
      batch = false;
      displayQueue();
      stop();
      $("Go").disabled = true;
      $("Example").hidden = false;
      $("Clip").hidden = true;
      info("Не удалось открыть запись. Попробуйте MP4 или WebM.");
    };
    $("Stop").onclick = () => {
      batch = false;
      displayQueue();
      stop();
      info("Анализ остановлен.");
    };
    $("Go").onclick = async () => {
      const selected = selection();
      if (!selected || job) return;
      const { start, len } = selected;
      stop();
      job = new AbortController();
      const { signal } = job;
      v.pause();
      $("Progress").value = 0;
      busy(true);
      $("Result").innerHTML = "";
      const canvas = document.createElement("canvas"),
        w = (canvas.width = Math.min(480, v.videoWidth)),
        h = (canvas.height = Math.min(
          1280,
          Math.round((v.videoHeight * w) / v.videoWidth),
        )),
        ctx = canvas.getContext("2d", { willReadFrequently: true });
      const samples = [],
        n = $("Dense").checked
          ? Math.min(3600, Math.ceil(len * 4))
          : Math.min(1800, Math.ceil(len * 2)),
        run = { ...env, demo, signal, w, h, canvas, ctx, samples, start, len };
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
          for (const m of stages) {
            const work = m.frame?.(run, sample, p, i);
            if (work?.then) await work;
            if (signal.aborted) return;
          }
          if (sample.menu) sample.bar = null;
          $("Progress").value = (i + 1) / n;
          info("Кадр " + (i + 1) + " / " + n);
        }
        const original = health(samples, w);
        run.edits = new Map();
        run.marks = [];
        for (const m of stages) {
          await m.finish?.(run);
          if (signal.aborted) return;
        }
        run.render = () => {
          run.briefText=null;
          run.drawBrief=null;
          run.rematchResult=null;
          run.stopReplay?.();
          run.endPractice?.();
          run.cancelChat?.();
          run.cancelClip?.();
          run.stock = env.stock;
          run.c = env.c;
          run.imported = env.imported;
          run.points = measurements(original, run.edits);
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
            `<section class="sheet" id="aiWall"><h2>Здоровье стены</h2>${
              clean.length
                ? `<strong>${clean.length > 1 ? clean[0][1] + "% → " : ""}${clean.at(-1)[1]}%</strong><svg viewBox="0 0 308 108" fill="currentColor" style="color:var(--purple)">${plot}</svg><p>Оценка по длине зелёной полосы. Если края обрезаны, за полную шкалу может быть принята максимальная видимая длина. Пропущено кадров · ${gaps} / ${n}</p>${rows
                    .slice(0, 6)
                    .map(
                      (r) =>
                        `<button data-seek="${r.at}">${stamp(r.at)} · −${r.drop} п. п.</button>`,
                    )
                    .join("")}`
                : "Шкала не найдена. Проверьте область вручную."
            }<details id="aiHealthEdit"></details></section>`;
          corrections(run);
          for (const m of stages) m.render?.(run);
          run.syncHub?.();
        };
        env.refresh = () => {
          if (!signal.aborted) {
            run.c = env.c;
            run.imported = env.imported;
            run.render();
          }
        };
        run.render();
        if (files.length > 1 && !demo) {
          results[current] = $("Title").textContent;
          if (batch && current + 1 < files.length) {
            openAt(current + 1);
            return;
          }
          batch = false;
          displayQueue();
        }
        info("Разбор готов.");
        $("Result").scrollIntoView({ block: "start" });
        v.currentTime = start;
      } catch (e) {
        if (!signal.aborted) {
          batch = false;
          displayQueue();
          console.error(e);
          info(
            "Не удалось прочитать фрагмент. Попробуйте более короткую запись.",
          );
        }
      } finally {
        run.closeDetector?.();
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
        v.pause();
        v.currentTime = +b.dataset.seek;
        v.scrollIntoView({ block: "center" });
      }
    };
  }
  Object.assign(api, { show, band, health, stamp, interval, tail });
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
    if (min > 136) return null;
    const best = scores.indexOf(min);
    // At low resolution 5 and 6 can have similar occupancy. Look for the
    // closed left edge of the lower loop, away from both horizontal strokes.
    if (best === 5 || best === 6) {
      let joined = 0;
      for (const f of [0.59, 0.66, 0.73]) {
        const row = c + Math.floor((d - c) * f);
        for (let col = a; col < a + Math.ceil((b - a) * 0.3); col++)
          if (white(col, row)) { joined++; break; }
      }
      if (joined === 3) return 6;
      if (joined < 2) return 5;
    }
    return best;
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
      const previous = marks.at(-1)?.[1] || 0;
      if (h.wave && h.wave === other.wave && h.wave > previous) {
        const next = samples.slice(i, i + 8).map(s => s.hud?.wave).filter(Boolean);
        const support = next.filter(w => w === h.wave).length;
        const returns = next.filter(w => w < h.wave).length;
        if (support > returns && (returns < 2 || support >= 5))
          marks.push([at, h.wave]);
      }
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
  // A selected card expands beyond the panel outline. In this short transition
  // its white body can fill the gutters used by the normal edge detector.
  function expandedSlot(data, w, h, slots) {
    const white = Array(slots).fill(0);
    for (let i = 0; i < slots; i++)
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 16; x++) {
          const offset =
            4 *
            (Math.floor(h * (0.432 + y * 0.006)) * w +
              Math.floor((w * (i + 0.22 + x * 0.036)) / slots));
          if (Math.min(data[offset], data[offset + 1], data[offset + 2]) >= 210)
            white[i]++;
        }
    const sorted = [...white].sort((a, b) => b - a);
    return sorted[0] >= 168 && sorted[1] <= 68 ? white.indexOf(sorted[0]) : -1;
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
  function identify(text, legal) {
    const plain = (s) =>
      s
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-я0-9]/g, "");
    const a = plain(text);
    if (!a) return "";
    const matches = ids().filter(
      (id) =>
        Sim.card(id).role !== "skill" &&
        [Sim.card(id).en, Sim.card(id).ru].some((n) => n && plain(n) === a),
    );
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) {
      const possible = matches.filter((k) => legal?.includes(k));
      return possible.length === 1 ? possible[0] : "";
    }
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
      const width = (v.videoWidth || v.width) / count;
      ctx.drawImage(
        v,
        (k + 0.5) * width - width * 0.295,
        (v.videoHeight || v.height) / 2 - width * 0.863,
        width * 0.59,
        width * 0.185,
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
  // Read only the stage badge, never bare numbers from the wave counter or timer.
  function stageNumber(text) {
    const value = text
      .normalize("NFKC")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[‘’'"|.,\s]+|[|.,;'’"\s]+$/g, "");
    const m =
      /^(?:stage|этап|уровень|stufe|nivel|niveau|fase)\s*(?:No|[#.:–-])?\s*([1-9]\d{0,2})$/iu.exec(
        value,
      );
    return m ? Number(m[1]) : null;
  }
  function stageVote(readings) {
    const counts = new Map();
    for (const n of readings) if (n) counts.set(n, 1 + (counts.get(n) || 0));
    const [stage, count] = [...counts].sort((a, b) => b[1] - a[1])[0] || [];
    return count >= 2 && count * 2 > readings.filter(Boolean).length
      ? stage
      : null;
  }
  function stageBadge(r, s, p, dim = false) {
    const { w, v } = r,
      scale = w / 480;
    let score = 0,
      center;
    const first = 18,
      last = Math.min(190, (r.h * 110) / w);
    for (let y = first; y <= last; y++) {
      let total = 0,
        dark = 0;
      let textRows = 0;
      for (const dy of [-4, 0, 4]) {
        let row = 0;
        for (let x = 396; x < 451; x += 2) {
          const i =
            (Math.floor((y + dy) * scale) * w + Math.floor(x * scale)) * 4;
          if (Math.max(p[i], p[i + 1], p[i + 2]) < (dim ? 80 : 155)) row++;
        }
        if (row >= 2 && row < 21) textRows++;
        dark += row;
      }
      if (textRows < 2 || dark < 7 || dark > 53) continue;
      for (let x = 396; x < 451; x += 2)
        for (const dy of [-10, -9, 9, 10]) {
          const i =
            (Math.floor((y + dy) * scale) * w + Math.floor(x * scale)) * 4;
          if (Math.min(p[i], p[i + 1], p[i + 2]) > (dim ? 110 : 184)) total++;
        }
      let outline = 0;
      for (let x = 398; x < 447; x += 4)
        for (const dy of [-17, 17]) {
          const i =
            (Math.floor((y + dy) * scale) * w + Math.floor(x * scale)) * 4;
          if (p[i + 1] < 150) outline++;
        }
      const weight =
        total +
        dark +
        outline +
        10 * textRows +
        (s.hud && Math.abs(y - s.hud.y) <= 9 ? 40 : 0);
      if (total >= 78 && weight > score) {
        score = weight;
        center = y;
      }
    }
    if (!center) return dim ? null : stageBadge(r, s, p, true);
    const image = document.createElement("canvas");
    image.width = 376;
    image.height = 136;
    const ctx = image.getContext("2d"),
      ratio = v.videoWidth / 480;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 376, 136);
    ctx.drawImage(
      v,
      390 * ratio,
      (center - 10) * ratio,
      66 * ratio,
      20 * ratio,
      23,
      18,
      330,
      100,
    );
    // Suppress coloured ornaments on the right of the black-on-white badge.
    const pixels = ctx.getImageData(0, 0, image.width, image.height),
      data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const high = Math.max(data[i], data[i + 1], data[i + 2]);
      if (dim) for (let k = i; k < i + 3; k++) data[k] *= 2;
      if (!dim && high - Math.min(data[i], data[i + 1], data[i + 2]) > 36)
        data[i] = data[i + 1] = data[i + 2] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return image;
  }
  async function readStage(r, worker) {
    const readings = [];
    for (const { at, image } of r.badges) {
      if (r.signal.aborted) return;
      const { data } = await localOCR(worker.recognize(image), r.signal);
      const n = stageNumber(data.text);
      if (n) readings.push({ at, n, image });
    }
    const winner = stageVote(readings.map((x) => x.n));
    r.detectedStage = winner;
    r.evidence = readings.find((x) => x.n === winner) || readings[0];
    r.badges = [];
  }
  function stageSource(r) {
    return r.profileStage
      ? "Из профиля"
      : r.manualStage
        ? "Введено вручную"
        : r.detectedStage
          ? "С видео"
          : "Этап не распознан";
  }
  const stageOf = (r) => r.manualStage ?? r.detectedStage ?? null;
  function showStage(r) {
    const { $ } = r,
      n = stageOf(r);
    const form = $("StageForm");
    form.innerHTML = `<label>Этап боя<input type="number" inputmode="numeric" id="aiStage" value="${n ?? ""}" required min="1" max="999" step="1" placeholder="№"></label>
    <div><button>Применить</button>${!n ? '<button type="button" id="aiProfileStage">Взять из профиля</button>' : ""}${r.manualStage ? '<button type="button" id="aiResetStage">Сбросить</button>' : ""}</div>
    <p>${stageSource(r)}${!n ? ". Укажите номер, чтобы сравнить сборки для своего этапа." : ""}</p>`;
    if (r.evidence) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.seek = r.evidence.at;
      b.className = "aiBadge";
      b.setAttribute("aria-label", "Показать этап на видео");
      b.append(r.evidence.image, stamp(r.evidence.at));
      form.append(b);
    }
    const apply = (value, profile = false) => {
      r.profileStage = profile;
      r.manualStage = value;
      r.render();
      $("Stage").focus({ preventScroll: true });
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      apply($("Stage").valueAsNumber);
    };
    if ($("ResetStage")) $("ResetStage").onclick = () => apply(null);
    if ($("ProfileStage"))
      $("ProfileStage").onclick = () => apply(r.c.stage, true);
  }
  Object.assign(api, { stageNumber, stageVote, stageBadge, stageOf });
  // Keep short low-contrast flashes available for review. A title, a pick,
  // or a sustained grid is enough to keep the menu in the main timeline.
  function uncertainMenu(o, hmTitle) {
    return o.last - o.at < 0.9 && o.contrast < 72 &&
      o.selected < 0 && !o.keys.some(Boolean) &&
      !(o.text || []).some((text) => hmTitle(text));
  }
  Object.assign(api, { uncertainMenu });
  async function scanCards(r) {
    const { $, v, w, h, ctx, signal, offers } = r;
    if (!offers.length && !r.badges.length && !r.scenes.length) return;
    let worker;
    try {
      if ($("OCR")?.checked) {
        try {
          const status = document.createElement("span");
          r.info("Читаю этап и названия карт…");
          worker = await localOCR(Reader.create(status), signal);
          if (signal.aborted) return;
          await worker.setParameters({ tessedit_pageseg_mode: "6" });
          await readStage(r, worker);
          await readScenes(r, worker);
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
          const votes = [];
          for (
            let q = last + 0.09;
            q <= Math.min(v.duration - 0.01, after + 0.2);
            q += 0.09
          ) {
            await seek(v, q, signal);
            if (signal.aborted) return;
            ctx.drawImage(v, 0, 0, w, h);
            const pixels = ctx.getImageData(0, 0, w, h).data;
            let selected = pick(panels(pixels, w, h, slots));
            const fallback = selected < 0;
            if (fallback) selected = expandedSlot(pixels, w, h, slots);
            if (selected !== -1) votes.push({ selected, at: q, fallback });
          }
          Object.assign(
            offer,
            chooseSlot(
              votes.filter(
                (v) =>
                  !v.fallback ||
                  votes.filter((x) => x.selected === v.selected).length >= 2,
              ),
            ),
          );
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
        if (worker && offer.selected >= 0 && !r.ocrFailed && !signal.aborted) {
          try {
            await seek(v, offer.at, signal);
            const crop = cardBody(v, slots, offer.selected);
            const { data } = await localOCR(worker.recognize(crop), signal);
            offer.body = data.text.replace(/\s+/g, " ").trim().slice(0, 320);
            offer.exact = !!offer.key;
            if (!offer.key)
              offer.keys[offer.selected] = offer.key = nearCard(
                offer.text[offer.selected] || "",
              );
          } catch {
            offer.body = "";
          }
        }
      }
      for (let i = offers.length - 1; i >= 0; i--) {
        if (uncertainMenu(offers[i], Field.readHM))
          r.uncertain.unshift(offers.splice(i, 1)[0]);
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
          ? "<small>Этап и карты можно распознать на сайте. Здесь доступен ручной ввод.</small>"
          : `<label><input id="aiOCR" type="checkbox" checked> Распознать этап, режим, итог и карты на устройстве ${bundledOCR() ? "" : "(первая загрузка около 12 МБ)"}</label>`;
    },
    init(r) {
      r.offers = [];
      r.uncertain = [];
      r.badges = [];
      r.scenes = [];
      r.rankSamples = [];
    },
    frame(r, s, p) {
      const { w, h, offers } = r;
      if (
        h >= w &&
        r.$("OCR")?.checked &&
        (s.at === r.start ||
          s.at >= r.start + r.len - Math.max(4, r.len / 100)) &&
        (!r.scenes.length || s.at - r.scenes.at(-1).at >= 1)
      ) {
        const image = document.createElement("canvas");
        image.width = w;
        image.height = Math.round(h * 0.46);
        image.getContext("2d").drawImage(r.canvas, 0, 0);
        r.scenes.push({ at: s.at, image });
        if (r.scenes.length > 4) r.scenes.splice(1, 1);
      }
      if (
        h >= w &&
        w >= 245 &&
        r.$("OCR")?.checked &&
        r.badges.length < 5 &&
        (!r.badges.length || s.at - r.badges.at(-1).at >= r.len / 6)
      ) {
        const image = stageBadge(r, s, p);
        if (image) r.badges.push({ image, at: s.at });
      }
      if (
        h >= w &&
        r.$("OCR")?.checked &&
        r.$("ReadBoss")?.checked &&
        r.len > 8 &&
        r.rankSamples.length < 5 &&
        s.at - r.start >= (r.len * (r.rankSamples.length + 1)) / 6 &&
        s.at < r.start + r.len - 3
      ) {
        const image = document.createElement("canvas");
        image.width = w;
        image.height = Math.round(h * 0.38);
        image.getContext("2d").drawImage(r.canvas, 0, 0);
        r.rankSamples.push({ image, at: s.at });
      }
      if (h < w * 1.35) return;
      let contrast;
      const last = offers.at(-1),
        slots = [3, 4].find((k) => {
          const values = panels(p, w, h, k);
          contrast = values.reduce((a, b) => a + b) / k;
          return Math.min(...values) > 23 && contrast > 38;
        });
      if (slots) {
        s.menu = true;
        if (last && !last.after) {
          last.contrast = Math.max(last.contrast, contrast);
          if (last.imgs?.length && s.at - last.at <= 0.9)
            last.imgs = capture(r, slots);
          last.last = s.at;
          return;
        }
        if (offers.length >= 48) r.capped = true;
        if (offers.length < 48)
          offers.push({
            slots,
            contrast,
            at: s.at,
            last: s.at,
            imgs: r.$("OCR")?.checked ? capture(r, slots) : [],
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
        `<section class="sheet"><h2>Выбор навыков · ${offers.length}</h2>${r.capped ? "<p>Достигнут предел 48 меню. Добавьте пропущенные вручную или сократите отрывок.</p>" : ""}<p>${r.ocrFailed ? "Не удалось прочитать текст. " : ""}Проверяйте выбор по анимации. Подтвердите карту перед расчётом. На записи могут быть пропущены короткие меню.</p><div id="aiCards"></div><button id="aiAdd">Добавить выбор на этом кадре</button></section>`,
      );
      const wrap = $("Cards");
      if (r.uncertain.length) {
        const review = document.createElement("details");
        review.id = "aiUncertain";
        review.innerHTML =
          '<summary>Проверить спорные кадры · ' + r.uncertain.length +
          '</summary><p>Короткие вспышки без распознанной карты или выбора. В расчёт не входят.</p>' +
          r.uncertain.map((o, i) =>
            '<div class="tokens"><button data-seek="' + o.at + '">' + stamp(o.at) +
            ' · К кадру</button><button data-restore-menu="' + i +
            '">Вернуть в разбор</button></div>').join("");
        review.onclick = (e) => {
          const index = e.target.dataset.restoreMenu;
          if (index == null) return;
          if (offers.length >= 64) return r.info("Достигнут предел записей.");
          const [o] = r.uncertain.splice(+index, 1);
          o.open = true;
          offers.push(o);
          offers.sort((a, b) => a.at - b.at);
          r.render();
          $("Cards").querySelectorAll("details")[offers.indexOf(o)]?.scrollIntoView({block:"center"});
        };
        wrap.after(review);
      }
      const draft = route(r.c, offers, r.mode);
      if (offers.length) {
        wrap.innerHTML = `<p>Порядок выбора · ${offers.filter((o) => o.confirmed).length} из ${offers.length} подтверждено</p><div class="tokens">${draft.map((x, i) => `<button data-index="${i}">${stamp(x.at)} · ${x.confirmed ? "✓ " : "? "}${label(x.key)}</button>`).join("")}</div><p>Знак вопроса означает, что нужно проверить кадр. Пропущенные меню можно добавить вручную.</p>`;
        wrap.querySelectorAll("[data-index]").forEach(
          (b) =>
            (b.onclick = () => {
              const el = wrap.querySelectorAll("details")[+b.dataset.index];
              el.open = true;
              el.scrollIntoView({ block: "center" });
            }),
        );
      }
      offers.forEach((o, i) => {
        if (!o.confirmed) o.key = draft[i].key;
        const block = document.createElement("details");
        block.open = !!o.open;
        block.innerHTML = `<summary>${stamp(o.at)} · ${o.confirmed ? "✓ " : ""}${label(o.key)}</summary><button data-seek="${o.pickedAt ?? o.at}">К кадру</button><p>${o.selected >= 0 ? "По анимации · " + (1 + o.selected) : "Выбор не распознан"}</p><ol>${(o.text || []).map((t, k) => `<li translate="no">${esc(t) || "?"} · ${label(o.keys[k])}</li>`).join("")}</ol><label>Выбранная карта<select>${choices(o)}</select></label><label>Секунда выбора<input data-when type="number" step="any" min="0" max="${r.v.duration}" value="${o.at}"></label><button data-ok>Подтвердить</button><button data-del>Удалить</button>`;
        const selector = block.querySelector("select");
        const detail = document.createElement("div");
        selector.closest("label").after(detail);
        const check = document.createElement("label");
        check.textContent =
          "Эффект на экране · уточните текст и подтвердите карту";
        const input = document.createElement("input");
        input.maxLength = 320;
        input.value = o.edited ?? o.body ?? "";
        input.setAttribute("data-effect", "");
        check.append(input);
        detail.before(check);
        const explain = () => {
          const key = selector.value;
          const card = key && !key.startsWith("s") ? Sim.card(key) : null;
          const fromVideo =
            o.selected >= 0 && o.keys[o.selected] === key && key;
          detail.innerHTML = lines(
            [
              fromVideo
                ? o.exact
                  ? "Название и анимация совпали."
                  : "Похожее название. Сверьте кадр."
                : "",
              o.body ? "Распознано · " + esc(o.body) : "",
              ...(card
                ? auditEffect(input.value, card.detail || card.effect).map(
                    (t) =>
                      `<strong>Сверьте кадр. ${esc(t)}</strong> · <a href="#archive/${key.replace(".", "/")}">Проверить источники</a>`,
                  )
                : []),
              card
                ? "Справочник · " +
                  esc(card.detail || card.effect || "Эффект уточняется")
                : key
                  ? "Изучение навыка · " + esc(label(key))
                  : "",
              card
                ? `<a href="#skill/${key.replace(".", "/")}">Условия и источники</a>`
                : "",
            ].filter(Boolean),
          );
        };
        input.oninput = explain;
        selector.onchange = explain;
        explain();
        block.querySelector("[data-ok]").onclick = () => {
          const when = block.querySelector("[data-when]");
          if (!when.reportValidity() || !Number.isFinite(when.valueAsNumber))
            return;
          if (o.at !== when.valueAsNumber) {
            o.at = when.valueAsNumber;
            delete o.pickedAt;
            offers.sort((a, b) => a.at - b.at);
          }
          o.edited = input.value.trim();
          o.key = block.querySelector("select").value;
          o.batch = false;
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
        if (offers.length >= 64) return r.info("Достигнут предел записей.");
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
        `<details><summary>Разметить моба на кадре</summary><p>Снимите кадр, выберите размер рамки и коснитесь центра цели. Метки хранятся до замены записи или закрытия страницы.</p><button id="aiSnap">Снять кадр</button><div class="fields"><label>Класс<select id="aiClass"><option value="0">Фон</option>${Sim.monsters.map((m, i) => `<option value="${i + 1}">${m[0]}</option>`).join("")}</select></label><label>Ранг<select id="aiRank">${rankNames.map((name, i) => `<option value="${i}">${name}</option>`).join("")}</select></label><label>Размер рамки, % ширины<input id="aiSize" type="range" min="4" max="35" value="13"></label></div><canvas id="aiBox" style="max-height:none;display:none;cursor:crosshair"></canvas><div><button id="aiPortrait" type="button" disabled>Снимок в бестиарий</button><small id="aiPortraitStatus" role="status">Выберите моба и выделите его на кадре. Фрагмент сохранится только на устройстве.</small></div><label><input id="aiLearn" type="checkbox"> Учиться на этой отметке. Сохранить миниатюру 12 × 12 в оттенках серого и средний цвет на устройстве</label><p id="aiLearned"></p><details><summary>База примеров</summary><p>Для предположения о ранге нужны хотя бы три похожих образца одного вида с согласованным рангом. Отмечайте разные кадры.</p><div id="aiBank"></div></details><button id="aiForget">Забыть примеры</button><button id="aiSave" disabled>Сохранить отметку</button><div id="aiNotes"></div><button id="aiExport">Разметка JSON</button><div id="aiData"></div></details>`;
      const box = $("Box"),
        ctx = box.getContext("2d"),
        still = document.createElement("canvas");
      let at, x, y, n;
      const examples = (env.examples = validExamples(env.read("vision", [])));
      function saveExamples(write = true) {
        const ok = !write || env.save("vision", examples);
        $("Learned").textContent =
          "Примеров · " +
          examples.length +
          " / 60. Для поиска похожих силуэтов добавьте от трёх разных кадров одной цели и примеры фона. Повторите анализ." +
          (ok ? "" : " Нет места, изменения только на этой странице.");
        $("Forget").disabled = !examples.length;
        env.coverage?.();
        $("Bank").innerHTML = examples
          .map(
            (e, i) =>
              `<button data-remove="${i}">Удалить · ${Sim.monsters[e.foe - 1]?.[0] || "Фон"} · ${rankNames[e.rank] || rankNames[0]}</button>`,
          )
          .join("");
        $("Bank").onclick = (e) => {
          if (e.target.dataset.remove != null) {
            examples.splice(+e.target.dataset.remove, 1);
            saveExamples();
          }
        };
      }
      env.saveExamples = saveExamples;
      saveExamples(false);
      $("Forget").onclick = () => {
        examples.length = 0;
        saveExamples();
      };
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
        $("Portrait").disabled = !n?.foe;
        $("PortraitStatus").textContent = n?.foe
          ? (Creatures.thumbnail("mob-" + n.foe)
              ? "Заменить снимок · "
              : "Сохранить на устройстве · ") + Sim.monsters[n.foe - 1][0]
          : "Для сохранения снимка выберите моба вместо фона.";
        if (!n) return;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#00ffad";
        ctx.strokeRect(n.x, n.y, n.side, n.side);
        $("Save").disabled = false;
      }
      $("Portrait").onclick = () => {
        if (!n?.foe) return;
        const ok = Creatures.saveFrame(still, n);
        $("PortraitStatus").textContent = ok
          ? "Снимок сохранён · " +
            Sim.monsters[n.foe - 1][0] +
            ". Удалить можно в бестиарии."
          : "Не удалось сохранить снимок. Проверьте свободное место.";
        if (ok) {
          env.enemyIndex = n.foe - 1;
          env.coverage?.();
        }
      };
      env.clearNote = () => {
        $("Portrait").disabled = true;
        $("PortraitStatus").textContent = "";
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
        if ($("Learn").checked) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 12;
          const cx = cv.getContext("2d");
          cx.drawImage(still, n.x, n.y, n.side, n.side, 0, 0, 12, 12);
          const data = cx.getImageData(0, 0, 12, 12).data;
          const ex = {
            foe: n.foe,
            rank: n.foe ? +$("Rank").value : 0,
            side: Math.round(n.side / 2),
            tone: tone(data, 12, 6, 6, 12),
            pixels: Array.from({ length: 144 }, (_, i) =>
              Math.round(
                data[4 * i] * 0.299 +
                  data[4 * i + 1] * 0.587 +
                  data[4 * i + 2] * 0.114,
              ),
            ),
          };
          if (!features(ex.pixels))
            return env.info("Нужен более контрастный фрагмент.");
          if (examples.length >= 60) return env.info("Уже есть 60 примеров.");
          if (
            examples.some((e) => e.pixels.every((x, j) => x === ex.pixels[j]))
          )
            return env.info("Этот образец уже есть в базе.");
          examples.push(ex);
          noteTraining.set(n, ex);
          saveExamples();
        }
        n.rank = n.foe ? +$("Rank").value : 0;
        env.notes.push(n);
        drawNotes(env);
        env.refresh?.();
        $("Save").disabled = true;
      };
      $("Notes").onclick = (e) => {
        if (e.target.dataset.undo !== undefined) {
          const [note] = env.notes.splice(+e.target.dataset.undo, 1);
          const i = examples.indexOf(noteTraining.get(note));
          if (i >= 0) {
            examples.splice(i, 1);
            saveExamples();
          }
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
  // Every window samples the same 2x2 means. A quarter-integer is exact in
  // Float32, so sharing this plane does not change classifier inputs.
  function meanPlane(gray) {
    const plane = new Float32Array(gray.length);
    for (let i = 0; i < gray.length - 241; i++)
      plane[i] = (gray[i] + gray[i + 1] + gray[i + 240] + gray[i + 241]) * 0.25;
    return plane;
  }
  const windowOffsets = new Map();
  function sampleOffsets(side) {
    let offsets = windowOffsets.get(side);
    if (!offsets) {
      const axis = Array.from({ length: 12 }, (_, i) =>
        Math.floor(((i - 5.5) * side) / 12 - 0.5),
      );
      offsets = Int32Array.from(
        axis.flatMap((y) => axis.map((x) => y * 240 + x)),
      );
      windowOffsets.set(side, offsets);
    }
    return offsets;
  }
  function classify(gray, x, y, side, vec, hidden) {
    return classifyWindow(
      meanPlane(gray),
      sampleOffsets(side),
      x,
      y,
      side,
      vec,
      hidden,
    );
  }
  function classifyWindow(plane, offsets, x, y, side, vec, hidden, layers = CoachModel.layers) {
    let sum = 0,
      sq = 0;
    const center = y * 240 + x;
    for (let i = 0; i < 144; i++) {
      const v = plane[center + offsets[i]];
      sum += v;
      sq += v * v;
      vec[i] = v;
    }
    const mean = sum / 144;
    if (mean < 135 || sq / 144 - mean * mean < 165) return null;
    for (let i = 0; i < 144; i++) vec[i] = (vec[i] - mean) / 48;
    const [[weights, bias], [output, base]] = layers;
    // Four independent accumulators reuse the input vector. Keep the
    // original summation order for every neuron and the original rounding.
    let i = 0;
    for (; i + 3 < hidden.length; i += 4) {
      const a = weights[i],
        b = weights[i + 1],
        c = weights[i + 2],
        d = weights[i + 3];
      let p = bias[i],
        q = bias[i + 1],
        r = bias[i + 2],
        s = bias[i + 3];
      for (let j = 0; j < 144; j++) {
        const v = vec[j];
        p += a[j] * v;
        q += b[j] * v;
        r += c[j] * v;
        s += d[j] * v;
      }
      hidden[i] = Math.max(0, p);
      hidden[i + 1] = Math.max(0, q);
      hidden[i + 2] = Math.max(0, r);
      hidden[i + 3] = Math.max(0, s);
    }
    for (; i < hidden.length; i++) {
      let val = bias[i];
      for (let j = 0; j < 144; j++) val += weights[i][j] * vec[j];
      hidden[i] = Math.max(0, val);
    }
    const logits = base.slice();
    let winner = 0;
    for (let i = 0; i < base.length; i++) {
      for (let j = 0; j < hidden.length; j++)
        logits[i] += output[i][j] * hidden[j];
      if (logits[i] > logits[winner]) winner = i;
    }
    if (!winner || side >= 32 !== (CoachModel.ids[winner] === 3)) return null;
    const score =
      1 / logits.reduce((s, v) => s + Math.exp(v - logits[winner]), 0);
    return score >= 0.95
      ? { foe: CoachModel.ids[winner], x, y, side, score }
      : null;
  }
  // Match a visible part of a mob even when adjacent enemies obscure the outline.
  // Contrast-normalized 16x16 correlation. Reject weak candidates with a cheap
  // 8x8 projection before computing all 256 terms at the original resolution.
  function anchorSearch(gray, h, hits, plane) {
    const filters = CoachModel.anchors;
    if (!filters?.length) return;
    const offsets = [],
      weights = [];
    for (let y = 0; y < 16; y += 2)
      for (let x = 0; x < 16; x += 2) offsets.push(y * 240 + x);
    for (const f of filters) {
      const row = [];
      for (let y = 0; y < 16; y += 2)
        for (let x = 0; x < 16; x += 2) {
          const i = y * 16 + x,
            w = f.weights;
          row.push((w[i] + w[i + 1] + w[i + 16] + w[i + 17]) / 2);
        }
      weights.push(Float32Array.from(row));
    }
    const large = hits.filter((o) => o.foe === 3);
    const limits = { 2: 0.72, 3: 0.56, 10: 0.62, 12: 0.69 };

    // For each x parity the window moves by one 2x2 cell. Add the
    // entering column and subtract the leaving column instead of resampling
    // all 64 cells to reject flat background. Keep the scan order unchanged.
    const totals = new Float64Array(2),
      energies = new Float64Array(2);
    const first = Math.ceil(h * 0.14) - 8;
    const columns = [new Float64Array(239), new Float64Array(239)];
    const squares = [new Float64Array(239), new Float64Array(239)];
    for (let y = first + 8; y < h * 0.765; y++) {
      const startRow = (y - 8) * 240;
      const col = columns[y % 2],
        colSq = squares[y % 2];
      if (y - 8 < first + 2)
        for (let r = 0; r < 16; r += 2)
          for (let i = 0; i < 239; i++) {
            const v = plane[startRow + r * 240 + i];
            col[i] += v;
            colSq[i] += v * v;
          }
      else
        for (let i = 0; i < 239; i++) {
          const prev = plane[startRow - 480 + i],
            next = plane[startRow + 14 * 240 + i];
          col[i] += next - prev;
          colSq[i] += next * next - prev * prev;
        }
      totals.fill(0);
      energies.fill(0);
      for (let i = 0; i < 14; i++) {
        totals[i % 2] += col[i];
        energies[i % 2] += colSq[i];
      }
      for (let x = 8; x <= 232; x++) {
        const left = x - 8,
          start = startRow + left,
          parity = x % 2;
        totals[parity] += col[left + 14];
        energies[parity] += colSq[left + 14];
        const sum = totals[parity],
          mean = sum / 64,
          energy = energies[parity] - sum * mean;
        totals[parity] -= col[left];
        energies[parity] -= colSq[left];
        if (mean < 110 || energy < 6400) continue;
        const rough = 0.36 * Math.sqrt(energy);
        for (let k = 0; k < filters.length; k++) {
          let dot = 0;
          const row = weights[k];
          for (let i = 0; i < 64; i++)
            dot += row[i] * (plane[start + offsets[i]] - mean);
          if (dot < rough) continue;
          const { weights: w, foe, dy } = filters[k];
          let full = 0,
            norm = 0;
          for (let r = 0; r < 16; r++)
            for (let c = 0; c < 16; c++) {
              const v = gray[start + r * 240 + c] - mean;
              full += w[r * 16 + c] * v;
              norm += v * v;
            }
          const corr = full / Math.sqrt(norm);
          const cutoff = limits[foe];
          if (foe === 3 && corr >= 0.44) {
            for (const p of large)
              if (Math.abs(p.x - x) <= 10 && Math.abs(p.y - y) <= 10)
                p.supported = true;
          }
          if (corr >= cutoff)
            hits.push({
              foe,
              x,
              y: y - dy,
              side: foe === 3 ? 36 : 24,
              score: corr,
              anchor: true,
            });
        }
      }
    }
    // A wide window frequently mistakes overlapping smaller mobs or spell
    // effects for a golem. Require independent evidence in its central area.
    for (let i = hits.length - 1; i >= 0; i--) {
      const p = hits[i];
      if (p.foe === 3 && !p.anchor && !p.supported) hits.splice(i, 1);
    }
  }
  function detect(gray, h, net = [], crowd = false) {
    if (h < 310) return [];
    const vec = new Float32Array(144),
      hidden = new Float32Array(CoachModel.layers[0][1].length),
      hits = [];
    const plane = meanPlane(gray);
    const stride = crowd ? 3 : 4;
    for (const side of crowd ? [20, 24, 28, 32, 36, 40] : [24, 36]) {
      const offsets = sampleOffsets(side);
      for (let y = Math.ceil(h * 0.14); y < h * 0.765; y += stride)
        for (let x = side / 2; x <= 240 - side / 2; x += stride) {
          const p = classifyWindow(plane, offsets, x, y, side, vec, hidden);
          if (p && (!crowd || p.score >= 0.985)) hits.push(p);
        }
    }
    anchorSearch(gray, h, hits, plane);
    if (net.length) personalWindows(gray, h, net, hits);
    const found = [];
    const priority = (p) => (p.local && p.score >= 0.9 ? 2 : p.anchor ? 1 : 0);
    for (const obj of hits.sort(
      (a, b) => priority(b) - priority(a) || b.score - a.score,
    )) {
      if (
        found.some(
          (b) =>
            Math.hypot(obj.x - b.x, obj.y - b.y) <
            (obj.anchor && b.anchor
              ? obj.foe === 3 && b.foe === 3
                ? 17
                : 12
              : Math.min(b.side, obj.side) * (crowd ? 0.56 : 0.69)),
        )
      )
        continue;
      if (
        !obj.local &&
        !obj.anchor &&
        !hits.some(
          (b) =>
            (b.x !== obj.x || b.y !== obj.y) &&
            obj.foe === b.foe &&
            Math.hypot(obj.x - b.x, obj.y - b.y) <= 6,
        )
      )
        continue;
      found.push(obj);
      if (found.length === 20) break;
    }
    // Independent weights, shared training recordings. Never suppress the
    // original box or override a player correction on a disagreement.
    if (CoachModel.verifier) {
      const second = new Float32Array(CoachModel.verifier[0][1].length);
      for (const p of found) {
        if (p.local || p.transfer || p.x < p.side/2 || p.x > 240-p.side/2) continue;
        const other = classifyWindow(plane, sampleOffsets(p.side), p.x, p.y,
          p.side, vec, second, CoachModel.verifier);
        p.second = other?.foe || 0;
      }
    }
    return found;
  }
  // Associate boxes by time and position. Two enemies of one species can
  // occupy the same frame and receive different manual decisions.
  function sightingIndex(tracks) {
    const index = new Map();
    tracks.forEach((t, i) => {
      for (const p of t.path) index.set([p.at, p.x, p.y, p.foe].join("/"), i);
    });
    return index;
  }
  function filterSightings(samples, index, choices, mode) {
    const frames = [],
      species = new Map();
    for (const s of samples) {
      if (!s.objects) continue;
      const objects = [],
        seen = new Set();
      for (const o of s.objects) {
        const track = index.get([s.at, o.x, o.y, o.foe].join("/"));
        const choice = choices.get(track);
        if (mode === "short" && track !== undefined) continue;
        if (mode === "long" && (track === undefined || choice === 0)) continue;
        if (mode === "verified" && !choice) continue;
        const foe = choice || o.foe;
        objects.push({ ...o, foe, track, choice });
        seen.add(foe);
      }
      if (!objects.length && mode !== "all") continue;
      const frame = { at: s.at, objects };
      frames.push(frame);
      for (const id of seen) {
        if (!species.has(id)) species.set(id, []);
        species.get(id).push(frame);
      }
    }
    return { frames, species };
  }
  Object.assign(api, { filterSightings, sightingIndex });
  stages.push({
    setup({ $ }) {
      $("Options").insertAdjacentHTML(
        "beforeend",
        `<label><input id="aiDetect" type="checkbox" checked> Искать мобов · бета</label><label><input id="aiCrowd" type="checkbox"> Плотные волны · поиск в шести размерах, медленнее</label>`,
      );
    },
    init(r) {
      r.detect = r.$("Detect").checked;
      r.crowd = r.$("Crowd").checked;
      r.net = train(r.examples);
      startDetector(r);
      const cv = document.createElement("canvas");
      cv.width = 240;
      r.height = cv.height = Math.round((r.h * 240) / r.w);
      r.small = cv.getContext("2d", { willReadFrequently: true });
    },
    async frame(r, s) {
      if (
        !r.detect ||
        s.menu ||
        r.height < 310 ||
        (r.samples.length - 1) % Math.max(1, Math.ceil(r.len / 240))
      )
        return;
      const { small, height } = r;
      small.drawImage(r.canvas, 0, 0, 240, height);
      const data = small.getImageData(0, 0, 240, height).data,
        gray = new Uint8Array(240 * height);
      for (let i = 0, j = 0; i < gray.length; i++, j += 4)
        gray[i] = Math.round(
          data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114,
        );
      const boxes = await r.detectOffThread?.(gray, height, r.crowd);
      if (r.signal.aborted) return;
      if (boxes) r.workerUsed = true;
      s.objects = (boxes ?? detect(gray, height, r.net, r.crowd)).filter((o) => {
        o.tone = tone(data, 240, o.x, o.y, o.side);
        const refs = r.net.filter((n) => n.foe === o.foe && n.tone);
        const distance = Math.min(...refs.map((n) => colorGap(n.tone, o.tone)));
        o.tint = distance <= 42;
        return !refs.length || distance < 90;
      });
      const previous = r.samples.at(-2);
      for (const o of previous?.objects || []) o.flash = flash(data, o);
    },
    render(r) {
      const { $, samples } = r;
      if (!r.detect) return;
      const trackMap = sightingIndex(r.originalTracks);
      const scanned = samples.some((s) => s.objects);
      const hasBoxes = samples.some((s) => s.objects?.length);
      if (!samples.length) return;
      const noScan =
        r.height < 310
          ? "Для поиска мобов нужна вертикальная запись боя."
          : "На этих кадрах поиск мобов не выполнялся.";

      $("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet" id="aiSightings"><h2>Мобы по кадрам · бета</h2>
        ${
          hasBoxes
            ? `<label class="aiFilter">Показывать
          <select id="aiHitMode">
            <option value="all">Все совпадения</option>
            <option value="long">От трёх наблюдений</option>
            <option value="short">Один или два кадра</option>
            <option value="verified">Подтверждённые мной</option>
          </select></label>`
            : ""
        }
        <p id="aiHitHint" aria-live="polite"></p>
        <div class="aiSpecies" id="aiHitSpecies"></div>
        <button id="aiInspect">${scanned ? "Все виды на ближайшем кадре" : "Просмотреть кадры"}</button>
        <div id="aiBrowser" hidden>
          <div class="aiPaging"><button id="aiPrevHit" aria-label="Предыдущий кадр">←</button><strong id="aiPosition" aria-live="polite"></strong><button id="aiNextHit" aria-label="Следующий кадр">→</button></div>
          <p id="aiBoxInfo" role="status"></p>
          <canvas id="aiOverlay" style="max-height:none"></canvas>
          <div id="aiSources"></div>
        </div>
        <details><summary>Как читать рамки</summary>
          <p>Исправления вида учитываются сразу. Исключённые рамки видны только в режиме «Все совпадения». Даже длинный след может оказаться ошибкой. Пунктир означает совпадение по части силуэта. Сплошная рамка показывает результат поиска по целому силуэту или по вашим образцам.</p>
          <p>Базовая модель ищет четыре вида. Остальные требуют личных примеров. Проверяйте совпадения в разделе «Проверка мобов».</p>
          <p><span>Примеров с отражениями</span> · ${r.net.length}</p>
          <p>На пяти тестовых кадрах обычный поиск нашёл 13 из 20 отмеченных скелетов. Ещё восемь рамок вне разметки. Режим плотных волн нашёл 12 из 20, ещё девять рамок вне разметки.</p>
        </details>
        ${[2, 3]
          .map((rank) => {
            const at = samples.find((s) =>
              s.objects?.some((o) => o.rank === rank),
            )?.at;
            return at == null
              ? ""
              : `<p><button data-seek="${at}">${rankNames[rank]}? · ${stamp(at)}</button> Сходство с вашими примерами. Проверьте кадр.</p>`;
          })
          .join("")}</section>`,
      );
      const box = $("Overlay"),
        position = $("Position"),
        info = $("BoxInfo"),
        sources = $("Sources");
      let buttons, available;
      let frames,
        foe,
        index,
        request = 0;
      const showFrame = async (target) => {
        if (!frames?.[target]) return;
        index = target;
        const s = frames[index],
          token = ++request;
        const objects = (s.objects || []).filter((o) => !foe || o.foe === foe);
        $("Browser").hidden = false;
        $("PrevHit").disabled = index === 0;
        $("NextHit").disabled = index === frames.length - 1;
        position.textContent = `${index + 1} / ${frames.length} · ${stamp(s.at)}`;
        for (const b of buttons)
          b.setAttribute("aria-pressed", String(+b.dataset.foe === foe));
        sources.replaceChildren();
        box.style.display = "none";
        info.textContent = "Загрузка кадра…";
        r.v.pause();
        try {
          await seek(r.v, s.at, r.signal);
          if (token !== request || !box.isConnected) return;
          if (Math.abs(r.v.currentTime - s.at) > 0.08) throw Error("seek");
        } catch {
          if (token === request)
            info.textContent = "Кадр недоступен. Повторите выбор.";
          return;
        }
        box.width = 480;
        box.height = r.height * 2;
        const ctx = box.getContext("2d");
        ctx.drawImage(r.v, 0, 0, 480, box.height);
        ctx.lineWidth = 3;
        ctx.font = "bold 17px sans-serif";
        ctx.textAlign = "center";
        info.textContent = !s.objects
          ? noScan
          : objects.length
            ? "Номера рамок совпадают с номерами под кадром."
            : "На этом кадре совпадений нет.";
        objects.forEach((o, i) => {
          const x = o.x * 2 - o.side,
            y = o.y * 2 - o.side;
          const color = o.anchor ? "#08645c" : "#5732b1";
          ctx.setLineDash(o.anchor ? [7, 3] : []);
          ctx.strokeStyle = color;
          ctx.strokeRect(x, y, o.side * 2, o.side * 2);
          const left = Math.max(0, Math.min(450, x));
          ctx.fillStyle = color;
          ctx.fillRect(left, y - 22, 30, 22);
          ctx.fillStyle = "white";
          ctx.fillText(String(i + 1), left + 15, y - 5);
          const row = document.createElement("div");
          const tag = document.createElement("b");
          tag.textContent = i + 1;
          tag.style.backgroundColor = color;
          const species = document.createElement("span");
          species.textContent = Sim.monsters[o.foe - 1][0];
          const method = document.createElement("small");
          method.textContent = o.anchor
            ? "Часть силуэта"
            : o.local || o.transfer
              ? "Личный пример"
              : "Силуэт";
          if (o.second !== undefined && o.choice == null)
            method.textContent += o.second === o.foe
              ? " · вторая сеть согласна"
              : o.second ? " · проверьте, возможен " + Sim.monsters[o.second-1][0]
              : " · вторая сеть не уверена";
          row.append(tag, species, method);
          if (o.track !== undefined) {
            const check = document.createElement("button");
            check.dataset.reviewTrack = o.track;
            check.textContent =
              o.choice === 0
                ? "Исключено"
                : o.choice
                  ? "Подтверждено"
                  : "Проверить";
            check.onclick = () => {
              r.returnLoss = null;
              r.trackIndex = o.track;
              r.trackOpen = true;
              r.returnFrame = { at: s.at };
              r.render();
              const panel = $("TrackReview");
              panel.querySelector("summary").focus({ preventScroll: true });
              panel.scrollIntoView({ block: "center" });
            };
            row.append(check);
          }
          sources.append(row);
        });
        box.setAttribute("aria-label", position.textContent);
        box.style.display = "block";
      };
      const mode = $("HitMode");
      function update() {
        ++request;
        $("Browser").hidden = true;
        const current = mode?.value || "all";
        r.sightingMode = current;
        const list = filterSightings(
          samples,
          trackMap,
          r.trackChoices,
          current,
        );
        available = scanned ? list.frames : samples;
        $("HitHint").textContent = !scanned
          ? noScan
          : !hasBoxes
            ? "Совпадений нет. Если видны противники, добавьте личные примеры."
            : !available.length
              ? current === "verified"
                ? "Сначала подтвердите вид в разделе «Проверка мобов»."
                : "Нет совпадений по выбранному фильтру."
              : "Выберите вид. Число рядом с названием показывает количество кадров.";
        $("Inspect").disabled = !available.length;
        buttons = [];
        for (const [id, matches] of list.species) {
          const button = document.createElement("button");
          button.dataset.foe = id;
          button.setAttribute("aria-pressed", "false");
          const name = document.createElement("span"),
            count = document.createElement("b");
          name.textContent = Sim.monsters[id - 1][0];
          count.textContent = matches.length;
          button.append(name, count);
          button.onclick = () => {
            foe = id;
            frames = matches;
            showFrame(0);
          };
          buttons.push(button);
        }
        $("HitSpecies").replaceChildren(...buttons);
        return list;
      }
      if (mode) {
        mode.value = r.sightingMode || "all";
        mode.onchange = update;
      }
      const nearest = (time) =>
        frames.reduce(
          (best, s, i) =>
            Math.abs(s.at - time) < Math.abs(frames[best].at - time) ? i : best,
          0,
        );
      update();
      $("Inspect").onclick = () => {
        foe = 0;
        frames = available;
        showFrame(nearest(r.v.currentTime));
      };
      r.backToFrame = () => {
        const saved = r.returnFrame;
        if (!saved) return;
        r.returnFrame = null;
        const panel = $("TrackReview");
        if (panel) panel.open = false;
        r.trackOpen = false;
        if (mode) mode.value = "all";
        const list = update();
        foe = 0;
        frames = list.frames;
        showFrame(nearest(saved.at));
        $("Inspect").focus({ preventScroll: true });
        $("Inspect").scrollIntoView({ block: "center" });
      };
      $("PrevHit").onclick = () => showFrame(index - 1);
      $("NextHit").onclick = () => showFrame(index + 1);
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
  // Only reconnect after a single miss when position and colour agree.
  // No synthetic observation is added at the missing timestamp.
  function reconnect(track, obj, at) {
    const b = track.path.at(-1), a = track.path.at(-2);
    const dt = at - b.at;
    if (!a || dt <= 0 || dt > 1.25 || track.foe !== obj.foe ||
        !b.tone || !obj.tone || colorGap(b.tone, obj.tone) > 32) return false;
    const ratio = Math.min(2, dt / (b.at - a.at));
    return Math.hypot(obj.x - b.x - ratio * (b.x - a.x),
      obj.y - b.y - ratio * (b.y - a.y)) <= 6 + dt * 5;
  }
  // Greedy nearest-neighbour matching with one observation per track per sample.
  function follow(samples, height) {
    const all = [];
    let active = [], missed = [];
    for (const s of samples) {
      if (s.menu) {
        active = [];
        missed = [];
        continue;
      }
      if (!s.objects) continue;
      const next = [];
      for (const obj of s.objects) {
        let nearest = null,
          dist = Infinity;
        for (const t of active) {
          const last = t.path.at(-1),
            dt = s.at - last.at;
          if (t.foe !== obj.foe || dt <= 0 || dt > 1.25) continue;
          const prev = t.path.at(-2);
          const fraction = prev ? Math.min(1, dt / (last.at - prev.at)) : 0;
          const dx = prev ? (last.x - prev.x) * fraction : 0,
            dy = prev ? (last.y - prev.y) * fraction : 0;
          const color = colorGap(last.tone, obj.tone);
          if (
            color > 80 ||
            Math.hypot(last.x - obj.x, last.y - obj.y) > 6 + dt * 28
          )
            continue;
          const d =
            Math.hypot(last.x + dx - obj.x, last.y + dy - obj.y) + color * 0.08;
          if (d < dist && d <= 6 + dt * 28) {
            dist = d;
            nearest = t;
          }
        }
        if (!nearest && missed.length) {
          const candidates = missed.filter(t => reconnect(t, obj, s.at));
          if (candidates.length === 1 &&
              s.objects.filter(o => reconnect(candidates[0], o, s.at)).length === 1) {
            nearest = candidates[0];
            nearest.rejoinedAt = s.at;
          }
        }
        if (!nearest) {
          nearest = { foe: obj.foe, path: [] };
          all.push(nearest);
        } else if (active.includes(nearest)) active.splice(active.indexOf(nearest), 1);
        nearest.path.push({ ...obj, at: s.at });
        next.push(nearest);
      }
      missed = active.filter(t => t.path.length >= 2 && t.rejoinedAt == null &&
        !s.objects.some(o => o.foe === t.foe &&
          Math.hypot(o.x - t.path.at(-1).x, o.y - t.path.at(-1).y) < 32));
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
          tinted: p.filter((q) => q.tint).length >= 2,
          hit: p.find((q) => q.flash)?.at,
          close: p.some((q) => q.y >= height * 0.69),
        };
      })
      .sort((a, b) => b.path.length - a.path.length);
  }
  stages.push({
    finish(r) {
      r.originalTracks = r.tracks = follow(r.samples, r.height);
      r.trackChoices = new Map();
    },
    render(r) {
      if (!r.detect) return;
      const tracks = r.tracks;
      r.$("Result").insertAdjacentHTML(
        "beforeend",
        `<section class="sheet"><h2>Движение · ${tracks.length}</h2><p>От трёх наблюдений. Допускается один пропуск при совпадении цвета и движения. Путь указан в процентах высоты экрана. Остановка может быть паузой, красная вспышка — эффектом навыка. По ним нельзя измерить точный урон или длительность контроля.</p>${
          tracks.length
            ? tracks
                .slice(0, 8)
                .map(
                  (t) =>
                    `<div><button data-seek="${t.at}">${stamp(t.at)}–${stamp(t.end)} · ${Sim.monsters[t.foe - 1][0]}</button><p>${t.tinted ? "Цвет совпадает · " : ""}${t.still ? "Без движения" : t.advance + "% ↓"}${t.close ? " · у стены" : ""}</p>${t.hit !== undefined ? `<button data-seek="${t.hit}">Возможное попадание</button>` : ""}</div>`,
                )
                .join("")
            : "Нет устойчивых совпадений. Попробуйте фрагмент до 90 секунд."
        }</section>`,
      );
    },
  });
  Object.assign(api, { follow, flash });
  function chronology({
    marks,
    summary,
    offers,
    tracks,
    notes,
    start,
    len,
    points = [],
  }) {
    const events = [];
    const add = (at, type, text, source) =>
      events.push({ at: +at.toFixed(3), type, text, source });
    for (const [at, n, manual] of marks)
      add(at, "wave", "Волна " + n, manual ? "Игрок" : "Панель");
    for (const [at, hp, manual] of points)
      if (manual)
        add(
          at,
          "wall",
          hp === null ? "Замер исключён" : "HP · " + hp + "%",
          "Игрок",
        );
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
      add(
        t.at,
        "mob",
        name + (t.still ? " · остановка" : ""),
        t.verified ? "Игрок" : "Гипотеза",
      );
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
            {
              format: "doodle-events-1",
              start: r.start,
              len: r.len,
              stage: stageOf(r),
              stageSource: stageSource(r),
              events,
            },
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
    const hardCards = observed.some((i) => i > 15);
    if (c.normalOnly && hardCards)
      problems.push(
        "Карты ХМ в обычном режиме. Проверьте режим и выбор навыков.",
      );
    const hm = c.hm || (!c.normalOnly && hardCards);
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
    const stage = stageOf(r);
    const { config, path, problems, observed } = confirmed(
      {
        ...r.c,
        ...(!r.c.hm ? { slots: 4, limit: 4, reduction: 20 } : {}),
        ...r.rules,
        ...(stage && stage <= 100 ? { stage } : {}),
        hm: r.mode ? r.mode === 2 : r.c.hm,
        normalOnly: r.mode === 1,
      },
      r.offers,
    );
    if (stage > 100)
      problems.push(
        "Симулятор поддерживает этапы 1–100. Для этого этапа сравнение недоступно.",
      );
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
          "Противник — " +
            m[0] +
            ". Попробуйте заменить навыки «" +
            bad.map(spell).join("», «") +
            "».",
        );
    }
    const foes = [
      ...new Set(
        [
          foe,
          ...(r.extra || []),
          ...(r.tracks || []).filter((t) => t.verified).map((t) => t.foe),
          ...r.notes
            .filter((n) => n.at >= r.start && n.at <= r.start + r.len)
            .map((n) => n.foe),
        ].filter((id) => Sim.monsters[id - 1]),
      ),
    ];
    const threats = foes.map((id) => enemyRisk(id, config));
    for (const risk of threats)
      if (risk.id !== foe && risk.bad.length) tips.push(risk.text);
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
      threats,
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
        `<section class="sheet" id="aiReview"><h2>Разбор потерь</h2><form id="aiStageForm"></form><div class="fields"><label>Исход боя<select id="aiOutcome">${options(outcome, r.outcome)}</select></label><label>Что происходило<select id="aiScenario">${options(scenarios, r.scenario)}</select></label></div><label>Подтверждённый противник<select id="aiFoe">${options(["Не определён", ...Sim.monsters.map((m) => m[0])], r.foe)}</select></label><p>${d.observed.length ? "По подтверждённым картам" : "Из профиля"} · ${d.config.skills.map(spell).join(" · ")}</p><h3>Наблюдения</h3>${lines(d.findings)}${d.peak ? `<button data-seek="${Math.max(r.start, d.peak.at - 2)}">Перед спадом HP</button>` : ""}${d.problems.length ? "<h3>Проверьте порядок</h3>" + lines(d.problems) : ""}<h3>Что проверить</h3>${lines(d.tips)}<small>Причину нельзя установить по одной шкале HP. Выводы зависят от ваших отметок и данных справочника.</small></section>`,
      );
      showStage(r);
      $("StageForm").insertAdjacentHTML(
        "afterend",
        `<label>Режим<select id="aiMode">${options(["Авто · " + (d.config.hm ? "ХМ" : "Обычный"), "Обычный", "ХМ"], r.mode)}</select></label><p>${sceneInfo(r)}</p>`,
      );
      $("Mode").onchange = (e) => {
        r.mode = +e.target.value;
        r.render();
      };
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
    return (
      result.wins +
      "/" +
      (result.count || 12) +
      " · HP " +
      Math.round(result.wall * 100) +
      "%"
    );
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
        d.config,
        r.stock,
        d.config.skills,
        d.path,
        d.problems,
        d.foe,
        d.threats.map((x) => x.id),
        d.scenario,
        stageOf(r),
        r.offers.map((o) => [o.at, o.key, !!o.confirmed, o.keys]),
      ]);
      if (key !== r.trialKey) {
        r.trial = null;
        r.missed = new Map();
        r.ranked = null;
        r.kit = null;
        r.purchases = null;
        r.replay = null;
        r.rating = null;
        r.branches = null;
        r.priorities = null;
        r.robust = null;
        r.complete = null;
        r.controlAudit = r.chance = r.waste = r.regret = null;
        r.trialKey = key;
      }
      $("Review").insertAdjacentHTML(
        "afterend",
        `<section class="sheet" id="aiTrials"><h2>Проверка замен</h2><p>${stageOf(r) ? "Этап " + stageOf(r) + " · " + stageSource(r) : "Укажите этап для расчёта"} · ${d.config.hm ? "Hard Mode" : "Обычный"} · ${d.config.skills.map(spell).join(" / ")}</p><p>Навыки сравниваются с автоматической прокачкой, следующая карта — отдельно с фиксированным порядком подтверждённых улучшений. Расчёт приблизительный. Параметры берутся из профиля.</p><button id="aiTry" class="btn">Сравнить варианты</button><div id="aiCompare" role="status"></div></section>`,
      );
      const out = $("Compare");
      if (!stageOf(r) || stageOf(r) > 100) {
        $("Try").disabled = true;
        return;
      }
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
    const title = `${r.demo ? "Демо · " : r.outcome ? outcome[r.outcome] + " · " : ""}${stageOf(r) ? "Этап " + stageOf(r) + " · " + stageSource(r) : "Этап не распознан"} · HP ${hp}`;
    const notes = [
      "Doodle AI Coach 190.0 · " + title,
      ...(r.gameVersion?["Версия игры · "+r.gameVersion]:[]),
      stamp(r.start) +
        "–" +
        stamp(r.start + r.len) +
        " · " +
        scenarios[d.scenario],
      (d.config.hm ? "ХМ" : "Обычный режим") + " · " + sceneInfo(r),
      "Замеры HP · " + s.clean.length + " / " + r.samples.length,
      r.imported ? "Сборка со снимка · " + r.imported : "Сборка из профиля",
      "Подтверждено карт · " + count + " / " + offers.length,
      (d.observed.length ? "Навыки по картам" : "Навыки из профиля") +
        " · " +
        d.config.skills.map(spell).join(", "),
      d.path.length ? "Порядок · " + d.path.map(label).join(" → ") : "",
      "",
      ...quality(r),
      ...d.findings,
      ...episodeReport(r),
      ...(r.marks?.length ? waveRows(r).map(w=>w.text.join(" · ")) : []),
      ...(r.briefText?["План следующей попытки",...r.briefText]:[]),
      ...(r.controlAudit?.text || []),
      ...(r.rematchResult?["Одна замена после поражения · модель",...r.rematchResult.text]:[]),
      ...d.threats.map((x) => x.text),
      ...(d.config.hm ? [ruleText(d.config)] : []),
      ...d.problems,
      ...d.tips,
      "",
      ...(r.trial
        ? ["Приблизительный прогноз симулятора", ...simulationText(r.trial)]
        : ["Сравнение замен не запускалось."]),
      "",
      ...offers
        .filter((o) => o.confirmed && (o.edited ?? o.body))
        .map(
          (o) =>
            stamp(o.at) +
            (o.edited != null && o.edited !== o.body
              ? " · Текст игрока · "
              : " · OCR выбранной позиции · ") +
            (o.edited ?? o.body),
        ),
      ...r.offers.map(
        (o, i) =>
          stamp(o.at) +
          " · выбор " +
          (i + 1) +
          " · " +
          (o.confirmed ? label(o.key) : "не подтверждено"),
      ),
      ...auditNotes(r),
      ...damageLines(r),
      ...causes(r).map((x) => x.text),
      ...nextThree(r).map(
        (x, i) => i + 1 + ". " + x.source + " · " + x.title + " · " + x.text,
      ),
      ...(r.chance?.text || []),
      ...(r.waste
        ? [
            "Промахи модели · " +
              r.waste.misses +
              " · иммунитет " +
              r.waste.immune,
            ...r.waste.rows.map(
              (x) =>
                spell(x.id) + " · избыток " + x.over + " · блок " + x.blocked,
            ),
          ]
        : []),
      "План на следующие бои",
      ...practice(r),
      ...(r.rating?.text || []),
      ...(r.branches?.text || []),
      ...(r.priorities?.text || []),
      ...(r.complete?.text || []),
      ...(r.robust?.text || []),
      ...(r.kit?.text || []),
      ...(r.purchases?.text || []),
      ...(r.replay?.text || []),
      ...(r.ranked?.text || []),
      ...(r.missed?.values() || []),
      ...(typeof Field === "undefined"
        ? []
        : Field.timelineAdvice(r, stageOf(r)).map(
            (x) => stamp(x.at) + " · " + x.text,
          )),
      ...moments(r).map((x) => stamp(x.at) + " · " + x.text),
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
          .slice(0, 30)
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
        ) {
          history(env);
          env.updateLearning?.();
          env.updateStudy?.();
          env.refreshWins?.();
        } else env.info("Не удалось изменить историю.");
      };
      row.ontoggle = () => {
        if (row.open && !body.childElementCount)
          transfer(body, "Скачать отчёт", t.body, "coach.txt");
      };
      row.append(head, body, remove);
      wrap.append(row);
    }
    if (!items.length) wrap.textContent = "Сохранённых отчётов нет.";
    ledger(env, items);
    return items;
  }
  stages.push({
    setup(env) {
      env
        .$("Editor")
        .insertAdjacentHTML(
          "beforeend",
          `<details id="aiArchive"><summary>Мои отчёты</summary><p>До 30 разборов на устройстве. Отчёт не содержит видео и кадров.</p><div id="aiLedger"></div><div id="aiHistory"></div></details>`,
        );
      history(env);
    },
    render(r) {
      const { $, offers } = r,
        open = offers.filter((o) => !o.confirmed).length;
      $("Result").insertAdjacentHTML(
        "afterbegin",
        `<section class="sheet aiTop"><small>DOODLE AI COACH · 190.0</small><h2>Итоги боя</h2><p id="aiTitle"></p><div class="aiStats"><div><b>${r.summary.clean.length}/${r.samples.length}</b>замеров HP</div><div><b>${offers.length - open}/${offers.length}</b>карт проверено</div><div><b>${r.tracks.length}</b>траекторий</div></div><p id="aiQuality">${quality(r).join(" ")}</p><div class="tokens" id="aiJump"><button data-go="Plan">План</button><button data-go="Review">Этап</button><button data-go="Wall">Проверить HP</button><button data-go="Feed">Лента</button><button data-go="Cards">Карты · ${open}</button><button data-go="Trials">Замены</button>${stageOf(r) && stageOf(r) <= 100 ? '<button data-go="Search">Подбор</button>' : ""}<button data-go="Player">К видео</button></div><div class="tokens"><button id="aiKeep" class="btn">Сохранить отчёт</button><button id="aiText">Получить текст</button></div><small role="status" id="aiSaved"></small><div id="aiOutput"></div></section>`,
      );
      r.refreshReport = () => {
        if ($("Reasons")) r.showReasons?.();
        if ($("Hub")) r.syncHub?.();
        if ($("ShareCheckOut")) $("ShareCheckOut").replaceChildren();
        const result = personal(r);
        $("Title").textContent = result.title;
        if ($("Tasks")) $("Tasks").innerHTML = taskList(r);
        $("Saved").textContent = "";
        $("Output").replaceChildren();
        $("Text").onclick = () =>
          transfer(
            $("Output"),
            "Скачать отчёт",
            personal(r).body,
            "Doodle-Coach-190.0.txt",
          );
        $("Keep").onclick = () => {
          const result = personal(r);
          const training =
            !!$("Teach")?.checked && !!r.outcome && !r.demo && !!stageOf(r);
          const entries = history(r).filter(
            (t) =>
              t.body !== result.body &&
              (!training || t.data?.example !== r.identity),
          );
          const ok = r.save(
            "coachHistory",
            [
              {
                ...result,
                data: {
                  ...snapshot(r),
                  ...(training
                    ? {
                        example: r.identity,
                        simWins: Planner.evaluate(
                          Sim.config({
                            ...r.diagnosis.config,
                            trial: 0,
                            arena: null,
                          }),
                          12,
                        ).wins,
                      }
                    : {}),
                },
                title: new Date().toLocaleDateString() + " · " + result.title,
              },
              ...entries,
            ].slice(0, 30),
          );
          $("Saved").textContent = ok
            ? "Сохранено в «Мои отчёты»."
            : "Нет места. Получите текст отчёта.";
          if (ok) {
            history(r);
            r.updateLearning?.();
            r.updateStudy?.();
            r.refreshWins?.();
            if (training)
              $("Saved").textContent = "Сохранено для локального обучения.";
          }
        };
      };
      r.refreshReport();
    },
  });
  Object.assign(api, { personal, measurements, quality });

  function sceneText(raw) {
    const t = raw.toLowerCase().replace(/[^a-zа-яё0-9]+/g, " ");
    const pair = (a, b) => (a === b ? 0 : a ? 1 : 2);
    return {
      mode: pair(
        /normal (mode|stage)|обычн(ый|ого) режим/.test(t),
        /(?:^| )[hн][aа][rг][dда] ?[mм][oо][dда][eе](?: |$)|hard stage|сложн(ый|ого) режим|(?:^| )(хм|hm)(?: |$)/.test(
          t,
        ),
      ),
      outcome: pair(
        /(?:^| )(v[i1l]ct[o0]ry|победа|you win)(?: |$)/.test(t),
        /(?:^| )(defeat|поражение|you lose)(?: |$)/.test(t),
      ),
    };
  }
  async function readScenes(r, worker) {
    const hits = [];
    await worker.setParameters({ tessedit_pageseg_mode: "11" });
    for (const { at, image } of r.rankSamples) {
      if (r.signal.aborted) return;
      const raw = (await localOCR(worker.recognize(image), r.signal)).data.text;
      readEnemyTag(r, at, raw);
    }
    r.rankSamples = [];
    for (const { at, image } of r.scenes) {
      if (r.signal.aborted) return;
      const raw = (await localOCR(worker.recognize(image), r.signal)).data.text;
      readEnemyTag(r, at, raw);
      const hit = sceneText(raw);
      if (!hit.outcome) {
        const mask = document.createElement("canvas");
        mask.width = image.width;
        mask.height = Math.round(image.height * 0.36);
        const ctx = mask.getContext("2d");
        ctx.drawImage(image, 0, -Math.round(image.height * 0.25));
        const pixels = ctx.getImageData(0, 0, mask.width, mask.height),
          p = pixels.data;
        let ink = 0;
        for (let i = 0; i < p.length; i += 4) {
          const gold =
            p[i] > 215 &&
            p[i + 1] > 165 &&
            p[i + 2] < 195 &&
            p[i] - p[i + 2] > 45;
          if (gold) ink++;
          p[i] = p[i + 1] = p[i + 2] = gold ? 0 : 255;
        }
        if (ink > p.length * 0.0015 && ink < p.length * 0.05) {
          ctx.putImageData(pixels, 0, 0);
          const title = (
            await localOCR(worker.recognize(mask), r.signal)
          ).data.text.trim();
          hit.outcome =
            sceneText(title).outcome ||
            (/^victor[,\.?!]$/i.test(title) ? 1 : 0);
        }
      }
      hits.push({ ...hit, at });
    }
    await worker.setParameters({ tessedit_pageseg_mode: "6" });
    r.scenes = [];
    for (const k of ["mode", "outcome"]) {
      const matches = hits.filter((x) => x[k]);
      if (new Set(matches.map((x) => x[k])).size === 1) {
        r[k] = matches[0][k];
        r[k + "Evidence"] = matches[0];
      }
    }
    if (r.outcomeEvidence && !r.signal.aborted) {
      try {
        await seek(r.v, r.outcomeEvidence.at, r.signal);
        await readDamage(r, worker);
      } finally {
        await worker.setParameters({
          tessedit_pageseg_mode: "6",
          tessedit_char_whitelist: "",
        });
      }
    }
  }
  function sceneInfo(r) {
    return ["mode", "outcome"]
      .map((k) => {
        const hit = r[k + "Evidence"];
        return (
          (k === "mode" ? "Режим" : "Итог") +
          " · " +
          (hit && hit[k] === r[k]
            ? "с видео " + stamp(hit.at)
            : r[k]
              ? "указан вручную"
              : k === "mode"
                ? "по профилю и картам"
                : "не распознан")
        );
      })
      .join(". ");
  }
  Object.assign(api, { sceneText });

  const noteTraining = new WeakMap();
  function validExamples(rows) {
    return Array.isArray(rows)
      ? rows
          .filter(
            (e) =>
              Number.isInteger(e?.foe) &&
              e.foe >= 0 &&
              e.foe <= Sim.monsters.length &&
              Number.isInteger(e.side) &&
              e.side >= 9 &&
              e.side <= 84 &&
              Array.isArray(e.pixels) &&
              e.pixels.length === 144 &&
              e.pixels.every((x) => Number.isInteger(x) && x >= 0 && x <= 255),
          )
          .slice(-60)
      : [];
  }
  function features(pixels, out = new Float32Array(144)) {
    let sum = 0,
      sq = 0;
    for (let i = 0; i < 144; i++) {
      sum += pixels[i];
      sq += pixels[i] ** 2;
    }
    const sd = Math.sqrt(Math.max(0, sq / 144 - (sum / 144) ** 2));
    if (sd < 12) return null;
    for (let i = 0; i < 144; i++) out[i] = (pixels[i] - sum / 144) / sd;
    return out;
  }
  // One radial basis per labelled example and its reflection. Max pooling by class.
  function embedding(vec) {
    const [[weights, bias]] = CoachModel.layers;
    const h = new Float32Array(weights.length);
    let sum = 0;
    for (let i = 0; i < h.length; i++) {
      let activation = bias[i];
      for (let j = 0; j < 144; j++) activation += weights[i][j] * vec[j];
      h[i] = Math.max(0, activation);
      sum += h[i] * h[i];
    }
    const length = Math.sqrt(sum) || 1;
    for (let i = 0; i < h.length; i++) h[i] /= length;
    return h;
  }
  function train(rows) {
    return validExamples(rows).flatMap(
      ({ pixels, foe, side, tone, rank }, sample) => {
        const vec = features(pixels);
        return vec
          ? [vec, vec.map((_, i) => vec[i + 11 - 2 * (i % 12)])].map(
              (center, flip) => ({
                flip,
                foe,
                side,
                center,
                sample,
                rank: [1, 2, 3].includes(rank) ? rank : 0,
                tone:
                  Array.isArray(tone) &&
                  tone.length === 2 &&
                  tone.every(Number.isFinite)
                    ? tone
                    : null,
                hidden: embedding(center),
              }),
            )
          : [];
      },
    );
  }
  function matchPatch(vec, net) {
    if (!vec) return null;
    let best = null, bestSide=0,
      second = 0;
    const cutoff = net.length >= 6 ? 174 : 80;
    for (const { foe, center, side } of net) {
      let d = 0;
      for (let j = 0; j < 144 && d < cutoff; j++)
        d += (center[j] - vec[j]) ** 2;
      if (d >= cutoff) continue;
      const score = Math.exp(-d / 144);
      if (!best || score > best.score) {
        if (best && best.foe !== foe) second = best.score;
        best = { score, foe };
        bestSide=side;
      } else if (foe !== best.foe) second = Math.max(second, score);
    }
    if (best?.score > 0.69 && best.score - second > 0.065) return best;
    if (!best || !best.foe || best.score < 0.3 || net.length < 6) return null;
    // Transfer the pretrained hidden layer only when raw pixels and embedding agree.
    const h = embedding(vec);
    if (net.prototypes && !prototypeMatch(h, net.prototypes, best.foe))
      return null;
    let positive = 0,
      negative = 0,
      count = 0;
    for (const n of net) {
      let dot = 0;
      for (let i = 0; i < h.length; i++) dot += n.hidden[i] * h[i];
      if (n.foe === best.foe) {
        count++;
        positive = Math.max(dot, positive);
      } else negative = Math.max(dot, negative);
    }
    if (
      count < 6 ||
      positive - negative < 0.08 ||
      positive < (bestSide >= 30 ? 0.76 : 0.9)
    )
      return null;
    return { foe: best.foe, score: positive, transfer: true };
  }
  function personalWindows(gray, h, net, hits) {
    const patch = new Float32Array(144);
    for (const side of new Set(
      net.map((n) => Math.max(12, Math.round(n.side / 6) * 6)),
    )) {
      const bank = net.filter((n) => Math.abs(n.side - side) <= 4);
      bank.prototypes = classCenters(bank);
      const offsets = Array.from({ length: 12 }, (_, i) =>
        Math.floor(((i + 0.5) * side) / 12),
      );
      const stride = Math.max(2, Math.floor(side / 9));
      for (let y = Math.floor(h * 0.12); y + side < h * 0.81; y += stride)
        for (let x = 0; x + side <= 240; x += stride) {
          let k = 0;
          for (const j of offsets)
            for (const i of offsets) {
              const index = (y + j) * 240 + x + i;
              patch[k++] =
                side < 24
                  ? gray[index]
                  : (gray[index] +
                      gray[index - 1] +
                      gray[index - 240] +
                      gray[index - 241]) *
                    0.25;
            }
          const hit = matchPatch(features(patch, patch), bank);
          if (!hit) continue;
          const cx = x + side / 2,
            cy = y + side / 2;
          if (hit.foe)
            hits.push({
              ...hit,
              rank: inferRank(patch, bank, hit.foe),
              x: cx,
              y: cy,
              side,
              local: !hit.transfer,
            });
          else
            for (let i = hits.length - 1; i >= 0; i--)
              if (Math.hypot(hits[i].x - cx, hits[i].y - cy) < side * 0.45)
                hits.splice(i, 1);
        }
    }
  }
  Object.assign(api, { train, features, matchPatch });

  stages.push({
    setup(env) {
      const { $, c, scanBox, gemName, esc } = env;
      $("Loadout").insertAdjacentHTML(
        "beforeend",
        `<p>Параметры мага, вещи, надетые камни и два ученика. Применяется до ухода со страницы. Пример строки «Посох ур. 20 №2 Легендарный».</p>${scanBox()}<label><input id="aiNet" type="checkbox"> В атаке уже учтена экипировка</label><button id="aiParse">Проверить</button><div id="aiFields"></div><p role="status" id="aiGearStatus">Используется текущий профиль</p><button id="aiRestore" hidden>Вернуть профиль</button>`,
      );
      const input = $("Loadout").querySelector("#scan");
      input.oninput = () => {
        $("Fields").replaceChildren();
        if (input.value.trim()) $("Parse").click();
      };
      function use(build, labels) {
        env.c = build;
        env.accountChanged?.();
        env.imported = labels.join(", ");
        $("GearStatus").textContent = labels.length
          ? "Для анализа · " + env.imported
          : "Используется текущий профиль";
        $("Restore").hidden = !labels.length;
        env.refresh?.();
      }
      env.setLoadout = use;
      $("Restore").onclick = () => {
        env.stock = null;
        use(c, []);
      };
      $("Parse").onclick = () => {
        const { entries, stock, skipped } = Expedition.captureWizard(
          input.value,
          env.c,
        );
        const names = entries.map(([key, v]) => {
          const [k, i, field] = key.split(".");
          const name =
            k === "gear"
              ? Sim.slots[i]
              : k === "levels"
                ? spell(+i)
                : k === "pupils"
                  ? "Ученик " + (+i + 1)
                  : {
                      attack: "Атака",
                      guard: "Защита",
                      crit: "Крит",
                      rampart: "Стена",
                    }[k] || k;
          const value =
            field === "socket"
              ? gemName(Math.floor(v / 3), v % 3) + " · " + Sim.ranks[v % 3]
              : field === "skill"
                ? spell(v)
                : i != null
                  ? "ур. " + v
                  : v;
          return name + " · " + value;
        });
        const inventory = Object.entries(stock);
        const include = inventory
          .map(
            ([id, n]) =>
              `<label><input type="checkbox" checked data-stock="${id}"> ${esc(gemName(Math.floor(id / 3), id % 3))} · ${Sim.ranks[id % 3]} × ${n}</label>`,
          )
          .join("");
        $("Fields").innerHTML =
          `<p>Выберите параметры для подстановки. Остальные возьмём из профиля.</p>${names.map((n, i) => `<label><input type="checkbox" checked value="${i}"> ${esc(n)}</label>`).join("") || "Параметры не найдены."}${skipped ? `<p>Повторные строки камней пропущены · ${skipped}</p>` : ""}${include ? "<p>Количество вместе с надетыми. Заменит запас выбранных камней только в этом анализе.</p>" + include : ""}${names.length || inventory.length ? '<button id="aiApplyGear">Применить для анализа</button>' : ""}`;
        if ($("ApplyGear"))
          $("ApplyGear").onclick = () => {
            const selectedStock = Object.fromEntries(
              [...$("Fields").querySelectorAll("[data-stock]:checked")].map(
                (x) => [x.dataset.stock, stock[x.dataset.stock]],
              ),
            );
            const ids = [
              ...$("Fields").querySelectorAll(
                "input:not([data-stock]):checked",
              ),
            ].map((x) => +x.value);
            const chosen = ids.map((i) => entries[i]);
            let patch = Planner.applyFields(env.c, chosen);
            const attack = chosen.find(([k]) => k === "attack")?.[1];
            if (attack && $("Net").checked) {
              patch = Sim.config({
                ...patch,
                attack: attack - patch.gear.reduce((n, x) => n + x.level, 0),
              });
              if (Sim.bonuses(patch).attack !== attack)
                return env.info("Проверьте итоговую атаку и уровни вещей.");
            }
            env.stock = { ...env.stock, ...selectedStock };
            use(patch, [
              ...ids.map((i) => names[i]),
              ...Object.keys(env.stock).map(
                (id) =>
                  "№" +
                  GemBook.items[Math.floor(id / 3)].id +
                  " × " +
                  env.stock[id],
              ),
            ]);
          };
      };
    },
  });

  // Only earlier confirmed picks may disambiguate repeated upgrade names.
  function route(c, offers, mode) {
    const past = [];
    const base = mode ? { ...c, hm: mode === 2, normalOnly: mode === 1 } : c;
    return offers.map((o) => {
      let key = o.confirmed ? o.key : o.keys[o.selected] || "";
      if (!key && !o.confirmed && o.text?.[o.selected] && past.length) {
        const { config, path, problems } = confirmed(base, past);
        if (!problems.length && path.length < config.limit)
          key = identify(o.text[o.selected], Sim.available(config, path, true));
      }
      if (o.confirmed) past.push(o);
      return { at: o.at, key, confirmed: o.confirmed };
    });
  }
  Object.assign(api, { route });

  function enemyRisk(id, c) {
    const t = Sim.traits(id),
      m = Sim.monsters[id - 1];
    const bad = c.skills.filter((i) => t.blocked.includes(i));
    const effects = t.immune.map(
      (x) =>
        ({
          FREEZE: "заморозка",
          PUSH: "отталкивание",
          STUN: "оглушение",
          SLOW: "замедление",
        })[x] || x,
    );
    if (t.burnProof) effects.push("горение");
    const text = [
      t.name,
      m[3],
      bad.length ? "Риск для навыков · " + bad.map(spell).join(", ") : "",
      effects.length ? "В модели не действует · " + effects.join(", ") : "",
      m[5].length ? "Проверить · " + m[5].map(spell).join(", ") : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return { id, bad, effects, text };
  }
  function ruleText(c) {
    return (
      "ХМ · слотов " +
      c.slots +
      ", улучшений " +
      c.limit +
      ", снижение урона " +
      c.reduction +
      "%"
    );
  }
  stages.push({
    render(r) {
      const {
        $,
        diagnosis: { config: c, threats },
      } = r;
      $("Review").insertAdjacentHTML(
        "beforeend",
        `<details id="aiRisks" ${r.risksOpen ? "open" : ""}><summary>Противники и ограничения · ${threats.length}</summary>
      <p>Учитываются отметки игрока и подтверждённые цели, включая правки в разделе «Проверка мобов». Для сравнения замен выберите главного противника выше.</p>
      <div class="fields"><select aria-label="Ещё один противник" id="aiAnother">${options(["Выберите цель", ...Sim.monsters.map((x) => x[0])], 0)}</select><button id="aiInclude">Добавить</button></div>
      ${threats.map((x) => `<p>${x.text} <small>Сообщество · ${Sim.monsters[x.id - 1][7]}</small> ${r.extra?.includes(x.id) ? `<button data-remove="${x.id}">Убрать</button>` : ""}</p>`).join("")}
      ${
        c.hm
          ? `<form id="aiLimits"><p>Условия модели ХМ. Проверьте значения для своего этапа.</p><div class="fields">${[
              ["slots", "Слоты", 1, 5],
              ["limit", "Улучшения", 0, 19],
              ["reduction", "Снижение урона, %", 0, 85],
            ]
              .map(
                ([k, title, min, max]) =>
                  `<label>${title}<input required type="number" min="${min}" max="${max}" name="${k}" value="${c[k]}"></label>`,
              )
              .join("")}</div><button>Применить ХМ</button></form>`
          : ""
      }</details>`,
      );
      const refresh = () => {
        r.risksOpen = true;
        r.render();
      };
      $("Include").onclick = () => {
        const id = +$("Another").value;
        if (!id || threats.some((x) => x.id === id)) return;
        r.extra = [...(r.extra || []), id];
        refresh();
      };
      $("Risks")
        .querySelectorAll("[data-remove]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              r.extra = r.extra.filter((i) => i !== +b.dataset.remove);
              refresh();
            }),
        );
      if ($("Limits"))
        $("Limits").onsubmit = (e) => {
          e.preventDefault();
          r.rules = Object.fromEntries(
            [...new FormData(e.target)].map(([k, v]) => [k, +v]),
          );
          refresh();
        };
    },
  });
  Object.assign(api, { enemyRisk });

  function moments(r) {
    const rows = [],
      {
        start,
        len,
        summary: { clean, rows: losses, step },
        diagnosis: d,
      } = r;
    const add = (at, text) =>
      rows.push({
        at,
        text,
        from: Math.max(start, at - 4),
        to: Math.min(start + len, at + 2),
      });
    for (const peak of losses.slice(0, 3)) {
      const prev = clean.filter(([t]) => t < peak.at).at(-1);
      const gap = prev && peak.at - prev[0] > Math.max(1.5, step * 1.6);
      const close = r.notes.find(
        (n) =>
          n.foe &&
          n.at >= peak.at - 3 &&
          n.at <= peak.at &&
          (n.y + n.side / 2) / n.h > 0.65,
      );
      add(
        peak.at,
        "−" +
          peak.drop +
          " п. п. HP" +
          (peak.wave ? " · волна " + peak.wave : "") +
          ". " +
          (gap
            ? "Пропуск замеров. Проверьте шкалу."
            : close
              ? Sim.monsters[close.foe - 1][0] +
                " у стены по отметке. Проверьте контроль."
              : "Проверьте, откуда пришёл урон."),
      );
    }
    const past = [];
    for (const o of r.offers.filter((o) => o.confirmed)) {
      if (o.at < start || o.at > start + len) continue;
      past.push(o);
      const id = parseInt(o.key.replace(/^s/, ""), 10);
      const foes = d.threats.filter((x) => x.bad.includes(id));
      const problems = confirmed(
        { ...d.config, normalOnly: r.mode === 1 },
        past,
      ).problems;
      if (foes.length)
        add(
          o.at,
          label(o.key) +
            " · возможная потеря урона против цели «" +
            Sim.monsters[foes[0].id - 1][0] +
            "». Проверьте другие карты.",
        );
      else if (
        problems.length > confirmed(d.config, past.slice(0, -1)).problems.length
      )
        add(o.at, "Сверьте выбор · " + problems.at(-1));
    }
    const peaks = collapse(r);
    const boss = (r.samples || []).find((s) =>
      s.objects?.some((o) => o.rank === 3),
    );
    if (boss)
      add(boss.at, "Первое совпадение с образцами босса. Проверьте цель.");
    return [
      ...peaks,
      ...rows.filter(
        (x) => !peaks.some((y) => x.at === y.at && x.text.startsWith("−")),
      ),
    ]
      .slice(0, 10)
      .sort((a, b) => a.at - b.at);
  }
  async function replay(r, item, save, rest = []) {
    r.cancelClip?.();
    const { v, $, signal } = r,
      slot = $("ReplayStatus");
    let timer,
      url,
      rec,
      stream,
      stopped = false,
      frame;
    const cancel = () => {
      stopped = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      v.pause();
      if (rec?.state === "recording") rec.stop();
      stream?.getTracks().forEach((x) => x.stop());
      if (url) URL.revokeObjectURL(url);
      signal.removeEventListener("abort", cancel);
      slot.textContent = "";
    };
    signal.addEventListener("abort", cancel, { once: true });
    r.cancelClip = cancel;
    try {
      v.pause();
      await seek(v, item.from, signal);
      if (stopped) return;
      if (save) {
        const canvas = document.createElement("canvas");
        canvas.width = r.w;
        canvas.height = r.h;
        const ctx = canvas.getContext("2d");
        const paint = () => {
          ctx.drawImage(v, 0, 0, r.w, r.h);
          frame = requestAnimationFrame(paint);
        };
        paint();
        stream = canvas.captureStream(24);
        rec = new MediaRecorder(stream, { mimeType: "video/webm" });
        const chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
          if (stopped) return;
          url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
          const link = document.createElement("a");
          link.href = url;
          link.download = "moment-" + Math.round(item.at) + ".webm";
          link.textContent = "Скачать клип без звука";
          slot.replaceChildren(link);
        };
        rec.start();
      }
      slot.textContent = save
        ? "Записываю фрагмент…"
        : "Повтор · " + stamp(item.from) + "–" + stamp(item.to);
      if (!save) v.scrollIntoView({ block: "center" });
      await v.play();
      const check = async () => {
        if (stopped) return;
        if (
          !v.paused &&
          v.currentTime >= item.from - 0.1 &&
          v.currentTime < item.to
        ) {
          timer = setTimeout(check, 40);
          return;
        }
        v.pause();
        if (rest.length) {
          item = rest.shift();
          try {
            if (rec?.state === "recording") rec.pause();
            await seek(v, item.from, signal);
            if (stopped) return;
            await v.play();
            if (stopped) return;
            if (rec?.state === "paused") rec.resume();
            timer = setTimeout(check, 40);
            return;
          } catch {
            cancel();
            return;
          }
        }
        cancelAnimationFrame(frame);
        if (rec?.state === "recording") rec.stop();
        stream?.getTracks().forEach((x) => x.stop());
        slot.textContent = "";
      };
      check();
    } catch {
      cancel();
      slot.textContent = "Повтор недоступен. Перейдите к кадру вручную.";
    }
  }
  stages.push({
    render(r) {
      const items = moments(r);
      if (!items.length) return;
      const save =
        !offline() &&
        globalThis.MediaRecorder?.isTypeSupported?.("video/webm") &&
        HTMLCanvasElement.prototype.captureStream;
      r.$("Review").insertAdjacentHTML(
        "afterend",
        `<section class="sheet" id="aiMoments"><h2>Ключевые моменты</h2><small>Проверьте гипотезы на записи. Совпадение по времени не доказывает причину.</small>
      ${items.map((x, i) => `<p><button data-seek="${x.at}">${stamp(x.at)}</button> ${x.text}</p><button data-play="${i}">Повтор</button>${save ? `<button data-clip="${i}">Создать клип</button>` : ""}`).join("")}<p id="aiReplayStatus" role="status"></p></section>`,
      );
      const cuts = reel(items);
      if (save && cuts.length > 1) {
        const btn = document.createElement("button");
        btn.textContent = "Собрать нарезку · " + cuts.length + " фрагм.";
        btn.onclick = () => replay(r, cuts[0], true, cuts.slice(1));
        r.$("Moments").append(btn);
      }
      r.$("Moments").onclick = (e) => {
        const { clip, play } = e.target.dataset;
        if ((clip ?? play) != null)
          replay(r, items[clip ?? play], clip != null);
      };
    },
  });
  Object.assign(api, { moments });

  function cardAlternatives(c, offers, i) {
    const o = offers[i];
    const past = offers.slice(0, i).filter((x) => x.confirmed);
    if (!o?.confirmed || past.length !== i) return [];
    const result = confirmed({ ...c, normalOnly: !c.hm }, [...past, o]);
    if (result.problems.length) return [];
    const { config } = result;
    const path = result.path.slice(0, o.key.startsWith("s") ? undefined : -1);
    const tree = parseInt(o.key.slice(1), 10);
    if (o.key.startsWith("s")) {
      if (past.some((x) => parseInt(x.key.replace(/^s/, ""), 10) === tree))
        return [];
      return Sim.trees
        .filter(
          (t) =>
            !config.skills.includes(t.source) && (config.hm || t.source <= 15),
        )
        .map((t) => ({
          key: "s" + t.source,
          build: config,
          path,
          alt: Sim.config({
            ...config,
            skills: config.skills.map((i) => (i === tree ? t.source : i)),
          }),
          altPath: path,
        }));
    }
    const legal = Sim.available(config, path);
    if (!legal.includes(o.key)) return [];
    return legal
      .filter((key) => key !== o.key)
      .map((key) => ({
        key,
        build: config,
        path: result.path,
        alt: config,
        altPath: [...path, key],
      }));
  }
  stages.push({
    render(r) {
      const { $, offers, diagnosis: d } = r;
      if (!stageOf(r) || stageOf(r) > 100) return;
      const c = Expedition.filmBuild(d.config, d.foe, d.scenario);
      $("Cards")
        .querySelectorAll("details")
        .forEach((el, i) => {
          const o = offers[i];
          if (!o.confirmed) return;
          const alternatives = cardAlternatives(c, offers, i);
          if (!alternatives.length) {
            el.insertAdjacentHTML(
              "beforeend",
              "<p>Для сравнения нужны подтверждённые предыдущие меню и доступные в модели карты.</p>",
            );
            return;
          }
          const offered = alternatives.filter((a) => o.keys.includes(a.key));
          const other = alternatives.filter((a) => !o.keys.includes(a.key));
          const list = (rows) =>
            rows
              .map((a) => `<option value="${a.key}">${label(a.key)}</option>`)
              .join("");
          el.insertAdjacentHTML(
            "beforeend",
            `<div><h3>Что было бы при другом выборе?</h3>
        <p>Сверьте вариант с кадром. Модель сравнит 12 пар боёв с навыками к этому моменту без дальнейшей прокачки.</p>
        <select aria-label="Другая карта" data-alt><option value="">Выберите карту из меню</option>${offered.length ? `<optgroup label="Распознано">${list(offered)}</optgroup>` : ""}<optgroup label="Указать вручную">${list(other)}</optgroup></select>
        <button data-test-alt>Сравнить карты</button><p role="status" data-alt-result>${r.missed.get(i) || ""}</p></div>`,
          );
          const display = el.querySelector("[data-alt-result]");
          el.querySelector("[data-test-alt]").onclick = () => {
            const a = alternatives.find(
              (x) => x.key === el.querySelector("[data-alt]").value,
            );
            if (!a) {
              display.textContent = "Выберите карту из меню.";
              return;
            }
            const before = Planner.evaluate(a.build, 12, {
              path: a.path,
              fixed: true,
            });
            const after = Planner.evaluate(a.alt, 12, {
              path: a.altPath,
              fixed: true,
            });
            const delta =
              after.wins - before.wins ||
              Math.round((after.wall - before.wall) * 100);
            const text =
              stamp(o.at) +
              " · " +
              label(o.key) +
              " · " +
              score(before) +
              " против " +
              label(a.key) +
              " · " +
              score(after) +
              ". " +
              (delta > 0
                ? "Альтернатива лучше в этой серии."
                : delta < 0
                  ? "Ваш выбор лучше в этой серии."
                  : "Явной разницы нет.");
            r.missed.set(i, text);
            display.textContent = text;
            r.refreshReport();
          };
        });
    },
  });
  Object.assign(api, { cardAlternatives });

  // Deterministic reservoir sampling avoids favouring the first trees in the guide.
  function combinations(c, pool, size, cap = 200) {
    const choices = [...new Set(pool)].filter(
      (x) => Number.isInteger(x) && x >= 1 && x <= (c.hm ? 23 : 15),
    );
    if (!Number.isInteger(size) || size < 1 || size > c.slots) return [];
    let seen = 0,
      rng = c.seed;
    const rows = [];
    function walk(start, path) {
      if (path.length === size) {
        if (size === c.skills.length && path.every((x) => c.skills.includes(x)))
          return;
        rng = (Math.imul(1664525, rng) + 1013904223) >>> 0;
        const pos =
          seen < cap ? seen : Math.floor((rng / 4294967296) * (seen + 1));
        seen++;
        if (pos < cap) rows[pos] = path;
        return;
      }
      for (let j = start; j <= choices.length - size + path.length; j++)
        walk(j + 1, [...path, choices[j]]);
    }
    walk(0, []);
    return rows;
  }
  async function tournament(c, sets, check) {
    const first = [];
    for (const [i, skills] of sets.entries()) {
      if (i % 3 === 0 && !(await check(i))) return null;
      first.push(Planner.evaluate(Sim.config({ ...c, skills }), 3));
    }
    const finalists = first.sort(Planner.compare).slice(0, 5);
    const seed = 1 + ((c.seed + 4102) % 99990000);
    const test = (build) => Planner.evaluate({ ...build, seed }, 12);
    const rows = [];
    for (const a of finalists) {
      if (!(await check(sets.length))) return null;
      rows.push(test(a.build));
    }
    rows.sort(Planner.compare);
    const ref = test(c);
    const line = (x) =>
      x.build.skills.map(spell).join(" + ") + " · " + score(x);
    return {
      rows,
      ref,
      text: [
        "Проверено вариантов · " + sets.length,
        "Исходная сборка · " + line(ref),
        ...rows.map(line),
      ],
    };
  }
  stages.push({
    render(r) {
      const { $, diagnosis: d } = r;
      if (!stageOf(r) || stageOf(r) > 100) return;
      const c = Expedition.filmBuild(d.config, d.foe, d.scenario);
      const owned = r.read("allowed", null);
      const pool = Sim.trees
        .map((t) => t.source)
        .filter(
          (i) =>
            (c.hm || i <= 15) && (!Array.isArray(owned) || owned.includes(i)),
        );
      $("Trials").insertAdjacentHTML(
        "beforeend",
        `<details id="aiSearch"><summary>Подобрать сборку · до 200 вариантов</summary>
      <p>Этап ${stageOf(r)} · ${c.hm ? "ХМ" : "Обычный"} · ${d.foe ? Sim.monsters[d.foe - 1][0] : "противники модели"}. Экипировка и ученики остаются текущими. Модель сама выбирает улучшения.</p>
      <p>По 3 боя для отбора. До 5 лучших и исходная сборка проходят ещё 12 боёв в одинаковых новых условиях. Сравнение при разном числе навыков учитывает преимущество лишнего слота.</p>
      <label>Навыков в варианте<input id="aiCount" type="number" min="1" max="${c.slots}" value="${r.ranked?.size || c.skills.length}" required></label>
      <details><summary>${Array.isArray(owned) ? "Доступные из профиля" : "Выберите доступные навыки"} · ${pool.length}</summary><div id="aiPool" class="fields">${pool.map((i) => `<label><input type="checkbox" value="${i}" ${!r.ranked || r.ranked.pool.includes(i) ? "checked" : ""}>${spell(i)}</label>`).join("")}</div></details>
      <button id="aiRunSearch">Найти варианты</button><button id="aiHalt" hidden>Остановить подбор</button><p role="status" id="aiSearchState"></p><div id="aiBest"></div></details>`,
      );
      const out = $("Best"),
        state = $("SearchState"),
        btn = $("RunSearch"),
        stop = $("Halt");
      const show = (rank) => {
        out.innerHTML =
          lines(rank.text.slice(0, 2)) +
          rank.rows
            .map(
              (x, i) =>
                `<p>${i + 1}. ${rank.text[i + 2]} · <a href="#hero/${Planner.encode(x.build)}">Открыть</a></p>`,
            )
            .join("");
      };
      if (r.ranked) show(r.ranked);
      let active = false;
      stop.onclick = () => {
        active = false;
      };
      $("Search").onchange = () => {
        active = false;
        r.ranked = null;
        out.replaceChildren();
        state.textContent = "";
        r.refreshReport();
      };
      btn.onclick = async () => {
        if (!$("Count").reportValidity()) return;
        const size = $("Count").valueAsNumber;
        const pool = [...$("Pool").querySelectorAll(":checked")].map(
          (x) => +x.value,
        );
        const sets = combinations(c, pool, size);
        if (!sets.length) {
          state.textContent =
            "Нет других сочетаний. Проверьте доступные навыки и число слотов.";
          return;
        }
        active = true;
        btn.disabled = true;
        stop.hidden = false;
        try {
          const ranking = await tournament(c, sets, async (i) => {
            state.textContent =
              i < sets.length
                ? "Проверяю " + i + " / " + sets.length
                : "Перепроверяю лучшие…";
            await new Promise((resolve) => setTimeout(resolve, 1));
            return active && !r.signal.aborted && out.isConnected;
          });
          if (!active || !ranking || !out.isConnected) {
            state.textContent = "Подбор остановлен.";
            return;
          }
          r.ranked = { ...ranking, pool, size };
          r.updateLearning?.();
          show(ranking);
          r.refreshReport();
          state.textContent = "Подбор завершён.";
        } catch {
          state.textContent = "Не удалось завершить подбор.";
        } finally {
          btn.disabled = false;
          stop.hidden = true;
          active = false;
        }
      };
    },
  });
  Object.assign(api, { combinations, tournament });

  const riskNames = [
    "Сопротивление выбранным навыкам",
    "Проблема с порядком или лимитом",
    "Три спада HP за 6 секунд",
    "Непроверенные карты",
  ];
  function snapshot(r) {
    const d = r.diagnosis,
      { clean, rows } = r.summary;
    const risks = [
      d.threats.some((x) => x.bad.length),
      d.problems.length > 0,
      rows.some(
        (x) => rows.filter((y) => y.at <= x.at && y.at >= x.at - 6).length >= 3,
      ),
      r.offers.some((o) => !o.confirmed),
    ];
    return {
      stage: stageOf(r) || 0,
      hm: d.config.hm,
      result: r.outcome || 0,
      hp: clean.length > 1 ? clean.at(-1)[1] : null,
      drop: rows[0]?.drop ?? null,
      steps: typeof Field === "undefined" ? [] : Field.mapRun(r.offers),
      traceId: r.identity,
      ...attemptMeta(r),
      threats: d.threats.map((x) => x.id),
      peakWave: rows[0]?.wave || 0,
      savedAt: Date.now(),
      len: Math.round(r.len),
      skills: d.config.skills,
      attack: Sim.bonuses(d.config).attack,
      path: d.path,
      risks: risks.flatMap((v, i) => (v ? [i] : [])),
      demo: !!r.demo,
    };
  }
  function validRecord(x) {
    return (
      x &&
      typeof x.hm === "boolean" &&
      Number.isInteger(x.stage) &&
      x.stage >= 0 &&
      x.stage <= 999 &&
      [0, 1, 2].includes(x.result) &&
      [x.hp, x.drop].every(
        (v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 100),
      ) &&
      Number.isInteger(x.len) &&
      Array.isArray(x.skills) &&
      x.skills.every((i) => Number.isInteger(i) && i > 0 && i <= 23) &&
      Array.isArray(x.path) &&
      x.path.every(
        (k) =>
          typeof k === "string" &&
          /^\d{1,2}\.\d{1,2}$/.test(k) &&
          Sim.trees[parseInt(k) - 1]?.nodes[+k.split(".")[1] - 1],
      ) &&
      Array.isArray(x.risks) &&
      x.risks.every((i) => Number.isInteger(i) && riskNames[i])
    );
  }
  function recurring(rows) {
    return riskNames
      .map((name, i) => ({
        name,
        count: rows.filter((x) => x.risks.includes(i)).length,
      }))
      .filter((x) => x.count > 1)
      .sort((a, b) => b.count - a.count);
  }
  function differences(a, b) {
    const line = (name, v) =>
      name +
      " · " +
      outcome[v.result] +
      " · " +
      v.len +
      " с · " +
      v.skills.map(spell).join(", ");
    const value = (n) => (n === null ? "?" : n + "%");
    const output = [
      line("A", a),
      line("B", b),
      "HP в конце отрывка · " + value(a.hp) + " → " + value(b.hp),
      "Наибольший спад, п. п. · " + (a.drop ?? "?") + " → " + (b.drop ?? "?"),
    ];
    const index = Array.from(
      { length: Math.max(a.path.length, b.path.length) },
      (_, i) => i,
    ).find((i) => a.path[i] !== b.path[i]);
    if (index != null)
      output.push(
        "Первое отличие в подтверждённых улучшениях · №" +
          (index + 1) +
          " · " +
          (a.path[index] ? label(a.path[index]) : "—") +
          " → " +
          (b.path[index] ? label(b.path[index]) : "—"),
      );
    if (!a.stage || a.stage !== b.stage || a.hm !== b.hm || a.len !== b.len)
      output.push(
        "Этап, режим или длина отрывка не совпадают либо неизвестны. Сравнение условное.",
      );
    return output;
  }
  function ledger(env, items) {
    const { $, esc } = env;
    const rows = items.filter((t) => validRecord(t.data) && !t.data.demo);
    const wrap = $("Ledger");
    wrap.replaceChildren();
    if (!rows.length) return;
    const data = rows.map((t) => t.data);
    const code = (x) => (x.hm ? "ХМ" : "Обычный") + " · " + (x.stage || "?");
    const groups = [...new Set(data.map(code))];
    const choices = rows
      .map((t, i) => `<option value="${i}">${i + 1}. ${esc(t.title)}</option>`)
      .join("");
    wrap.innerHTML = `<h3>Прогресс</h3><label>Режим и этап<select id="aiFilter"><option value="">Все</option>${groups.map((g) => `<option value="${g}">${g}</option>`).join("")}</select></label><div id="aiWins"></div>
    ${rows.length > 1 ? `<h3>Сравнить две записи</h3><div class="fields"><label>A<select id="aiA">${choices}</select></label><label>B<select id="aiB">${choices}</select></label></div><div id="aiDiff"></div>` : "<p>Сохраните второй разбор, чтобы сравнить записи.</p>"}<h3>Все отчёты</h3>`;
    const list = () => {
      const subset = data.filter(
        (x) => !$("Filter").value || code(x) === $("Filter").value,
      );
      const known = subset.filter((x) => x.result),
        wins = known.filter((x) => x.result === 1);
      $("Wins").innerHTML =
        groupView(subset) +
        `<p>Победы · ${wins.length} из ${known.length} с указанным исходом. Всего разборов · ${subset.length}.</p>` +
        (known.length >= 2
          ? `<h3>Последние бои · от старых к новым</h3><div class="aiTrend">${known
              .slice(0, 20)
              .reverse()
              .map(
                (x) =>
                  `<span style="height:${Math.max(x.hp ?? 100, 6)}%;background:${x.result === 1 ? "#148578" : "#c35464"}" title="${code(x)} · ${x.hp ?? "?"}% HP" aria-label="${code(x)} · ${x.result === 1 ? "Победа" : "Поражение"} · ${x.hp ?? "?"}% HP">${x.hp == null ? "?" : x.result === 1 ? "✓" : "×"}</span>`,
              )
              .join(
                "",
              )}</div><small>Высота · HP в конце фрагмента. ✓ победа, × поражение, ? нет замера HP.</small>`
          : "") +
        lines(
          recurring(subset).map(
            (x) => "Повторяется · " + x.name + " · " + x.count,
          ),
        ) +
        `<details><summary>Победные сборки · ${wins.length}</summary>${lines(wins.map((x) => code(x) + " · " + x.skills.map(spell).join(", ") + (x.path.length ? " · " + x.path.map(label).join(" → ") : "")))}</details>`;
    };
    $("Filter").onchange = list;
    list();
    if (rows.length < 2) return;
    $("A").value = "1";
    const compare = () => {
      const a = +$("A").value,
        b = +$("B").value;
      $("Diff").innerHTML =
        a === b
          ? "Выберите два разных отчёта."
          : lines(differences(data[a], data[b]));
    };
    $("A").onchange = $("B").onchange = compare;
    compare();
  }
  Object.assign(api, { snapshot, validRecord, recurring, differences });

  function practice(r) {
    const d = r.diagnosis,
      c = d.config,
      stage = stageOf(r),
      tasks = [];
    const history = r.read?.("coachHistory", []) || [];
    const same =
      Array.isArray(history) && stage
        ? history
            .map((t) => t?.data)
            .filter(
              (x) =>
                validRecord(x) && !x.demo && x.stage === stage && x.hm === c.hm,
            )
        : [];
    const repeated = recurring(same)[0];
    const victory = same.find((x) => x.result === 1);
    if (!stage)
      tasks.push("Сверьте номер этапа на записи и введите его в разборе.");
    if (d.problems.length) tasks.push("Проверьте маршрут. " + d.problems[0]);
    else if (r.offers.some((x) => !x.confirmed))
      tasks.push(
        "Подтвердите карты по порядку, начиная с " +
          stamp(r.offers.find((x) => !x.confirmed).at) +
          ".",
      );
    if (repeated)
      tasks.push(
        "В " +
          repeated.count +
          " сохранённых разборах этого этапа повторяется риск «" +
          repeated.name +
          "». Проверьте его первым.",
      );
    if (d.peak)
      tasks.push(
        "Перед " +
          stamp(d.peak.at) +
          " посмотрите повтор. В следующем бою попробуйте удержать разовую потерю ниже " +
          d.peak.drop +
          " п. п.",
      );
    else if (r.summary.clean.length < 2)
      tasks.push(
        "Запишите отрывок с видимой шкалой стены или добавьте замеры HP.",
      );
    const risk = d.threats.find((x) => x.bad.length);
    const top = r.ranked?.rows[0],
      base = r.ranked?.ref;
    if (
      top &&
      top.build.skills.length === base.build.skills.length &&
      (top.wins > base.wins ||
        (top.wins === base.wins && top.wall > base.wall + 0.01))
    )
      tasks.push(
        "Проверьте лидера подбора · " +
          top.build.skills.map(spell).join(", ") +
          ". В модели " +
          score(top) +
          " против " +
          score(base) +
          ".",
      );
    else if (r.trial?.better)
      tasks.push(
        "Проверьте замену «" +
          spell(r.trial.better.from) +
          "» на «" +
          spell(r.trial.better.to) +
          "» без смены вещей.",
      );
    else if (risk)
      tasks.push(
        "Сравните «" +
          spell(risk.bad[0]) +
          "» с заменой против цели «" +
          Sim.monsters[risk.id - 1][0] +
          "». Включите проверку замен.",
      );
    else if (victory)
      tasks.push(
        "Повторите сохранённую победную сборку · " +
          victory.skills.map(spell).join(", ") +
          ".",
      );
    else if (stage && stage <= 100)
      tasks.push(
        "Сравните замены для этапа " +
          stage +
          ". Оставьте прежними вещи, учеников и число навыков.",
      );
    else
      tasks.push(
        "Меняйте по одному навыку за попытку и сверяйте выбранные карты.",
      );
    tasks.push(
      "Сохраните отчёт. Сыграйте ещё два раза на том же этапе и сравните исход и HP за одинаковые отрывки в «Моих отчётах».",
    );
    return tasks;
  }
  const taskList = (r) =>
    practice(r)
      .map((x) => `<li>${r.esc(x)}</li>`)
      .join("");
  function localAdvice(r, input) {
    const d = r.diagnosis,
      q = input.toLowerCase();
    if (/часто|раздач|выпад|предлагал|how often/.test(q)) {
      const hands = (r.offers || []).filter(o => o.keys?.some(Boolean));
      if (!hands.length) return "Не распознаны предложения карт. Проверьте кадры с выбором.";
      const known = new Map(names()), counts = new Map();
      for (const hand of hands) {
        for (const k of new Set(hand.keys.filter(x => known.has(x)))) {
          const stat = counts.get(k) || { times: [], taken: 0 };
          stat.times.push(Math.round(hand.at));
          if (hand.confirmed && hand.key === k) stat.taken++;
          counts.set(k, stat);
        }
      }
      return "По этой записи, распознано раздач · " + hands.length +
        ". Указаны появления и подтверждённые выборы. Это частоты OCR, не вероятность выпадения.\n" +
        [...counts].sort((a,b) => b[1].times.length - a[1].times.length)
          .map(([k, stat]) => known.get(k) + " · предложено " + stat.times.length +
            " · выбрано " + stat.taken + " · секунды " + stat.times.join(", ")).join("\n");
    }
    if (/шанс|вероятност|chance/.test(q))
      return (
        r.chance?.text.join("\n") ||
        "Откройте «48 боёв» в инструментах тренера."
      );
    if (/перерасход|промах|избыток|overkill/.test(q))
      return r.waste
        ? "В симуляции промахов · " +
            r.waste.misses +
            " · иммунных попаданий · " +
            r.waste.immune +
            " · избыточный урон · " +
            r.waste.rows.reduce((v, x) => v + x.over, 0)
        : "Откройте «Потери урона» и запустите расчёт.";
    if (
      /какую карту|альтернатив|развилк|пропуск/.test(q) &&
      r.regret?.rows?.length
    )
      return briefing(r).text;
    if (/приоритет|мой план|развит|priority|my plan/.test(q))
      return (
        r.priorities?.text.join("\n") || "Откройте «Мой план» и укажите цель."
      );
    if (/покуп|купить|монет|бюджет|buy|budget|coin/.test(q))
      return (
        r.purchases?.text.join("\n") ||
        "Откройте «Покупки» в инструментах тренера и рассчитайте план по своему запасу ресурсов."
      );
    if (/ученик|самоцвет|экипир|pupil|gem|gear/.test(q))
      return (
        r.kit?.text.join("\n") ||
        "Заполните инвентарь и список учеников, затем запустите подбор в «Экипировке»."
      );
    if (/прогноз|оценк|forecast|rating/.test(q))
      return (
        r.rating?.text.join("\n") ||
        "Проверьте этап и запустите «Прогноз» в инструментах тренера."
      );
    if (/повтор|replay/.test(q))
      return (
        r.replay?.text.join("\n") ||
        "Откройте «Два повтора» и сравните исходный порядок с заменой карты."
      );
    if (/урон|дол[ияю]|damage/.test(q) && !/карт|card/.test(q))
      return (
        damageLines(r).join("\n") ||
        "Откройте «Урон» и проверьте строки итоговой таблицы."
      );
    if (/карт|выбор|прокач|card|pick/.test(q))
      return [
        ...d.problems,
        ...(r.missed?.values() || []),
        ...(d.path.length
          ? ["Проверенный порядок · " + d.path.map(label).join(" → ")]
          : []),
        "Подтвердите меню по порядку. Внутри каждого можно сравнить другую доступную карту.",
      ].join("\n");
    if (/моб|иммун|сопротив|враг|monster|enem|resist/.test(q))
      return (
        d.threats.map((x) => x.text).join("\n") ||
        "Сначала укажите противника в «Разборе потерь». Рамка детектора требует проверки."
      );
    if (/этап|режим|хм|stage|hard mode/.test(q))
      return [
        stageOf(r)
          ? "Этап " + stageOf(r) + " · " + stageSource(r)
          : "Этап не определён",
        sceneInfo(r),
        d.config.hm ? ruleText(d.config) : "Для расчёта выбран обычный режим",
      ].join("\n");
    if (/пораж|проиг|почему|стен|потер|hp|хп|loss|lose|lost|why/.test(q))
      return [
        ...d.findings,
        ...d.tips.slice(0, 2),
        "Причину проверьте на повторе.",
      ].join("\n");
    if (/сборк|билд|замен|build|swap/.test(q) && r.ranked)
      return r.ranked.text.slice(0, 4).join("\n");
    return practice(r).join("\n");
  }
  async function askDevice(r, question, signal) {
    const model = globalThis.LanguageModel;
    const session = await model.create({
      signal,
      expectedOutputs: [{ type: "text", languages: ["ru"] }],
    });
    try {
      const brief = personal(r).body.slice(0, 3300);
      return await session.prompt(
        "Ты тренер Doodle Lab. Ответь по-русски кратко только по отчёту. Не выдумывай цифры или причины. Отделяй модель от наблюдений. Если данных мало, укажи что проверить.\nОтчёт\n" +
          brief +
          "\nВопрос игрока\n" +
          question,
        { signal },
      );
    } finally {
      session.destroy?.();
    }
  }
  stages.push({
    render(r) {
      const { $, signal } = r;
      $("Review").insertAdjacentHTML(
        "beforebegin",
        `<section class="sheet" id="aiPlan"><h2>План на следующие бои</h2><ol class="aiSteps" id="aiTasks">${taskList(r)}</ol>
      <a href="#draft">Оценить шансы ветки в тренажёре →</a><details id="aiChat"><summary>Задать вопрос тренеру</summary>
      <p>Подсказки по отчёту работают на устройстве. Задайте вопрос о картах, мобах, потерях или подборе.</p>
      <div class="tokens">${["Как часто предлагали карты?", "Почему потерял HP?", "Какие иммунитеты?", "Что поменять в сборке?", "Какой порядок карт?", "Кто нанёс урон?", "Что купить?", "Какой прогноз?"].map((q) => `<button data-question="${q}">${q}</button>`).join("")}</div>
      <form id="aiAsk"><label>Вопрос по этому бою<input id="aiQuestion" required maxlength="350" autocomplete="off"></label>
      <label id="aiModelChoice" hidden><input type="checkbox" id="aiModel"> Использовать локальную языковую модель браузера. Ответ может содержать ошибки.</label>
      <small id="aiAvailability">Подсказки по правилам. Русскоязычная модель браузера недоступна.</small>
      <button id="aiAnswer">Спросить</button></form>
      <div id="aiReplies" aria-live="polite"></div></details></section>`,
      );
      const chat = $("Chat"),
        box = $("Replies"),
        input = $("Question"),
        ask = $("Ask"),
        btn = $("Answer"),
        opt = $("Model");
      chat.ontoggle = async () => {
        if (!chat.open || !globalThis.LanguageModel?.availability) return;
        try {
          const state = await globalThis.LanguageModel.availability({
            expectedOutputs: [{ type: "text", languages: ["ru"] }],
          });
          if (chat.isConnected && state === "available") {
            $("ModelChoice").hidden = false;
            $("Availability").textContent =
              "Установленная модель работает без отправки отчёта.";
          }
        } catch {}
      };
      let ctrl;
      r.cancelChat = () => {
        ctrl?.abort();
        signal.removeEventListener("abort", r.cancelChat);
      };
      signal.addEventListener("abort", r.cancelChat, { once: true });
      chat.querySelectorAll("[data-question]").forEach(
        (b) =>
          (b.onclick = () => {
            if (!btn.disabled) {
              input.value = b.dataset.question;
              ask.requestSubmit();
            }
          }),
      );
      ask.onsubmit = async (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (!q || btn.disabled) return;
        let answer = localAdvice(r, q),
          source = "По правилам отчёта";
        btn.disabled = true;
        if (opt.checked) {
          ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 30000);
          btn.textContent = "Думаю…";
          try {
            const reply = await askDevice(r, q, ctrl.signal);
            if (reply?.trim()) {
              answer = reply.slice(0, 2400);
              source = "Модель браузера · сверьте ответ";
            }
          } catch {
            source = "Модель недоступна · по правилам отчёта";
          } finally {
            clearTimeout(timer);
          }
        }
        btn.disabled = false;
        btn.textContent = "Спросить";
        if (!box.isConnected || signal.aborted) return;
        const row = document.createElement("p");
        row.textContent = q + "\n" + source + "\n" + answer;
        box.prepend(row);
        if (box.childElementCount > 5) box.lastElementChild.remove();
        input.value = "";
      };
    },
  });
  Object.assign(api, { practice, localAdvice });

  function tone(rgba, width, x, y, side) {
    let u = 0,
      v = 0,
      w = 0;
    const a = side * 0.38;
    for (let j = Math.ceil(y - a); j < y + a; j += 2)
      for (
        let i = Math.max(0, Math.ceil(x - a));
        i < Math.min(width, x + a);
        i += 2
      ) {
        const k = 4 * (width * j + i),
          r = rgba[k],
          g = rgba[k + 1],
          b = rgba[k + 2];
        if (!Number.isFinite(b)) continue;
        const weight = 1 + (Math.max(r, g, b) - Math.min(r, g, b)) / 24;
        u += (r - g) * weight;
        v += (b - g) * weight;
        w += weight;
      }
    return [Math.round(u / (w || 1)), Math.round(v / (w || 1))];
  }
  function colorGap(a, b) {
    return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
  }
  function pressure(r) {
    const bins = Array.from({ length: 5 }, () => []);
    for (const t of r.tracks) {
      const p = t.path.find((x) => x.y >= r.height * 0.69);
      if (p) bins[Math.min(4, Math.floor(p.x / 48))].push(p.at);
    }
    for (const n of r.notes)
      if (
        n.foe &&
        n.at >= r.start &&
        n.at <= r.start + r.len &&
        (n.y + n.side / 2) / n.h >= 0.69
      )
        bins[Math.min(4, Math.floor(((n.x + n.side / 2) * 5) / n.w))].push(
          n.at,
        );
    return bins;
  }
  stages.push({
    render(r) {
      const bins = pressure(r),
        max = Math.max(...bins.map((x) => x.length));
      if (!max) return;
      r.$("Wall").insertAdjacentHTML(
        "beforeend",
        `<h3>У стены · слева направо</h3><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px">${bins.map((x, i) => `<button aria-label="Сектор ${i + 1}, наблюдений ${x.length}" style="min-width:0;background:rgba(251,127,45,${0.1 + (0.65 * x.length) / max});color:var(--text)" ${x.length ? `data-seek="${Math.min(...x)}"` : "disabled"}>${x.length}</button>`).join("")}</div><small>Первые подходы по траекториям и ручные отметки. Возможны повторы. Нажмите сектор для просмотра.</small>`,
      );
    },
  });
  Object.assign(api, { tone, pressure });

  function cardBody(v, count, index) {
    const c = document.createElement("canvas"),
      w = v.videoWidth / count;
    c.width = 420;
    c.height = 340;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 420, 340);
    ctx.drawImage(
      v,
      (index + 0.17) * w,
      v.videoHeight / 2 + 0.065 * w,
      0.66 * w,
      0.54 * w,
      15,
      12,
      390,
      316,
    );
    const image = ctx.getImageData(15, 12, 390, 316),
      p = image.data;
    for (let i = 0; i < p.length; i += 4)
      p[i] =
        p[i + 1] =
        p[i + 2] =
          Math.min(p[i], p[i + 1], p[i + 2]) > 138 ? 0 : 255;
    ctx.putImageData(image, 15, 12);
    return c;
  }
  function nearCard(text) {
    const clean = (t) =>
      t
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-я0-9]/g, "");
    const a = clean(text);
    if (a.length < 8 || identify(text)) return "";
    const candidates = ids().filter((k) =>
      [Sim.card(k).ru, Sim.card(k).en].some((t) => {
        if (!t) return false;
        const b = clean(t);
        if (
          a.length !== b.length ||
          a.replace(/\D/g, "") !== b.replace(/\D/g, "")
        )
          return false;
        let errors = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) errors++;
        return errors <= 1;
      }),
    );
    return candidates.length === 1 ? candidates[0] : "";
  }
  Object.assign(api, { nearCard });

  function amount(text) {
    const t = String(text)
      .toLowerCase()
      .replace(/[\s\u00a0]/g, "")
      .replace(/,/g, ".")
      .replace(/к/g, "k")
      .replace(/м/g, "m");
    if (
      !/^(?:\d+(?:\.\d+)?[kmb]?|\d+b(?:\d{1,3}m)?(?:\d{1,3}k)?\d{0,3}|\d+m(?:\d{1,3}k)?\d{0,3}|\d+k\d{1,3})$/.test(
        t,
      )
    )
      return null;
    const value = [...t.matchAll(/(\d+(?:\.\d+)?)([kmb]?)/g)].reduce(
      (s, [, n, u]) => s + Number(n) * ({ b: 1e9, m: 1e6, k: 1e3 }[u] || 1),
      0,
    );
    return Number.isSafeInteger(Math.round(value)) ? Math.round(value) : null;
  }
  function breakdown(rows) {
    const pairs = rows.map(({ skill, value }) => ({ skill, n: amount(value) }));
    if (
      pairs.some((x) => x.n === null || !Sim.trees[x.skill - 1]) ||
      new Set(pairs.map((x) => x.skill)).size !== pairs.length
    )
      return [];
    const total = pairs.reduce((s, x) => s + x.n, 0);
    return total
      ? pairs
          .map((x) => ({ ...x, share: (100 * x.n) / total }))
          .sort((a, b) => b.n - a.n)
      : [];
  }
  function damageLines(r) {
    return (r.damage || []).map(
      (x) =>
        spell(x.skill) +
        " · " +
        x.n.toLocaleString("ru") +
        " · " +
        x.share.toFixed(1) +
        "% учтённого урона",
    );
  }
  // Estimate text bands in the total column, ignoring DPS, rewards and pupils.
  async function readDamage(r, worker) {
    const { v, w, h, ctx } = r;
    if (h < w * 1.6) return;
    ctx.drawImage(v, 0, 0, w, h);
    const p = ctx.getImageData(0, 0, w, h).data;
    const bands = [];
    for (let y = Math.floor(h * 0.345); y < h * 0.567; y++) {
      let dark = 0,
        light = 0;
      for (let x = Math.floor(w * 0.47); x < w * 0.65; x++) {
        const val = p[(y * w + x) * 4 + 1];
        if (val < 130) dark++;
        if (val > 160) light++;
      }
      if (dark < 3 || light < w * 0.045) continue;
      if (!bands.length || y - bands.at(-1)[1] > w * 0.015) bands.push([y, y]);
      else bands.at(-1)[1] = y;
    }
    const rows = bands.filter(
      ([a, b]) => b - a > w * 0.015 && b - a < w * 0.055,
    );
    if (!rows.length || rows.length > 5) return;
    await worker.setParameters({
      tessedit_pageseg_mode: "7",
      tessedit_char_whitelist: "0123456789kKmMbB.,",
    });
    const result = [];
    for (const [a, b] of rows) {
      if (r.signal.aborted) return;
      const c = document.createElement("canvas"),
        ratio = v.videoWidth / w;
      c.width = 420;
      c.height = 100;
      const cx = c.getContext("2d");
      cx.drawImage(
        v,
        v.videoWidth * 0.425,
        (a - w * 0.008) * ratio,
        v.videoWidth * 0.23,
        (b - a + w * 0.018) * ratio,
        0,
        0,
        420,
        100,
      );
      const img = cx.getImageData(0, 0, 420, 100),
        pixels = img.data;
      const original = document.createElement("canvas");
      original.width = c.width;
      original.height = c.height;
      original.getContext("2d").drawImage(c, 0, 0);
      // Retain bright components inside the dark outline, excluding the grey panel.
      const seen = new Uint8Array(42000),
        ink = new Uint8Array(42000);
      for (let i = 0; i < seen.length; i++) {
        if (seen[i] || pixels[4 * i + 1] < 130) continue;
        const q = [i];
        seen[i] = 1;
        let peak = 0;
        for (const j of q) {
          peak = Math.max(peak, pixels[4 * j + 1]);
          for (const d of [1, -1, 420, -420])
            if (!seen[j + d] && pixels[4 * (j + d) + 1] >= 130) {
              seen[j + d] = 1;
              q.push(j + d);
            }
        }
        if (q.length > 9 && q.length < 5000 && peak > 220)
          for (const j of q) ink[j] = 1;
      }
      for (let i = 0; i < pixels.length; i += 4)
        pixels[i] = pixels[i + 1] = pixels[i + 2] = ink[i / 4] ? 0 : 255;
      cx.putImageData(img, 0, 0);
      const { data } = await localOCR(worker.recognize(c), r.signal);
      const raw = data.text.trim();
      await worker.setParameters({ tessedit_pageseg_mode: "8" });
      const repeat = (
        await localOCR(worker.recognize(c), r.signal)
      ).data.text.trim();
      await worker.setParameters({ tessedit_pageseg_mode: "7" });
      result.push({
        original,
        skill: 0,
        value:
          amount(raw) != null &&
          amount(raw) === amount(repeat) &&
          matchesDigits(raw, ink)
            ? raw
            : "",
      });
    }
    r.damageInput = result;
  }
  stages.push({
    render(r) {
      const { $, esc } = r;
      const rows = (r.damageInput ??= [{ skill: 0, value: "" }]);
      $("Review").insertAdjacentHTML(
        "beforeend",
        `<details id="aiDamage"><summary>Урон по навыкам · ${r.damage?.length || 0}</summary>
    <p>Проверьте столбец Total DMG и выберите навык по значку. Например, 17m178k = 17 178 000. Доли считаются только по введённым строкам.</p>
    ${r.outcomeEvidence ? `<button data-seek="${r.outcomeEvidence.at}">Открыть итоговый кадр</button>` : ""}
    <div id="aiNumbers"></div><button id="aiMoreDamage">Ещё навык</button><button id="aiCalcDamage">Рассчитать доли</button>
    <div id="aiShares" role="status"></div></details>`,
      );
      const invalidate = () => {
        r.damage = [];
        $("Shares").replaceChildren();
        $("Damage").querySelector("summary").textContent =
          "Урон по навыкам · проверьте данные";
        r.refreshReport();
      };
      const draw = () => {
        $("Numbers").innerHTML = rows
          .map(
            (row, i) =>
              `<div class="fields"><select aria-label="Навык ${i + 1}">${options(["Навык " + (i + 1), ...Sim.trees.map((t) => t.ru)], row.skill)}</select><input aria-label="Урон ${i + 1}" maxlength="24" placeholder="17m178k" value="${esc(row.value)}"><button aria-label="Удалить строку ${i + 1}">×</button></div>`,
          )
          .join("");
        [...$("Numbers").children].forEach((el, i) => {
          const [skill, value, remove] = el.children;
          if (rows[i].original) {
            rows[i].original.style.width = "150px";
            el.prepend(rows[i].original);
          }
          skill.onchange = () => {
            rows[i].skill = +skill.value;
            invalidate();
          };
          value.oninput = () => {
            rows[i].value = value.value;
            invalidate();
          };
          remove.onclick = () => {
            rows.splice(i, 1);
            invalidate();
            draw();
          };
        });
        $("MoreDamage").disabled = rows.length >= 23;
      };
      draw();
      $("MoreDamage").onclick = () => {
        rows.push({ skill: 0, value: "" });
        invalidate();
        draw();
      };
      const show = () => {
        $("Shares").innerHTML = damageLines(r)
          .map(
            (text, i) =>
              `<p>${text}<br><progress max="100" value="${r.damage[i].share}"></progress></p>`,
          )
          .join("");
      };
      show();
      $("CalcDamage").onclick = () => {
        r.damage = breakdown(rows);
        if (!r.damage.length) {
          $("Shares").textContent =
            "Нужны разные навыки и корректные значения с суммой больше нуля.";
          return;
        }
        show();
        $("Damage").querySelector("summary").textContent =
          "Урон по навыкам · " + r.damage.length;
        r.refreshReport();
      };
    },
  });
  Object.assign(api, { amount, breakdown });

  function causes(r) {
    const d = r.diagnosis,
      p = d.peak,
      items = [];
    const add = (level, title, why, at) =>
      items.push({
        level,
        at,
        text:
          title +
          " · опора на данные " +
          ["слабая", "средняя", "сильная"][level] +
          ". " +
          why,
      });
    if (p) {
      const samples = r.summary.clean.filter(([t]) => t <= p.at).slice(-2);
      const full = samples.length === 2 && p.at - samples[0][0] <= 1.5 &&
        !r.points?.some(([at,hp]) => at > samples[0][0] && at < p.at && hp === null);
      const near = (t) => t <= p.at && t >= p.at - 3;
      const marked = (r.notes || []).filter(
        (n) => n.foe && near(n.at) && (n.y + n.side / 2) / n.h >= 0.65,
      );
      const moving = (r.tracks || []).some(
        (t) =>
          !t.still && t.path.some((q) => near(q.at) && q.y >= 0.69 * r.height),
      );
      const burst = r.summary.rows.filter(
        (x) => x.at <= p.at && x.at >= p.at - 6,
      ).length;
      if (marked.length || moving)
        add(
          full && marked.length && moving ? 2 : full && marked.length ? 1 : 0,
          "Возможный прорыв у стены",
          [
            "Потеря " + p.drop + " п. п.",
            marked.length ? "Есть отметка игрока." : "",
            moving ? "Есть траектория у стены." : "",
            full ? "" : "Между замерами есть пропуск.",
          ]
            .filter(Boolean)
            .join(" "),
          p.at,
        );
      if (burst >= 3)
        add(
          full ? 1 : 0,
          "Серия попаданий",
          burst + " спадов за шесть секунд. Проверьте плотность волны.",
          p.at,
        );
      if (!items.length)
        add(
          0,
          "Источник урона не установлен",
          "Сверьте повтор, дальние атаки и шкалу стены.",
          p.at,
        );
    }
    for (const risk of d.threats.filter((x) => x.bad.length)) {
      const amount = (r.damage || [])
        .filter((x) => risk.bad.includes(x.skill))
        .reduce((s, x) => s + x.share, 0);
      add(
        d.observed.length ? 1 : 0,
        "Неудачное сочетание",
        Sim.monsters[risk.id - 1][0] +
          " · " +
          risk.bad.map(spell).join(", ") +
          ". " +
          (amount
            ? "На них пришлось " +
              amount.toFixed(1) +
              "% учтённого урона по всем противникам."
            : "Сверьте тип урона и цель."),
      );
    }
    if (!items.length && r.outcome === 2)
      add(
        0,
        "Недостаточно данных",
        "Нужны последние секунды со шкалой HP и подтверждённые цели.",
      );
    return items.sort((a, b) => b.level - a.level);
  }
  stages.push({
    render(r) {
      const { $, diagnosis: d } = r;
      const stage = stageOf(r);
      const ids = stage ? Expedition.chapter(stage, d.config.hm).ids : [];
      const anti = ids
        .map((i) => enemyRisk(i, d.config))
        .filter((x) => x.bad.length);
      $("Review").insertAdjacentHTML(
        "beforeend",
        `<div id="aiReasons"></div>${stage ? `<details><summary>Риски сборки на этапе ${stage}</summary><p>По сообщениям сообщества. Противники из справочника могут отсутствовать в этом бою.</p>${lines(anti.map((x) => x.text)) || "Нет известных конфликтов или сведений об этом этапе."}<p><a href="#campaign/${stage}/${+d.config.hm}">Проверить источники этапа</a></p></details>` : ""}`,
      );
      r.showReasons = () => {
        const rows = causes(r);
        $("Reasons").innerHTML = rows.length
          ? `<h3>${r.outcome === 2 ? "Гипотезы о поражении" : "Что могло повлиять на бой"}</h3>${rows.map((x) => `<p>${x.at != null ? `<button data-seek="${x.at}">${stamp(x.at)}</button>` : ""} ${x.text}</p>`).join("")}<small>Сила наблюдений зависит от полноты замеров и совпадения отметок. Причина требует проверки.</small>`
          : "";
      };
      r.showReasons();
    },
  });
  Object.assign(api, { causes });

  function coachBuild(r) {
    const d = r.diagnosis;
    return Expedition.filmBuild(d.config, d.foe, d.scenario);
  }
  function analysisPanel(
    r,
    key,
    title,
    description,
    button,
    calculate,
    content,
    optionsHtml = "",
  ) {
    const { $ } = r;
    if (!stageOf(r) || stageOf(r) > 100) return;
    const id = "Panel" + key;
    $("Trials").insertAdjacentHTML(
      "beforeend",
      `<details class="coachTool" id="ai${id}"><summary>${title}</summary><p>${description}</p>${optionsHtml}<button data-run>${button}</button><button data-abort hidden>Остановить</button><small role="status"></small><div data-out></div></details>`,
    );
    const panel = $(id),
      q = (k) => panel.querySelector(k),
      out = q("[data-out]"),
      btn = q("[data-run]"),
      stop = q("[data-abort]"),
      status = q("small");
    let run = false;
    const active = () => run && !r.signal.aborted && panel.isConnected;
    const check = async (text) => {
      if (text) status.textContent = text;
      await new Promise((ok) => setTimeout(ok, 1));
      return active();
    };
    stop.onclick = () => {
      run = false;
    };
    panel.onchange = () => {
      run = false;
      r[key] = null;
      status.textContent = "";
      out.replaceChildren();
      r.refreshReport();
    };
    if (r[key]) out.innerHTML = content(r[key]);
    btn.onclick = async () => {
      run = true;
      btn.disabled = true;
      stop.hidden = false;
      status.textContent = "Расчёт…";
      try {
        const result = await calculate(coachBuild(r), check, panel);
        if (!active() || !result) {
          status.textContent = "Расчёт остановлен.";
          return;
        }
        out.innerHTML = content(result);
        r[key] = result;
        status.textContent = "";
        r.refreshReport();
      } catch (e) {
        status.textContent = "Не удалось завершить расчёт.";
        console.error(e);
      } finally {
        run = false;
        btn.disabled = false;
        stop.hidden = true;
      }
    };
  }
  function kitPool(c, rawStock, roster) {
    const counts = Planner.equipped(c.gear),
      items = Planner.stock(rawStock || {}).filter(
        (x) => x.qty > (counts[x.id] || 0),
      );
    const gems = [];
    for (const [i, g] of c.gear.entries()) {
      for (const x of items) {
        if (!GemBook.available(x.gem, i, x.rank) || x.id === g.gem * 3 + g.rank)
          continue;
        gems.push({
          build: Expedition.socket(c, { i, n: 0 }, x.id),
          item: x,
          slot: i,
        });
      }
    }
    const people = Ultimate.roster(roster).filter((p) => c.hm || p.skill <= 15);
    const teams = Ultimate.pairs(people, c.hm);
    if (people.length === 1) teams.push([people[0], { skill: 0 }]);
    return { gems, teams };
  }
  const significant = (a, b) =>
    a.wins > b.wins || (a.wins === b.wins && a.wall > b.wall + 0.005);
  async function fitKit(c, stock, roster, gemName, check) {
    const { gems, teams } = kitPool(c, stock, roster);
    const test = (build) =>
      Planner.evaluate(
        { ...build, seed: 1 + ((c.seed + 2300) % 99995000) },
        12,
      );
    const before = test(c),
      candidates = [];
    for (const [i, obj] of gems.entries()) {
      if (
        i % 5 === 0 &&
        !(await check("Самоцветы · " + i + " / " + gems.length))
      )
        return;
      candidates.push({ ...obj, ...Planner.evaluate(obj.build, 3) });
    }
    const finalists = candidates
      .sort(Planner.compare)
      .slice(0, 4)
      .map((x) => ({ ...x, ...test(x.build) }))
      .sort(Planner.compare);
    const gem = finalists.find((x) => significant(x, before));
    const base = gem || before;
    const pupils = [];
    for (const [i, pair] of teams.entries()) {
      if (
        i % 3 === 0 &&
        !(await check("Ученики · " + i + " / " + teams.length))
      )
        return;
      const build = Sim.config({ ...base.build, pupils: pair });
      pupils.push({ ...Planner.evaluate(build, 3), pair });
    }
    const winner = pupils
      .sort(Planner.compare)
      .slice(0, 4)
      .map((x) => ({ ...x, ...test(x.build) }))
      .sort(Planner.compare)
      .find((x) => significant(x, base));
    const best = winner || gem;
    const text = [
      "Сейчас · " + score(before),
      gem
        ? Sim.slots[gem.slot] +
          " · основная ячейка · " +
          gemName(gem.item.gem, gem.item.rank) +
          " · " +
          Sim.ranks[gem.item.rank]
        : gems.length
          ? "Оставьте текущие самоцветы."
          : "Нет подходящих свободных камней.",
      winner
        ? "Ученики · " +
          winner.pair
            .filter((p) => p.skill)
            .map((p) => p.name + " (" + spell(p.skill) + ", " + p.level + ")")
            .join(" + ")
        : teams.length
          ? "Оставьте текущих учеников."
          : "Заполните школу учеников.",
      best
        ? "После изменений · " + score(best)
        : "Подтверждённого выигрыша в серии нет.",
    ];
    return { text, build: best?.build };
  }
  stages.push({
    render(r) {
      analysisPanel(
        r,
        "kit",
        "Вещи, самоцветы и ученики",
        `Проверим одну замену в основной ячейке вещи и пары из школы. Сравнение лучших на 12 боях. <a href="#inventory">Запасы</a> · <a href="#school">Школа</a>`,
        "Подобрать под этап",
        (c, check) =>
          fitKit(
            c,
            { ...r.read("inventory", {}), ...r.stock },
            r.read("roster", []),
            r.gemName,
            check,
          ),
        (x) =>
          lines(x.text.map(r.esc)) +
          (x.build
            ? `<a href="#hero/${Planner.encode(x.build)}">Открыть сборку</a>`
            : ""),
      );
    },
  });
  Object.assign(api, { kitPool, fitKit });

  // A 9 must enclose a counter. OCR can confuse an outlined 5 with a 9.
  function matchesDigits(raw, ink, w = 420) {
    const min = [...raw].reduce(
      (n, c) => n + (c === "8" ? 2 : /[069]/.test(c) ? 1 : 0),
      0,
    );
    if (!min) return true;
    const seen = new Uint8Array(ink.length);
    let count = 0;
    for (let i = 0; i < ink.length; i++) {
      if (ink[i] || seen[i]) continue;
      let edge = false;
      const q = [i];
      seen[i] = 1;
      for (const j of q) {
        if (j < w || j >= ink.length - w || j % w === 0 || j % w === w - 1)
          edge = true;
        for (const d of [1, -1, w, -w])
          if (ink[j + d] === 0 && !seen[j + d]) {
            seen[j + d] = 1;
            q.push(j + d);
          }
      }
      if (!edge && q.length >= 16) count++;
    }
    return count >= min;
  }
  const walletText = (values) =>
    Object.entries(values)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => Planner.units[k] + " " + n.toLocaleString("ru"))
      .join(", ") || "0";
  async function spending(c, wallet, daily, days, check) {
    const plan = await Expedition.returnsPlan(c, wallet, daily, days, check);
    if (!plan) return;
    const seed = 1 + ((c.seed + 6500) % 99995000);
    const test = (build) => Planner.evaluate({ ...build, seed }, 12);
    const text = plan.log.map(
      (x) => `День ${x.day} · ${x.name} · ${walletText(x.cost)}`,
    );
    if (plan.log.length) {
      const base = test(c),
        after = test(plan.now);
      text.push(
        "Исходная сборка · " + score(base),
        "После покупок · " + score(after),
        "Остаток в день последней покупки · " + walletText(plan.balance),
      );
      if (!significant(after, base))
        text.push(
          "Выигрыш в победах или HP на проверочной серии не подтверждён. Сохраните ресурсы.",
        );
    } else {
      const next = plan.all.find(
        (x) => Object.keys(x.missing).length && x.val >= 0,
      );
      text.push("На этом горизонте модель не нашла выгодной покупки.");
      if (next)
        text.push(
          next.name + " · сейчас не хватает · " + walletText(next.missing),
        );
    }
    return { days, text, build: plan.log.length ? plan.now : null };
  }
  stages.push({
    render(r) {
      const wallet = Planner.budget(r.read("wallet", {})),
        daily = Planner.budget(r.read("daily", {}));
      analysisPanel(
        r,
        "purchases",
        "Куда вложить ресурсы",
        `Запас · ${walletText(wallet)}. Доход в день · ${walletText(daily)}. До восьми шагов по приросту побед, HP и урона. Цены из справочника. <a href="#advisor">Изменить запас</a> · <a href="#economy">Доходы</a>`,
        "Сравнить покупки",
        (c, check, panel) =>
          spending(
            c,
            wallet,
            daily,
            +panel.querySelector("select").value,
            check,
          ),
        (result) =>
          lines(result.text.map(r.esc)) +
          (result.build
            ? `<a href="#hero/${Planner.encode(result.build)}">Открыть расчётный вариант</a>`
            : ""),
        `<label>Срок<select>${[0, 7, 30].map((n) => `<option value="${n}" ${n === (r.purchases?.days ?? 0) ? "selected" : ""}>${n ? n + " дней" : "Только имеющиеся ресурсы"}</option>`).join("")}</select></label>`,
      );
    },
  });
  Object.assign(api, { spending, matchesDigits });

  function replayChoices(c, offers) {
    const paths = [];
    for (const [i, o] of offers.entries()) {
      for (const row of cardAlternatives(c, offers, i)) {
        paths.push({
          ...row,
          at: o.at,
          name: stamp(o.at) + " · " + label(o.key) + " → " + label(row.key),
        });
      }
    }
    const { path, problems } = confirmed({ ...c, normalOnly: !c.hm }, offers);
    if (!problems.length && path.length < c.limit) {
      for (const id of Sim.available(c, path)) {
        paths.push({
          name: "Добавить · " + label(id),
          build: c,
          alt: c,
          path,
          altPath: [...path, id],
        });
      }
    }
    return paths;
  }
  function replayPair(row) {
    return [
      [row.build, row.path],
      [row.alt, row.altPath],
    ].map(([build, path]) =>
      Sim.run(build, { fixed: true, path, capture: true }),
    );
  }
  stages.push({
    render(r) {
      const { $ } = r;
      if (!stageOf(r) || stageOf(r) > 100) return;
      const paths = replayChoices(coachBuild(r), r.offers);
      if (!paths.length) return;
      $("Trials").insertAdjacentHTML(
        "beforeend",
        `<details class="coachTool" id="aiReplay"><summary>Что, если выбрать другую карту?</summary>
    <p>Два расчёта на одинаковых волнах. Выбор в меню сравнивается с альтернативой до следующего улучшения. В варианте «Добавить» сравниваем сборку с новой картой и без неё. Время относится к модели.</p>
    <label>Сценарий<select id="aiFork">${options(
      paths.map((x) => x.name),
      0,
    )}</select></label><button id="aiPlayPair">Смоделировать</button>
    <div id="aiTwin" hidden><div class="aiPair">${["A · Исходный", "B · Вариант"].map((x, i) => `<div><b>${x}</b><canvas width="620" height="410" aria-label="${x}"></canvas><p id="aiFrame${i}"></p></div>`).join("")}</div>
    <label>Время модели <output id="aiTick"></output><input type="range" min="0" value="0" id="aiScrub"></label>
    <div class="tokens"><button id="aiAnimate">Пуск</button><button id="aiDelta">Первое отличие HP</button><button id="aiEnd">Финал</button></div><p id="aiRecap"></p></div></details>`,
      );
      let timer, pair;
      const scrub = $("Scrub"),
        play = $("Animate"),
        canvases = $("Twin").querySelectorAll("canvas");
      function pause() {
        clearInterval(timer);
        timer = null;
        play.textContent = "Пуск";
      }
      r.stopReplay = () => {
        pause();
        pair = null;
        r.signal.removeEventListener("abort", r.stopReplay);
      };
      r.signal.addEventListener("abort", r.stopReplay, { once: true });
      const frame = (b, i) => b.frames[Math.min(i, b.frames.length - 1)];
      const hp = (f) => (100 * f.wall) / f.maxWall;
      function draw(i) {
        scrub.value = i;
        $("Tick").textContent = ((i + 1) / 10).toFixed(1) + " с";
        pair.forEach((b, j) => {
          const f = frame(b, i);
          Lab.paint(canvases[j], b, Math.min(i, b.frames.length - 1));
          $("Frame" + j).textContent =
            "Волна " +
            f.wave +
            " · HP " +
            hp(f).toFixed(1) +
            "% · убито " +
            f.kills +
            (i >= b.frames.length - 1
              ? b.won
                ? " · Победа"
                : " · Поражение"
              : "");
        });
      }
      $("Fork").onchange = () => {
        pause();
        pair = null;
        r.replay = null;
        $("Twin").hidden = true;
        r.refreshReport();
      };
      $("PlayPair").onclick = () => {
        pause();
        const row = paths[+$("Fork").value];
        pair = replayPair(row);
        scrub.max = Math.max(...pair.map((b) => b.frames.length)) - 1;
        $("Twin").hidden = false;
        const text = [
          "Симуляция · " + row.name,
          ...pair.map(
            (b, i) =>
              (i ? "B" : "A") +
              " · HP " +
              hp(b.frames.at(-1)).toFixed(1) +
              "% · урон " +
              Math.round(b.damage) +
              " · целей под эффектами · " +
              controlDetail(b),
          ),
        ];
        r.replay = { text };
        $("Recap").textContent = text.join(" / ");
        draw(0);
        r.refreshReport();
      };
      scrub.oninput = () => {
        pause();
        draw(+scrub.value);
      };
      $("End").onclick = () => {
        pause();
        draw(+scrub.max);
      };
      $("Delta").onclick = () => {
        pause();
        let i = 0;
        while (
          i <= +scrub.max &&
          hp(frame(pair[0], i)) === hp(frame(pair[1], i))
        )
          i++;
        draw(Math.min(+scrub.max, i));
        if (i > +scrub.max) $("Tick").textContent += " · HP совпало";
      };
      play.onclick = () => {
        if (timer) return pause();
        if (scrub.value === scrub.max) draw(0);
        play.textContent = "Пауза";
        timer = setInterval(() => {
          if (
            !play.isConnected ||
            !$("Replay").open ||
            +scrub.value >= +scrub.max
          )
            return pause();
          draw(+scrub.value + 1);
        }, 100);
      };
    },
  });
  Object.assign(api, { replayChoices, replayPair });

  stages.push({
    render(r) {
      const n = stageOf(r);
      if (!n || n > 100) return;
      const c = coachBuild(r),
        sample = Expedition.chapter(n, c.hm).sample;
      const share = r.outcome === 1 && !r.demo;
      r.$("Trials").insertAdjacentHTML(
        "beforeend",
        `<details class="coachTool" id="aiCommunity"><summary>Победы сообщества</summary>
      ${sample ? `<p>Запись ХМ ${n} · ${sample.skills.map(spell).join(", ")}. Время ${stamp(sample.seconds)}.</p>` : ""}
      <p><a href="#archive/wins/${n}/${+c.hm}">Победы на этапе ${n}</a> · <a href="#profiles">Обмен профилями по QR</a></p>
      ${share ? `<p>В черновике будут настройки героя, навыки, режим и подтверждённый маршрут. Видео и история в него не попадут. Проверьте текст перед отправкой в GitHub.</p><button id="aiDraft">Подготовить черновик победы</button><div id="aiPost"></div>` : "Для публикации подтвердите победу в разборе своего боя."}</details>`,
      );
      if (share)
        r.$("Draft").onclick = () => {
          const url = new URL(Journey.draft(c).url);
          url.searchParams.set(
            "body",
            url.searchParams.get("body") +
              "\nDL60-WIN 1\n" +
              (r.diagnosis.path.length &&
              !r.diagnosis.problems.length &&
              r.offers.every((x) => x.confirmed)
                ? "DL79-PATH " + r.diagnosis.path.join(" ") + "\n"
                : ""),
          );
          const a = document.createElement("a");
          a.href = url.href;
          a.rel = "noreferrer";
          a.target = "_blank";
          a.textContent = "Открыть черновик на GitHub";
          const preview = document.createElement("pre");
          preview.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere";
          preview.textContent = url.searchParams.get("body");
          r.$("Post").replaceChildren(
            "Проверьте открытые данные. Опубликовать можно только вручную на GitHub.",
            preview,
            a,
          );
        };
    },
  });

  // Personal examples are opt-in. No file names, frames or final HP as predictors.
  const factors = (x) => [
    1,
    x.stage / 100,
    ...Sim.trees.map((t) => +x.skills.includes(t.source)),
  ];
  const logistic = (w, x) =>
    1 / (1 + Math.exp(-x.reduce((s, z, i) => s + w[i] * z, 0)));
  function localFit(rows) {
    const inputs = rows.map(factors),
      w = Array(25).fill(0);
    for (let epoch = 0; epoch < 120; epoch++) {
      const delta = w.map((v, i) => (i ? -0.09 * v : 0));
      inputs.forEach((v, j) => {
        const error = +(rows[j].result === 1) - logistic(w, v);
        v.forEach((x, i) => (delta[i] += (error * x) / inputs.length));
      });
      w.forEach((_, i) => (w[i] += 0.45 * delta[i]));
    }
    return w;
  }
  function learn(history, c) {
    const unique = new Map();
    for (const entry of Array.isArray(history) ? history : []) {
      const x = entry?.data;
      if (
        validRecord(x) &&
        !x.demo &&
        x.result &&
        x.stage > 0 &&
        x.stage <= 100 &&
        x.hm === c.hm &&
        Number.isInteger(x.example) &&
        !unique.has(x.example)
      )
        unique.set(x.example, x);
    }
    const rows = [...unique.values()].slice(0, 30),
      wins = rows.filter((x) => x.result === 1).length;
    const ready = rows.length >= 8 && wins >= 3 && rows.length - wins >= 3;
    if (!ready) return { n: rows.length, wins };
    const w = localFit(rows);
    let loss = 0,
      base = 0;
    rows.forEach((x, i) => {
      const others = rows.filter((_, k) => k !== i),
        actual = +(x.result === 1);
      const y = logistic(localFit(others), factors(x));
      loss += (y - actual) ** 2;
      base += ((wins - actual) / others.length - actual) ** 2;
    });
    return {
      n: rows.length,
      wins,
      w,
      better: loss < base,
      error: loss / rows.length,
      baseline: base / rows.length,
    };
  }
  function grade(x) {
    const wins = (70 * x.wins) / x.count,
      wall = 30 * x.wall;
    return { score: Math.round(wins + wall), wins, wall };
  }
  async function forecastStages(c, check, history = [], exclude) {
    const text = [];
    for (let stage = c.stage; stage <= Math.min(c.stage + 3, 100); stage++) {
      if (!(await check("Этап " + stage))) return;
      const cfg =
        stage === c.stage
          ? c
          : Sim.config({ ...c, stage, arena: null, trial: 0 });
      const result = Planner.evaluate(cfg, 12),
        rating = grade(result);
      text.push(
        "Этап " +
          stage +
          " · " +
          rating.score +
          "/100 · побед " +
          score(result) +
          " · баллы за победы " +
          rating.wins.toFixed(1) +
          " и HP " +
          rating.wall.toFixed(1) +
          (() => {
            const m = calibrate(history, cfg, exclude);
            if (!m.apply) return "";
            const standard =
              cfg.trial || cfg.arena
                ? Planner.evaluate(
                    Sim.config({ ...cfg, trial: 0, arena: null }),
                    12,
                  )
                : result;
            return (
              " · стандартные волны, доля побед с поправкой по " +
              m.n +
              " записям · " +
              Math.round((100 * standard.wins) / 12) +
              "% → " +
              Math.round(100 * bounded(standard.wins / 12 + m.bias)) +
              "%"
            );
          })(),
      );
    }
    return { text };
  }
  stages.push({
    init(r) {
      r.identity = 2166136261;
    },
    frame(r, s, p, i) {
      if (i % 5) return;
      for (let j = 0; j < p.length; j += 4093)
        r.identity = Math.imul(r.identity ^ p[j], 16777619) >>> 0;
    },
    render(r) {
      const { $, diagnosis: d } = r;
      if (!r.demo && r.outcome && stageOf(r) && stageOf(r) <= 100) {
        $("Keep").parentNode.insertAdjacentHTML(
          "beforebegin",
          `<label class="aiConsent"><input id="aiTeach" type="checkbox"> Я проверил исход, этап и сборку. Учесть отчёт в локальном обучении</label>`,
        );
      }
      $("Trials").insertAdjacentHTML(
        "beforeend",
        `<details class="coachTool" id="aiLearning"><summary>Личная модель результатов</summary><div id="aiLearnStats"></div><p>Обучается при сохранении проверенных отчётов только с вашего согласия. Учитывает этап и набор навыков в том же режиме. Повторный разбор того же отрывка заменяет пример. Чтобы удалить пример, удалите отчёт.</p></details>`,
      );
      r.updateLearning = () => {
        if (!$("LearnStats")) return;
        const c = d.config,
          model = learn(r.read("coachHistory", []), c);
        const msg = ["Примеров · " + model.n + " / 30 · побед " + model.wins];
        if (!model.w)
          msg.push(
            "Нужно от восьми отчётов, включая хотя бы три победы и три поражения.",
          );
        else {
          msg.push(
            "Средняя квадратичная ошибка при исключении каждого боя по очереди · " +
              model.error.toFixed(3) +
              " у модели, " +
              model.baseline.toFixed(3) +
              " у средней доли побед. Меньше лучше.",
          );
          if (!model.better)
            msg.push(
              "Преимущество над средним не подтверждено. Персональный прогноз скрыт.",
            );
          else if (stageOf(r) && stageOf(r) <= 100) {
            const index = (b) =>
              Math.round(100 * logistic(model.w, factors(b)));
            msg.push(
              "Личный индекс · " +
                index(c) +
                "/100. Экспериментальная оценка сходства с победами, без учёта вещей и состава волн.",
            );
            if (r.ranked)
              msg.push(
                "Лидер подбора · " + index(r.ranked.rows[0].build) + "/100.",
              );
          }
        }
        $("LearnStats").innerHTML = lines(msg);
        r.refreshBias?.();
      };
      r.updateLearning();
      analysisPanel(
        r,
        "rating",
        "Оценка сборки и следующие этапы",
        "От 0 до 100 баллов. До 70 за долю побед и до 30 за средний остаток HP в 12 боях. Для следующих этапов используются стандартные волны симулятора. Прогноз условный.",
        "Оценить сборку",
        (c, check) =>
          forecastStages(c, check, r.read("coachHistory", []), r.identity),
        (result) =>
          result.text
            .map(
              (t) =>
                `<p>${t}</p><progress max="100" value="${t.match(/(\d+)\/100/)[1]}"></progress>`,
            )
            .join(""),
      );
    },
  });
  Object.assign(api, { learn, localFit, grade, forecastStages });

  // Compare only a single unambiguous value for the same stat and unit.
  function auditEffect(text, reference) {
    const metrics = [
      ["Снаряды", /снаряд|пул[июя]|projectiles?|bullets?/i, ""],
      ["Пробивание", /пробива|pierc|penetrat/i, ""],
      ["Урон", /урон|damage|dmg/i, "%"],
      ["Отбрасывание", /отброс|отбрасыва|knockback/i, "%"],
      ["Заморозка", /замороз|замораж|freez/i, "с"],
    ];
    function extract(raw) {
      const out = new Map();
      for (const phrase of (raw || "")
        .replace(/(\d),(\d)/g, "$1.$2")
        .replace(/−/g, "-")
        .split(/[,;·\n]|[.!?](?=\s|$)/)) {
        const stats = metrics.filter(([, re]) => re.test(phrase));
        const values = [
          ...phrase.matchAll(
            /([+-]?\s*\d+(?:\.\d+)?)\s*(%|(?:сек(?:унд[уы]?)?|с|seconds?|sec|s)(?![a-zа-я]))?/gi,
          ),
        ];
        if (
          stats.length !== 1 ||
          !values.length ||
          new Set(
            values.map((m) => Number(m[1].replace(/\s/g, "")) + String(m[2])),
          ).size !== 1 ||
          /уров|level|lvl|[–—]|\d\s*-\s*\d/i.test(phrase)
        )
          continue;
        const [name, , unit] = stats[0],
          [, num, suffix] = values[0];
        if ((suffix && suffix !== "%" ? "с" : suffix || "") !== unit) continue;
        const value = Number(num.replace(/\s/g, "")) + unit;
        out.set(name, out.has(name) && out.get(name) !== value ? null : value);
      }
      return out;
    }
    const a = extract(text),
      b = extract(reference);
    return [...a]
      .filter(([name, v]) => v && b.get(name) && v !== b.get(name))
      .map(
        ([name, v]) =>
          name + " · на экране " + v + ", в справочнике " + b.get(name),
      );
  }
  function auditNotes(r) {
    return r.offers
      .filter((o) => o.confirmed && o.key && !o.key.startsWith("s"))
      .flatMap((o) => {
        const card = Sim.card(o.key);
        return auditEffect(
          o.edited ?? o.body,
          card?.detail || card?.effect,
        ).map(
          (t) => stamp(o.at) + " · " + label(o.key) + " · проверить · " + t,
        );
      });
  }
  function hub(r) {
    const { $ } = r,
      pending = r.offers.filter((o) => !o.confirmed).length,
      doubts = auditNotes(r).length;
    const next = !stageOf(r)
      ? ["Review", "Уточните этап"]
      : pending
        ? ["Cards", "Подтвердите карты · " + pending]
        : doubts
          ? ["Cards", "Сверьте расхождения · " + doubts]
          : !r.outcome
            ? ["Review", "Укажите исход боя"]
            : !r.rating && $("Panelrating")
              ? ["Panelrating", "Оцените сборку"]
              : ["Plan", "Откройте план тренировок"];
    const actions = [
      ["Auto", "Полный план", r.complete],
      ["Panelpriorities", "Мой план", r.priorities],
      ["Panelrating", "Прогноз", r.rating],
      ["Damage", "Урон", r.damage?.length],
      ["WaveReport","Разбор по волнам"],
      ["Practice","Тренировка"],
      ["Danger","Опасные зоны"],
      ["Motion","Скорость"],
      ["ProgressStudy","Проверка советов"],
      ["PanelcontrolAudit","Контроль"],
      ["Rematch","Замена после поражения",r.rematchResult?.best],
      ["Episodes", "Потери HP"],
      ["TrackReview", "Проверка мобов"],
      ["Names", "Имена и ранги"],
      ["Field", "Карта поля"],
      ["Flags", "По времени"],
      ["Panelchance", "48 боёв"],
      ["Panelregret", "Развилки"],
      ["Panelwaste", "Потери урона"],
      ["Risks", "Враги"],
      ["Panelrobust", "Подбор по целям", r.robust],
      ["Replay", "Два повтора", r.replay],
      ["Panelbranches", "Маршруты", r.branches],
      ["Panelkit", "Экипировка", r.kit],
      ["Panelpurchases", "Покупки", r.purchases],
      ["Learning", "Обучение"],
      ["Community", "Победы"],
      ["Archive", "Отчёты"],
      ["Chat", "Спросить"],
    ];
    const open = $("Hub").querySelector("details")?.open;
    $("Hub").innerHTML =
      `<button class="aiNext" data-go="${next[0]}"><small>Следующий шаг</small>${next[1]} →</button><details ${open ? "open" : ""}><summary>Инструменты тренера</summary><div class="aiTools">${actions
        .filter(([id]) => $(id))
        .map(
          ([id, title, done]) =>
            `<button data-go="${id}">${done ? "✓ " : ""}${title}</button>`,
        )
        .join("")}</div></details>`;
  }
  stages.push({
    render(r) {
      const { $ } = r;
      $("Jump").insertAdjacentHTML("beforebegin", '<div id="aiHub"></div>');
      $("Hub").onclick = $("Jump").onclick = (e) => {
        const target = e.target.closest("[data-go]")?.dataset.go;
        if (!target) return;
        const el = $(target);
        if (!el) return;
        if (target === "Wall") $("HealthEdit").open = true;
        for (let node = el; node; node = node.parentElement)
          if (node.tagName === "DETAILS") node.open = true;
        const dest =
          el.tagName === "DETAILS" ? el.querySelector("summary") : el;
        if (!dest.hasAttribute("tabindex")) dest.tabIndex = -1;
        dest.focus({ preventScroll: true });
        dest.scrollIntoView({ block: "start" });
      };
      r.syncHub = () => hub(r);
    },
  });
  Object.assign(api, { auditEffect });

  // A rank is only inferred from several distinct annotated frames of this species.
  const rankNames = ["Без отметки", "Обычный", "Элита", "Босс"];
  function inferRank(vec, net, foe) {
    if (!foe || !vec) return 0;
    const seen = new Set(),
      near = [];
    for (const n of net) {
      if (n.foe !== foe || !n.rank || seen.has(n.sample)) continue;
      let d = 0;
      for (let j = 0; j < 144; j++) d += (n.center[j] - vec[j]) ** 2;
      if (d < 62) {
        seen.add(n.sample);
        near.push(n.rank);
      }
    }
    return near.length >= 3 && new Set(near).size === 1 ? near[0] : 0;
  }
  Object.assign(api, { inferRank });

  function reconstruct(c, offers, mode) {
    const chain = [],
      pending = [];
    const base = mode ? { ...c, hm: mode === 2, normalOnly: mode === 1 } : c;
    for (const o of offers) {
      let key = o.key;
      if (!o.confirmed) {
        if (!(o.selected >= 0)) break;
        const state = confirmed(base, chain);
        const legal = Sim.available(state.config, state.path, true);
        if (o.observed && o.support < 2) break;
        key = identify(o.text?.[o.selected] || "", legal);
        if (!key) break;
      }
      if (!key || (key.startsWith("s") && chain.some((x) => x.key === key)))
        break;
      const next = { at: o.at, key, confirmed: true };
      if (confirmed(base, [...chain, next]).problems.length) break;
      chain.push(next);
      if (!o.confirmed) pending.push([o, key]);
    }
    return { chain, pending };
  }
  stages.push({
    setup({ $ }) {
      $("Options").insertAdjacentHTML(
        "beforeend",
        '<label><input id="aiDense" type="checkbox"> Подробный поиск быстрых меню · до 4 кадров в секунду, дольше на длинных видео</label>',
      );
    },
    render(r) {
      if (!r.offers.length) return;
      const { $, offers } = r,
        { chain, pending } = reconstruct(r.c, offers, r.mode);
      $("Cards").insertAdjacentHTML(
        "afterbegin",
        `<div class="aiRoute"><h3>Маршрут прокачки</h3>
      <p>Проверено по условиям · ${chain.length} из ${offers.length} найденных меню. ${chain.length < offers.length ? "Проверьте выбор №" + (chain.length + 1) + " и продолжите." : ""} Пропущенные меню на записи возможны.</p>
      ${pending.length ? `<p>${pending.map(([o, k]) => stamp(o.at) + " · " + label(k)).join(" → ")}</p><button id="aiAcceptPath">Подтвердить по кадрам · ${pending.length}</button>` : ""}
      ${offers.some((o) => o.batch) ? '<button id="aiUndoPath">Отменить групповое подтверждение</button>' : ""}</div>`,
      );
      if ($("AcceptPath"))
        $("AcceptPath").onclick = () => {
          for (const [o, key] of pending)
            Object.assign(o, { key, batch: true, confirmed: true });
          r.render();
        };
      if ($("UndoPath"))
        $("UndoPath").onclick = () => {
          for (const o of offers) if (o.batch) o.batch = o.confirmed = false;
          r.render();
        };
    },
  });
  Object.assign(api, { reconstruct });

  function collapse(r) {
    // Look for a sustained fall instead of attributing every isolated OCR dip to a hit.
    const clean = r.summary.clean || [],
      limit = Math.max(1.6, (r.summary.step || 0) * 1.6);
    let first = null,
      worst = null;
    for (let i = 1; i < clean.length; i++) {
      const [at, hp] = clean[i];
      if (
        clean[i + 1] &&
        clean[i + 1][1] >= hp + 10 &&
        clean[i + 1][0] - at <= limit
      )
        continue;
      for (let j = i - 1; j >= 0; j--) {
        const [from, start] = clean[j];
        if (at - from > 8 || clean[j + 1][0] - from > limit) break;
        const loss = start - hp;
        if (loss < 15 || worst?.loss >= loss) continue;
        worst = { at, from, loss };
        if (!first) first = worst;
      }
    }
    if (!worst) return [];
    return [...new Set([first, worst])]
      .filter((x, i) => !i || x.from >= first.at || x.loss > first.loss + 10)
      .map(({ at, from, loss }, i) => {
        const samples = (r.samples || []).filter(
          (s) => s.at >= from - 2 && s.at <= at,
        );
        const crowd = Math.max(
          0,
          ...samples.map(
            (s) =>
              (s.objects || []).filter((o) => o.y >= 0.65 * r.height).length,
          ),
        );
        const pick = r.offers
          .filter((o) => o.confirmed && o.at <= from && from - o.at <= 15)
          .at(-1);
        const wave = (r.marks || []).filter((m) => m[0] <= at).at(-1)?.[1];
        const text = [
          i ? "Максимальный спад" : "Первый резкий спад",
          stamp(from) + "–" + stamp(at),
          "−" + Math.round(loss) + " п. п.",
          wave ? "волна " + wave : "",
          crowd >= 3
            ? "До " +
              crowd +
              " возможных целей у стены. Проверьте массовый контроль."
            : "Сверьте шкалу и дальние атаки.",
          pick
            ? "Предыдущий выбор · " +
              label(pick.key) +
              ". Причинная связь не установлена."
            : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return {
          at,
          from: Math.max(r.start, from - 2),
          to: Math.min(r.start + r.len, at + 2),
          text,
          loss,
        };
      });
  }
  function reel(items) {
    const cuts = [];
    for (const x of [...items].sort((a, b) => a.from - b.from)) {
      if (x.to <= x.from) continue;
      if (cuts.length && cuts.at(-1).to >= x.from)
        cuts.at(-1).to = Math.max(x.to, cuts.at(-1).to);
      else cuts.push({ ...x });
    }
    return cuts;
  }
  Object.assign(api, { collapse, reel });

  function timelineSwap(c, path, index, key) {
    if (index < 0 || index >= path.length || path[index] === key) return null;
    const next = path.slice(0, index),
      lost = [];
    if (!Sim.available(c, next).includes(key)) return null;
    next.push(key);
    for (const k of path.slice(index + 1)) {
      if (Sim.available(c, next).includes(k)) next.push(k);
      else lost.push(k);
    }
    return { path: next, lost };
  }
  function controlDetail(run) {
    const tags = {
      freeze: "Заморозка",
      stun: "Оглушение",
      pushed: "Отброс",
      paralysis: "Паралич",
      slow: "Замедление",
    };
    const counts = new Map();
    for (const f of run.frames)
      for (const m of f.mobs)
        for (const tag of m.effects) {
          if (!tags[tag]) continue;
          if (!counts.has(tag)) counts.set(tag, new Set());
          counts.get(tag).add(m.id);
        }
    return (
      [...counts].map(([key, v]) => tags[key] + " · " + v.size).join(", ") ||
      "Без контроля"
    );
  }
  function swapOptions(c, offers) {
    if (!offers.length || offers.some((o) => !o.confirmed)) return [];
    const { path, problems } = confirmed(c, offers);
    if (problems.length || !path.length) return [];
    const picks = offers.filter((o) => !o.key.startsWith("s"));
    const options = [];
    for (const [i, pick] of picks.entries()) {
      const available = Sim.available(c, path.slice(0, i));
      if (!available.includes(pick.key)) return [];
      for (const key of available) {
        if (key === pick.key) continue;
        options.push({
          at: pick.at,
          i,
          key,
          seen: pick.keys.includes(key),
          path,
          name: stamp(pick.at) + " · " + label(pick.key) + " → " + label(key),
        });
      }
    }
    return options.sort((a, b) => Number(b.seen) - Number(a.seen));
  }
  async function comparePaths(c, rows, check) {
    const text = [];
    if (!rows.length)
      return {
        text: ["Нет распознанных альтернатив. Выберите вариант вручную."],
      };
    const run = (path) => Planner.evaluate(c, 12, { fixed: true, path });
    const base = run(rows[0].path);
    const trials = [];
    for (const x of rows.slice(0, 18)) {
      if (!(await check(x.name))) return;
      const swapped = timelineSwap(c, x.path, x.i, x.key);
      if (!swapped) continue;
      trials.push({ ...x, ...swapped, result: run(swapped.path) });
    }
    trials.sort((a, b) => Planner.compare(a.result, b.result));
    text.push(
      "Исходный маршрут · " + score(base),
      "Проверено замен · " + trials.length,
    );
    for (const x of trials.slice(0, 4))
      text.push(
        (x.seen ? "По OCR · " : "Гипотеза · ") +
          x.name +
          " · " +
          score(x.result) +
          " · контроль " +
          Math.round(x.result.control * 100) +
          "%" +
          (x.lost.length
            ? " · стали недоступны · " + x.lost.map(label).join(", ")
            : ""),
      );
    return { text };
  }
  stages.push({
    render(r) {
      const c = coachBuild(r),
        rows = swapOptions(c, r.offers);
      if (!rows.length) return;
      analysisPanel(
        r,
        "branches",
        "Замена с учётом дальнейших карт",
        "Сравниваем конечные наборы в 12 парных боях. Сохраняем последующий порядок, пропускаем заблокированные карты. Время их получения не моделируется. Автопроверка охватывает до 18 распознанных вариантов.",
        "Проверить маршрут",
        (build, check, panel) => {
          const i = +panel.querySelector("select").value;
          return comparePaths(
            build,
            i < 0 ? rows.filter((x) => x.seen) : [rows[i]],
            check,
          );
        },
        (x) => lines(x.text.map(r.esc)),
        `<label>Замена<select><option value="-1">Из меню на видео</option>${rows.map((x, i) => `<option value="${i}">${x.seen ? "OCR" : "Гипотеза"} · ${x.name}</option>`).join("")}</select></label>`,
      );
    },
  });
  Object.assign(api, {
    timelineSwap,
    controlDetail,
    swapOptions,
    comparePaths,
  });

  function habits(raw, c) {
    const same = (Array.isArray(raw) ? raw : [])
      .map((t) => t?.data)
      .filter(
        (x) =>
          validRecord(x) && !x.demo && x.hm === c.hm && x.result && x.stage > 0,
      );
    const runs = same.filter((x) => x.stage === c.stage);
    const group = runs.length >= 3 ? runs : same;
    const top = Sim.trees
      .map((t) => {
        const rows = group.filter((x) => x.skills.includes(t.source));
        return {
          id: t.source,
          n: rows.length,
          w: rows.filter((x) => x.result === 1).length,
        };
      })
      .filter((x) => x.n >= 2)
      .sort((a, b) => b.n - a.n || b.w - a.w)
      .slice(0, 3);
    return { runs, top, group };
  }
  function adviceStyle(raw, c) {
    const { runs, top, group } = habits(raw, c);
    const risk = recurring(runs)[0];
    const text = [
      `Этап ${c.stage} · ${runs.filter((x) => x.result === 1).length} побед из ${runs.length} сохранённых боёв с исходом.`,
    ];
    if (top.length)
      text.push(
        (runs.length >= 3
          ? "Частый выбор на этапе"
          : "Частый выбор в этом режиме") +
          " · " +
          top
            .map((x) => spell(x.id) + " (" + x.w + "/" + x.n + " побед)")
            .join(", ") +
          ". Это связь, а не доказательство пользы.",
      );
    if (risk)
      text.push(
        `Цель тренировки · убрать повторяющийся риск «${risk.name}» (${risk.count} боёв).`,
      );
    else if (group.length < 3)
      text.push("Сохраните три боя на одном этапе для сравнения привычек.");
    else
      text.push(
        "Проверьте один новый вариант с той же экипировкой и сравните остаток HP.",
      );
    return text;
  }
  function objectiveSort(goal) {
    return (a, b) =>
      b.wins - a.wins ||
      (goal === "tempo"
        ? b.dps - a.dps
        : goal === "hold"
          ? b.control - a.control
          : b.wall - a.wall) ||
      Planner.compare(a, b);
  }
  async function priorities(r, c, check, goal, merge) {
    const wallet = Planner.budget(r.read("wallet", {})),
      daily = Planner.budget(r.read("daily", {}));
    const text = adviceStyle(r.read("coachHistory", []), c);
    const stock = { ...r.read("inventory", {}), ...r.stock };
    const gems = Expedition.gemAdvice(c, stock, merge);
    const name = (x) =>
      r.gemName(Math.floor(x.id / 3), x.id % 3) + " · " + Sim.ranks[x.id % 3];
    for (const g of gems.filter((x) => x.off && x.count).slice(0, 3))
      text.push(
        "Проверьте замену · " + name(g) + " · нет подходящей школы или навыка.",
      );
    for (const g of gems
      .filter((x) => x.merge || (x.count && !x.off))
      .slice(0, 6))
      text.push(
        name(g) +
          " · " +
          (g.count ? "оставить надетых " + g.count + ". " : "") +
          (g.merge
            ? "Из свободных возможны слияния · " + g.merge
            : "Свободных для слияния недостаточно."),
      );
    const test = (build) => Planner.evaluate(build, 12);
    const before = test(c),
      all = [];
    for (const o of Planner.offers(c, wallet)) {
      if (!(await check(o.name))) return;
      const wait = Expedition.waitDays(o.cost, wallet, daily);
      all.push({ ...o, wait, result: test(o.build) });
    }
    const compare = objectiveSort(goal);
    all.sort((a, b) => compare(a.result, b.result) || a.wait - b.wait);
    const better = all.filter((x) => compare(x.result, before) < 0);
    const best = better.find((x) => x.affordable),
      later = better.find((x) => !x.affordable && Number.isFinite(x.wait)),
      pupil = better.find((x) => x.cost.books);
    const show = (x) =>
      x.name +
      " · " +
      walletText(x.cost) +
      " · " +
      (x.affordable
        ? "сейчас"
        : Number.isFinite(x.wait)
          ? "через " + x.wait + " дн."
          : "не хватает · " + walletText(x.missing)) +
      " · " +
      score(x.result) +
      " · DPS " +
      Math.round(x.result.dps) +
      " · контроль " +
      Math.round(100 * x.result.control) +
      "%";
    text.push(
      "Без покупок · " +
        score(before) +
        " · DPS " +
        Math.round(before.dps) +
        " · контроль " +
        Math.round(100 * before.control) +
        "%",
    );
    text.push(
      best
        ? "В бюджете · " + show(best)
        : "Сохраните ресурсы. Явного улучшения в бюджете не найдено.",
    );
    if (later && (!best || compare(later.result, best.result) < 0))
      text.push("Копить на · " + show(later));
    if (pupil && pupil !== best && pupil !== later)
      text.push("Приоритет книг · " + show(pupil));
    return { text, goal, merge, build: best?.build };
  }
  stages.push({
    render(r) {
      analysisPanel(
        r,
        "priorities",
        "Личный план развития",
        "Сравниваем следующий шаг на 12 одинаковых боях. Сначала победы, при равенстве — ваша цель. Цены слияния задаются вручную. Инвентарь не изменяется.",
        "Рассчитать приоритеты",
        (c, check, panel) =>
          priorities(
            r,
            c,
            check,
            panel.querySelector("select").value,
            +panel.querySelector("[data-merge]").value,
          ),
        (x) =>
          lines(x.text.map(r.esc)) +
          (x.build
            ? `<a href="#hero/${Planner.encode(x.build)}">Посмотреть вариант</a>`
            : ""),
        `<div class="fields"><label>Цель<select>${[
          ["hp", "Прочность стены"],
          ["hold", "Контроль"],
          ["tempo", "Урон в секунду"],
        ]
          .map(
            ([k, t]) =>
              `<option value="${k}" ${r.priorities?.goal === k ? "selected" : ""}>${t}</option>`,
          )
          .join("")}</select></label>
       <label>Копий на слияние<select data-merge>${[2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<option ${i === (r.priorities?.merge || 5) ? "selected" : ""}>${i}</option>`).join("")}</select></label></div><p><a href="#advisor">Мой бюджет</a> · <a href="#inventory">Самоцветы</a></p>`,
      );
    },
  });
  Object.assign(api, { habits, adviceStyle, priorities });

  function matchup(foe, skill) {
    const t = Sim.traits(foe);
    const resist = Sim.traitResistance(t, skill);
    return resist === 100
      ? "Блок"
      : resist < 0
        ? "Слабость"
        : resist > 0
          ? `−${resist}%`
          : "—";
  }
  function matrix(c) {
    const skills = Sim.trees.filter((t) => c.hm || t.source <= 15);
    return `<details id="aiMatrix"><summary>Матрица сопротивлений</summary>
    <p>Условия симулятора по данным сообщества. Прочерк означает отсутствие особого правила прямого урона в модели. Иммунитет к контролю указан отдельно.</p>
    <label>Навык<select id="aiColumn"><option value="0">Текущий набор</option>${skills.map((t) => `<option value="${t.source}">${t.ru}</option>`).join("")}</select></label><div class="scroll" id="aiGrid"></div></details>`;
  }
  function grid(skills) {
    return `<table class="gemMatrix"><thead><tr><th>Цель</th>${skills.map((k) => `<th>${spell(k)}</th>`).join("")}<th>Иммунитет к эффектам</th></tr></thead><tbody>${Sim.monsters.map((m, i) => `<tr><th>${m[0]}<br><small>${m[7]}</small></th>${skills.map((k) => `<td>${matchup(i + 1, k)}</td>`).join("")}<td>${enemyRisk(i + 1, { skills }).effects.join(", ") || "—"}</td></tr>`).join("")}</tbody></table>`;
  }
  async function robustBuild(c, targets, allowed, check, customSets) {
    const pool = Sim.trees
      .map((t) => t.source)
      .filter(
        (id) =>
          (c.hm || id <= 15) &&
          (!Array.isArray(allowed) || allowed.includes(id)),
      );
    if (!pool.length) return { text: ["В профиле нет доступных навыков."] };
    const size = Math.min(c.slots, c.skills.length, pool.length);
    const sets = customSets || combinations(c, pool, size, 56);
    const scenarios = targets.length ? targets : [0];
    const assess = (skills, count, seed) => {
      const build = Sim.config({ ...c, skills, seed });
      const runs = scenarios.map((id) => ({
        id,
        ...Planner.evaluate(
          id ? Expedition.filmBuild(build, id, 0) : build,
          count,
        ),
      }));
      const worst = runs.slice().sort(Planner.compare).at(-1);
      return {
        build,
        runs,
        worst,
        mean: runs.reduce((a, x) => a + x.wins, 0) / runs.length,
      };
    };
    const compare = (a, b) =>
      b.worst.wins - a.worst.wins ||
      b.mean - a.mean ||
      b.worst.wall - a.worst.wall ||
      b.worst.kills - a.worst.kills;
    const pass = [];
    for (const [i, set] of sets.entries()) {
      if (!(await check(`Набор ${i + 1} / ${sets.length}`))) return;
      pass.push(assess(set, 3, c.seed));
    }
    const seed = 1 + ((c.seed + 6821) % 99990000);
    const base = assess(c.skills, 12, seed),
      finals = [];
    for (const x of pass.sort(compare).slice(0, 4)) {
      if (!(await check("Сверяю финалистов"))) return;
      finals.push(assess(x.build.skills, 12, seed));
    }
    const best = finals.sort(compare)[0];
    const improve = best && compare(best, base) < 0;
    const describe = (x) =>
      x.runs.map(
        (y) =>
          (y.id ? Sim.monsters[y.id - 1][0] : "Волны этапа") + " · " + score(y),
      );
    return {
      text: [
        "Проверено наборов · " + sets.length,
        "Исходный набор · " + base.build.skills.map(spell).join(" + "),
        ...describe(base),
        ...(best
          ? [
              (improve
                ? "Лучший кандидат"
                : "Преимущество замены не подтверждено") +
                " · " +
                best.build.skills.map(spell).join(" + "),
              ...describe(best),
            ]
          : ["Других сочетаний нет."]),
      ],
      candidate: best?.build,
      build: improve ? best.build : null,
      targets,
    };
  }
  stages.push({
    render(r) {
      const { $, diagnosis: d } = r,
        c = d.config;
      $("Risks").insertAdjacentHTML("beforeend", matrix(c));
      const refresh = () => {
        $("Grid").innerHTML = grid(
          +$("Column").value ? [+$("Column").value] : c.skills,
        );
      };
      $("Column").onchange = refresh;
      refresh();
      if (!stageOf(r) || stageOf(r) > 100) return;
      const ids = d.threats.map((x) => x.id);
      const fromStage = Expedition.chapter(c.stage, c.hm).ids.filter(
        (id) => !ids.includes(id) && Sim.traits(id),
      );
      const options = [...ids, ...fromStage];
      analysisPanel(
        r,
        "robust",
        "Устойчивость сборки",
        "Проверим до 56 сочетаний той же длины с учётом профиля и ХМ. Для каждой цели создаётся отдельный бой, без смешивания волн. Выбираем по слабейшему результату, затем по среднему. До четырёх финалистов проходят по 12 боёв на цель.",
        "Подобрать под противников",
        (build, check, panel) => {
          const chosen = [...panel.querySelectorAll("input:checked")].map(
            (e) => +e.value,
          );
          if (chosen.length > 4)
            return { text: ["Оставьте до четырёх целей."] };
          return robustBuild(build, chosen, r.read("allowed", null), check);
        },
        (x) =>
          lines(x.text.map(r.esc)) +
          (x.build
            ? `<a href="#hero/${Planner.encode(x.build)}">Открыть вариант</a>`
            : ""),
        options
          .map(
            (id, i) =>
              `<label><input type="checkbox" value="${id}" ${(r.robust?.targets || options.slice(0, 4)).includes(id) ? "checked" : ""}> ${Sim.monsters[id - 1][0]} · ${i < ids.length ? "из разбора" : "по данным сообщества"}</label>`,
          )
          .join("") +
          "<p>Без отметок используется текущий сценарий. Добавьте цели в разделе «Враги».</p>",
      );
    },
  });
  Object.assign(api, { matchup, robustBuild });

  // Out-of-sample residuals for wins only. Never feed an inferred outcome back as a label.
  const bounded = (p) => Math.max(0, Math.min(1, p));
  function calibrate(history, c, exclude) {
    const seen = new Set(),
      rows = [];
    for (const entry of Array.isArray(history) ? history : []) {
      const x = entry?.data;
      if (
        !validRecord(x) ||
        x.demo ||
        x.hm !== c.hm ||
        x.stage !== c.stage ||
        !x.result ||
        !Number.isInteger(x.example) ||
        x.example === exclude ||
        seen.has(x.example) ||
        !Number.isInteger(x.simWins) ||
        x.simWins < 0 ||
        x.simWins > 12
      )
        continue;
      rows.push({ p: x.simWins / 12, y: +(x.result === 1) });
      seen.add(x.example);
      if (rows.length === 30) break;
    }
    const n = rows.length,
      w = rows.reduce((s, x) => s + x.y, 0);
    if (n < 8 || Math.min(w, n - w) < 3) return { n, w, apply: false };
    const residual = rows.reduce((s, x) => s + x.y - x.p, 0);
    let base = 0,
      adjusted = 0;
    for (const { p, y } of rows) {
      const offset = (residual - (y - p)) / (n - 1 + 4);
      base += (p - y) ** 2;
      adjusted += (bounded(p + offset) - y) ** 2;
    }
    return {
      n,
      w,
      base: base / n,
      adjusted: adjusted / n,
      bias: residual / (n + 4),
      apply: adjusted + 1e-8 < base,
    };
  }
  function checkBias(model) {
    const header = `Сверка с симулятором · ${model.n} боёв на этом этапе без текущего отрывка. Побед · ${model.w}.`;
    if (model.base == null)
      return (
        header +
        " Нужны восемь проверенных исходов, в том числе три победы и три поражения."
      );
    return (
      header +
      ` Ошибка Брайера при проверке на исключённых боях · ${model.base.toFixed(3)} → ${model.adjusted.toFixed(3)}. ${model.apply ? "Поправка для прогноза · " + (100 * model.bias).toFixed(1) + " п. п." : "Снижения ошибки нет. Поправка выключена."}`
    );
  }
  function videoShares(c, damage) {
    const cards = damage.filter((x) => x.n > 0 && c.skills.includes(x.skill));
    if (cards.length < 2) return [];
    const result = Sim.run(c),
      sum = cards.reduce((s, x) => s + x.n, 0);
    const total = cards.reduce(
      (s, x) => s + (result.stats[x.skill]?.damage || 0),
      0,
    );
    if (!total) return [];
    return cards
      .map((x) => {
        const observed = (100 * x.n) / sum,
          predicted = (100 * (result.stats[x.skill]?.damage || 0)) / total;
        return {
          id: x.skill,
          observed,
          predicted,
          error: Math.abs(observed - predicted),
        };
      })
      .sort((a, b) => b.error - a.error);
  }
  stages.push({
    render(r) {
      const { $ } = r;
      if (!stageOf(r) || stageOf(r) > 100) return;
      $("Learning").insertAdjacentHTML(
        "beforeend",
        '<p id="aiBias"></p><small>Проверенные исходы сравниваются с 12 симуляциями при стандартных волнах, без ручного сценария и заданного порядка карт. Условия боя и уровень аккаунта могут различаться. Это экспериментальная поправка к доле побед, параметры игры остаются прежними.</small>',
      );
      const refresh = () => {
        if (!$("Bias")) return;
        $("Bias").textContent = checkBias(
          calibrate(r.read("coachHistory", []), r.diagnosis.config, r.identity),
        );
      };
      r.refreshBias = refresh;
      refresh();
      $("Damage").insertAdjacentHTML(
        "beforeend",
        '<button id="aiShareCheck">Сверить доли с симулятором</button><div id="aiShareCheckOut"></div>',
      );
      $("ShareCheck").onclick = () => {
        const rows = videoShares(coachBuild(r), r.damage || []);
        $("ShareCheckOut").innerHTML = rows.length
          ? `<p>Запись и один расчёт. Доли нормированы по общим навыкам. Разница может зависеть от порядка карт.</p>${rows.map((x) => `<p>${spell(x.id)} · ${x.observed.toFixed(1)}% и ${x.predicted.toFixed(1)}% · расхождение ${x.error.toFixed(1)} п. п.</p>`).join("")}`
          : "Нужны две ненулевые строки с навыками из сборки и урон в модели.";
      };
    },
  });
  Object.assign(api, { calibrate, videoShares, checkBias });

  function similarWins(c, history, posts, samples = Sim.samples) {
    const rows = [],
      known = new Set(),
      attack = Sim.bonuses(c).attack;
    const add = (b, origin, href, atk) => {
      if (b.hm !== c.hm || !b.stage || !b.skills.length) return;
      const skills = [...new Set(b.skills)];
      const missing = skills.filter((i) => !c.skills.includes(i));
      const common = skills.length - missing.length;
      const overlap = common / (c.skills.length + missing.length);
      const power = Number.isFinite(atk)
        ? Math.min(atk, attack) / Math.max(1, atk, attack)
        : null;
      const distance = Math.abs(c.stage - b.stage);
      const key =
        b.stage + "|" + skills.slice().sort().join(".") + "|" + origin;
      if (known.has(key)) return;
      known.add(key);
      rows.push({
        skills,
        missing,
        common,
        stage: b.stage,
        origin,
        href,
        power,
        atk,
        similarity:
          100 * (0.45 / (1 + distance) + 0.4 * overlap + 0.15 * (power ?? 0)),
      });
    };
    for (const entry of Array.isArray(history) ? history : []) {
      const x = entry?.data;
      if (validRecord(x) && !x.demo && x.result === 1)
        add(x, "Моя победа", null, x.attack);
    }
    for (const p of posts)
      if (p?.victory && p.build && Number.isSafeInteger(p.id) && p.id > 0)
        add(
          p.build,
          "Сообщество · №" + p.id,
          "https://github.com/konovar68/doodle-lab-site/issues/" + p.id,
          Sim.bonuses(p.build).attack,
        );
    for (const s of samples)
      add(
        { ...s, hm: true },
        "Запись ХМ · " + s.date,
        "https://www.reddit.com/r/Doodle_Magic/comments/" + s.post + "/",
        null,
      );
    return rows.sort((a, b) => b.similarity - a.similarity);
  }
  stages.push({
    render(r) {
      const { $, esc } = r;
      if (!$("Community")) return;
      const c = coachBuild(r),
        wrap = $("Community");
      wrap.insertAdjacentHTML(
        "beforeend",
        `<h3>Похожие победы</h3><p>Один режим. Сходство по близости этапа (45), общим навыкам (40) и атаке (15, если известна). Максимум 100 баллов. Исход указан игроком.</p>
    <label><input id="aiSame" type="checkbox"> Только этот этап</label>
    ${offline() ? "" : '<button id="aiPublic">Загрузить открытые отчёты</button><small id="aiPublicState" role="status">Запрос к GitHub без отправки вашего профиля</small>'}
    <div id="aiMatches"></div>`,
      );
      const show = () => {
        if (!wrap.isConnected) return;
        const rows = similarWins(
          c,
          r.read("coachHistory", []),
          r.publicWins ||
            (Array.isArray(r.read("winStore", {})?.rows)
              ? r.read("winStore", {}).rows.map(validVictory).filter(Boolean)
              : []),
        )
          .filter((x) => !$("Same").checked || x.stage === c.stage)
          .slice(0, 6);
        $("Matches").innerHTML =
          rows
            .map(
              (
                x,
                i,
              ) => `<article class="aiMatch"><b>Этап ${x.stage} · сходство ${Math.round(x.similarity)}/100</b>
      <p>${x.href ? `<a href="${x.href}" rel="noreferrer" target="_blank">${esc(x.origin)} ↗</a>` : x.origin} · ${x.power == null ? "Атака неизвестна" : "Атака " + x.atk}</p>
      <p>${x.skills.map(spell).join(" + ")}<br>Общих навыков · ${x.common}. ${x.missing.length ? "Отличаются · " + x.missing.map(spell).join(", ") : ""}</p>
      ${x.skills.length > c.slots ? "Не хватает слотов по текущим правилам." : `<button data-win="${i}">Сравнить на моём этапе</button><div role="status"></div>`}</article>`,
            )
            .join("") || "<p>Подходящих побед пока нет.</p>";
        $("Matches").onclick = (e) => {
          if (e.target.dataset.win == null) return;
          const x = rows[+e.target.dataset.win],
            next = Sim.config({ ...c, skills: x.skills });
          const owned = r.read("allowed", null);
          const unknown = Array.isArray(owned)
            ? x.skills.filter((id) => !owned.includes(id))
            : [];
          e.target.nextElementSibling.innerHTML = `<p>С вашей экипировкой, этап ${c.stage}. Сейчас · ${score(Planner.evaluate(c, 12))}. С набором из отчёта · ${score(Planner.evaluate(next, 12))}.</p>${unknown.length ? "Нет в списке доступных · " + unknown.map(spell).join(", ") : `<a href="#hero/${Planner.encode(next)}">Посмотреть вариант</a>`}`;
        };
      };
      r.refreshWins = show;
      $("Same").onchange = show;
      show();
      const load = $("Public");
      if (load)
        load.onclick = async () => {
          load.disabled = true;
          const status = $("PublicState");
          status.textContent = "Загружаю отчёты…";
          try {
            const res = await fetch(
              "https://api.github.com/repos/konovar68/doodle-lab-site/issues?state=all&per_page=100&page=1",
              {
                signal: r.signal,
                credentials: "omit",
                referrerPolicy: "no-referrer",
              },
            );
            if (!res.ok) throw Error();
            const posts = (await res.json())
              .map(Journey.readPost)
              .filter((x) => x?.victory);
            if (!wrap.isConnected) return;
            r.publicWins = posts;
            show();
            status.textContent =
              "Отмеченных побед среди последних 100 обсуждений · " +
              posts.length;
          } catch {
            status.textContent =
              "GitHub недоступен. Сохранённые победы остаются доступны.";
          } finally {
            load.disabled = false;
          }
        };
    },
  });
  Object.assign(api, { similarWins });

  // Account-wide review. Evaluate independent changes on the same initial build.
  async function accountPlan(r, c, check, targets, goal) {
    const wallet = Planner.budget(r.read("wallet", {})),
      daily = Planner.budget(r.read("daily", {}));
    const review = await priorities(r, c, check, goal, 5);
    if (!review || !(await check("Экипировка"))) return;
    const kit = await fitKit(
      c,
      { ...r.read("inventory", {}), ...r.stock },
      r.read("roster", []),
      r.gemName,
      check,
    );
    if (!kit || !(await check("Состав навыков"))) return;
    const robust = await robustBuild(
      c,
      targets.slice(0, 4),
      r.read("allowed", null),
      check,
    );
    if (!robust || !(await check("План на семь дней"))) return;
    const week = await spending(c, wallet, daily, 7, check);
    if (!week || !(await check("Проверка прогноза"))) return;
    const forecast = await forecastStages(
      c,
      check,
      r.read("coachHistory", []),
      r.identity,
    );
    if (!forecast || !(await check("Сравнение вариантов"))) return;
    const seed = 1 + ((c.seed + 7331) % 99990000);
    const evaluate = (build) => Planner.evaluate({ ...build, seed }, 12);
    const ref = evaluate(c),
      compare = objectiveSort(goal);
    const choices = [
      ["Сменить экипировку или ученика", kit],
      ["Сменить набор навыков", robust],
      ["Купить улучшение", review],
    ];
    const best = choices
      .filter(([, a]) => a.build)
      .map(([name, a]) => ({ name, build: a.build, result: evaluate(a.build) }))
      .filter((x) => compare(x.result, ref) < 0)
      .sort((a, b) => compare(a.result, b.result))[0];
    const sections = [
      [
        "Первый шаг",
        [
          "Текущий набор · " + score(ref),
          best
            ? best.name + " · " + score(best.result)
            : "Не спешите тратить ресурсы. Явного выигрыша от одной замены нет.",
        ],
      ],
      ["Мой стиль и ресурсы", review.text],
      ["Бесплатные замены", kit.text],
      ["Навыки и противники", robust.text],
      ["Ближайшие 7 дней", week.text],
      ["Следующие этапы", forecast.text],
    ];
    return {
      sections,
      build: best?.build,
      text: sections.flatMap(([k, lines]) => [k, ...lines]),
    };
  }
  function accountWidget(r, box, c, targets, initial) {
    const { esc } = r;
    box.innerHTML = `<h3>${c.hm ? "ХМ" : "Этап"} ${c.stage} · атака ${Sim.bonuses(c).attack}</h3>
      <p>${c.skills.map(spell).join(" + ")}</p>
      <p>Проверим профиль, инвентарь и бюджет. Сравним отдельные замены на 12 новых боях без изменения профиля. При равном числе побед учитываем выбранную цель.</p>
      <label>Цель<select><option value="hp">Прочность стены</option><option value="hold">Контроль</option><option value="tempo">Урон в секунду</option></select></label>
      <button class="btn" data-auto>Составить план</button><button data-stop hidden>Остановить</button>
      <p role="status"></p><div data-plan></div>`;
    const q = (s) => box.querySelector(s),
      btn = q("[data-auto]"),
      stop = q("[data-stop]"),
      status = q("[role=status]"),
      out = q("[data-plan]"),
      select = q("select");
    const present = (plan) => {
      select.value = plan.goal;
      out.innerHTML =
        plan.sections
          .map(([title, items], i) =>
            i
              ? `<details><summary>${title}</summary>${lines(items.map(esc))}</details>`
              : `<div class="aiFirst"><b>${title}</b>${lines(items.map(esc))}${plan.build ? `<a href="#hero/${Planner.encode(plan.build)}">Открыть вариант</a>` : ""}</div>`,
          )
          .join("") +
        "<small>Разделы сравниваются с исходной сборкой отдельно. Эффекты нельзя складывать.</small>";
    };
    if (initial) present(initial);
    let cancel = false;
    const reset = () => {
      out.replaceChildren();
      if (r.diagnosis) {
        r.complete = null;
        r.refreshReport();
      }
    };
    select.onchange = reset;
    stop.onclick = () => (cancel = true);
    btn.onclick = async () => {
      reset();
      cancel = false;
      btn.disabled = select.disabled = true;
      stop.hidden = false;
      const check = async (text) => {
        if (text) status.textContent = text;
        await new Promise((ok) => setTimeout(ok, 1));
        return !cancel && box.isConnected && !r.signal?.aborted;
      };
      try {
        const result = await accountPlan(r, c, check, targets, select.value);
        if (!result || cancel || !box.isConnected) {
          status.textContent = "Остановлено";
          return;
        }
        result.goal = select.value;
        present(result);
        status.textContent = "План готов";
        if (r.diagnosis) {
          r.complete = result;
          r.refreshReport();
        }
      } catch (e) {
        status.textContent = "Не удалось завершить расчёт.";
        console.error(e);
      } finally {
        btn.disabled = select.disabled = false;
        stop.hidden = true;
      }
    };
  }
  // Voluntary checkpoints contain numeric stats only, no video or player name.
  function checkpoints(action, value) {
    return new Promise((ok, fail) => {
      const req = indexedDB.open("doodle-lab-progress", 1);
      req.onupgradeneeded = () =>
        req.result.createObjectStore("levels", { autoIncrement: true });
      req.onerror = () => fail(req.error);
      req.onblocked = () => fail(Error("blocked"));
      req.onsuccess = () => {
        const db = req.result,
          tx = db.transaction("levels", "readwrite"),
          store = tx.objectStore("levels");
        if (action === "add") store.add(value);
        if (action === "remove") store.delete(value);
        const keys = store.getAllKeys(),
          rows = store.getAll();
        keys.onsuccess = () => {
          for (const k of keys.result.slice(0, -24)) store.delete(k);
        };
        tx.oncomplete = () => {
          db.close();
          ok(
            rows.result
              .map((r, i) => ({ ...r, key: keys.result[i] }))
              .slice(-24)
              .reverse(),
          );
        };
        tx.onabort = () => {
          db.close();
          fail(tx.error);
        };
      };
    });
  }
  stages.push({
    setup(env) {
      const { $ } = env;
      $("Drop").insertAdjacentHTML(
        "beforebegin",
        `<div class="aiNav"><button aria-pressed="true" data-tab="battle">Видео</button><button data-tab="account" aria-pressed="false">Аккаунт</button><button data-tab="history" aria-pressed="false">История</button></div><div id="aiDashboard" hidden><div id="aiAccount"></div><p><a href="#hero">Герой</a> · <a href="#inventory">Самоцветы</a> · <a href="#advisor">Бюджет</a></p><details id="aiDiary"><summary>Рост аккаунта</summary><p>До 24 снимков параметров на этом устройстве.</p><button id="aiRecord">Запомнить показатели</button><div id="aiTrend"></div></details></div>`,
      );
      const nav = $("Drop").parentElement.querySelector(".aiNav");
      const diary = async (action, v) => {
        const out = $("Trend");
        if (!out) return;
        try {
          const rows = await checkpoints(action, v);
          out.innerHTML = rows.length
            ? `<h3>Изменение атаки</h3><div class="aiTrend">${rows
                .slice()
                .reverse()
                .map(
                  (x) =>
                    `<span style="height:${Math.round((100 * x.attack) / Math.max(1, ...rows.map((v) => v.attack)))}%;background:var(--purple)"></span>`,
                )
                .join("")}</div>` +
              rows
                .map(
                  (x, i) =>
                    `<p>${new Date(x.date).toLocaleDateString()} · ${x.hm ? "ХМ" : "Этап"} ${+x.stage} · атака ${+x.attack} · HP ${+x.hp}${rows[i + 1] ? " · Δ атаки " + (x.attack - rows[i + 1].attack) : ""} <button data-erase="${+x.key}">Удалить</button></p>`,
                )
                .join("")
            : "Снимков пока нет.";
        } catch {
          out.textContent = "Хранилище недоступно в этом браузере.";
        }
      };
      $("Record").onclick = () => {
        const b = Sim.bonuses(env.c);
        diary("add", {
          date: Date.now(),
          attack: b.attack,
          hp: b.hp,
          hm: env.c.hm,
          stage: env.c.stage,
        });
      };
      $("Trend").onclick = (e) => {
        if (e.target.dataset.erase) diary("remove", +e.target.dataset.erase);
      };
      $("Diary").ontoggle = () => {
        if ($("Diary")?.open) diary();
      };
      const update = () =>
        accountWidget(
          env,
          $("Account"),
          env.c,
          Expedition.chapter(env.c.stage, env.c.hm).ids.filter((x) =>
            Sim.traits(x),
          ),
        );
      env.accountChanged = () => {
        if ($("Account").children.length) update();
      };
      nav.onclick = (e) => {
        const tab = e.target.dataset.tab;
        if (!tab) return;
        for (const b of nav.children)
          b.setAttribute(
            "aria-pressed",
            b.dataset.tab === tab ? "true" : "false",
          );
        $("Dashboard").hidden = tab !== "account";
        $("Drop").hidden = tab !== "battle";
        if ($("Hand")) $("Hand").hidden = tab !== "battle";
        $("Archive").open = tab === "history";
        if (tab === "account" && !$("Account").children.length) update();
        if (tab === "history") $("Archive").scrollIntoView({ block: "start" });
      };
    },
    render(r) {
      if (!stageOf(r) || stageOf(r) > 100) return;
      r.$("Hub").insertAdjacentHTML(
        "afterend",
        '<details id="aiAuto"><summary>Полный план по бою</summary><div></div></details>',
      );
      const box = r.$("Auto").querySelector("div");
      const c = coachBuild(r);
      const ids = [
        ...new Set([
          ...r.diagnosis.threats.map((t) => t.id),
          ...Expedition.chapter(c.stage, c.hm).ids,
        ]),
      ].filter((i) => Sim.traits(i));
      accountWidget(r, box, c, ids, r.complete);
    },
  });
  Object.assign(api, { accountPlan });

  // Render an anonymous 4:5 report without taking a frame from the player's recording.
  function poster(r) {
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1350;
    const g = c.getContext("2d");
    const font = (size, w = 700) =>
      (g.font = `${w} ${size}px Manrope,Arial,sans-serif`);
    const panel = (x, y, w, h, fill, radius = 30) => {
      g.fillStyle = fill;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, w, h, radius);
      else g.rect(x, y, w, h);
      g.fill();
    };
    const write = (s, x, y, color = "#1a213f") => {
      g.fillStyle = color;
      g.fillText(s, x, y);
    };
    const wrap = (s, y, n, step = 47) => {
      const words = s.split(/\s+/);
      let row = "";
      while (words.length && n) {
        const word = words[0];
        if (row && g.measureText(row + " " + word).width > 866) {
          write(row + (n === 1 ? "…" : ""), 95, y);
          row = "";
          y += step;
          n--;
        } else {
          row += (row ? " " : "") + words.shift();
        }
      }
      if (row && n) write(row, 95, y);
    };
    const d = r.diagnosis,
      clean = r.summary.clean;
    g.fillStyle = "#f1f0fc";
    g.fillRect(0, 0, c.width, c.height);
    panel(0, 0, 1080, 366, "#211951", 0);
    font(32);
    write("DOODLE LAB    /    AI COACH", 68, 88, "#bdb1ff");
    font(74, 800);
    write(
      (d.config.hm ? "ХМ  " : "Этап  ") + (stageOf(r) || "?"),
      68,
      205,
      "#ffffff",
    );
    font(42);
    write(
      (r.demo ? "Демо · " : "") +
        ["Итог не указан", "Победа", "Поражение"][r.outcome || 0],
      70,
      277,
      "#a3eed9",
    );
    panel(50, 319, 980, 335, "#ffffff");
    font(34);
    write("HP стены", 95, 385);
    if (clean.length > 1) {
      write(
        Math.round(clean[0][1]) + "% → " + Math.round(clean.at(-1)[1]) + "%",
        730,
        385,
        "#5a3fcb",
      );
      for (let i = 0; i < 3; i++) panel(95, 431 + i * 82, 890, 3, "#efeff6", 1);
      g.beginPath();
      clean.forEach(([at, hp], i) => {
        const x = 95 + (890 * (at - r.start)) / r.len,
          y = 595 - hp * 1.64;
        if (!i || at - clean[i - 1][0] > Math.max(1.6, r.summary.step * 1.6))
          g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      g.strokeStyle = "#6044d5";
      g.lineWidth = 9;
      g.lineJoin = "round";
      g.stroke();
    } else {
      font(34, 500);
      write("Не хватает замеров", 95, 503, "#686983");
    }
    panel(50, 679, 980, 230, "#ffffff");
    font(28);
    write(
      d.observed.length ? "НАВЫКИ ПО КАРТАМ" : "НАВЫКИ ПРОФИЛЯ",
      95,
      741,
      "#6252b5",
    );
    font(35);
    wrap(d.config.skills.map(spell).join("  /  "), 797, 3, 43);
    panel(50, 931, 980, 279, "#e0dbff");
    font(28);
    write("СЛЕДУЮЩИЙ ШАГ", 95, 992, "#5645b0");
    font(36);
    wrap(
      r.complete?.sections[0][1][1] ||
        practice(r)[0] ||
        "Сверьте запись с результатом модели.",
      1053,
      4,
      43,
    );
    font(27, 600);
    write(
      "Оценка модели  ·  konovar68.github.io/doodle-lab-site",
      68,
      1290,
      "#585376",
    );
    return c;
  }
  stages.push({
    render(r) {
      const { $ } = r;
      $("Text").insertAdjacentHTML(
        "afterend",
        '<button id="aiPoster">Карточка PNG</button>',
      );
      $("Poster").onclick = () => {
        const card = poster(r);
        card.setAttribute("aria-label", "Карточка со сводкой боя");
        const out = $("Output");
        out.replaceChildren(card);
        if (!offline()) {
          const a = document.createElement("a");
          a.download = "Doodle-Lab-" + (stageOf(r) || "battle") + ".png";
          a.href = card.toDataURL();
          a.textContent = "Скачать PNG · 1080 × 1350";
          out.append(a);
        } else out.append("Сделайте снимок экрана, чтобы поделиться.");
      };
    },
  });

  // Review decisions are scoped to one analysis. Preserve untouched detections for undo.
  function reviewTrack(r, index, id) {
    if (
      !Number.isInteger(index) ||
      !r.originalTracks?.[index] ||
      (id !== null &&
        (!Number.isInteger(id) || id < 0 || id > Sim.monsters.length))
    )
      return false;
    if (id === null) r.trackChoices.delete(index);
    else r.trackChoices.set(index, id);
    r.tracks = r.originalTracks.flatMap((t, i) => {
      const foe = r.trackChoices.get(i);
      if (foe === undefined) return [t];
      if (!foe) return [];
      return [
        {
          ...t,
          originalIndex: i,
          foe,
          verified: true,
          tinted: foe === t.foe && t.tinted,
          path: t.path.map((p) => ({
            ...p,
            foe,
            rank: foe === t.foe ? p.rank : 0,
          })),
        },
      ];
    });
    return true;
  }
  function reviewFrames(track, at) {
    const p = track.path;
    if (at != null) {
      const i = p.findLastIndex(q => q.at <= at);
      const start = Math.max(0, Math.min(i - 1, p.length - 3));
      return p.slice(start, start + 3);
    }
    return [p[0], p[Math.floor(p.length / 2)], p.at(-1)];
  }
  function trainingFrames(t, at) {
    const points = new Set(reviewFrames(t,at));
    for (let i=0;i<7;i++)
      points.add(t.path[Math.round(i*(t.path.length-1)/6)]);
    return [...points].sort((a,b)=>a.at-b.at);
  }
  // Hold out the entire original sample including its mirror. A match here
  // measures internal consistency, not accuracy on independent battles.
  function auditTraining(rows) {
    const examples=validExamples(rows), net=train(examples);
    let matched=0, confused=0, unknown=0;
    for (const [i,e] of examples.entries()) {
      const side=Math.max(12,Math.round(e.side/6)*6);
      const bank=net.filter(n=>n.sample!==i && Math.abs(n.side-side)<=4);
      bank.prototypes=classCenters(bank);
      const hit=matchPatch(features(e.pixels),bank);
      if (!hit) unknown++;
      else if(hit.foe===e.foe) matched++;
      else confused++;
    }
    return {matched,confused,unknown};
  }
  Object.assign(api,{trainingFrames,auditTraining});
  function trackPanel(r) {
    const { $, originalTracks: tracks, trackChoices: votes, v } = r;
    if (!tracks?.length) {
      if (r.detect)
        $("Review").insertAdjacentHTML(
          "beforeend",
          "<p>Устойчивых совпадений нет. Если видите противника, укажите его вручную в разборе потерь.</p>",
        );
      return;
    }
    const i = r.trackIndex ?? 0,
      t = tracks[i],
      choice = votes.get(i);
    const pics = choice===undefined ? reviewFrames(t,r.returnLoss) : trainingFrames(t,r.returnLoss);
    const box = document.createElement("details");
    box.id = "aiTrackReview";
    box.open = !!r.trackOpen;
    box.innerHTML = `<summary>Проверка мобов · ${votes.size} / ${tracks.length}</summary>
      <p>Проверьте один и тот же силуэт в трёх кадрах. Только подтверждённый тип попадёт в список угроз. Правки действуют в этом разборе.</p>
      <div class="aiTrackBar"><button data-prev aria-label="Предыдущий след" ${i === 0 ? "disabled" : ""}>←</button>
      <b>${i + 1} / ${tracks.length} · ${Sim.monsters[t.foe - 1][0]}?</b>
      <button data-next aria-label="Следующий след" ${i + 1 === tracks.length ? "disabled" : ""}>→</button></div>
      ${choice===undefined?"":"<p>Для обучения оставьте только чёткие кадры с правильной меткой. Снимите отметки с перекрытых целей.</p>"}
      <div class="aiTrackStrip">${pics.map((p,i) => `<div><button data-seek="${p.at}"><canvas width="156" height="156"></canvas><span>${stamp(p.at)}.${Math.floor(p.at*10)%10}</span></button>${choice===undefined?"":'<label><input type="checkbox" data-teach="'+i+'" checked> Взять</label>'}</div>`).join("")}</div>
      <small role="status"></small>
      <p>${t.path.length} кадров · ${t.close ? "У стены" : "На поле"} · ${choice === undefined ? "Требует проверки" : choice ? "Подтверждено · " + Sim.monsters[choice - 1][0] : "Исключено"}</p>
      <label>Кто на кадрах?<select>${options(["Ложное совпадение", ...Sim.monsters.map((m) => m[0])], choice ?? t.foe)}</select></label>
      <div class="aiTrackActions"><button data-apply>Применить</button><button data-reject>Исключить</button><button data-reset ${choice === undefined ? "disabled" : ""}>Отменить правку</button></div>`;
    if (t.rejoinedAt != null)
      box.querySelector("summary").insertAdjacentHTML("afterend",
        "<p>Один пропуск перед " + stamp(t.rejoinedAt) + ". Проверьте, тот ли это моб после пропуска.</p>");
    if (r.returnLoss != null) {
      const back = document.createElement("button");
      back.id = "aiBackToLoss";
      back.textContent = "К спаду в " + stamp(r.returnLoss);
      back.onclick = () => {
        const panel = $("Episodes");
        const target = panel?.querySelector('[data-loss-at="' + r.returnLoss + '"]');
        r.returnLoss = null;
        r.trackOpen = box.open = false;
        if (panel) panel.open = true;
        (target || $("Wall")).scrollIntoView({block:"center"});
        target?.querySelector("button")?.focus({preventScroll:true});
      };
      box.append(back);
    }
    if (r.returnFrame) {
      const back = document.createElement("button");
      back.id = "aiBackToFrame";
      back.textContent = "Вернуться к кадру";
      back.onclick = () => r.backToFrame();
      box.append(back);
    }
    $("Review").append(box);
    const get = (s) => box.querySelector(s);
    function refresh(next) {
      r.trackIndex = next;
      r.trackOpen = true;
      r.render();
      $("TrackReview").querySelector("summary").focus({ preventScroll: true });
      $("TrackReview").scrollIntoView({ block: "nearest" });
    }
    get("[data-prev]").onclick = () => refresh(i - 1);
    get("[data-next]").onclick = () => refresh(i + 1);
    const vote = (id) => {
      if (reviewTrack(r, i, id)) refresh(i);
    };
    get("[data-apply]").onclick = () => vote(+get("select").value);
    get("[data-reject]").onclick = () => vote(0);
    get("[data-reset]").onclick = () => vote(null);
    const buttons = [...box.querySelectorAll("[data-seek]")];
    const status = get("[role]");
    const training = [],
      teach = document.createElement("button");
    teach.id = "aiTeachTrack";
    teach.disabled = true;
    teach.textContent =
      choice === 0
        ? "Сохранить как фон на устройстве"
        : "Обучить на этих кадрах · локально";
    if (choice !== undefined) box.append(teach);
    if (choice) {
      const rank = document.createElement("label");
      rank.innerHTML =
        "Ранг для обучения<select>" + options(rankNames, 0) + "</select>";
      box.insertBefore(rank, teach);
      rank.querySelector("select").onchange = () => {
        for (const ex of training)
          ex.rank = +rank.querySelector("select").value;
      };
    }
    teach.onclick = () => {
      for (const ex of training)
        ex.rank = +box.querySelectorAll("select")[1]?.value || 0;
      const chosen=[...box.querySelectorAll("[data-teach]:checked")].map(el=>training[+el.dataset.teach]);
      if (!chosen.length) {
        status.textContent="Выберите хотя бы один кадр.";
        return;
      }
      const added = mergeExamples(r.examples, chosen);
      r.examples.push(...added);
      r.saveExamples();
      status.textContent = added.length
        ? "Новых примеров · " + added.length + ". Запустите разбор заново."
        : "Нет новых примеров или база заполнена.";
      if (!added.length) return;
      teach.disabled = true;
      const undo=document.createElement("button");
      undo.id="aiUndoTrack";
      undo.textContent="Отменить добавление · "+added.length;
      box.append(undo);
      undo.onclick=()=>{
        for(const example of added) {
          const index=r.examples.indexOf(example);
          if(index>=0)r.examples.splice(index,1);
        }
        r.saveExamples();
        status.textContent="Добавление отменено.";
        teach.disabled=false;
        undo.remove();
      };
    };
    let loading = false,
      ready = false;
    const active = () => box.open && box.isConnected && !r.signal.aborted;
    async function preview() {
      if (loading || ready || !active()) return;
      loading = true;
      buttons.forEach((b) => (b.disabled = true));
      status.textContent = "Загружаю кадры…";
      v.pause();
      const saved = v.currentTime;
      try {
        for (let j = 0; j < pics.length; j++) {
          const p = pics[j],
            scale = v.videoWidth / 240,
            size = p.side * scale;
          await seek(v, p.at, r.signal);
          if (!active()) return;
          if (Math.abs(v.currentTime - p.at) > 0.05)
            throw Error("preview interrupted");
          const ctx = buttons[j].querySelector("canvas").getContext("2d");
          ctx.fillStyle = "#132733";
          ctx.fillRect(0, 0, 156, 156);
          ctx.drawImage(
            v,
            p.x * scale - size,
            (p.y * v.videoHeight) / r.height - size,
            size * 2,
            size * 2,
            0,
            0,
            156,
            156,
          );
          if (choice !== undefined)
            training[j] = trackCrop(v, p, r.height, choice);
          ctx.strokeStyle = "#25193b";
          ctx.lineWidth = 5;
          ctx.strokeRect(39, 39, 78, 78);
          ctx.strokeStyle = "#7dfbe3";
          ctx.lineWidth = 3;
          ctx.strokeRect(39, 39, 78, 78);
        }
        ready = true;
        teach.disabled = false;
        status.textContent = "Нажмите на кадр, чтобы открыть его в плеере.";
        if (active()) v.currentTime = saved;
      } catch {
        if (active())
          status.textContent = "Кадр недоступен. Откройте время в плеере.";
      } finally {
        loading = false;
        buttons.forEach((b) => (b.disabled = false));
      }
    }
    box.ontoggle = () => {
      if (!box.isConnected) return;
      r.trackOpen = box.open;
      if (box.open) preview();
    };
    if (box.open) preview();
  }
  Object.assign(api, { reviewTrack, reviewFrames });

  function rankOCR(text) {
    const boss = /(?:^|[^\p{L}])(?:boss|босс)(?!\p{L})/iu.test(text);
    const elite = /(?:^|[^\p{L}])(?:elite|элит(?:а|ный|ная))(?!\p{L})/iu.test(
      text,
    );
    return boss === elite ? 0 : boss ? 3 : 2;
  }
  function battlefield(r) {
    const cells = Array.from({ length: 30 }, () => ({
      count: 0,
      peak: 0,
      at: 0,
      frames: new Map(),
    }));
    const foes = new Map();
    function add(id, rank, at, x, y, manual) {
      if (
        !id ||
        !Sim.monsters[id - 1] ||
        at < r.start ||
        at > r.start + r.len ||
        !(x >= 0 && x < 1 && y >= 0 && y < 1)
      )
        return;
      const i =
        Math.floor(x * 5) +
        5 * Math.min(5, Math.max(0, Math.floor(((y - 0.14) * 6) / 0.63)));
      const cell = cells[i],
        count = (cell.frames.get(at) || 0) + 1;
      cell.frames.set(at, count);
      cell.count++;
      if (count > cell.peak) {
        cell.peak = count;
        cell.at = at;
      }
      const group = foes.get(id) || {
        id,
        at,
        manual: false,
        rank: 0,
        count: 0,
        rankAt: at,
      };
      if (rank && (manual || !group.manual) && (manual || rank > group.rank)) {
        group.rank = rank;
        group.rankAt = at;
        group.manual = !!manual;
      }
      group.count++;
      foes.set(id, group);
    }
    for (const t of r.tracks || [])
      for (const p of t.path)
        add(t.foe, p.rank, p.at, p.x / 240, p.y / r.height, false);
    for (const n of r.notes || [])
      add(
        n.foe,
        n.rank,
        n.at,
        (n.x + n.side / 2) / n.w,
        (n.y + n.side / 2) / n.h,
        true,
      );
    return {
      cells,
      foes: [...foes.values()].sort(
        (a, b) => b.rank - a.rank || b.count - a.count,
      ),
    };
  }
  stages.push({
    render(r) {
      trackPanel(r);
      const { cells, foes } = battlefield(r),
        max = Math.max(...cells.map((c) => c.count)),
        { $ } = r;
      const tags = (r.rankTags || [])
        .map(
          (t) =>
            `<button data-seek="${t.at}">${stamp(t.at)} · ${rankNames[t.rank]}? · текст на экране</button>`,
        )
        .join("");
      $("Review").insertAdjacentHTML(
        "beforeend",
        `<details id="aiField"><summary>Карта скоплений и ранги · ${foes.length}</summary>${tags}
 <p>Верх поля → стена. Числа показывают отметки на устойчивых траекториях и ручные метки. Нажмите на ячейку, чтобы увидеть пик. Красный у стены означает скопление, факт прорыва проверьте на видео.</p>
 ${max ? `<div class="aiHeat">${cells.map((c, i) => `<button data-seek="${c.at}" aria-label="Ряд ${1 + Math.floor(i / 5)}, сектор ${(i % 5) + 1}, отметок ${c.count}" style="background:rgba(${i >= 25 ? "226,80,68" : "34,165,157"},${0.06 + 0.55 * Math.sqrt(c.count / max)})" ${c.count ? "" : "disabled"}>${c.count || "·"}</button>`).join("")}</div><small>Стена · максимум в ячейке ${max}</small>` : "<p>Нет устойчивых целей. Разметьте моба на кадре вручную.</p>"}
 <p>Ранг по вашим примерам и подписи на экране требует сверки. Подпись не привязывается к ближайшему мобу автоматически.</p>
 ${foes.map((x) => `<article><button data-seek="${x.rankAt}">${stamp(x.rankAt)} · ${rankNames[x.rank]}${x.rank && !x.manual ? "?" : ""}</button><p>${r.diagnosis.threats.some((q) => q.id === x.id) ? enemyRisk(x.id, r.diagnosis.config).text : Sim.monsters[x.id - 1][0] + " · требует проверки"}</p><small>Сообщество · ${Sim.monsters[x.id - 1][7]}</small> <button data-confirm="${x.id}">${r.foe === x.id ? "Цель выбрана" : "Подтвердить цель"}</button></article>`).join("")}</details>`,
      );
      $("Field").onclick = (e) => {
        const id = +e.target.dataset.confirm;
        if (!id) return;
        r.foe = id;
        r.render();
        $("Field").open = true;
      };
    },
  });
  Object.assign(api, { rankOCR, battlefield });

  function dealt(o) {
    const chosen = o.confirmed
      ? o.key
      : o.selected >= 0
        ? o.keys[o.selected]
        : "";
    const selected =
      chosen && o.keys[o.selected] === chosen
        ? o.selected
        : chosen && o.keys.indexOf(chosen) === o.keys.lastIndexOf(chosen)
          ? o.keys.indexOf(chosen)
          : -1;
    return Array.from({ length: o.slots || o.keys.length }, (_, i) => {
      const key = o.keys[i] || "";
      return {
        key,
        selected: !!key && selected === i,
        skipped: !!key && selected >= 0 && i !== selected,
      };
    });
  }
  function evaluateHand(c, keys, path = [], count = 8) {
    const eligible = Sim.available(c, path, true);
    const rows = keys.map((key) => {
      if (!key) return { key, why: "Название не распознано" };
      let build = c,
        route = path;
      if (key.startsWith("s")) {
        const id = +key.slice(1);
        if (
          c.skills.includes(id) ||
          (!c.hm && id > 15) ||
          c.skills.length >= c.slots
        )
          return { key, why: "Проверьте режим и свободные слоты" };
        build = Sim.config({ ...c, skills: [...c.skills, id] });
      } else if (!eligible.includes(key) || path.length >= c.limit)
        return { key, why: "Проверьте навыки, уровень и порядок карт" };
      else route = [...path, key];
      return {
        key,
        result: Planner.evaluate(build, count, { fixed: true, path: route }),
      };
    });
    return rows.sort((a, b) =>
      a.result && b.result
        ? Planner.compare(a.result, b.result)
        : Number(!!b.result) - Number(!!a.result),
    );
  }
  stages.push({
    render(r) {
      if (!r.offers.length) return;
      const el = document.createElement("details");
      el.innerHTML = `<summary>Выбор и пропущенные карты</summary><p>До подтверждения это предположение по подсветке карты. Исправьте ошибки чтения названий ниже.</p>`;
      for (const [i, o] of r.offers.entries()) {
        const box = document.createElement("div");
        const slots = dealt(o);
        if (!slots.length) continue;
        box.innerHTML =
          `<button data-seek="${o.pickedAt ?? o.at}">${stamp(o.at)} · меню ${i + 1}</button>
          <p>${o.confirmed ? "Подтверждено игроком" : o.selected >= 0 ? "Подсветка · " + (o.support || 1) + " из " + (o.observed || 1) + " кадров" : o.observed ? "Подсветка менялась. Выберите карту вручную." : "Подсветка не видна"}</p>` +
          slots
            .map(
              (s, j) =>
                `<label>${s.selected ? "Выбрано" : s.skipped ? "Пропущено" : "Вариант"}${o.confirmed ? "" : "?"} · ${j + 1}<select>${choices({ keys: o.keys, key: s.key })}</select></label>`,
            )
            .join("");
        box.querySelectorAll("select").forEach(
          (input, j) =>
            (input.onchange = () => {
              o.keys[j] = input.value;
              if (o.selected === j) {
                o.confirmed = false;
                o.batch = false;
                o.exact = false;
              }
              r.handOpen = true;
              r.render();
            }),
        );
        for (const [j, s] of slots.entries()) {
          const b = document.createElement("button");
          b.textContent = "Выбрал карту №" + (j + 1);
          b.disabled = !s.key;
          b.onclick = () => {
            if (j !== o.selected) {
              delete o.pickedAt;
              delete o.body;
              delete o.edited;
              o.exact = false;
            }
            Object.assign(o, {
              key: s.key,
              selected: j,
              confirmed: true,
              batch: false,
            });
            r.handOpen = true;
            r.render();
          };
          box.append(b);
        }
        el.append(box);
      }
      el.open = !!r.handOpen;
      r.$("Cards").after(el);
    },
    setup(env) {
      const { $ } = env;
      $("Drop").insertAdjacentHTML(
        "afterend",
        `<details id="aiHand"><summary>Что выбрать из трёх карт?</summary><p>Загрузите вертикальный снимок целого меню или укажите карты вручную. Расчёт по текущему профилю. Уточните распознанные названия.</p>
  ${offline() && !bundledOCR() ? "" : '<input type="file" accept="image/*" aria-label="Снимок трёх карт">'}
  <div role="status"></div>${[1, 2, 3].map((i) => `<label>Карта ${i}<select>${choices({ keys: [] })}</select></label>`).join("")}
  <label>Уже взятые улучшения по порядку<input type="text" placeholder="10.4 10.6"></label>
  <button>Сравнить карты</button><div data-ranking></div></details>`,
      );
      const el = $("Hand"),
        file = el.querySelector("[type=file]"),
        btn = el.querySelector("button"),
        msg = el.querySelector("[role]"),
        out = el.querySelector("[data-ranking]"),
        fields = [...el.querySelectorAll("select")];
      el.oninput = () => out.replaceChildren();
      if (file)
        file.onchange = async () => {
          const f = file.files[0];
          if (!f) return;
          fields.forEach((s) => (s.value = ""));
          out.replaceChildren();
          file.disabled = btn.disabled = true;
          msg.textContent = "Читаю три карты…";
          let img, worker;
          const ctrl = new AbortController();
          try {
            if (f.size > 15 * 1024 * 1024) throw Error();
            img = await createImageBitmap(f);
            if (img.width >= img.height) throw Error();
            const imgs = capture({ v: img }, 3);
            worker = await localOCR(Reader.create(msg), ctrl.signal);
            await worker.setParameters({ tessedit_pageseg_mode: "6" });
            const raw = [];
            for (const [i, pic] of imgs.entries()) {
              const text = (
                await localOCR(worker.recognize(pic), ctrl.signal)
              ).data.text
                .trim()
                .slice(0, 80);
              raw.push(text || "—");
              fields[i].value =
                identify(text, Sim.available(env.c, [], true)) ||
                nearCard(text) ||
                "";
            }
            msg.textContent = raw.join(" · ");
          } catch {
            msg.textContent =
              "Проверьте вертикальный снимок до 15 МБ. Можно выбрать карты вручную.";
          } finally {
            img?.close();
            file.disabled = btn.disabled = false;
            file.value = "";
            await worker?.terminate();
          }
        };
      btn.onclick = () => {
        const path = el
          .querySelector("[type=text]")
          .value.split(/[\s,;]+/)
          .filter(Boolean);
        const c = env.c;
        if (
          path.length > c.limit ||
          path.some(
            (k, i) => !Sim.available(c, path.slice(0, i), true).includes(k),
          )
        ) {
          out.textContent = "Проверьте порядок и номера улучшений.";
          return;
        }
        if (!fields.some((s) => s.value)) {
          out.textContent = "Выберите хотя бы одну карту.";
          return;
        }
        const rows = evaluateHand(
          c,
          fields.map((s) => s.value),
          path,
        );
        out.innerHTML =
          `<h3>${c.hm ? "ХМ" : "Этап"} ${c.stage} · ${c.skills.map(spell).join(", ")}</h3>` +
          rows
            .map(
              (x, i) =>
                `<p><b>${!i && x.result ? "Среди рассчитанных · " : ""}${label(x.key)}</b><br>${x.result ? score(x.result) : x.why}</p>`,
            )
            .join("") +
          "<small>8 одинаковых сценариев для каждой карты. Симуляция без дальнейших улучшений.</small>";
      };
    },
  });
  Object.assign(api, { dealt, evaluateHand });

  function lossAudit(c, path) {
    const run = Sim.run(
        { ...c, spatial: true },
        { fixed: true, path, capture: true },
      ),
      bySkill = new Map();
    for (const frame of run.frames)
      for (const hit of frame.fx) {
        const row = bySkill.get(hit.i) || {
          id: hit.i,
          damage: 0,
          over: 0,
          blocked: 0,
          immune: 0,
        };
        row.damage += hit.dealt;
        row.over += hit.over || 0;
        row.blocked += hit.blocked || 0;
        row.immune += Number(!!hit.immune);
        bySkill.set(hit.i, row);
      }
    const {
      misses,
      dodges,
      protected: protectedCount,
      resisted,
      immune,
    } = run.events;
    return {
      misses,
      dodges,
      protectedCount,
      resisted,
      immune,
      damage: run.damage,
      rows: [...bySkill.values()].sort((a, b) => b.over - a.over),
    };
  }
  function decisionFlags(r) {
    const flags = [],
      past = [],
      c = r.diagnosis.config;
    const add = (at, kind, reason, action) =>
      flags.push({ at, kind, reason, action });
    for (const o of r.offers) {
      if (!o.confirmed) {
        add(
          o.at,
          "Сверить выбор",
          "Карта не подтверждена.",
          "Проверьте подсветку в конце меню.",
        );
        continue;
      }
      past.push(o);
      const issue = confirmed(c, past).problems.at(-1);
      if (
        issue &&
        confirmed(c, past.slice(0, -1)).problems.length <
          confirmed(c, past).problems.length
      )
        add(
          o.at,
          "Порядок карт",
          issue,
          "Сверьте уровень навыка и более ранние меню.",
        );
      const id = parseInt(o.key.replace(/^s/, ""), 10);
      const risks = r.diagnosis.threats.filter((x) => x.bad.includes(id));
      if (risks.length)
        add(
          o.at,
          "Риск потери урона",
          label(o.key) +
            " · " +
            risks.map((x) => Sim.monsters[x.id - 1][0]).join(", "),
          "Проверьте в матрице другой тип прямого урона. Контроль оценивайте отдельно.",
        );
    }
    for (const hit of collapse(r)) {
      const cluster = r.tracks.filter((t) =>
        t.path.some(
          (p) => p.at >= hit.from && p.at <= hit.at && p.y >= 0.65 * r.height,
        ),
      );
      add(
        hit.at,
        "Потеря HP",
        hit.text,
        cluster.length >= 3
          ? "На подходе к стене несколько траекторий. Сравните замедление и массовый урон."
          : "Проверьте дальние атаки и пропущенные кадры перед потерей HP.",
      );
    }
    return flags.sort((a, b) => a.at - b.at);
  }
  stages.push({
    render(r) {
      const flags = decisionFlags(r);
      r.$("Review").insertAdjacentHTML(
        "afterbegin",
        `<details id="aiFlags"><summary>Что проверить по времени · ${flags.length}</summary><small>Это гипотезы по записи и правилам симулятора. Совпадение по времени не доказывает причину поражения.</small>${flags.map((x) => `<p><button data-seek="${Math.max(r.start, x.at - 1)}">${stamp(x.at)} · ${x.kind}</button><br>${r.esc(x.reason)}<br><b>${x.action}</b></p>`).join("") || "<p>Не хватает подтверждённых признаков ошибки.</p>"}</details>`,
      );
      analysisPanel(
        r,
        "waste",
        "Куда пропал урон?",
        "Один пространственный прогон с подтверждёнными улучшениями. Величины из симуляции, на видео они не измерялись.",
        "Разобрать попадания",
        async (c) => lossAudit(c, r.diagnosis.path),
        (x) =>
          `<p>Промахи снарядов · ${x.misses} · уклонения · ${x.dodges} · неуязвимость · ${x.protectedCount} · иммунные попадания · ${x.immune}</p><small>Избыток — часть удара сверх остатка HP. Блок включает снижение, сопротивления и щиты. Дополнительные попадания и ученики сгруппированы по заклинанию.</small>${x.rows.map((q) => `<p><b>${spell(q.id)}</b> · нанесено ${q.damage}<br>Избыток ${q.over} · блок ${q.blocked} · иммунитет ${q.immune}</p>`).join("") || "<p>Попаданий нет.</p>"}`,
      );
    },
  });
  Object.assign(api, { lossAudit, decisionFlags });

  function scenarioRoute(c, picks, marks = [], index = -1, replacement = "") {
    const path = [],
      lost = [],
      schedule = [];
    let last = 1,
      estimated = 0;
    for (const [i, p] of picks.entries()) {
      const wave = marks.filter((m) => m[0] <= p.at).at(-1)?.[1];
      if (!Number.isInteger(wave) || wave < last || wave > c.waves) estimated++;
      else last = wave;
      const key = i === index ? replacement : p.key;
      if (!key) continue;
      if (
        path.length >= c.limit ||
        !Sim.available(c, path, true).includes(key)
      ) {
        if (i === index) return null;
        lost.push(key);
        continue;
      }
      path.push(key);
      schedule.push({ key, wave: last });
    }
    return { path, lost, schedule, estimated };
  }
  async function counterfactual(c, offers, marks, check, count = 12) {
    if (!offers.length || offers.some((o) => !o.confirmed))
      return { error: "Подтвердите все карты в меню." };
    const picks = offers.filter((o) => !o.key.startsWith("s"));
    const route = scenarioRoute(c, picks, marks);
    if (route.lost.length || !picks.length)
      return {
        error:
          "Нужен допустимый порядок улучшений. Проверьте начало записи и лимиты.",
      };
    const run = (x) =>
      Planner.evaluate(c, count, { fixed: true, schedule: x.schedule });
    const base = run(route),
      rows = [];
    for (const [i, o] of picks.entries()) {
      if (!(await check("Сравнение · " + (i + 1) + " / " + picks.length)))
        return;
      for (const alt of new Set([
        "",
        ...(o.keys || []).filter((k) => k && k !== o.key && !k.startsWith("s")),
      ])) {
        const variant = scenarioRoute(c, picks, marks, i, alt);
        if (!variant) continue;
        const result = run(variant);
        rows.push({
          at: o.at,
          original: o.key,
          alt,
          result,
          variant,
          delta: result.wins - base.wins,
          hp: Math.round((result.wall - base.wall) * 100),
        });
      }
    }
    rows.sort((a, b) => Planner.compare(a.result, b.result));
    return { base, route, rows };
  }
  function counterView(x) {
    if (x.error) return x.error;
    const group = (alt) =>
      x.rows
        .filter((r) => !!r.alt === alt)
        .map(
          (r) =>
            `<p><button data-seek="${r.at}">${stamp(r.at)}</button> ${label(r.original)} → ${alt ? label(r.alt) : "пропуск"}<br><b>${score(r.result)}</b> · разница побед ${r.delta > 0 ? "+" : ""}${r.delta} · HP ${r.hp > 0 ? "+" : ""}${r.hp} п. п.${r.variant.lost.length ? "<br>Без зависимых карт · " + r.variant.lost.map(label).join(", ") : ""}</p>`,
        )
        .join("") || "Нет доступных вариантов.";
    return `<p>Записанный путь · ${score(x.base)}</p>
 <small>Волна без надёжной метки · ${x.route.estimated}. В таких случаях берём последнюю известную волну или первую.</small>
 <h3>Замены из меню</h3>${group(true)}
 <h3>Антирейтинг улучшений</h3><small>Сначала лучшие результаты без карты. Если разница отрицательная, удаление ухудшает результат. Одинаковые показатели не доказывают бесполезность.</small>${group(false)}`;
  }
  stages.push({
    render(r) {
      analysisPanel(
        r,
        "regret",
        "Альтернативное прохождение и антирейтинг",
        "Сравним замены и пропуски на 12 одинаковых наборах волн. Навыки активны с начала, улучшения применяются в начале отмеченной волны. Сверьте пропущенные предложения по кадру.",
        "Найти развилки",
        (c, check) => counterfactual(c, r.offers, r.marks, check),
        counterView,
      );
    },
  });
  Object.assign(api, { scenarioRoute, counterfactual });

  function twinData(c, stock, at) {
    return {
      at,
      code: Planner.encode(c),
      stock: Object.fromEntries(Planner.stock(stock).map((x) => [x.id, x.qty])),
    };
  }
  function twinDiff(a, b) {
    const changes = [];
    const add = (name, x, y) => {
      if (x !== y) changes.push(name + " · " + x + " → " + y);
    };
    for (const [key, name] of Object.entries({
      attack: "Атака",
      crit: "Крит",
      guard: "Защита",
      rampart: "Стена",
      stage: "Этап",
    }))
      add(name, a[key], b[key]);
    add("Режим", a.hm ? "ХМ" : "Обычный", b.hm ? "ХМ" : "Обычный");
    add(
      "Сборка",
      a.skills.map(spell).join(", "),
      b.skills.map(spell).join(", "),
    );
    const gear = (g) =>
      [
        "ур. " + g.level,
        ...[g.gem ? g.gem * 3 + g.rank : 0, ...(g.more || [])]
          .filter(Boolean)
          .map(
            (id) =>
              "№" +
              GemBook.items[Math.floor(id / 3)].id +
              " " +
              Sim.ranks[id % 3],
          ),
      ].join(" · ");
    a.gear.forEach((g, i) => add(Sim.slots[i], gear(g), gear(b.gear[i])));
    const person = (p) =>
      p.skill
        ? spell(p.skill) + " · " + p.level + " · " + p.talents.join(", ")
        : "—";
    a.pupils.forEach((p, i) =>
      add("Ученик " + (i + 1), person(p), person(b.pupils[i])),
    );
    for (const t of Sim.trees)
      add(t.ru, a.levels[t.source] ?? a.level, b.levels[t.source] ?? b.level);
    return changes;
  }
  stages.push({
    setup(env) {
      const { $, read, save, esc } = env;
      $("Dashboard").insertAdjacentHTML(
        "afterbegin",
        `<details id="aiTwinBook"><summary>Копия аккаунта</summary>
 <p>Добавляйте снимки по очереди. Подтверждённые поля заменяют предыдущие значения. Остальное берётся из профиля. Сохранение локальное, без фотографий.</p>
 <button data-import>Добавить скриншот</button><div data-view></div>
 <button data-store>Сохранить копию</button> <button data-back hidden>Отменить загрузку</button>
 <p role="status"></p><div data-copies></div></details>`,
      );
      const panel = $("TwinBook"),
        q = (s) => panel.querySelector(s),
        msg = q("[role]");
      let backup;
      function draw() {
        const c = env.c,
          b = Sim.bonuses(c);
        q("[data-view]").innerHTML =
          `<h3>${c.hm ? "ХМ" : "Этап"} ${c.stage} · атака ${b.attack} · HP ${b.hp}</h3>
   <p>${c.skills.map((i) => spell(i) + " " + (c.levels[i] ?? c.level)).join(" · ")}</p>
   <p>${c.gear.map((g, i) => Sim.slots[i] + " " + g.level + (g.gem ? " · " + esc(env.gemName(g.gem, g.rank)) : "")).join("<br>")}</p>
   <p>${c.pupils.map((p, i) => "Ученик " + (i + 1) + " · " + (p.skill ? spell(p.skill) + " " + p.level : "—")).join("<br>")}</p>
   <small>Групп камней в запасе · ${Planner.stock({ ...read("inventory", {}), ...env.stock }).length}</small>`;
        const raw = read("twins", []),
          rows = Array.isArray(raw)
            ? raw
                .filter(
                  (x) =>
                    x &&
                    Number.isSafeInteger(x.at) &&
                    typeof x.code === "string" &&
                    Planner.decode(x.code),
                )
                .slice(0, 8)
            : [];
        const out = q("[data-copies]");
        out.innerHTML = rows
          .map((x, i) => {
            const build = Planner.decode(x.code),
              delta = twinDiff(build, c);
            return `<details><summary>${new Date(x.at).toLocaleString()} · ${build.hm ? "ХМ" : "этап"} ${build.stage} · ${Sim.bonuses(build).attack} ATK</summary><p>Изменения относительно копии</p>${lines(delta.map(esc)) || "Основные параметры совпадают."}<button data-load="${i}">Загрузить для анализа</button> <button data-remove="${i}">Удалить копию</button></details>`;
          })
          .join("");
        q("[data-store]").onclick = () => {
          const next = twinData(
            c,
            { ...read("inventory", {}), ...env.stock },
            Date.now(),
          );
          if (
            rows.some(
              (x) =>
                x.code === next.code &&
                JSON.stringify(x.stock) === JSON.stringify(next.stock),
            )
          ) {
            msg.textContent = "Эта копия уже есть.";
            return;
          }
          if (rows.length === 8) {
            msg.textContent = "Сохранено 8 копий. Удалите ненужную.";
            return;
          }
          msg.textContent = save("twins", [next, ...rows])
            ? "Копия сохранена на устройстве."
            : "Хранилище недоступно.";
          draw();
        };
        out.onclick = (e) => {
          const d = e.target.dataset;
          if (d.remove != null) {
            msg.textContent = save(
              "twins",
              rows.filter((_, i) => i !== +d.remove),
            )
              ? "Копия удалена."
              : "Не удалось удалить.";
            draw();
          } else if (d.load != null) {
            const row = rows[+d.load];
            backup = { c: env.c, stock: env.stock, imported: env.imported };
            q("[data-back]").hidden = false;
            env.stock = {
              ...Object.fromEntries(
                Planner.stock(read("inventory", {})).map((x) => [x.id, 0]),
              ),
              ...twinData(c, row.stock, 0).stock,
            };
            env.setLoadout(Planner.decode(row.code), ["Сохранённая копия"]);
            msg.textContent = "Копия применяется до ухода со страницы.";
          }
        };
      }
      q("[data-back]").onclick = () => {
        if (!backup) return;
        env.stock = backup.stock;
        env.setLoadout(backup.c, backup.imported ? [backup.imported] : []);
        backup = null;
        q("[data-back]").hidden = true;
        msg.textContent = "Загрузка отменена.";
      };
      q("[data-import]").onclick = () => {
        $("Loadout").open = true;
        $("Loadout").scrollIntoView();
      };
      const changed = env.accountChanged;
      env.accountChanged = () => {
        changed?.();
        draw();
        env.syncTools?.();
        $("Hand")?.querySelector("[data-ranking]")?.replaceChildren();
      };
      draw();
    },
  });
  Object.assign(api, { twinData, twinDiff });

  function stageSets(c, pool, pinned, size) {
    const all = [...new Set(pool)].filter(
      (x) => Number.isInteger(x) && x >= 1 && x <= (c.hm ? 23 : 15),
    );
    const locked = [...new Set(pinned)];
    if (
      !Number.isInteger(size) ||
      size > c.slots ||
      size < 1 ||
      locked.some((x) => !all.includes(x)) ||
      locked.length > size ||
      all.length < size
    )
      return [];
    if (locked.length === size) return [locked];
    const free = all.filter((x) => !locked.includes(x));
    return combinations(
      { ...c, skills: [] },
      free,
      size - locked.length,
      72,
    ).map((row) => [...locked, ...row]);
  }
  function stageWorkshop(env) {
    const { $, read, esc } = env;
    const box = $("Workshop"),
      c = env.c,
      allowed = read("allowed", null);
    box.innerHTML = `<summary>Подбор под этап и ХМ</summary>
 <p>Выберите обязательные навыки и исключите недоступные. Проверим до 72 сочетаний и отдельно сравним финалистов на 12 боях против каждой выбранной цели.</p>
 <form><div class="fields">
 <label>Этап<input type="number" required min="1" max="100" name="stage" value="${c.stage}"></label>
 <label>Режим<select name="mode">${options(["Обычный", "ХМ"], +c.hm)}</select></label>
 <label>Навыков<input type="number" required min="1" max="5" name="size" value="${c.skills.length}"></label></div>
 <fieldset data-hm><legend>Ограничения ХМ</legend><div class="fields">${[
   ["slots", "Слоты", 1, 5, 4],
   ["limit", "Улучшения", 0, 19, 4],
   ["reduction", "Снижение урона, %", 0, 85, 20],
 ]
   .map(
     ([k, name, min, max, v]) =>
       `<label>${name}<input required type="number" min="${min}" max="${max}" name="${k}" value="${c.hm ? c[k] : v}"></label>`,
   )
   .join("")}</div></fieldset>
 <details><summary>Навыки и ограничения</summary>${Sim.trees.map((t) => `<label data-src="${t.source}">${t.ru}<select>${options(["Доступен", "Обязателен", "Исключить"], Array.isArray(allowed) && !allowed.includes(t.source) ? 2 : 0)}</select></label>`).join("")}</details>
 <details><summary>Противники · до четырёх</summary><p data-info></p>${Sim.monsters.map((m, i) => `<label><input type="checkbox" value="${i + 1}"> ${m[0]}</label>`).join("")}</details>
 <button class="btn">Подобрать сборку</button><button type="button" hidden>Остановить</button></form>
 <small role="status"></small><div data-best></div>`;
    const form = box.querySelector("form"),
      q = (s) => box.querySelector(s),
      field = (k) => +form.elements.namedItem(k).value,
      controls = [...form.querySelectorAll("[data-src]")],
      enemies = [...form.querySelectorAll("[type=checkbox]")],
      stop = q("[type=button]"),
      status = q("[role]"),
      out = q("[data-best]");
    let revision = 0;
    function reset(refresh) {
      revision++;
      out.replaceChildren();
      status.textContent = "";
      stop.hidden = true;
      const hm = !!field("mode");
      q("[data-hm]").hidden = !hm;
      q("[data-hm]").disabled = !hm;
      controls.forEach((l) => (l.hidden = +l.dataset.src > 15 && !hm));
      if (refresh) {
        const ids = Expedition.chapter(field("stage"), hm)
          .ids.filter((id) => Sim.traits(id))
          .slice(0, 4);
        q("[data-info]").textContent = ids.length
          ? "Отмечены цели из сообщений игроков. Сверьте состав."
          : "Состав не установлен. Без отметок будут волны симулятора.";
        enemies.forEach((l) => (l.checked = ids.includes(+l.value)));
      }
    }
    reset(true);
    form.oninput = (e) => reset(["mode", "stage"].includes(e.target.name));
    stop.onclick = () => reset(false);
    form.onsubmit = async (e) => {
      e.preventDefault();
      reset(false);
      const ticket = revision;
      const build = Sim.config({
        ...c,
        arena: null,
        trial: 0,
        stage: field("stage"),
        hm: !!field("mode"),
        slots: field("slots"),
        limit: field("limit"),
        reduction: field("reduction"),
      });
      const targets = enemies.filter((x) => x.checked).map((x) => +x.value);
      const pick = (test) =>
        controls
          .filter((x) => !x.hidden && test(+x.querySelector("select").value))
          .map((x) => +x.dataset.src);
      const sets = stageSets(
        build,
        pick((v) => v !== 2),
        pick((v) => v === 1),
        field("size"),
      );
      if (targets.length > 4 || !sets.length) {
        status.textContent =
          "Проверьте слоты, число целей и обязательные навыки.";
        return;
      }
      stop.hidden = false;
      const result = await robustBuild(
        build,
        targets,
        null,
        async (text) => {
          if (ticket !== revision || !box.isConnected) return false;
          status.textContent = text;
          await new Promise((ok) => setTimeout(ok, 1));
          return ticket === revision && box.isConnected;
        },
        sets,
      );
      if (ticket !== revision || !result) return;
      stop.hidden = true;
      status.textContent = "";
      const best = result.candidate;
      out.innerHTML =
        lines(result.text.map(esc)) +
        (best
          ? `<a href="#hero/${Planner.encode(best)}">Открыть лучший допустимый вариант</a><p>Проверено на выборке. Начальный набор для сравнения может не соответствовать вашим новым ограничениям.</p>`
          : "");
    };
  }
  stages.push({
    setup(env) {
      env
        .$("Dashboard")
        .insertAdjacentHTML("beforeend", '<details id="aiWorkshop"></details>');
      env.syncTools = () => stageWorkshop(env);
      env.syncTools();
    },
  });
  Object.assign(api, { stageSets });

  function reserve(wallet, percent) {
    const w = Planner.budget(wallet);
    return Object.fromEntries(
      Object.entries(w).map(([k, v]) => [
        k,
        v - Math.ceil((v * percent) / 100),
      ]),
    );
  }
  function jewelOptions(c, stock) {
    const used = Planner.equipped(c.gear),
      items = Planner.stock(stock).filter((x) => x.qty > (used[x.id] || 0));
    const result = [];
    c.gear.forEach((g, i) => {
      const slots = [g.gem ? g.gem * 3 + g.rank : 0, ...(g.more || [])];
      slots.forEach((previous, n) => {
        for (const item of items)
          if (
            item.id !== previous &&
            GemBook.available(item.gem, i, item.rank)
          ) {
            result.push({
              i,
              n,
              previous,
              item,
              build: Expedition.socket(c, { i, n }, item.id),
            });
          }
      });
    });
    return result;
  }
  async function economize(env, percent, check) {
    const stock = { ...env.read("inventory", {}), ...env.stock },
      all = Planner.budget(env.read("wallet", {}));
    const start = reserve(all, percent);
    let balance = start,
      build = env.c,
      steps = [];
    const test = (c) =>
      Planner.evaluate(
        { ...c, seed: 1 + ((env.c.seed + 7845) % 99990000) },
        12,
      );
    const base = test(build);
    let current = base;
    const text = [
      "Сейчас · " + score(base),
      "Доступно с учётом резерва · " + walletText(start),
    ];
    const fmt = (id) =>
      id
        ? env.gemName(Math.floor(id / 3), id % 3) + " · " + Sim.ranks[id % 3]
        : "пусто";
    const pupils = Ultimate.roster(env.read("roster", [])).filter(
      (p) => build.hm || p.skill <= 15,
    );
    const teams = Ultimate.pairs(pupils, build.hm);
    if (pupils.length === 1) teams.push(pupils);
    const free = [
      ...teams.map((team) => ({
        name:
          "Ученики · " +
          team.map((p) => p.name + " (" + spell(p.skill) + ")").join(" + "),
        build: Sim.config({ ...build, pupils: team }),
      })),
      ...jewelOptions(build, stock).map((x) => ({
        name:
          Sim.slots[x.i] +
          " · ячейка " +
          (x.n + 1) +
          " · " +
          fmt(x.previous) +
          " → " +
          fmt(x.item.id),
        build: x.build,
      })),
    ];
    const unique = new Set();
    let checked = 0;
    for (let step = 0; step < 4; step++) {
      const candidates =
        step === 0
          ? free
          : Planner.offers(build, balance).filter((x) => x.affordable);
      if (step === 0 && !candidates.length)
        text.push(
          "Нет свободных замен. Добавьте инвентарь или запасных учеников.",
        );
      const rank = [];
      for (const [i, x] of candidates.entries()) {
        if (
          !(i % 5) &&
          !(await check(
            "Шаг " + (step + 1) + " · " + (i + 1) + " / " + candidates.length,
          ))
        )
          return;
        const key = Planner.encode(x.build);
        if (unique.has(key)) continue;
        unique.add(key);
        checked++;
        const expense = Object.entries(x.cost || {}).reduce(
          (s, [k, v]) => s + v / Math.max(1, start[k]),
          0,
        );
        rank.push({ ...x, expense, pre: Planner.evaluate(x.build, 2) });
      }
      const finalists = rank
        .sort((a, b) => Planner.compare(a.pre, b.pre) || a.expense - b.expense)
        .slice(0, 6);
      for (const x of finalists) {
        if (!(await check("Проверка · " + x.name))) return;
        x.after = test(x.build);
      }
      const best = finalists.sort(
        (a, b) =>
          b.after.wins - a.after.wins ||
          Math.round(100 * b.after.wall) - Math.round(100 * a.after.wall) ||
          a.expense - b.expense ||
          Planner.compare(a.after, b.after),
      )[0];
      if (!best || !significant(best.after, current)) {
        if (step === 0) continue;
        break;
      }
      const reason = best.cost ? walletText(best.cost) : "без затрат";
      steps.push(best.name + " · " + reason + " · " + score(best.after));
      build = best.build;
      balance = best.remaining || balance;
      current = best.after;
    }
    const left = Object.fromEntries(
      Object.keys(all).map((k) => [k, all[k] - start[k] + balance[k]]),
    );
    return {
      steps,
      left,
      build,
      text: [
        ...text,
        "Проверено вариантов · " + checked,
        ...(steps.length
          ? steps.map((x, i) => i + 1 + ". " + x)
          : ["Убедительного преимущества нет. Сохраните ресурсы."]),
        "Останется с резервом · " + walletText(left),
      ],
    };
  }
  function accountTool(env, key, title, body, button, calculate, present) {
    const box = document.createElement("details");
    box.id = "ai" + key;
    box.innerHTML = `<summary>${title}</summary>${body}<button data-start>${button}</button><button data-stop hidden>Остановить</button><small role="status"></small><div data-answer></div>`;
    env.$("Dashboard").append(box);
    let revision = 0;
    const q = (s) => box.querySelector(s),
      go = q("[data-start]"),
      stop = q("[data-stop]"),
      out = q("[data-answer]"),
      status = q("[role=status]");
    const clear = () => {
      revision++;
      out.replaceChildren();
      status.textContent = "";
      go.disabled = false;
      stop.hidden = true;
    };
    const before = env.syncTools;
    env.syncTools = () => {
      before?.();
      clear();
    };
    stop.onclick = clear;
    box.oninput = clear;
    go.onclick = async () => {
      clear();
      const token = revision;
      go.disabled = true;
      stop.hidden = false;
      const valid = () => token === revision && box.isConnected;
      try {
        const result = await calculate(q, async (message) => {
          if (!valid()) return false;
          status.textContent = message;
          await new Promise((ok) => setTimeout(ok, 1));
          return valid();
        });
        if (valid() && result) {
          status.textContent = "";
          present(result, out);
        }
      } catch (err) {
        if (valid())
          status.textContent =
            "Не удалось завершить расчёт. Проверьте параметры.";
        console.error(err);
      } finally {
        if (valid()) {
          go.disabled = false;
          stop.hidden = true;
        }
      }
    };
    return box;
  }
  stages.push({
    setup(env) {
      accountTool(
        env,
        "Economy",
        "Экономная прокачка",
        "<p>Сначала одна бесплатная замена камня или пары учеников. Затем до трёх последовательных покупок. При равном числе побед и близком HP предпочтение у меньшей доли затрат. Расчёт не списывает ресурсы.</p><p><a href='#inventory'>Запас камней</a> · <a href='#school'>Ученики</a> · <a href='#advisor'>Бюджет</a></p><label>Оставить в запасе<select><option value='0'>0%</option><option value='25' selected>25%</option><option value='50'>50%</option><option value='100'>Только бесплатные замены</option></select></label>",
        "Сравнить расходы",
        (q, check) => economize(env, +q("select").value, check),
        (x, out) => {
          out.innerHTML =
            lines(x.text.map(env.esc)) +
            (x.steps.length
              ? `<a href="#hero/${Planner.encode(x.build)}">Открыть итоговую сборку</a>`
              : "");
        },
      );
    },
  });
  Object.assign(api, { reserve, jewelOptions, economize });

  async function pupilRoute(c, people, books, check) {
    const first = Sim.config({ ...c, pupils: people }),
      before = Planner.evaluate(c, 12);
    let build = first,
      balance = books;
    const route = [],
      start = Planner.evaluate(first, 12);
    let prev = start;
    while (route.length < 6) {
      if (!(await check("Шаг " + (route.length + 1)))) return;
      const options = Planner.offers(build, Planner.budget({ books: balance }))
        .filter((x) => x.cost.books && x.affordable)
        .map((x) => ({ ...x, result: Planner.evaluate(x.build, 12) }));
      if (!options.length) break;
      const best = options.sort(
        (a, b) =>
          Planner.compare(a.result, b.result) || a.cost.books - b.cost.books,
      )[0];
      if (!significant(best.result, prev)) break;
      balance -= best.cost.books;
      route.push(
        best.name + " · книг " + best.cost.books + " · " + score(best.result),
      );
      prev = best.result;
      build = best.build;
    }
    return { before, start, build, balance, route };
  }
  stages.push({
    setup(env) {
      const form = accountTool(
        env,
        "Duo",
        "Конструктор учеников",
        `<p>Проверьте сочетание двух навыков. Для нового навыка таланты не переносятся. Проверяем следующие шесть шагов по одному. Останавливаемся при нехватке книг или отсутствии заметной выгоды.</p><div data-team></div>
 <label>Доступно книг<input type="number" min="0" max="9999999" step="1" value="${Planner.budget(env.read("wallet", {})).books}"></label>`,
        "Сравнить пару и порядок прокачки",
        async (q, check) => {
          const people = env.c.pupils.map((p, i) => {
            const skill = +q('[data-p="' + i + '"]').value,
              level = +q('[data-l="' + i + '"]').value;
            return {
              skill,
              level,
              talents: p.skill === skill ? p.talents : [],
            };
          });
          if (
            ![...form.querySelectorAll("input")].every((x) =>
              x.reportValidity(),
            )
          )
            return;
          return pupilRoute(
            env.c,
            people,
            +q("label>input[type=number]:not([data-l])").value,
            check,
          );
        },
        (r, out) => {
          out.innerHTML =
            lines([
              "Текущая пара · " + score(r.before),
              "Новая пара · " + score(r.start),
              ...(r.route.length ? r.route : ["Пока не тратьте книги."]),
              "Останется книг · " + r.balance,
            ]) +
            `<a href="#hero/${Planner.encode(r.build)}">Открыть вариант</a>`;
        },
      );
      const refresh = () => {
        form.querySelector("[data-team]").innerHTML = env.c.pupils
          .map(
            (p, i) =>
              `<div class="fields"><label>Ученик ${i + 1}<select data-p="${i}">${options(["Нет", ...Sim.trees.filter((t) => env.c.hm || t.source <= 15).map((t) => t.ru)], p.skill)}</select></label><label>Шаг<input required type="number" min="0" max="19" data-l="${i}" value="${p.level}"></label></div>`,
          )
          .join("");
      };
      const prev = env.syncTools;
      env.syncTools = () => {
        prev?.();
        refresh();
      };
      refresh();
    },
  });
  Object.assign(api, { pupilRoute });

  function publicEntry(row) {
    try {
      if (typeof row?.body !== "string" || row.body.length > 20000) return null;
      const post = Journey.readPost(row);
      if (!post?.victory) return null;
      const pathLine = row.body
        .split(/\r?\n/)
        .find((s) => s.startsWith("DL79-PATH "));
      const path = pathLine?.slice(10).split(" ") || [];
      if (
        path.length > post.build.limit ||
        path.some(
          (k, i) =>
            !/^\d{1,2}\.\d{1,2}$/.test(k) ||
            !Sim.available(post.build, path.slice(0, i), true).includes(k),
        )
      )
        return null;
      return { id: post.id, code: post.code, path, verified: post.reviewed };
    } catch {
      return null;
    }
  }
  function validVictory(x) {
    try {
      if (
        !Number.isSafeInteger(x?.id) ||
        x.id < 1 ||
        typeof x.code !== "string" ||
        !Array.isArray(x.path) ||
        x.path.length > 19
      )
        return null;
      const build = Planner.decode(x.code);
      if (
        !build ||
        Planner.encode(build) !== x.code ||
        x.path.length > build.limit ||
        x.path.some(
          (k, i) =>
            typeof k !== "string" ||
            !Sim.available(build, x.path.slice(0, i), true).includes(k),
        )
      )
        return null;
      return {
        id: x.id,
        build,
        verified: x.verified === true,
        path: x.path,
        code: x.code,
        victory: true,
      };
    } catch {
      return null;
    }
  }
  function victoryStats(rows, c, verified) {
    const clean = [],
      seen = new Set(),
      freq = new Map();
    for (const x of Array.isArray(rows) ? rows : []) {
      const p = validVictory(x);
      if (
        !p ||
        p.build.hm !== c.hm ||
        p.build.stage !== c.stage ||
        (verified && !p.verified)
      )
        continue;
      const k = p.code + "|" + p.path.join(" ");
      if (seen.has(k)) continue;
      seen.add(k);
      clean.push(p);
      for (const skill of p.build.skills)
        freq.set(skill, (freq.get(skill) || 0) + 1);
    }
    return {
      rows: clean.sort((a, b) => +b.verified - +a.verified || b.id - a.id),
      freq: [...freq].sort((a, b) => b[1] - a[1]),
    };
  }
  function victoryBoard(env, box, build) {
    const q = (s) => box.querySelector(s),
      { read, save } = env;
    const init = read("winStore", {});
    let rows = Array.isArray(init.rows) ? init.rows.slice(0, 300) : [];
    box.innerHTML = `<summary>База побед · подбор по этапу</summary>
 <p>Публичные отчёты игроков через GitHub Issues. Обновление по кнопке. В запрос не включаются данные аккаунта. Хранятся только сборка, маршрут, номер обсуждения и отметка проверки.</p>
 <div class="fields"><label>Этап<input type="number" required min="1" max="100" value="${build.stage}"></label>
 <label>Режим<select>${options(["Обычный", "ХМ"], +build.hm)}</select></label></div>
 <label><input type="checkbox"> Только с отметкой редактора dl-reviewed</label>
 ${offline() ? '<a href="https://konovar68.github.io/doodle-lab-site/#aicoach">Обновить отчёты на сайте</a>' : "<button data-load>Обновить из GitHub</button>"} <button data-clear>Очистить локальную базу</button>
 <small role="status"></small><div data-posts></div>`;
    const status = q("[role]"),
      out = q("[data-posts]"),
      load = q("[data-load]");
    let revision = 0;
    function show() {
      const stage = q("[type=number]").valueAsNumber,
        hm = !!+q("select").value;
      if (!q("[type=number]").checkValidity()) {
        out.textContent = "Этап от 1 до 100.";
        return;
      }
      const group = victoryStats(
        rows,
        { stage, hm },
        q("[type=checkbox]").checked,
      );
      out.innerHTML =
        `<h3>Уникальных сборок с маршрутами или без · ${group.rows.length}</h3>
   <p>${group.freq.map(([id, n]) => spell(id) + " · " + n).join(", ") || "В этой выборке нет отчётов для этапа."}</p>
   <small>Частота в опубликованных победах не показывает шанс пройти этап. Учитываются до 300 последних обсуждений. Сначала показаны проверенные редактором.</small>` +
        group.rows
          .slice(0, 24)
          .map(
            (
              p,
            ) => `<article><p><a target="_blank" rel="noreferrer" href="https://github.com/konovar68/doodle-lab-site/issues/${p.id}">№${p.id}</a> · ${p.verified ? "Проверено редактором" : "По словам игрока"} · атака ${Sim.bonuses(p.build).attack}</p>
    <p>${p.build.skills.map(spell).join(" + ")}</p><small>${p.path.map(label).join(" → ") || "Нет маршрута"}</small><p><a href="#hero/${p.code}">Открыть сборку</a></p></article>`,
          )
          .join("");
    }
    box.oninput = show;
    q("[data-clear]").onclick = () => {
      revision++;
      rows = [];
      if (load) load.disabled = false;
      status.textContent = save("winStore", {})
        ? "Локальные данные удалены."
        : "Не удалось обновить хранилище.";
      show();
    };
    if (load)
      load.onclick = async () => {
        load.disabled = true;
        const token = ++revision,
          next = [];
        try {
          for (let page = 1; page <= 3; page++) {
            status.textContent = "Читаю обсуждения · " + page + " / 3";
            const response = await fetch(
              "https://api.github.com/repos/konovar68/doodle-lab-site/issues?state=all&per_page=100&page=" +
                page,
              {
                credentials: "omit",
                referrerPolicy: "no-referrer",
                signal: AbortSignal.timeout(20000),
              },
            );
            if (!response.ok) throw Error();
            const items = await response.json();
            if (token !== revision || !box.isConnected) return;
            if (!Array.isArray(items)) throw Error();
            next.push(...items.slice(0, 100).map(publicEntry).filter(Boolean));
            if (items.length < 100) break;
          }
          rows = next;
          const ok = save("winStore", { rows, at: Date.now() });
          status.textContent =
            "Загружено побед · " +
            rows.length +
            (ok ? "" : " · без сохранения");
          show();
        } catch {
          if (token === revision)
            status.textContent =
              "Нет ответа GitHub. Оставлена предыдущая выборка.";
        } finally {
          if (token === revision) load.disabled = false;
        }
      };
    if (Number.isSafeInteger(init.at))
      status.textContent = "Обновлено " + new Date(init.at).toLocaleString();
    show();
  }
  stages.push({
    setup(env) {
      env
        .$("Dashboard")
        .insertAdjacentHTML("beforeend", '<details id="aiWinBook"></details>');
      victoryBoard(env, env.$("WinBook"), env.c);
      const prev = env.syncTools;
      env.syncTools = () => {
        prev?.();
        const next = document.createElement("details");
        next.id = "aiWinBook";
        env.$("WinBook").replaceWith(next);
        victoryBoard(env, next, env.c);
      };
    },
  });
  Object.assign(api, { publicEntry, validVictory, victoryStats });

  function wilson(wins, n) {
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      !Number.isInteger(wins) ||
      wins < 0 ||
      wins > n
    )
      return null;
    const z = 1.96,
      p = wins / n,
      d = 1 + (z * z) / n;
    const center = (p + (z * z) / (2 * n)) / d,
      half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / d;
    return [Math.max(0, center - half), Math.min(1, center + half)].map((x) =>
      Math.round(x * 100),
    );
  }
  function memory(history, c) {
    const rows = (Array.isArray(history) ? history : [])
      .map((x) => x?.data)
      .filter(
        (x) =>
          validRecord(x) && !x.demo && x.stage === c.stage && x.hm === c.hm,
      );
    const decided = rows.filter((x) => x.result);
    return {
      n: rows.length,
      decided: decided.length,
      wins: decided.filter((x) => x.result === 1).length,
      repeated: recurring(rows)[0],
    };
  }
  async function personalForecast(env, c, check) {
    const history = env.read("coachHistory", []),
      h = memory(history, c);
    const adjust = calibrate(history, c, env.identity);
    const base = Sim.config({ ...c, trial: 0, arena: null });
    const batches = [];
    for (let i = 0; i < 4; i++) {
      if (!(await check("Серия " + (i + 1) + " / 4"))) return;
      batches.push(
        Planner.evaluate(
          { ...base, seed: 1 + ((base.seed - 1 + 12 * i) % 99999999) },
          12,
        ),
      );
    }
    const wins = batches.reduce((n, x) => n + x.wins, 0),
      range = wilson(wins, 48),
      rate = Math.round((wins * 100) / 48);
    const text = [
      (c.hm ? "ХМ " : "Этап ") +
        c.stage +
        " · " +
        wins +
        " из 48 побед в симуляторе · " +
        rate +
        "%",
      "Интервал Уилсона 95% для доли в модели · " +
        range.join("–") +
        "%. Он не учитывает ошибки правил игры и распознавания.",
      "Личные исходы на этапе · побед " + h.wins + " из " + h.decided,
      ...(h.repeated
        ? [h.repeated.name + " · повторов " + h.repeated.count]
        : []),
      checkBias(adjust),
      ...(adjust.apply
        ? [
            "Для стандартной серии из 12 боёв с поправкой · " +
              Math.round(bounded(batches[0].wins / 12 + adjust.bias) * 100) +
              "%",
          ]
        : []),
      rate < 50
        ? "Сначала проверьте бесплатные замены и состав противников."
        : "Проверьте этот набор в следующем бою и сохраните исход.",
    ];
    return { wins, range, rate, batches: batches.map((x) => x.wins), text };
  }
  function forecastView(result, esc) {
    return (
      `<div class="aiForecast"><div style="--pct:${result.rate}%"><strong>${result.rate}%</strong></div><div><b>Победы в модели</b><br>${result.wins} из 48 · четыре серии<br><span>${result.batches.join(" / ")} из 12</span></div></div>` +
      lines(result.text.slice(1).map(esc))
    );
  }
  function briefing(r) {
    const flags = decisionFlags(r),
      history = memory(r.read("coachHistory", []), r.diagnosis.config);
    const missing = r.offers.filter((o) => !o.confirmed).length;
    const suggest = r.regret?.rows?.find((x) => x.alt && x.delta > 0);
    const point =
      flags.find((x) => x.kind === "Риск потери урона") ||
      flags.find((x) => x.kind === "Потеря HP");
    let focus =
        "Проверьте расчёт на стандартных волнах и сохраните результат следующего боя.",
      dest = "Panelchance";
    if (!stageOf(r) || stageOf(r) > 100) {
      focus = "Сверьте номер этапа. Для расчёта нужен этап от 1 до 100.";
      dest = "Review";
    } else if (missing || r.diagnosis.problems.length) {
      focus = missing
        ? "Осталось подтвердить карт · " + missing
        : r.diagnosis.problems[0];
      dest = "Cards";
    } else if (suggest) {
      focus =
        stamp(suggest.at) +
        " · вместо «" +
        label(suggest.original) +
        "» проверьте «" +
        label(suggest.alt) +
        "». В модели на " +
        suggest.delta +
        " побед больше из 12.";
      dest = "Panelregret";
    } else if (point) {
      focus = stamp(point.at) + " · " + point.action;
      dest = "Flags";
    } else if (history.repeated) {
      focus =
        history.repeated.name +
        " · встречалось в " +
        history.repeated.count +
        " сохранённых боях. Сопоставьте с этим боем.";
      dest = "Archive";
    }
    return { text: focus, dest };
  }
  stages.push({
    setup(env) {
      const { $ } = env;
      const panel = accountTool(
        env,
        "Odds",
        "Прогноз по профилю",
        "<p>48 боёв на стандартных волнах этапа с выбором улучшений симулятором. Для личной поправки нужны проверенные исходы. Вероятность победы в игре неизвестна.</p>",
        "Проверить шансы",
        (_, check) => personalForecast(env, env.c, check),
        (x, out) => (out.innerHTML = forecastView(x, env.esc)),
      );
      $("Account").after(panel);
      const nav = $("Dashboard").previousElementSibling;
      const shortcuts = document.createElement("div");
      shortcuts.className = "aiCompass";
      $("Dashboard").prepend(shortcuts);
      const show = () => {
        const c = env.c,
          stat = memory(env.read("coachHistory", []), c);
        shortcuts.innerHTML = `<div><small>ПЕРСОНАЛЬНЫЙ ПЛАН</small><h3>${c.hm ? "ХМ" : "Этап"} ${c.stage} · ${Sim.bonuses(c).attack} ATK</h3>
     <p>${stat.decided ? "Побед по вашим отчётам · " + stat.wins + " из " + stat.decided : "Сохраните исход боя для личной статистики."}</p></div>
     <div class="aiCompassGrid">${[
       ["TwinBook", "Копия"],
       ["Workshop", "Этап и ХМ"],
       ["Odds", "Прогноз"],
       ["Economy", "Расходы"],
       ["Duo", "Ученики"],
       ["WinBook", "Победы"],
     ]
       .map(([id, t]) => `<button data-open="${id}">${t}</button>`)
       .join("")}</div>`;
      };
      shortcuts.onclick = (e) => {
        const target = $(e.target.dataset.open);
        if (!target) return;
        target.open = true;
        target.scrollIntoView({ block: "start" });
      };
      const prev = env.syncTools;
      env.syncTools = () => {
        prev?.();
        show();
      };
      nav.addEventListener("click", show);
      show();
    },
    render(r) {
      const { $ } = r;
      analysisPanel(
        r,
        "chance",
        "Прогноз по профилю",
        "48 симуляций на стандартных волнах указанного этапа, с навыками из разбора и последующими случайными улучшениями. Фактический маршрут здесь не фиксируется. Реальный шанс победы неизвестен.",
        "Проверить шансы",
        (c, check) => personalForecast(r, c, check),
        (x) => forecastView(x, r.esc),
      );
      $("Hub").insertAdjacentHTML(
        "afterend",
        '<div id="aiBrief" class="aiBrief"></div>',
      );
      const display = () => {
        const next = briefing(r);
        $("Brief").innerHTML =
          `<small>СОВЕТ ТРЕНЕРА</small><p>${r.esc(next.text)}</p><button>Подробнее →</button>`;
        $("Brief").querySelector("button").onclick = () => {
          const el = $(next.dest);
          if (!el) return;
          for (let n = el; n; n = n.parentElement)
            if (n.tagName === "DETAILS") n.open = true;
          el.scrollIntoView({ block: "start" });
        };
      };
      const refresh = r.refreshReport;
      r.refreshReport = () => {
        refresh();
        display();
      };
      display();
    },
  });
  Object.assign(api, { wilson, memory, personalForecast, briefing });

  // Personal classes share the frozen embedding. Both orientations of one
  // example count once toward the minimum training set.
  function classCenters(bank) {
    const groups = new Map();
    for (const n of bank) {
      const key = n.foe * 2 + (n.flip ? 1 : 0);
      if (!groups.has(key))
        groups.set(key, {
          foe: n.foe,
          ids: new Set(),
          h: new Float32Array(n.hidden.length),
        });
      const g = groups.get(key);
      g.ids.add(n.sample);
      for (let j = 0; j < g.h.length; j++) g.h[j] += n.hidden[j];
    }
    return [...groups.values()]
      .filter((g) => g.ids.size >= 3)
      .map((g) => {
        const norm = Math.hypot(...g.h) || 1;
        return { foe: g.foe, h: g.h.map((x) => x / norm) };
      });
  }
  function prototypeMatch(h, centers, foe) {
    let pos = -1,
      neg = -1;
    for (const c of centers) {
      let dot = 0;
      for (let i = 0; i < h.length; i++) dot += h[i] * c.h[i];
      if (c.foe === foe) pos = Math.max(pos, dot);
      else neg = Math.max(neg, dot);
    }
    return pos >= 0.74 && pos - neg >= 0.04;
  }
  function mergeExamples(existing, items) {
    const seen = new Set(existing.map((x) => x.pixels.join(","))),
      out = [];
    for (const e of validExamples(items)) {
      const key = e.pixels.join(",");
      if (existing.length + out.length >= 60) break;
      if (seen.has(key) || !features(e.pixels)) continue;
      out.push(e);
      seen.add(key);
    }
    return out;
  }
  function trackCrop(v, p, height, foe) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 12;
    const c = cv.getContext("2d"),
      scale = v.videoWidth / 240;
    c.drawImage(
      v,
      (p.x - p.side / 2) * scale,
      ((p.y - p.side / 2) * v.videoHeight) / height,
      p.side * scale,
      (p.side * v.videoHeight) / height,
      0,
      0,
      12,
      12,
    );
    const data = c.getImageData(0, 0, 12, 12).data;
    return {
      foe,
      side: p.side,
      rank: 0,
      tone: tone(data, 12, 6, 6, 12),
      pixels: Array.from({ length: 144 }, (_, j) =>
        Math.round(
          data[4 * j] * 0.299 +
            data[4 * j + 1] * 0.587 +
            data[4 * j + 2] * 0.114,
        ),
      ),
    };
  }
  function enemyNames(text) {
    const clean = (t) =>
      t
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^\p{L}\d]+/gu, " ")
        .trim();
    const found = new Set();
    for (const line of String(text).split(/\r?\n/)) {
      const full = clean(line);
      const name = full.replace(
        /^(?:boss|elite|босс|элита|элитный|элитная) /,
        "",
      );
      const idx = Sim.monsters.findIndex((m) =>
        [m[0], m[1]].some((n) => clean(n) === full || clean(n) === name),
      );
      if (idx >= 0) found.add(idx + 1);
    }
    return [...found];
  }
  Object.assign(api, {
    mergeExamples,
    enemyNames,
    classCenters,
    prototypeMatch,
  });
  stages.push({
    setup(env) {
      const { $ } = env;
      const panel = document.createElement("details");
      panel.id = "aiSpecies";
      $("Editor").append(panel);
      env.coverage = () => {
        const centers = classCenters(train(env.examples));
        panel.innerHTML = `<summary>Бестиарий тренера · ${Sim.monsters.length} профилей</summary>
          <p>Четыре силуэта обучены заранее. Для остальных добавьте минимум три разных кадра одинакового масштаба. Подписи на русском и английском проверяются отдельно.</p>
          <label>Противник<select>${options(
            Sim.monsters.map((m) => m[0]),
            env.enemyIndex || 0,
          )}</select></label><article></article>`;
        const select = panel.querySelector("select");
        if(env.examples.length){
          const audit=document.createElement("details");
          audit.id="aiAuditTraining";
          audit.innerHTML="<summary>Проверить примеры · "+env.examples.length+
            "</summary><p>Каждый кадр и его отражение по очереди исключаются из обучения. Проверяем, узнают ли его остальные примеры похожего размера. Это проверка своей базы, а не точности на новых боях.</p><p role='status'></p>";
          audit.ontoggle=()=>{
            if(!audit.open) return;
            const result=auditTraining(env.examples);
            audit.querySelector("[role]").textContent="Совпало · "+result.matched+
              ". Другая метка · "+result.confused+". Не распознано · "+result.unknown+
              ". Фон тоже считается меткой. При ошибках проверьте подписи и добавьте другие ракурсы.";
          };
          panel.append(audit);
        }
        const show = () => {
          env.enemyIndex = +select.value;
          const id = env.enemyIndex + 1,
            m = Sim.monsters[id - 1],
            rows = env.examples.filter((x) => x.foe === id);
          const base = CoachModel.ids.includes(id)
            ? "Базовая модель"
            : "Нужны свои примеры";
          panel.querySelector("article").innerHTML = `<h3>${m[0]} · ${m[1]}</h3>
            ${Creatures.thumbnail("mob-" + id)}
            <p>${centers.some((c) => c.foe === id) ? "Есть личная модель" : base} · образцов ${rows.length}</p>
            <p>${enemyRisk(id, env.c).text}</p><small>Сообщество · ${m[7]} · версия игры неизвестна</small>
            <p><button>Разметить этот вид</button> <a href="#bestiary">Бестиарий</a></p>`;
          panel.querySelector("button").onclick = () => {
            $("Class").value = id;
            $("Class").dispatchEvent(new Event("change"));
            $("Class").closest("details").open = true;
            $("Snap").focus();
          };
        };
        select.onchange = show;
        show();
      };
      env.coverage();
    },
  });

  function readEnemyTag(r, at, raw) {
    const rank = rankOCR(raw);
    if (rank) (r.rankTags ??= []).push({ rank, at });
    for (const line of raw.split(/\r?\n/)) {
      for (const id of enemyNames(line))
        (r.nameTags ??= []).push({ at, id, rank: rankOCR(line) });
    }
  }
  function sightings(r) {
    const groups = new Map();
    for (const tag of r.nameTags || []) {
      const g = groups.get(tag.id) || {
        id: tag.id,
        at: tag.at,
        frames: new Set(),
        ranks: new Set(),
      };
      g.frames.add(tag.at);
      if (tag.rank) g.ranks.add(tag.rank);
      groups.set(tag.id, g);
    }
    return [...groups.values()].map((g) => ({
      id: g.id,
      at: g.at,
      count: g.frames.size,
      rank: g.ranks.size === 1 ? [...g.ranks][0] : 0,
    }));
  }
  stages.push({
    setup({ $ }) {
      $("Options").insertAdjacentHTML(
        "beforeend",
        '<label><input id="aiReadBoss" type="checkbox"> Читать имена, боссов и элиту в середине боя · до пяти дополнительных кадров с распознаванием текста</label>',
      );
    },
    render(r) {
      const rows = sightings(r),
        { $ } = r;
      if (!rows.length && !r.rankTags?.length) return;
      const panel = document.createElement("details");
      panel.id = "aiNames";
      panel.open = !!r.namesOpen;
      panel.innerHTML = `<summary>Имена и ранги · ${rows.length}</summary>
        <p>Проверьте подписи. Ранг сам по себе не доказывает иммунитет. В расчёт попадёт только выбранная цель.</p>
        ${(r.rankTags || []).map((t) => `<button data-seek="${t.at}">${stamp(t.at)} · ${rankNames[t.rank]}?</button>`).join("")}
        ${rows
          .map(
            (
              t,
            ) => `<article><button data-seek="${t.at}">${stamp(t.at)} · ${Sim.monsters[t.id - 1][0]}</button>
          <b>${rankNames[t.rank]}? · кадров ${t.count}</b><p>${enemyRisk(t.id, r.diagnosis.config).text}</p>
          <button data-target="${t.id}">Выбрать главной целью</button></article>`,
          )
          .join("")}`;
      $("Review").append(panel);
      panel.onclick = (e) => {
        const id = +e.target.dataset.target;
        if (!id) return;
        r.foe = id;
        r.namesOpen = true;
        r.render();
      };
    },
  });
  Object.assign(api, { readEnemyTag, sightings });

  function chooseSlot(votes) {
    const counts = new Map();
    for (const v of votes)
      counts.set(v.selected, (counts.get(v.selected) || 0) + 1);
    const observed = votes.length;
    const winner = votes.find((v) => counts.get(v.selected) * 2 > observed);
    return winner
      ? {
          selected: winner.selected,
          pickedAt: winner.at,
          support: counts.get(winner.selected),
          observed,
        }
      : { selected: -1, support: 0, observed };
  }
  Object.assign(api, { chooseSlot });

  function lossWindows(r) {
    const { clean, rows } = r.summary;
    const indexes = new Map((r.originalTracks || []).map((t, i) => [t, i]));
    const drops = rows.slice(0, 8);
    const last = rows.reduce((a, b) => (a && a.at > b.at ? a : b), null);
    if (last && !drops.includes(last)) drops.push(last);
    return drops
      .map((p) => {
        const end = clean.findIndex((x) => x[0] === p.at),
          from = clean[end - 1]?.[0] ?? p.at;
        const gap =
          end < 1 ||
          p.at - from > 1.5 ||
          r.points?.some(([at, hp]) => at > from && at < p.at && hp === null);
        const near = (t) => t >= from - 2 && t <= p.at && t >= r.start;
        const ids = new Set();
        for (const n of r.notes || [])
          if (n.foe && near(n.at) && (n.y + n.side / 2) / n.h >= 0.69)
            ids.add(n.foe);
        let signals = 0;
        const traces = [];
        for (const t of r.tracks || []) {
          const point = t.path.findLast((q) => near(q.at) && q.y >= 0.69 * r.height);
          if (point) {
            if (t.verified) ids.add(t.foe);
            else signals++;
            const index = t.originalIndex ?? indexes.get(t);
            if (index != null) traces.push({index, at:point.at, foe:t.foe, verified:!!t.verified});
          }
        }
        traces.sort((a,b) => b.at-a.at);
        const burst = rows.filter(
          (q) => q.at <= p.at && q.at > p.at - 6,
        ).length;
        const overlaps = [...ids].flatMap(
          (id) => enemyRisk(id, r.diagnosis.config).bad,
        );
        const impaired = gap ? [] : [...new Set(overlaps)];
        const pick = r.offers
          .filter((o) => o.confirmed && o.key && (o.pickedAt ?? o.at) <= from)
          .at(-1);
        const evidence = gap
          ? "Пропуск шкалы"
          : ids.size
            ? "Цель подтверждена"
            : signals
              ? "Только силуэт"
              : "Источник не виден";
        const names = [...ids].map((id) => Sim.monsters[id - 1][0]).join(", ");
        const action = gap
          ? "Сверьте HP до и после пропуска."
          : impaired.length
            ? "Проверьте замену против этой цели · " +
              impaired.map(spell).join(", ")
            : ids.size
              ? "Проверьте удержание у стены и контроль."
              : signals
                ? "Откройте проверку мобов и уточните тип."
                : burst >= 3
                  ? "Проверьте повторные атаки за шесть секунд."
                  : "Сверьте дальние атаки и эффекты на видео.";
        const text = [
          stamp(from) + "–" + stamp(p.at) + " · −" + p.drop + " п. п.",
          evidence,
          names,
          burst >= 3 ? "Спадов за 6 с · " + burst : "",
          pick ? "До спада · " + label(pick.key) : "",
          action,
        ]
          .filter(Boolean)
          .join(" · ");
        return {
          at: p.at,
          from,
          drop: p.drop,
          gap: !!gap,
          ids: [...ids],
          traces,
          impaired,
          burst,
          evidence,
          action,
          text,
          last: p === last,
        };
      })
      .sort((a, b) => a.at - b.at);
  }
  // Count non-overlapping intervals only. Nearby losses can share one sighting.
  function repeatRisks(windows) {
    const groups = new Map();
    for (const w of windows) {
      if (w.gap) continue;
      for (const id of w.ids) {
        const times = groups.get(id) || [];
        if (!times.length || times.at(-1) < w.from - 2) times.push(w.at);
        groups.set(id, times);
      }
    }
    return [...groups].filter(([, times]) => times.length > 1)
      .map(([id,times]) => ({id, times, text:Sim.monsters[id-1][0] +
        " у стены перед спадами · " + times.map(stamp).join(", ")}));
  }
  function episodeReport(r) {
    const windows = lossWindows(r);
    return [...repeatRisks(windows).map(x => x.text + ". Источник урона не доказан."),
      ...windows.map(w => "Эпизод · " + w.text)];
  }
  stages.push({
    render(r) {
      const windows = lossWindows(r);
      if (!windows.length) return;
      const el = document.createElement("details");
      el.id = "aiEpisodes";
      el.open = r.returnLoss != null || !!r.episodesOpen;
      el.ontoggle = () => { if (el.isConnected) r.episodesOpen = el.open; };
      el.innerHTML = `<summary>Эпизоды потери HP · ${windows.length}</summary>
        <p>Крупнейшие спады и последний видимый спад. Сверяем две секунды перед потерей. Совпадение по времени не устанавливает причину.</p>
        ${repeatRisks(windows).map(x => '<p><b>'+x.text+'</b> · '+
          enemyRisk(x.id, r.diagnosis.config).text+'</p>').join("")}
        ${windows
          .map(
            (
              w,
            ) => `<article data-loss-at="${w.at}"><button data-seek="${Math.max(r.start, w.from - 2)}">▶ ${stamp(w.at)} · −${w.drop} п. п.</button>
          <b>${w.last ? "Последний спад · " : ""}${w.evidence}</b><p>${w.text}</p>
          ${w.traces.length ? '<label>У стены · '+w.traces.length+'<select>'+w.traces.map(t=>
            '<option value="'+t.index+'">'+stamp(t.at)+' · '+Sim.monsters[t.foe-1][0]+
            (t.verified?' ✓':'?')+' · №'+(t.index+1)+'</option>').join("")+
            '</select></label><button data-check-loss>Проверить моба</button>':""}</article>`,
          )
          .join("")}`;
      r.$("Reasons").after(el);
      el.onclick = (e) => {
        const row = e.target.closest("[data-check-loss]")?.closest("article");
        if (!row) return;
        r.returnFrame = null;
        r.returnLoss = +row.dataset.lossAt;
        r.trackIndex = +row.querySelector("select").value;
        r.trackOpen = true;
        r.render();
        const panel = r.$("TrackReview");
        panel.querySelector("summary").focus({preventScroll:true});
        panel.scrollIntoView({block:"center"});
      };
    },
  });
  api.lossWindows = lossWindows;
  api.repeatRisks = repeatRisks;

  function groupAttempts(rows) {
    const groups = new Map(),
      seen = new Set();
    for (const x of rows) {
      if (!validRecord(x) || x.demo || !x.stage || x.stage > 100) continue;
      const hash = x.traceId ?? x.example;
      if (Number.isInteger(hash)) {
        if (seen.has(hash)) continue;
        seen.add(hash);
      }
      const key = x.stage + "-" + x.hm;
      const group = groups.get(key) || [];
      group.push(x);
      groups.set(key, group);
    }
    return [...groups.values()].map((items) => {
      const first = items[0],
        wins = items.filter((x) => x.result === 1),
        losses = items.filter((x) => x.result === 2);
      const waves = new Map();
      for (const row of losses) {
        const w = row.peakWave;
        if (Number.isInteger(w) && w > 0 && w <= 99)
          waves.set(w, (waves.get(w) || 0) + 1);
      }
      const peak = [...waves.entries()].sort((a, b) => b[1] - a[1])[0];
      const same = items.filter((x) => x.len === first.len && x.hp !== null);
      const count = (list, key) =>
        list.filter((x) => x.skills.includes(key)).length;
      const contrast = [...new Set(wins.flatMap((x) => x.skills))]
        .filter(
          (id) =>
            count(wins, id) >= 2 &&
            losses.length >= 2 &&
            count(wins, id) / wins.length > count(losses, id) / losses.length,
        )
        .map((id) => ({ id, w: count(wins, id), l: count(losses, id) }));
      return {
        first,
        n: items.length,
        w: wins.length,
        l: losses.length,
        peak,
        contrast,
        repeat: recurring(losses),
        hp: same.map((x) => x.hp).reverse(),
        win: wins[0],
      };
    });
  }
  function groupView(rows) {
    const groups = groupAttempts(rows).filter((x) => x.n >= 2);
    if (!groups.length) return "";
    return `<details id="aiRuns"><summary>Попытки на одном этапе · ${groups.length}</summary>
    <p>Порядок сохранения. Повторы с одинаковым идентификатором учитываются один раз. Старые записи без него могут повторяться.</p>
    ${groups
      .map(
        (
          g,
        ) => `<article><h3>${g.first.hm ? "ХМ" : "Этап"} ${g.first.stage} · боёв ${g.n}</h3>
    <p>Победы ${g.w} · поражения ${g.l} · неизвестно ${g.n - g.w - g.l}</p>
    ${g.hp.length > 1 ? `<p>Конечные HP в отрывках по ${g.first.len} с · ${g.hp.join("% → ")}%</p>` : ""}
    ${g.peak?.[1] >= 2 ? `<p>Наибольший спад на волне ${g.peak[0]} · поражений ${g.peak[1]}</p>` : ""}
    ${lines(g.repeat.map((x) => x.name + " · повторов " + x.count))}
    ${g.win ? `<p>Последняя победа · ${g.win.skills.map(spell).join(" + ")}</p>` : ""}
    ${g.contrast.length ? `<p>Чаще встречались при победах. Влияние навыка отдельно не измерено.</p>${lines(g.contrast.map((x) => spell(x.id) + " · " + x.w + "/" + g.w + " побед, " + x.l + "/" + g.l + " поражений"))}` : ""}
    </article>`,
      )
      .join("")}</details>`;
  }
  api.groupAttempts = groupAttempts;

  function personalizedPool(c, raw, history) {
    const allowed = Array.isArray(raw) ? raw : c.skills;
    const legal = [...new Set(allowed)].filter(
      (x) => Number.isInteger(x) && x >= 1 && x <= (c.hm ? 23 : 15),
    );
    const wins = [],
      foes = new Map(),
      seen = new Set();
    for (const entry of history) {
      const x = entry?.data;
      if (
        !validRecord(x) ||
        x.demo ||
        x.stage !== c.stage ||
        x.hm !== c.hm ||
        !Number.isInteger(x.example) ||
        seen.has(x.example)
      )
        continue;
      seen.add(x.example);
      if (
        x.result === 1 &&
        x.skills.length === c.skills.length &&
        x.skills.every((id) => legal.includes(id))
      )
        wins.push(x.skills);
      if (x.result === 2 && Array.isArray(x.threats))
        for (const id of new Set(x.threats)) {
          if (Number.isInteger(id) && Sim.traits(id))
            foes.set(id, (foes.get(id) || 0) + 1);
        }
    }
    const sets = new Map();
    for (const row of [
      ...wins,
      ...combinations(c, legal, c.skills.length, 32),
    ]) {
      const key = [...row].sort((a, b) => a - b).join(",");
      if (new Set(row).size === row.length) sets.set(key, row);
    }
    const targets = [...foes]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((x) => x[0]);
    return { sets: [...sets.values()], targets, wins: wins.length };
  }
  async function accountFit(env, check) {
    const c = Sim.config({ ...env.c, trial: 0, arena: null }),
      allowed = env.read("allowed", null);
    const pool = personalizedPool(c, allowed, env.read("coachHistory", []));
    const targets = pool.targets;
    const skills = await robustBuild(c, targets, allowed, check, pool.sets);
    if (!skills) return;
    const start = skills.build || c;
    const variants = [{ name: "Только навыки", build: start }];
    const pupils = Ultimate.roster(env.read("roster", [])).filter(
      (p) => c.hm || p.skill <= 15,
    );
    const teams = pupils.length === 1 ? [pupils] : Ultimate.pairs(pupils, c.hm);
    for (const team of teams)
      variants.push({
        name: "Ученики · " + team.map((x) => x.name).join(" + "),
        build: Sim.config({ ...start, pupils: team }),
      });
    for (const x of jewelOptions(start, {
      ...env.read("inventory", {}),
      ...env.stock,
    })) {
      variants.push({
        name:
          Sim.slots[x.i] +
          " · ячейка " +
          (x.n + 1) +
          " · " +
          env.gemName(x.item.gem, x.item.rank) +
          " · " +
          Sim.ranks[x.item.rank],
        build: x.build,
      });
    }
    function measure(build, count, offset) {
      const validation = Sim.config({
        ...build,
        seed: 1 + ((c.seed + offset) % 99990000),
      });
      const trials = [0, ...targets].map((id) =>
        Planner.evaluate({ ...validation, trial: id }, count),
      );
      return trials.sort(Planner.compare).at(-1);
    }
    for (const [i, row] of variants.entries()) {
      if (
        i % 4 === 0 &&
        !(await check("Сравнение замен · " + (i + 1) + " / " + variants.length))
      )
        return;
      row.pre = measure(row.build, 2, 8711);
    }
    const finalists = variants
      .slice()
      .sort((a, b) => Planner.compare(a.pre, b.pre))
      .slice(0, 4);
    if (!finalists.includes(variants[0])) finalists.push(variants[0]);
    for (const row of finalists) {
      if (!(await check("Проверка на новых волнах"))) return;
      row.result = measure(row.build, 12, 10543);
    }
    const base = measure(c, 12, 10543),
      best = finalists.sort((a, b) => Planner.compare(a.result, b.result))[0];
    const improve =
      best.result.wins > base.wins ||
      (best.result.wins === base.wins && best.result.wall - base.wall >= 0.02);
    return {
      build: improve ? best.build : null,
      text: [
        Array.isArray(allowed)
          ? "Учтён список доступных навыков."
          : "Список навыков не задан. Проверяем текущую сборку.",
        "Личных побед в подборе · " +
          pool.wins +
          " · наборов " +
          pool.sets.length,
        "Волны этапа" +
          (targets.length
            ? " и цели из поражений · " +
              targets.map((id) => Sim.monsters[id - 1][0]).join(", ")
            : ""),
        "Худший сценарий в модели, 12 боёв на каждый вариант",
        "Сейчас · " + score(base),
        "Кандидат · " + score(best.result),
        ...(improve
          ? [best.build.skills.map(spell).join(" + "), best.name]
          : ["Выигрыш замены не подтверждён. Оставьте текущую сборку."]),
      ],
    };
  }
  stages.push({
    setup(env) {
      const box = accountTool(
        env,
        "PersonalKit",
        "Сборка по моим боям",
        "<p>Учтём сохранённые с согласия бои этого этапа и режима, доступные навыки, одну замену камня или учеников. Все расходы нулевые. Сравнение по самому сложному сценарию.</p>",
        "Проверить мой набор",
        (_, check) => accountFit(env, check),
        (result, out) => {
          out.innerHTML =
            lines(result.text.map(env.esc)) +
            (result.build
              ? `<a href="#hero/${Planner.encode(result.build)}">Открыть в лаборатории</a>`
              : "");
        },
      );
      env.$("Dashboard").querySelector(".aiCompass").after(box);
    },
  });
  Object.assign(api, { personalizedPool, accountFit });

  function encodeClip(row) {
    if (!validExamples([row]).length || row.community || !features(row.pixels))
      return "";
    const { foe, side, pixels } = row,
      rank = foe && [1, 2, 3].includes(row.rank) ? row.rank : 0;
    return (
      "DL89." +
      [foe, rank, side, btoa(String.fromCharCode(...pixels))].join(".")
    );
  }
  function decodeClip(raw) {
    const m =
      /^DL89\.(\d{1,2})\.([0-3])\.(\d{1,2})\.([A-Za-z0-9+/]{192})$/.exec(
        raw.trim(),
      );
    if (!m) return;
    const row = {
      foe: +m[1],
      rank: +m[2],
      side: +m[3],
      pixels: Array.from(atob(m[4]), (x) => x.charCodeAt(0)),
    };
    return encodeClip(row) === m[0] ? { ...row, community: true } : null;
  }
  function publicClips(posts) {
    return (Array.isArray(posts) ? posts : []).slice(0, 100).flatMap((x) => {
      if (
        x?.pull_request ||
        typeof x?.body !== "string" ||
        !x.title?.startsWith("[DL89]") ||
        !Array.isArray(x.labels) ||
        !x.labels.some((l) => l?.name === "dl-vision")
      )
        return [];
      const row = decodeClip(x.body);
      return row ? [row] : [];
    });
  }
  function clipTiles(node, items) {
    node.replaceChildren();
    for (const row of items) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 12;
      const ctx = canvas.getContext("2d");
      for (const [i, p] of row.pixels.entries()) {
        ctx.fillStyle = `rgb(${p},${p},${p})`;
        ctx.fillRect(i % 12, Math.floor(i / 12), 1, 1);
      }
      const tile = document.createElement("div");
      tile.textContent =
        (Sim.monsters[row.foe - 1]?.[0] || "Фон") +
        " · " +
        rankNames[row.rank || 0];
      tile.prepend(canvas);
      node.append(tile);
    }
  }
  stages.push({
    setup(env) {
      const { $ } = env,
        panel = document.createElement("details");
      panel.id = "aiExchange";
      $("Editor").append(panel);
      panel.innerHTML = `<summary>Обмен примерами · добровольно</summary>
        <p>Один образец содержит метку, ранг, размер и миниатюру 12 × 12. Её можно восстановить по коду. Не выбирайте личные данные. На GitHub будут видны код и имя автора.</p>
        <label>Мой пример<select data-mine></select></label>
        <div data-preview></div><label><input type="checkbox" data-consent> Разрешаю подготовить этот пример для открытой публикации</label>
        <button data-create disabled>Показать код</button><div data-code></div>
        <h3>Добавить в личную модель</h3>
        <label>Код другого игрока<textarea translate="no" maxlength="256"></textarea></label>
        <button data-read>Проверить код</button>
        ${offline() ? "" : "<button data-fetch>Загрузить проверенные из GitHub</button>"}
        <p>Примеры с отметкой dl-vision или по коду. Проверьте изображения и подписи. Обучение начнётся при следующем разборе.</p>
        <div data-import></div><button data-save disabled>Добавить на устройство</button>
        <button data-remove>Удалить импортированные</button><p role="status"></p>`;
      const q = (s) => panel.querySelector(s),
        mine = q("select"),
        consent = q("[data-consent]"),
        create = q("[data-create]"),
        status = q("[role]"),
        save = q("[data-save]");
      let pending = [],
        revision = 0;
      const clear = () => {
        pending = [];
        save.disabled = true;
        q("[data-import]").replaceChildren();
        revision++;
      };
      const show = () => {
        q("[data-code]").replaceChildren();
        create.disabled = true;
        consent.checked = false;
        const row = env.examples[mine.value];
        clipTiles(q("[data-preview]"), row ? [row] : []);
        consent.disabled = !row;
      };
      const prev = env.coverage;
      env.coverage = () => {
        prev();
        clear();
        mine.replaceChildren(new Option("Выберите образец", ""));
        env.examples.forEach((e, i) => {
          if (!e.community)
            mine.add(
              new Option(
                i + 1 + " · " + (Sim.monsters[e.foe - 1]?.[0] || "Фон"),
                i,
              ),
            );
        });
        q("[data-remove]").disabled = !env.examples.some((e) => e.community);
        show();
      };
      env.coverage();
      mine.onchange = show;
      consent.onchange = () => {
        create.disabled = !consent.checked;
        q("[data-code]").replaceChildren();
      };
      create.onclick = () => {
        if (!consent.checked) return;
        const code = encodeClip(env.examples[mine.value]);
        if (!code) return;
        const dest = q("[data-code]");
        dest.replaceChildren();
        transfer(dest, "Код примера", code, "example.txt");
        if (!offline()) {
          const a = document.createElement("a");
          a.href =
            "https://github.com/konovar68/doodle-lab-site/issues/new?title=" +
            encodeURIComponent("[DL89] Пример") +
            "&body=" +
            encodeURIComponent(code);
          a.target = "_blank";
          a.rel = "noreferrer";
          a.textContent = "Открыть черновик на GitHub";
          dest.append(a);
        }
      };
      const preview = (rows) => {
        clear();
        pending = mergeExamples(
          env.examples,
          rows.filter(Boolean).slice(0, 60),
        );
        clipTiles(q("[data-import]"), pending);
        save.disabled = !pending.length;
        status.textContent = pending.length
          ? "К добавлению · " + pending.length
          : "Нет новых подходящих примеров или база заполнена.";
      };
      q("textarea[translate=no]").oninput = clear;
      q("[data-read]").onclick = () =>
        preview([decodeClip(q("label textarea").value)]);
      if (q("[data-fetch]"))
        q("[data-fetch]").onclick = async () => {
          clear();
          const token = revision;
          status.textContent = "Загружаю примеры…";
          try {
            const res = await fetch(
              "https://api.github.com/repos/konovar68/doodle-lab-site/issues?labels=dl-vision&state=all&per_page=100",
              {
                credentials: "omit",
                referrerPolicy: "no-referrer",
                signal: AbortSignal.timeout(15000),
              },
            );
            if (!res.ok) throw Error();
            const rows = publicClips(await res.json());
            if (token === revision) preview(rows);
          } catch {
            if (token === revision)
              status.textContent =
                "GitHub недоступен. Можно вставить код вручную.";
          }
        };
      save.onclick = () => {
        const added = mergeExamples(env.examples, pending);
        env.examples.push(...added);
        env.saveExamples();
        status.textContent = "Добавлено · " + added.length;
      };
      q("[data-remove]").onclick = () => {
        for (let i = env.examples.length - 1; i >= 0; i--)
          if (env.examples[i].community) env.examples.splice(i, 1);
        env.saveExamples();
        status.textContent = "Импортированные образцы удалены.";
      };
    },
  });
  Object.assign(api, { encodeClip, decodeClip, publicClips });

  function nextThree(r) {
    const d = r.diagnosis,
      rows = [],
      used = new Set();
    function add(dest, source, title, text) {
      if (used.has(dest) || rows.length >= 3) return;
      used.add(dest);
      rows.push({ dest, source, title, text });
    }
    const stage = stageOf(r),
      missing = r.offers.filter((o) => !o.confirmed);
    const windows = lossWindows(r);
    const loss = windows.slice().sort((a, b) => b.drop - a.drop)[0];
    const risk = d.threats.find((t) => t.bad.length);
    const tracks = r.originalTracks?.length || 0;
    const pending = tracks - (r.trackChoices?.size || 0);
    const alt = r.regret?.rows?.find((x) => x.alt && x.delta > 0);
    const known = stage && stage <= 100;
    const previous = known
      ? groupAttempts(
          (r.read("coachHistory", []) || [])
            .map((t) => t?.data)
            .filter((x) => x && x.traceId !== r.identity),
        ).find((g) => g.first.stage === stage && g.first.hm === d.config.hm)
      : null;
    if (!known)
      add(
        "Review",
        "Нужны данные",
        "Проверьте этап",
        stage
          ? "Для сравнения доступны этапы 1–100."
          : "Введите номер, чтобы сравнить сборки на нужном этапе.",
      );
    if (d.problems.length)
      add("Cards", "Порядок карт", "Исправьте маршрут", d.problems[0]);
    if (risk)
      add(
        "Risks",
        "Справочник",
        "Проверьте сопротивления",
        Sim.monsters[risk.id - 1][0] +
          " · под риском " +
          risk.bad.map(spell).join(", ") +
          ". " +
          (Sim.monsters[risk.id - 1][5].length
            ? "Сравните с " +
              Sim.monsters[risk.id - 1][5].map(spell).join(", ") +
              "."
            : "Проверьте другой тип урона."),
      );
    if (loss)
      add(
        "Episodes",
        loss.gap ? "Пропуск данных" : "Шкала HP",
        "Разберите спад в " + stamp(loss.at),
        "−" + loss.drop + " п. п. " + loss.action,
      );
    if (missing.length)
      add(
        "Cards",
        "Нужны данные",
        "Сверьте выбор в " + stamp(missing[0].at),
        "Осталось подтвердить меню · " +
          missing.length +
          ". Проверьте и пропущенные карты.",
      );
    if (alt)
      add(
        "Panelregret",
        "Симуляция",
        "Попробуйте другую карту",
        stamp(alt.at) +
          " · " +
          label(alt.original) +
          " → " +
          label(alt.alt) +
          ". На " +
          alt.delta +
          " побед больше из 12.",
      );
    if (pending)
      add(
        "TrackReview",
        "Гипотеза",
        "Уточните противников",
        "Следов без проверки · " +
          pending +
          ". Сравните три кадра перед выбором контрмер.",
      );
    if (!r.outcome)
      add(
        "Review",
        "Нужны данные",
        "Укажите исход",
        "Проверьте, виден ли конец боя. При обрыве записи оставьте исход неизвестным.",
      );
    if (previous?.repeat.length)
      add(
        "Archive",
        "Мои бои",
        "Проверьте повторяющуюся проблему",
        previous.repeat[0].name +
          " · в поражениях " +
          previous.repeat[0].count +
          " раз.",
      );
    if (known && d.path.length && !missing.length && !r.regret)
      add(
        "Panelregret",
        "Симуляция",
        "Сравните альтернативы",
        "Проверьте пропуск и замену карт с учётом зависимых улучшений.",
      );
    if (r.summary.clean.length < 2)
      add(
        "HealthEdit",
        "Нужны данные",
        "Проверьте шкалу стены",
        "Отметьте хотя бы два видимых значения HP вручную.",
      );
    if (known)
      add(
        "Panelchance",
        "Симуляция",
        "Оцените сборку",
        "Проверьте результат на 48 вариантах волн. Прогноз зависит от допущений модели.",
      );
    add(
      "Field",
      "Противники",
      "Проверьте скопления",
      "Сопоставьте движение у стены и моменты потери здоровья.",
    );
    add(
      "Keep",
      "Мои бои",
      "Запишите результат",
      "Сохраните отчёт для сравнения со следующей попыткой.",
    );
    return rows;
  }
  stages.push({
    render(r) {
      const { $ } = r;
      const view = document.createElement("section");
      view.id = "aiNextThree";
      $("Result").prepend(view);
      const show = () => {
        const stage = stageOf(r),
          hp = r.summary.clean.length,
          total = r.samples.length;
        const percent = Math.round((100 * hp) / Math.max(1, total));
        const count = r.offers.filter((o) => o.confirmed).length;
        const flag = stage
          ? (r.diagnosis.config.hm ? "ХМ " : "Этап ") + stage
          : "Этап неизвестен";
        const proof = r.offers.length
          ? count + " / " + r.offers.length + " карт подтверждено"
          : "Нет меню карт";
        view.innerHTML = `<header><div><small>DOODLE AI COACH · 190.0</small><h2>Три шага на следующий бой</h2></div>
        <span>${flag}</span></header>
        <div class="aiProof"><b>${outcome[r.outcome] && r.outcome ? outcome[r.outcome] : "Исход не указан"}</b><span>${proof}</span><span>Шкала HP · ${hp} / ${total} кадров</span></div>
        <div class="aiGauge" aria-hidden="true"><div style="width:${percent}%"></div></div>
        <p>Полнота замеров HP · ${percent}%. Точность распознавания зависит от записи.</p>
        <div class="aiTakeaways">${nextThree(r)
          .map(
            (x, i) =>
              `<button data-focus="${x.dest}"><small>0${i + 1} · ${r.esc(x.source)}</small><b>${r.esc(x.title)}</b><span>${r.esc(x.text)}</span><i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13 13 3M4 3h9v9"/></svg></i></button>`,
          )
          .join("")}</div>`;
      };
      view.onclick = (e) => {
        const item = e.target.closest("[data-focus]");
        if (!item) return;
        const dest = $(item.dataset.focus);
        if (!dest) return;
        for (let n = dest; n; n = n.parentElement)
          if (n.tagName === "DETAILS") n.open = true;
        dest.scrollIntoView({ block: "center" });
        if (dest.tagName === "BUTTON") dest.focus({ preventScroll: true });
      };
      const refresh = r.refreshReport;
      r.refreshReport = () => {
        refresh();
        show();
      };
      show();
    },
  });
  stages.push({
    render(r) {
      Field.replayHM(r, stageOf(r));
    },
  });
  // Boundaries belong to the next wave. Never interpolate a missing wave number
  // or charge a health drop across an unreadable interval to a particular wave.
  function waveRows(r) {
    const end = r.start + r.len;
    const marks = r.marks.filter(([at]) => at >= r.start && at < end);
    const starts = marks.slice();
    if (!starts.length || starts[0][0] > r.start) starts.unshift([r.start, null]);
    const picks = r.offers.filter(o => (o.confirmed && o.key) || o.hmChecked);
    return starts.map(([from, wave, manual], i) => {
      const next = starts[i + 1], to = next?.[0] ?? end;
      const inside = t => t >= from && (next ? t < to : t <= to);
      const points = r.summary.clean.filter(([t]) => inside(t));
      const gaps = r.points.filter(([t,hp]) => inside(t) && hp === null).map(([t]) => t);
      let loss=0, peak=0, moment, pairs=0, uncertain=0;
      for(let j=1; j<points.length; j++){
        const [a, hp] = points[j-1], [b, current] = points[j];
        const diff=hp-current;
        if(b-a>1.5 || gaps.some(t=>t>a && t<b)){
          if(diff>=3) uncertain+=diff;
          continue;
        }
        pairs++;
        if(diff<3) continue;
        loss+=diff;
        if(diff>peak){ peak=diff; moment=b; }
      }
      const foes=new Set();
      for(const t of r.tracks || [])
        if(t.verified && t.path.some(p=>inside(p.at) && p.y>=r.height*.69)) foes.add(t.foe);
      for(const n of r.notes || [])
        if(n.foe && inside(n.at) && (n.y+n.side/2)/n.h>=.69) foes.add(n.foe);
      const cards = picks.filter(p=>inside(p.pickedAt ?? p.at)).map(p=>{
        const id=p.confirmed ? p.key : p.hmChecked;
        return !p.confirmed ? battleCards().find(c=>c.key===id)?.ru : label(id);
      }).filter(Boolean);
      const population=wavePopulation(r,inside);
      const jump = wave && next && next[1] !== wave+1;
      const title = wave ? "Волна "+wave+(manual?" · вручную":" · по счётчику") : "Без номера волны";
      const text = [
        title+" · "+stamp(from)+"–"+stamp(to),
        ...population.text,
        pairs ? "Сумма спадов HP · "+loss+" п. п." : "Недостаточно замеров HP",
        peak ? "Максимум −"+peak+" п. п. в "+stamp(moment) : "",
        gaps.length ? "Без замера · "+gaps.length : "",
        uncertain ? "За пропуски ещё −"+uncertain+" п. п., в сумму не включено" : "",
        jump ? "Проверьте границу. Следующая отметка не по порядку" : "",
        cards.length ? "Выбрано · "+cards.join(" → ") : "",
        foes.size ? "У стены · "+[...foes].map(id=>Sim.monsters[id-1][0]).join(", ") : "",
      ].filter(Boolean);
      return {population,from,to,wave,loss,peak,moment,pairs,uncertain,foes:[...foes],cards,text};
    });
  }
  function showWaves(r) {
    const rows=waveRows(r);
    const worst=rows.filter(w=>w.wave && w.loss).sort((a,b)=>b.loss-a.loss)[0];
    const box=document.createElement("details");
    box.id="aiWaveReport";
    box.open=!!r.waveOpen;
    box.ontoggle=()=>{if(box.isConnected)r.waveOpen=box.open;};
    box.innerHTML='<summary>Разбор по волнам · '+rows.filter(w=>w.wave).length+'</summary>'+
      (worst?'<p><b>Больше всего потерь на участке волны '+worst.wave+' · '+worst.loss+' п. п.</b></p>':'')+
      '<p>По счётчику и вашим отметкам. Складываем спады от 3 п. п. между соседними замерами внутри участка. Потери на границах и через пропуски не учитываем. Числа у видов обозначают траектории. Они могут прерываться у меню. Ранги и виды требуют проверки.</p>'+
      rows.map(w=>'<article class="waveRow"><button data-seek="'+w.from+'">'+w.text[0]+'</button>'+
        w.text.slice(1).map(t=>'<p>'+r.esc(t)+'</p>').join("")+
        (w.population.first?'<button data-seek="'+w.population.first.at+'">К отметке босса</button>':'')+
        (w.population.peak?'<button data-seek="'+w.population.peak[0]+'">К скоплению</button>':'')+
        (w.peak?'<button data-seek="'+Math.max(w.from,w.moment-2)+'">К моменту потери HP</button>':'')+'</article>').join("")+
      '<button data-edit-wave>Уточнить номер в плеере</button>';
    r.$("Review").prepend(box);
    box.querySelector("[data-edit-wave]").onclick=()=>{
      r.$("Mark").scrollIntoView({block:"center"});
      r.$("Mark").querySelector("input").focus({preventScroll:true});
    };
  }
  api.waveRows=waveRows;
  // Evaluate one change at a time, keeping levels, equipment, pupils and HM rules.
  function rematchTargets(r) {
    const ids = new Set([r.diagnosis.foe]);
    const losses = lossWindows(r).filter(w=>!w.gap).sort((a,b)=>b.drop-a.drop);
    for(const w of losses) for(const id of w.ids) ids.add(id);
    return [...ids].filter(id=>Sim.traits(id)).slice(0,3);
  }
  async function rematch(c, targets, pool, scenario, check) {
    const enemies=targets.length?targets:[0];
    const sources=enemies.map(id=>Expedition.filmBuild({...c,target:-1,arena:null,trial:0},id,scenario));
    const legal=[...new Set(pool)].filter(id=>Number.isInteger(id) && id>=1 && id<=(c.hm?23:15)
      && !c.skills.includes(id) && !targets.some(t=>Sim.traitResistance(Sim.traits(t),id)>=100));
    const evaluate=(skills,count,offset)=>{
      const trace=[];
      const byFoe=sources.map(b=>Planner.evaluate({...b,skills,seed:1+((b.seed-1+offset)%99999999)},count,undefined,win=>trace.push(win)));
      return {wins:trace.filter(Boolean).length, trace, byFoe,
        wall:byFoe.reduce((s,x)=>s+x.wall,0)/sources.length};
    };
    const rank=(a,b)=>b.wins-a.wins||b.wall-a.wall;
    const candidates=[];
    for(const from of c.skills) for(const to of legal){
      const skills=c.skills.map(id=>from===id?to:id);
      if(!(await check(candidates.length))) return null;
      candidates.push({from,to,skills,...evaluate(skills,2,0)});
    }
    const base=evaluate(c.skills,16,6700), finalists=[];
    for(const x of candidates.sort(rank).slice(0,4)){
      if(!(await check(candidates.length))) return null;
      const stats=evaluate(x.skills,16,6700);
      if(stats.byFoe.some((f,i)=>f.wins<base.byFoe[i].wins)) continue;
      if(stats.wins>base.wins || (stats.wins===base.wins && stats.wall-base.wall>=.02))
        finalists.push({...x,...stats});
    }
    const best=finalists.sort(rank)[0];
    const count=base.trace.length;
    const text=[(targets.length?targets.map(id=>Sim.traits(id).name).join(", "):"Смешанные волны модели")+
      " · проверено замен "+candidates.length];
    if(best){
      text.push(spell(best.from)+" → "+spell(best.to));
      const blocked=targets.filter(t=>Sim.traitResistance(Sim.traits(t),best.from)>=100);
      if(blocked.length) text.push("Убрана атака с иммунитетом у цели · "+blocked.map(t=>Sim.traits(t).name).join(", "));
      const gained=best.trace.filter((won,i)=>won&&!base.trace[i]).length;
      const lost=best.trace.filter((won,i)=>!won&&base.trace[i]).length;
      text.push("Победы в модели · "+base.wins+" → "+best.wins+" из "+count+
        ". Остаток стены · "+Math.round(base.wall*100)+"% → "+Math.round(best.wall*100)+"%.",
        "Поражение сменилось победой в "+gained+" парах, победа поражением — в "+lost+".");
    }else text.push(candidates.length?"Преимущество замены не подтверждено. Оставьте исходный набор и проверьте порядок карт.":
      "Нужны другие доступные навыки без иммунитета у выбранных целей.");
    return {best,base,text};
  }
  api.rematch=rematch;
  function showRematch(r) {
    if(r.outcome!==2) return;
    const d=r.diagnosis,c=d.config, targets=rematchTargets(r);
    const el=document.createElement("section");
    el.className="sheet";
    el.id="aiRematch";
    r.$("Review").before(el);
    const heading="<h2>Одна замена после поражения</h2>";
    if(!stageOf(r)||stageOf(r)>100||d.observed.some(id=>!c.skills.includes(id))) {
      el.innerHTML=heading+"<p>"+(!stageOf(r)||stageOf(r)>100?"Для симуляции нужен этап от 1 до 100.":"Уточните режим и число мест для выбранных навыков.")+"</p>";
      return;
    }
    const allowed=r.read("allowed",null);
    const available=r.rematchPool??(Array.isArray(allowed)?allowed:r.c.skills);
    const choices=Sim.trees.filter(t=>t.source<=(c.hm?23:15)&&!c.skills.includes(t.source));
    const option=t=>'<label><input type="checkbox" value="'+t.source+'" '+(available.includes(t.source)?"checked":"")+'> '+t.ru+' · ур. '+(c.levels[t.source]??c.level)+'</label>';
    el.innerHTML=heading+(d.problems.length?'<p>Порядок карт требует проверки. Сравнение учитывает только состав навыков.</p>':'')+'<p>Этап '+stageOf(r)+' · '+(d.observed.length?"По подтверждённым картам":"Из профиля")+' · '+c.skills.map(spell).join(" + ")+'</p>'+
      '<details><summary>Навыки для замены</summary><p>Отметьте доступные навыки. Список действует только для этой записи.</p>'+choices.map(option).join("")+'</details>'+
      '<div class="tokens"><button data-run>Сравнить</button><button data-stop hidden>Остановить</button></div><p role="status"></p><div data-rematch></div>'+
      '<small>Учитываем выбранную цель и подтверждённых мобов перед крупнейшими спадами, до трёх видов. Сначала по два боя, затем четыре лучших варианта проверяем на 16 новых парах боёв для каждой цели. В каждом бою карты выпадают заново. Это оценка модели.</small>';
    const q=s=>el.querySelector(s),out=q("[data-rematch]"),note=q("[role=status]"),btn=q("[data-run]"),stop=q("[data-stop]");
    const pool=()=>[...el.querySelectorAll("input:checked")].map(x=>+x.value);
    let job=0;
    const reset=()=>{
      job++;
      r.rematchResult=null;
      r.drawBrief?.();
      note.textContent="";
      out.replaceChildren();
      stop.hidden=true; btn.disabled=false;
    };
    el.onchange=()=>{reset();r.rematchPool=pool();r.refreshReport?.();};
    stop.onclick=()=>{reset();note.textContent="Расчёт остановлен";};
    btn.onclick=async()=>{
      reset();
      const token=job, selected=pool();
      if(!selected.length){
        q("details").open=true;
        note.textContent="Отметьте хотя бы один открытый навык для сравнения.";
        return;
      }
      const active=()=>token===job && el.isConnected && !r.signal.aborted;
      const check=async n=>{
        note.textContent="Сравниваю замены · "+n;
        await new Promise(resolve=>setTimeout(resolve,1));
        return active();
      };
      btn.disabled=true;stop.hidden=false;
      try{
        const result=await rematch(c,targets,selected,d.scenario,check);
        if(!active()||!result)return;
        r.rematchResult=result;
        note.textContent="";
        out.innerHTML=lines(result.text);
        if(result.best){
          const build={...result.best.byFoe[0].build,seed:c.seed};
          out.insertAdjacentHTML("beforeend",'<a href="#hero/'+Planner.encode(build)+'">Посмотреть состав без сохранения →</a>');
        }
        r.syncHub?.();
        r.drawBrief?.();
      }catch(e){
        if(active())note.textContent="Расчёт не завершён. Проверьте параметры боя.";
        console.error(e);
      }finally{
        if(active()){btn.disabled=false;stop.hidden=true;}
      }
    };
    if(pool().length)btn.click();
    else note.textContent="Откройте список и отметьте доступные навыки.";
  }

  stages.push({
    render(r) {
      dangerMap(r);
      showWaves(r);
      showRematch(r);
    },
  });
  // Count trajectories once per interval, plus simultaneous occupancy. A
  // trajectory can split at a menu, so this is not a spawn counter.
  function wavePopulation(r, inside) {
    const groups = new Map(),
      frames = new Map(),
      boss = [];
    for (const t of r.tracks || []) {
      const points = t.path.filter((p) => inside(p.at));
      if (!points.length) continue;
      const group = groups.get(t.foe) || {
        id: t.foe,
        count: 0,
        checked: 0,
        agreement: 0,
      };
      group.count++;
      if (t.verified) group.checked++;
      else if (points.some((p) => p.second === t.foe)) group.agreement++;
      groups.set(t.foe, group);
      for (const p of points) {
        frames.set(p.at, (frames.get(p.at) || 0) + 1);
        if (p.rank === 3) boss.push({ at: p.at, source: "по силуэту?" });
      }
    }
    for (const t of r.rankTags || [])
      if (t.rank === 3 && inside(t.at))
        boss.push({ at: t.at, source: "по надписи?" });
    for (const n of r.notes || [])
      if (n.foe && n.rank === 3 && inside(n.at))
        boss.push({ at: n.at, source: "вручную" });
    const peak = [...frames].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    const first = boss.sort((a, b) => a.at - b.at)[0];
    const list = [...groups.values()].sort((a, b) => b.count - a.count);
    return {
      list,
      peak,
      first,
      text: [
        peak
          ? "Пик в кадре · " + peak[1] + " в " + stamp(peak[0])
          : "Нет устойчивых траекторий",
        ...list.map(
          (g) =>
            Sim.monsters[g.id - 1][0] +
            " × " +
            g.count +
            " · проверено " +
            g.checked +
            " · согласие сетей без проверки " +
            g.agreement,
        ),
        first
          ? "Первая отметка босса · " + stamp(first.at) + " · " + first.source
          : "",
      ].filter(Boolean),
    };
  }
  // A sector counts at most once per recording. Store no pixels or filenames.
  function riskCells(r, checked) {
    const drops = lossWindows(r)
      .filter((w) => !w.gap)
      .map((w) => w.at);
    const cells = new Set();
    const add = (at, x, y) => {
      if (
        !drops.some((t) => at <= t && t - at <= 2) ||
        !(x >= 0 && x < 1 && y >= 0.14 && y < 1)
      )
        return;
      cells.add(
        Math.floor(x * 5) + 5 * Math.min(5, Math.floor(((y - 0.14) * 6) / 0.63)),
      );
    };
    for (const t of r.tracks || [])
      if (!checked || t.verified)
        for (const p of t.path) add(p.at, p.x / 240, p.y / r.height);
    for (const n of r.notes || [])
      if (n.foe) add(n.at, (n.x + n.side / 2) / n.w, (n.y + n.side / 2) / n.h);
    return [...cells];
  }
  function dangerMap(r) {
    const root = document.createElement("details");
    root.id = "aiDanger";
    r.$("Review").prepend(root);
    root.innerHTML =
      '<summary>Опасные зоны по нескольким боям</summary><p>Число записей с мобами в секторе за 2 секунды до потери HP. Совпадение по времени не устанавливает причину. Внизу стена.</p><label><input type="checkbox"> Только проверенные мобы</label><div class="aiHeat"></div><p data-info></p><button data-store>Запомнить карту</button> <button data-delete>Удалить карты этапа</button><p role="status"></p>';
    const q = (s) => root.querySelector(s),
      stage = stageOf(r),
      hm = !!r.diagnosis.config.hm;
    const mine = (x) => x.stage === stage && x.hm === hm;
    const previous = r.read("dangerMaps", []);
    let maps = Array.isArray(previous)
      ? previous.filter(
          (x) => x && Array.isArray(x.all) && Array.isArray(x.checked),
        )
      : [];
    const item = {
      stage,
      hm,
      id: r.identity,
      all: riskCells(r, false),
      checked: riskCells(r, true),
    };
    const draw = () => {
      const valid = maps.filter(mine).filter((x) => x.id !== item.id);
      const rows = [item, ...valid],
        key = q("input").checked ? "checked" : "all";
      q(".aiHeat").innerHTML = Array.from({ length: 30 }, (_, i) => {
        const count = rows.filter((x) => x[key].includes(i)).length;
        return (
          '<span style="background:rgba(225,74,55,' +
          (0.06 + (0.55 * count) / rows.length) +
          ')" aria-label="Сектор ' +
          (i + 1) +
          " · " +
          count +
          '">' +
          count +
          "</span>"
        );
      }).join("");
      q("[data-info]").textContent =
        (stage
          ? "Этап " + stage + (hm ? " · ХМ" : " · обычный")
          : "Укажите этап для сохранения") +
        " · записей с текущей " +
        rows.length;
      q("[data-store]").disabled = !stage || r.demo || !item.all.length;
      q("[data-delete]").disabled = !maps.some(mine);
    };
    const update = (next, message) => {
      if (!r.save("dangerMaps", next)) {
        q("[role]").textContent = "Не удалось сохранить";
        return;
      }
      maps = next;
      draw();
      q("[role]").textContent = message;
    };
    q("input").onchange = draw;
    q("[data-store]").onclick = () =>
      update(
        [item, ...maps.filter((x) => x.id !== item.id)].slice(0, 40),
        "Сохранено на устройстве. Хранятся последние 40 карт.",
      );
    q("[data-delete]").onclick = () =>
      update(
        maps.filter((x) => !mine(x)),
        "Сохранённые карты этапа удалены. Сейчас показана текущая запись.",
      );
    draw();
  }
  Object.assign(api, { wavePopulation, riskCells });
  async function controlAudit(c, path, check, count = 12) {
    const modes = {
      FREEZE: "Заморозка",
      STUN: "Оглушение и паралич",
      SLOW: "Замедление",
      PUSH: "Отбрасывание",
    };
    const totals = {};
    let wins = 0,
      wall = 0;
    const options = { fixed: true, path };
    for (let i = 0; i < count; i++) {
      if (!(await check("Зачёт контроля · " + (i + 1) + " / " + count))) return;
      const result = Sim.run(
        { ...c, seed: 1 + ((c.seed - 1 + i) % 99999999) },
        { ...options, controlLog: true },
      );
      wins += +result.won;
      wall += result.wall / result.maxWall;
      for (const [key, n] of Object.entries(result.controlLog))
        totals[key] = (totals[key] || 0) + n;
    }
    const rows = [],
      text = [
        "Контроль в модели · " +
          wins +
          "/" +
          count +
          " побед. Стена · " +
          Math.round((wall * 100) / count) +
          "%.",
      ];
    for (const [key, name] of Object.entries(modes)) {
      if (!(await check(name))) return;
      const off = Planner.evaluate(c, count, { ...options, omitControl: key });
      const delta = Math.round((wall / count - off.wall) * 100);
      const amount =
        key === "PUSH"
          ? (totals.PUSH / count).toFixed(1) +
            " сдвига, суммарно " +
            Math.round((totals.distance * 100) / count) +
            "% пути"
          : (totals[key] / (10 * count)).toFixed(1) + " с по всем целям";
      const row = { key, delta, wins: wins - off.wins, amount };
      rows.push(row);
      text.push(
        name +
          " · " +
          amount +
          ". С эффектом относительно боя без него · побед " +
          (row.wins > 0 ? "+" : "") +
          row.wins +
          ", стена " +
          (delta > 0 ? "+" : "") +
          delta +
          " п. п.",
      );
    }
    text.push(
      "Совмещение эффектов · " +
        (totals.overlap / (10 * count)).toFixed(1) +
        " с на бой. При совпадении сначала учитывается заморозка, затем оглушение, затем замедление. Импульс стены остаётся включён.",
    );
    return { rows, totals, text };
  }
  api.controlAudit = controlAudit;
  stages.push({
    render(r) {
      analysisPanel(
        r,
        "controlAudit",
        "Что даёт контроль?",
        "Модель · 12 одинаковых стартов для каждого сравнения. Проверенные карты активны с начала боя. По очереди отключаем один вид контроля у мага и учеников, включая самоцветы. Это оценка вклада в модели, длительность по видео не измеряется.",
        "Проверить эффекты",
        (c, check) => controlAudit(c, r.diagnosis.path, check),
        (x) => lines(x.text),
      );
    },
  });
  // Preserve the order, limits and prerequisites. An invalid replacement
  // must be fixed; a later card that lost its prerequisite is explicitly listed.
  function practiceRoute(c, picks, marks, edits) {
    const plan = picks.map((p, i) => ({
      ...p,
      key: edits.has(i) ? edits.get(i) : p.key,
    }));
    const route = scenarioRoute(c, plan, marks);
    const used = [];
    for (const [i, p] of plan.entries()) {
      if (!p.key) continue;
      if (used.length < c.limit && Sim.available(c, used, true).includes(p.key))
        used.push(p.key);
      else if (edits.has(i))
        return {
          error:
            "Недоступная замена в меню " +
            (i + 1) +
            ". Проверьте порядок и лимит карт.",
        };
    }
    return route;
  }
  async function practiceCompare(c, picks, marks, edits, check) {
    const base = scenarioRoute(c, picks, marks),
      variant = practiceRoute(c, picks, marks, edits);
    if (variant.error) return variant;
    if (base.lost.length)
      return { error: "Проверьте исходную последовательность карт." };
    const both = [];
    for (const route of [base, variant]) {
      if (!(await check())) return;
      const opts = { fixed: true, schedule: route.schedule };
      const stats = Planner.evaluate(c, 12, opts);
      const battle = Sim.run(c, opts);
      both.push({
        stats,
        wall: battle.history.map((x) =>
          Math.round((x.wall * 100) / battle.maxWall),
        ),
        route,
      });
    }
    return { both };
  }
  function videoPractice(r) {
    const root = document.createElement("details");
    root.id = "aiPractice";
    r.$("Review").prepend(root);
    root.innerHTML =
      "<summary>Тренировка по видео · Что было бы, если…</summary>";
    const picks = r.offers
      .filter((o) => o.confirmed && o.key && !o.key.startsWith("s"))
      .sort((a, b) => a.at - b.at);
    if (!stageOf(r) || stageOf(r) > 100 || !picks.length) {
      root.innerHTML +=
        "<p>Укажите этап 1–100 и подтвердите хотя бы одну карту улучшения. Тренировка меняет улучшения внутри одного состава.</p>";
      return;
    }
    const c = coachBuild(r),
      edits = new Map(),
      esc = r.esc;
    const options = (xs, f) =>
      xs
        .map((x, i) => '<option value="' + i + '">' + esc(f(x, i)) + "</option>")
        .join("");
    const drops = r.summary.rows;
    root.innerHTML +=
      '<p>Выберите момент и пересмотрите три секунды перед меню. Навыки фиксированы. Непроверенные карты и карты ХМ без модели пропущены.</p><label>До какого момента<select data-until><option value="-1">До конца</option>' +
      options(drops, (p) => stamp(p.at) + " · −" + p.drop + " п. п.") +
      '</select></label><div data-scenes></div><button data-compare>Сравнить продолжение</button> <button data-clear>Сбросить замены</button><div data-result role="status"></div>';
    const q = (s) => root.querySelector(s),
      out = q("[data-result]");
    let token = 0,
      rows = [];
    const video = document.createElement("video");
    video.playsInline = true;
    video.muted = true;
    video.preload = "none";
    video.src = r.v.currentSrc || r.v.src;
    let stop = () => {};
    function pause() {
      stop();
      video.pause();
      video.remove();
    }
    const clean = () => {
      pause();
      video.removeAttribute("src");
      video.load();
      r.signal.removeEventListener("abort", clean);
    };
    r.signal.addEventListener("abort", clean, { once: true });
    r.endPractice = clean;
    root.ontoggle = () => {
      if (!root.open) pause();
    };
    function wipe() {
      ++token;
      out.replaceChildren();
    }
    function draw() {
      pause();
      wipe();
      edits.clear();
      const until = drops[+q("[data-until]").value]?.at ?? Infinity;
      rows = picks.filter((o) => (o.pickedAt ?? o.at) <= until);
      q("[data-compare]").disabled = !rows.length;
      q("[data-scenes]").innerHTML =
        rows
          .map(
            (p, i) =>
              '<article><button data-play="' +
              i +
              '">▶ ' +
              stamp(p.at) +
              " · меню " +
              (i + 1) +
              '</button><div data-film></div><details><summary>Изменить решение</summary><label>Вариант для модели<select data-edit="' +
              i +
              '"></select></label></details><small data-grade></small></article>',
          )
          .join("") || "<p>До этого момента нет подтверждённых улучшений.</p>";
      const update = () => {
        wipe();
        const path = [];
        for (const [i, p] of rows.entries()) {
          const select = q('[data-edit="' + i + '"]');
          const avail =
            path.length < c.limit
              ? Sim.available(c, path, true).filter((k) => !k.startsWith("s"))
              : [];
          const keys = [...new Set([p.key, ...avail, edits.get(i)])].filter(
            Boolean,
          );
          select.innerHTML =
            '<option value="">Пропустить</option>' +
            keys
              .map(
                (k) =>
                  '<option value="' +
                  esc(k) +
                  '">' +
                  esc(label(k)) +
                  (k === p.key
                    ? " · исходная"
                    : p.keys?.includes(k)
                      ? " · в меню"
                      : " · гипотеза") +
                  (avail.includes(k) ? "" : " · недоступна") +
                  "</option>",
              )
              .join("");
          const selected = edits.has(i) ? edits.get(i) : p.key;
          select.value = selected;
          select.onchange = () => {
            pause();
            const key = select.value;
            if (key === p.key) edits.delete(i);
            else edits.set(i, key);
            update();
          };
          if (avail.includes(selected)) path.push(selected);
          select.closest("article").querySelector("[data-grade]").textContent =
            "";
        }
      };
      update();
      for (const button of root.querySelectorAll("[data-play]")) {
        button.onclick = async () => {
          pause();
          const i = +button.dataset.play,
            p = rows[i],
            el = button.closest("article"),
            holder = el.querySelector("[data-film]");
          holder.replaceChildren(video);
          const end = Math.max(
            r.start,
            Math.min(p.at, p.pickedAt ?? p.at) - 0.08,
          );
          const dest = el.querySelector("[data-grade]");
          let frame,
            active = true;
          stop = () => {
            active = false;
            cancelAnimationFrame(frame);
          };
          const ask = () => {
            if (!active) return;
            video.pause();
            video.currentTime = end;
            const keys = [...new Set([...(p.keys || []), p.key])]
              .filter((k) => k && !k.startsWith("s"))
              .sort();
            dest.innerHTML =
              keys.length > 1
                ? "Ваш выбор из меню"
                : "Соперничающие карты не прочитаны. Можно проверить гипотезу в списке.";
            for (const key of keys) {
              const btn = document.createElement("button");
              btn.textContent = label(key);
              btn.onclick = () => {
                const earlier = practiceRoute(
                  c,
                  rows.slice(0, i),
                  r.marks,
                  edits,
                );
                if (earlier.error) {
                  dest.textContent = earlier.error;
                  return;
                }
                const results = evaluateHand(c, keys, earlier.path, 8);
                const answer = results.find((x) => x.key === key);
                const select = el.querySelector("select");
                if (answer.result) {
                  select.value = key;
                  select.onchange();
                }
                dest.textContent =
                  "На видео · " +
                  label(p.key) +
                  ". Ваш выбор · " +
                  label(key) +
                  ". " +
                  (answer.why ||
                    "Модель с картами на старте · " +
                      score(answer.result) +
                      (results.filter((x) => x.result).length > 1
                        ? ". Лучший вариант · " +
                          label(results[0].key) +
                          " · " +
                          score(results[0].result)
                        : ". Сравнить не с чем."));
              };
              dest.append(btn);
            }
          };
          const watch = () => {
            if (!active) return;
            if (video.currentTime >= end || video.ended) ask();
            else frame = requestAnimationFrame(watch);
          };
          try {
            video.currentTime = Math.max(r.start, end - 3);
            if (end <= r.start) {
              ask();
              return;
            }
            await video.play();
            watch();
          } catch {
            if (active) ask();
          }
        };
      }
    }
    q("[data-until]").onchange = q("[data-clear]").onclick = draw;
    q("[data-compare]").onclick = async () => {
      pause();
      wipe();
      const job = token;
      out.textContent = "Сравнение…";
      const x = await practiceCompare(c, rows, r.marks, edits, async () => {
        await new Promise((ok) => setTimeout(ok, 1));
        return root.isConnected && job === token;
      });
      if (!x || job !== token) return;
      if (x.error) {
        out.textContent = x.error;
        return;
      }
      const [a, b] = x.both;
      out.innerHTML = lines([
        "Исходный путь · " + score(a.stats),
        "После замен · " + score(b.stats),
        "По 12 парных стартов. Карты действуют с начала соответствующей волны. Волна оценена для " +
          b.route.estimated +
          " меню. После выбранного момента новых карт нет.",
        b.route.lost.length
          ? "Потеряны зависимости · " + b.route.lost.map(label).join(", ")
          : "Зависимости соблюдены.",
      ]);
      const n = Math.max(a.wall.length, b.wall.length);
      if (!n) return;
      const cursor = document.createElement("input"),
        wall = document.createElement("p");
      cursor.type = "range";
      cursor.min = 1;
      cursor.max = n;
      cursor.value = n;
      cursor.setAttribute("aria-label", "Волна симуляции");
      cursor.oninput = () => {
        const j = +cursor.value - 1;
        wall.textContent =
          "Первый прогон · волна " +
          (j + 1) +
          " · стена " +
          (a.wall[j] ?? 0) +
          "% → " +
          (b.wall[j] ?? 0) +
          "%";
      };
      out.append(cursor, wall);
      cursor.oninput();
    };
    draw();
  }
  Object.assign(api, { practiceCompare, practiceRoute });
  stages.push({ render: videoPractice });
  // Only compare distinct saved attempts in one stage/mode. Pair the first
  // subsequent matching composition once, in chronological order.
  function attemptStudy(raw, stage, hm) {
    const ids = new Set();
    const rows = (Array.isArray(raw) ? raw : [])
      .map((t) => t?.data)
      .filter(
        (x) =>
          validRecord(x) &&
          x.stage === stage &&
          stage &&
          x.hm === hm &&
          !x.demo &&
          x.result &&
          Number.isInteger(x.traceId) &&
          Number.isFinite(x.savedAt),
      )
      .sort((a, b) => b.savedAt - a.savedAt)
      .filter((x) => !ids.has(x.traceId) && ids.add(x.traceId))
      .reverse();
    const risks = riskNames
      .map((name, i) => {
        const flagged = rows.filter((x) => x.risks.includes(i)),
          other = rows.filter((x) => !x.risks.includes(i));
        return {
          name,
          count: flagged.length,
          loss: flagged.filter((x) => x.result === 2).length,
          base: other.length,
          baseLoss: other.filter((x) => x.result === 2).length,
        };
      })
      .filter((x) => x.count)
      .sort((a, b) => b.loss - a.loss || b.count - a.count);
    const pending = new Map(),
      swaps = new Map();
    for (const x of rows) {
      const key = (skills) =>
        JSON.stringify([
          x.setup,
          x.gameVersion || "",
          [...skills].sort((a, b) => a - b),
        ]);
      if (!x.setup) continue;
      const old = pending.get(key(x.skills));
      if (old) {
        pending.delete(key(x.skills));
        const { from, to } = old.swap;
        const pair = from + "/" + to;
        const run = swaps.get(pair) || { from, to, wins: 0, count: 0 };
        run.count++;
        run.wins += +(x.result === 1);
        swaps.set(pair, run);
      }
      const s = x.swap;
      if (
        x.result === 2 &&
        x.skills.includes(s?.from) &&
        !x.skills.includes(s.to) &&
        Number.isInteger(s.to) &&
        s.to >= 1 &&
        s.to <= 23
      )
        pending.set(key(x.skills.map((id) => (id === s.from ? s.to : id))), x);
    }
    const text = [
      "Сохранено разных попыток с исходом · " + rows.length,
      ...risks.map(
        (x) =>
          x.name +
          " · поражения с отметкой " +
          x.loss +
          "/" +
          x.count +
          (x.base
            ? ", без неё " + x.baseLoss + "/" + x.base
            : ", без неё данных нет"),
      ),
      ...[...swaps.values()].map(
        (x) =>
          spell(x.from) +
          " → " +
          spell(x.to) +
          " · побед после замены " +
          x.wins +
          "/" +
          x.count +
          (x.count < 5 ? " · мало наблюдений" : ""),
      ),
      pending.size ? "Ожидают повторной попытки · " + pending.size : "",
    ];
    return {
      rows,
      risks,
      swaps: [...swaps.values()],
      text: text.filter(Boolean),
    };
  }
  function attemptMeta(r) {
    const { config: c, foe, scenario } = r.diagnosis;
    const best = r.rematchResult?.best;
    const setup = JSON.stringify([
      c.attack,
      c.crit,
      c.guard,
      c.rampart,
      c.levels,
      c.level,
      c.gear,
      c.pupils,
      c.fort,
      c.slots,
      c.limit,
      foe,
      scenario,
      c.bossControl,
      c.bypass,
      c.physics,
    ]);
    return {
      setup,
      gameVersion: r.gameVersion || "",
      swap: best ? { from: best.from, to: best.to } : null,
    };
  }
  function versionSignals(rows) {
    const groups = new Map();
    for (const x of rows) {
      if (!/^\d{1,3}(\.\d{1,3}){1,3}$/.test(x.gameVersion) || !x.setup) continue;
      const key = JSON.stringify([x.setup, x.skills, x.path]);
      if (!groups.has(key)) groups.set(key, new Map());
      const versions = groups.get(key);
      if (!versions.has(x.gameVersion)) versions.set(x.gameVersion, []);
      versions.get(x.gameVersion).push(x);
    }
    const signals = [];
    for (const versions of groups.values()) {
      const pairs = [...versions]
        .filter(([, xs]) => xs.length >= 3)
        .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }));
      for (let i = 1; i < pairs.length; i++) {
        const [a, old] = pairs[i - 1],
          [b, recent] = pairs[i];
        const wins = (xs) => xs.filter((x) => x.result === 1).length;
        if (
          Math.abs(wins(old) / old.length - wins(recent) / recent.length) >= 0.4
        )
          signals.push(
            a +
              " → " +
              b +
              " · побед " +
              wins(old) +
              "/" +
              old.length +
              " → " +
              wins(recent) +
              "/" +
              recent.length +
              ". Перепроверьте правила, состав волн и запись.",
          );
      }
    }
    return signals;
  }
  Object.assign(api, { attemptStudy, versionSignals });
  stages.push({
    render(r) {
      const el = document.createElement("details");
      el.id = "aiProgressStudy";
      r.$("Review").prepend(el);
      el.innerHTML =
        '<summary>Повторные ошибки и проверка советов</summary><label>Версия игры на записи<input placeholder="1.22.1" maxlength="15" inputmode="decimal"></label><small>Укажите версию перед сохранением отчёта. Пустое поле означает неизвестную версию.</small><div data-trends></div><p>Учитываются последние сохранённые отчёты на этом этапе в том же режиме. Повторный разбор одной записи заменяет предыдущий. Сравнение замен учитывает версию, параметры профиля и состав по порядку сохранения. Совпадение не доказывает пользу замены.</p><button data-keep>Сохранить отчёт с результатом</button><p role="status"></p>';
      const q = (s) => el.querySelector(s),
        input = q("input");
      input.value = r.gameVersion || "";
      input.oninput = () => {
        const v = input.value.trim(),
          ok = !v || /^\d{1,3}(\.\d{1,3}){1,3}$/.test(v);
        r.gameVersion = ok ? v : "";
        q("[role]").textContent = ok
          ? ""
          : "Проверьте формат версии. Используйте цифры и точки.";
        q("[data-keep]").disabled = !ok;
        r.refreshReport();
      };
      const draw = () => {
        const study = attemptStudy(
          r.read("coachHistory", []),
          stageOf(r),
          r.diagnosis.config.hm,
        );
        const signals = versionSignals(study.rows);
        q("[data-trends]").innerHTML = lines([
          ...study.text,
          "Изменения после обновления",
          ...(signals.length
            ? signals
            : [
                "Нужны по три боя с одинаковым составом и порядком улучшений в каждой версии и разница побед от 40 п. п. Это сигнал для проверки механик.",
              ]),
        ]);
      };
      q("[data-keep]").onclick = () => {
        if (!r.outcome || r.demo || !stageOf(r)) {
          q("[role]").textContent = "Укажите этап и исход своей записи.";
          return;
        }
        r.$("Keep").click();
        q("[role]").textContent = r.$("Saved").textContent;
      };
      r.updateStudy = () => { draw(); r.drawBrief?.(); };
      draw();
    },
  });
  // Compare each single purchase with the unchanged profile using two
  // disjoint seed blocks. Never sum the gains of incompatible alternatives.
  async function purchaseEvidence(c, wallet, daily, check) {
    const trials = [8401, 32503];
    const run = (b, offset) =>
      Planner.evaluate({ ...b, seed: 1 + ((c.seed - 1 + offset) % 99999999) }, 8);
    const reference = trials.map((n) => run(c, n));
    const rows = [];
    for (const item of Planner.offers(c, wallet)) {
      if (!(await check())) return;
      const samples = trials.map((n, i) => {
        const x = run(item.build, n),
          base = reference[i];
        return { wins: x.wins - base.wins, hp: 100 * (x.wall - base.wall) };
      });
      const wins = samples[0].wins + samples[1].wins;
      const hp = Math.round((samples[0].hp + samples[1].hp) / 2);
      const stable = samples.every((x) => x.wins > 0 || (!x.wins && x.hp >= 2));
      rows.push({
        ...item,
        wins,
        hp,
        stable,
        days: Expedition.waitDays(item.cost, wallet, daily),
      });
    }
    return rows.sort(
      (a, b) =>
        +b.stable - +a.stable ||
        +b.affordable - +a.affordable ||
        b.wins - a.wins ||
        b.hp - a.hp ||
        a.days - b.days,
    );
  }
  function purchaseText(x) {
    const when = x.affordable
      ? "Хватает сейчас"
      : "Не хватает · " +
        walletText(x.missing) +
        (Number.isFinite(x.days)
          ? " · накопление " + x.days + " дн."
          : " · задайте дневной доход");
    return [
      x.name,
      "Цена · " + walletText(x.cost),
      when,
      (x.stable ? "Выигрыш в обеих сериях" : "Нет устойчивого преимущества") +
        " · Δ побед " +
        (x.wins > 0 ? "+" : "") +
        x.wins +
        " из 16 · Δ стены " +
        (x.hp > 0 ? "+" : "") +
        x.hp +
        " п. п.",
    ];
  }
  function briefCards(r) {
    const { diagnosis: d } = r,
      stage = stageOf(r),
      cards = [];
    const add = (dest, level, title, text) =>
      cards.push({ dest, level, title, text });
    if (!stage || stage > 100)
      add(
        "Review",
        "Нужны данные",
        "Проверьте этап",
        "Для расчёта нужен этап от 1 до 100.",
      );
    const issue = d.problems[0],
      unread = r.offers.filter((o) => !o.confirmed && !o.hmChecked).length;
    if (issue || unread)
      add(
        "Cards",
        "Проверить вручную",
        "Уточните карты",
        issue || "Не подтверждено меню · " + unread,
      );
    const hit = lossWindows(r)
      .filter((x) => !x.gap)
      .sort((a, b) => b.drop - a.drop)[0];
    if (hit)
      add(
        "Episodes",
        hit.ids.length
          ? "Моб подтверждён, причина не установлена"
          : "Гипотеза по шкале HP",
        stamp(hit.at) + " · спад на " + hit.drop + " п. п.",
        hit.action,
      );
    else if (r.summary.gaps)
      add(
        "HealthEdit",
        "Пропуски данных",
        "Сверьте шкалу здоровья",
        "Кадры без замера · " + r.summary.gaps,
      );
    const best = r.rematchResult?.best;
    if (best) {
      const study = attemptStudy(r.read("coachHistory", []), stage, d.config.hm);
      const seen = study.swaps.find(
        (x) => x.from === best.from && x.to === best.to,
      );
      add(
        "Rematch",
        seen
          ? "Личные наблюдения · " + seen.wins + "/" + seen.count + " побед"
          : "Только симуляция",
        "Без затрат · " + spell(best.from) + " → " + spell(best.to),
        r.rematchResult.text.find((t) => t.startsWith("Победы в модели")) ||
          "Проверьте замену в бою.",
      );
    } else if (r.outcome === 2 && r.$("Rematch"))
      add(
        "Rematch",
        "Проверка состава",
        "Сравните доступные навыки",
        r.rematchResult?.text.at(-1) || "Выберите открытые навыки для замены.",
      );
    if (
      stage &&
      stage <= 100 &&
      r.offers.some((o) => o.key && o.confirmed && !o.key.startsWith("s"))
    )
      add(
        "Practice",
        "Тренировка",
        "Переиграйте выбор карты",
        "Меняйте решения до спада HP без расхода ресурсов.",
      );
    if (r.budgetResult) {
      const x = r.budgetResult[0];
      if (x?.stable)
        add(
          "BudgetDetail",
          "Две серии симуляций",
          "Затем · " + x.name,
          purchaseText(x).slice(1).join(" · "),
        );
      else
        add(
          "BudgetDetail",
          "Мало данных для покупки",
          "Пока сохраните ресурсы",
          x
            ? "Нет улучшения с выигрышем в обеих сериях."
            : "Нет следующего уровня с известной ценой.",
        );
    }
    if (!cards.length)
      add(
        "ProgressStudy",
        "Личная статистика",
        "Сохраните исход",
        "Сравните попытки на одном этапе и в одном режиме.",
      );
    return cards;
  }
  function quickPlan(r) {
    const root = document.createElement("section");
    root.id = "aiActionPlan";
    root.className = "sheet";
    r.$("NextThree").after(root);
    const q = (s) => root.querySelector(s),
      esc = r.esc;
    root.innerHTML =
      '<h2>План следующей попытки</h2><div data-steps></div><div class="tokens" data-tabs></div><details id="aiBudgetDetail"><summary>Цены и надёжность сравнения</summary><p>Модель · две серии по 8 пар боёв с автоматическим выбором карт. Выигрыш в серии означает больше побед или при равенстве не менее двух дополнительных процентных пунктов здоровья стены. Сравнения независимы. Изменения не суммируются. Цены экипировки и ХМ требуют сверки с игрой.</p><div data-prices></div></details><p role="status"></p><button data-budget>Оценить покупки</button>';
    const draw = () => {
      if (!root.isConnected) return;
      const cards = briefCards(r);
      r.briefText = cards.map(
        (x, i) => i + 1 + ". " + x.title + " · " + x.level + " · " + x.text,
      );
      q("[data-steps]").innerHTML = cards
        .map(
          (x, i) =>
            '<button data-goto="' +
            x.dest +
            '"><b>' +
            (i + 1) +
            ". " +
            esc(x.title) +
            "</b><small>" +
            esc(x.level) +
            "</small><span>" +
            esc(x.text) +
            "</span></button>",
        )
        .join("");
    };
    q("[data-tabs]").innerHTML = [
      ["WaveReport", "Волны"],
      ["Practice", "Тренировка"],
      ["Danger", "Зоны"],
      ["PanelcontrolAudit", "Контроль"],
      ["ProgressStudy", "История"],
      ["Auto", "Все расчёты"],
    ]
      .filter(([id]) => r.$(id))
      .map(([id, t]) => '<button data-goto="' + id + '">' + t + "</button>")
      .join("");
    root.onclick = (e) => {
      const id = e.target.closest("[data-goto]")?.dataset.goto;
      if (!id) return;
      const dest = r.$(id);
      if (!dest) return;
      for (let p = dest; p; p = p.parentElement)
        if (p.tagName === "DETAILS") p.open = true;
      dest.scrollIntoView({ block: "center" });
    };
    r.budgetResult = null;
    r.drawBrief = draw;
    draw();
    const btn = q("[data-budget]"),
      status = q("[role]");
    if (!stageOf(r) || stageOf(r) > 100) {
      btn.hidden = true;
      q("details").hidden = true;
      return;
    }
    const wallet = Planner.budget(r.read("wallet", {})),
      daily = Planner.budget(r.read("daily", {}));
    let run = 0;
    btn.onclick = async () => {
      if (btn.dataset.busy) {
        run++;
        delete btn.dataset.busy;
        status.textContent = "Оценка остановлена";
        btn.textContent = "Повторить расчёт";
        return;
      }
      const job = ++run;
      const active = () => root.isConnected && !r.signal.aborted && job === run;
      btn.dataset.busy = "1";
      btn.textContent = "Остановить расчёт";
      status.textContent = "Сравниваю расходы…";
      try {
        const result = await purchaseEvidence(
          coachBuild(r),
          wallet,
          daily,
          async () => {
            await new Promise((ok) => setTimeout(ok, 8));
            return active();
          },
        );
        if (!active() || !result) return;
        r.budgetResult = result;
        q("[data-prices]").innerHTML =
          lines(["Запас · " + walletText(wallet)]) +
          result
            .map((x) => "<article>" + lines(purchaseText(x)) + "</article>")
            .join("");
        status.textContent = "Сравнено покупок · " + result.length;
        draw();
      } catch {
        if (active()) status.textContent = "Уточните ресурсы и профиль.";
      } finally {
        if (active()) {
          delete btn.dataset.busy;
          btn.textContent = "Повторить расчёт";
        }
      }
    };
    btn.click();
  }
  Object.assign(api, { purchaseEvidence, briefCards });
  stages.push({ render: quickPlan });
  function startDetector(r) {
    if (
      !r.detect ||
      !globalThis.Worker ||
      document.documentElement.hasAttribute("data-offline")
    )
      return;
    let worker, pending;
    const close = () => {
      worker?.terminate();
      worker = null;
      pending?.(null);
      pending = null;
      r.signal.removeEventListener("abort", close);
    };
    try {
      worker = new Worker("analysisWorker.js");
      worker.onerror = (e) => {
        e.preventDefault();
        close();
      };
      worker.onmessageerror = close;
      worker.onmessage = (e) => {
        const done = pending;
        pending = null;
        done?.(e.data);
      };
      worker.postMessage({ init: r.net });
      r.signal.addEventListener("abort", close, { once: true });
      r.closeDetector = close;
      r.detectOffThread = (gray, height, crowd) =>
        worker
          ? new Promise((resolve) => {
              const timer = setTimeout(close, 30000);
              pending = (x) => {
                clearTimeout(timer);
                resolve(x);
              };
              try {
                worker.postMessage({ gray, height, crowd });
              } catch {
                close();
              }
            })
          : null;
    } catch {
      close();
    }
  }
  // Only use neighbouring measurements inside a continuous trajectory.
  function movement(t, height) {
    const path = t.path,
      steps = [];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        dt = b.at - a.at;
      if (!(dt > 0 && dt <= 0.8) || !height) continue;
      const speed = (100 * (b.y - a.y)) / height / dt;
      steps.push({
        dt,
        speed,
        at: b.at,
        still: Math.hypot(b.x - a.x, b.y - a.y) <= 2,
      });
    }
    const ahead = steps
      .map((s) => s.speed)
      .filter((v) => v > 1)
      .sort((a, b) => a - b);
    const baseline =
      ahead.length >= 3 ? ahead[Math.floor(0.75 * (ahead.length - 1))] : null;
    const stats = {
      seconds: 0,
      back: 0,
      stopped: 0,
      slow: 0,
      speed: null,
      turn: null,
    };
    for (const s of steps) {
      stats.seconds += s.dt;
      if (s.still) stats.stopped += s.dt;
      else if (s.speed * s.dt <= -1.6) {
        stats.back++;
        stats.turn ??= s.at;
      } else if (baseline && s.speed > 0 && s.speed < 0.55 * baseline)
        stats.slow += s.dt;
    }
    if (steps.length)
      stats.speed = steps.reduce((n, s) => n + s.dt * s.speed, 0) / stats.seconds;
    return stats;
  }
  api.movement = movement;
  stages.push({
    render(r) {
      if (!r.detect) return;
      const box = document.createElement("details");
      box.id = "aiMotion";
      const list = r.tracks
        .map((t) => ({ t, x: movement(t, r.height) }))
        .filter(({ x }) => x.seconds);
      const tests = [
        [2, 4, 4],
        [3, 10, 12],
        [10, 6, 9],
        [12, 28, 42],
      ];
      box.innerHTML =
        "<summary>Скорость и движение · " +
        list.length +
        "</summary><p>Обработка · " +
        (r.workerUsed ? "Web Worker" : "вкладка браузера") +
        ". Скорость по вертикали в процентах высоты кадра за секунду. Минус означает движение от стены. Паузы и развороты требуют сверки с видео.</p><details><summary>Проверка детектора по видам</summary><p>Вид определён верно среди размеченных целей на 17 кадрах вне обучения. Неразмеченные рамки в знаменатель не входят. Остальные виды требуют личных примеров.</p>" +
        tests
          .map(
            ([id, n, total]) =>
              "<p>" +
              Sim.monsters[id - 1][0] +
              " · " +
              n +
              " из " +
              total +
              "</p>",
          )
          .join("") +
        '<a href="https://github.com/konovar68/doodle-lab-site/tree/main/training">Протокол и ограничения ↗</a></details><div data-traces></div>';
      if (!list.length)
        box.append("Нет непрерывных замеров. Попробуйте короткий фрагмент.");
      const target = box.querySelector("[data-traces]");
      let start = 0;
      function more() {
        target.querySelector("[data-more]")?.remove();
        for (const { t, x } of list.slice(start, start + 12)) {
          const line = document.createElement("article");
          line.innerHTML =
            '<button data-seek="' +
            Math.max(r.start, (x.turn ?? t.at) - 0.5) +
            '">' +
            stamp(x.turn ?? t.at) +
            " · " +
            Sim.monsters[t.foe - 1][0] +
            (t.verified ? " ✓" : " ?") +
            "</button><p>" +
            x.speed.toFixed(1) +
            " %/с · пауза " +
            x.stopped.toFixed(1) +
            " с · медленнее обычного " +
            x.slow.toFixed(1) +
            " с · отходов " +
            x.back +
            "</p>";
          target.append(line);
        }
        start += 12;
        if (start < list.length) {
          const b = document.createElement("button");
          b.dataset.more = "";
          b.textContent = "Ещё траектории";
          b.onclick = more;
          target.append(b);
        }
      }
      more();
      r.$("Review").append(box);
    },
  });
  function segmentInputs(r, row, checked) {
    const inside = (t) => t >= row.from && t < row.to;
    const hp = r.summary.clean.filter(([t]) => inside(t));
    const wave = row.wave;
    const arrivals = [];
    for (const track of r.tracks || []) {
      if (checked && !track.verified) continue;
      const path = track.path.filter((p) => inside(p.at));
      if (!path.length) continue;
      const p = path[0];
      const slope = movement({ path }, r.height).speed;
      arrivals.push({
        tick: Math.round((p.at - row.from) * 10),
        x: p.x / 240,
        y: (p.y / r.height - 0.14) / 0.63,
        speed: slope > 0 ? slope / 630 : 0,
        boss: path.some((x) => x.rank === 3),
      });
    }
    arrivals.sort((a, b) => a.tick - b.tick);
    return {
      wave,
      arrivals,
      initial: hp[0]?.[1],
      final: hp.at(-1)?.[1],
      validHP:
        hp.length >= 2 &&
        !r.points.some(([t, v]) => inside(t) && v === null) &&
        hp.every(([t], i) => !i || t - hp[i - 1][0] <= 1.5),
    };
  }
  function waveTrial(c, data, path, measured, seed) {
    const build = Sim.config({
      ...c,
      spatial: true,
      physics: { ...c.physics, moving: true, lead: true },
      waves: Math.max(c.waves, data.wave),
      seed,
    });
    const options = {
      fixed: true,
      path,
      startWave: data.wave,
      endWave: data.wave,
      wallPercent: data.initial,
    };
    if (measured) options.arrivals = { [data.wave]: data.arrivals };
    const result = Sim.run(build, options);
    return {
      hp: (100 * result.wall) / result.maxWall,
      seconds: result.tick / 10,
      misses: result.events.misses,
      escaped: result.escaped,
    };
  }
  async function waveFit(r, c, checked, check) {
    const rows = waveRows(r).filter(
      (row) => Number.isInteger(row.wave) && row.wave >= 1 && row.wave <= 20,
    );
    const result = [];
    for (const row of rows) {
      const data = segmentInputs(r, row, checked);
      const path = confirmed(
        c,
        r.offers.filter((o) => (o.pickedAt ?? o.at) <= row.from),
      ).path;
      const info = { at: row.from, wave: row.wave, count: data.arrivals.length };
      if (
        !data.validHP ||
        !data.initial ||
        !data.arrivals.length ||
        data.arrivals.length > 40 ||
        data.arrivals.at(-1).tick > 1200
      ) {
        result.push({
          ...info,
          error:
            !data.validHP || !data.initial
              ? "Проверьте замеры HP"
              : "Нужно 1–40 следов с первым наблюдением до 120 с.",
        });
        continue;
      }
      let initial = 0,
        fit = 0,
        misses = 0;
      for (let i = 0; i < 8; i++) {
        if (!(await check("Волна " + row.wave + " · " + (i + 1) + " / 8")))
          return;
        const seed = 1 + ((c.seed - 1 + i) % 99999999);
        initial += waveTrial(c, data, path, false, seed).hp;
        const measured = waveTrial(c, data, path, true, seed);
        fit += measured.hp;
        misses += measured.misses;
      }
      result.push({
        ...info,
        hp: data.final,
        base: Math.round(initial / 8),
        fit: Math.round(fit / 8),
        misses: Math.round(misses / 8),
      });
    }
    return result;
  }
  Object.assign(api, { segmentInputs, waveTrial });
  stages.push({
    render(r) {
      r.measuredWave = null;
      analysisPanel(
        r,
        "measuredWave",
        "Калибровка волн по видео",
        "Для волн 1–20 сравниваем остаток стены с обычной моделью и с появлением целей по первым наблюдениям. Учитываем начальное здоровье, скорость, положение и карты до начала участка. Сопротивления задаёт выбранный сценарий. 8 пар стартов.",
        "Сопоставить волны",
        (c, check, panel) =>
          waveFit(r, c, panel.querySelector("input").checked, check),
        (rows) =>
          (rows.length
            ? rows
                .map(
                  (x) =>
                    '<article><button data-seek="' +
                    x.at +
                    '">Волна ' +
                    x.wave +
                    " · следов " +
                    x.count +
                    "</button><p>" +
                    (x.error ||
                      "Стена на видео " +
                        x.hp +
                        "% · обычная модель " +
                        x.base +
                        "% · по следам " +
                        x.fit +
                        "%. Ошибка модели по следам " +
                        Math.abs(x.fit - x.hp) +
                        " п. п. Среднее число промахов " +
                        x.misses +
                        ".") +
                    "</p></article>",
                )
                .join("")
            : "Укажите номер волны в плеере.") +
          "<p>Потерянные следы, паузы и обрезанные волны искажают результат. Замеры сопоставляются с концом модельной волны. Профиль не меняется.</p>",
        '<label><input type="checkbox" checked> Только подтверждённые траектории</label>',
      );
    },
  });
  api.seek = seek;
  api.nextThree = nextThree;
  return api;
})();

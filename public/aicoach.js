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
      `<div class="labgrid coach"><section class="sheet"><h2>Запись боя</h2><input id="aiFile" type="file" accept="video/*"><video controls playsinline muted id="aiPlayer"></video><div class="fields"><label>Начало, с<input type="number" id="aiStart" min="0" value="0"></label><label>Длительность, с<input id="aiLen" type="number" min="1" max="600" value="90"></label></div><div id="aiOptions"></div><div class="tokens"><button class="btn" id="aiGo" disabled>Разобрать бой</button><button class="btn" id="aiStop" disabled>Остановить</button><a href="#film">Ручной разбор</a></div><progress id="aiProgress" value="0" max="1"></progress><p role="status" id="aiState">Лучше всего подходит полная запись экрана без обрезки.</p><div id="aiEditor"></div></section><div id="aiResult"><section class="sheet"><h2>Здоровье стены</h2>Найду зелёную шкалу и отмечу моменты потерь. Для фрагмента с обрезанной шкалой выберите ручной разбор.</section></div></div>`;
    const $ = (id) => root.querySelector("#ai" + id),
      v = $("Player"),
      prior = $("Result").innerHTML;
    let url, job;
    const stop = () => {
      job?.abort();
      job = null;
      $("Go").disabled = !v.videoWidth;
      $("Stop").disabled = true;
      v.controls = true;
    };
    onStop(() => {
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
        run.render();
        info("Разбор готов.");
        v.currentTime = start;
      } catch (e) {
        if (!signal.aborted) {
          console.error(e);
          info(
            "Не удалось прочитать фрагмент. Попробуйте более короткую запись.",
          );
        }
      } finally {
        if (!signal.aborted) stop();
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
  // MORE
  return api;
})();

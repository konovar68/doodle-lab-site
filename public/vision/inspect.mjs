// Optional web-only close inspection. Never read or send the source video outside this page.
let session, engine, ort;
async function load(forceCPU = false) {
  ort ??= await import("./ort.webgpu.bundle.min.mjs");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = {
    wasm: new URL("ort-wasm-simd-threaded.jsep.wasm", import.meta.url).href,
  };
  const model = new URL("coach.onnx", import.meta.url).href;
  if (!forceCPU && navigator.gpu)
    try {
      session = await ort.InferenceSession.create(model, {
        executionProviders: ["webgpu"],
      });
      engine = "WebGPU";
      return;
    } catch {}
  session = await ort.InferenceSession.create(model, {
    executionProviders: ["wasm"],
  });
  engine = "WebAssembly";
}
export async function inspect(canvas) {
  const g = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  const { data } = g.getImageData(0, 0, w, h);
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < gray.length; i++)
    gray[i] = Math.round(
      data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114,
    );
  const points = [],
    patches = new Float32Array(512 * 144),
    hits = [];
  const run = async () => {
    if (!points.length) return;
    const input = {
      patch: new ort.Tensor("float32", patches.slice(0, points.length * 144), [
        points.length,
        144,
      ]),
    };
    let out;
    try {
      out = await session.run(input);
    } catch (err) {
      if (engine !== "WebGPU") throw err;
      await load(true);
      out = await session.run(input);
    }
    const values = out.scores.data;
    points.forEach(([x, y, d], i) => {
      for (let j = 1; j < CoachModel.ids.length; j++)
        if (
          (CoachModel.ids[j] === 3) === d >= 32 &&
          values[CoachModel.ids.length * i + j] >= 0.98
        )
          hits.push({
            x,
            y,
            d,
            id: CoachModel.ids[j],
            score: values[CoachModel.ids.length * i + j],
          });
    });
    input.patch.dispose();
    out.scores.dispose();
    points.length = 0;
  };
  if (!session) await load();
  for (const d of [20, 24, 28, 32, 36, 40])
    for (
      let y = Math.max(22, Math.ceil(h * 0.14));
      y < h * 0.77 && y < h - 21;
      y += 3
    ) {
      for (let x = 21; x < w - 21; x += 3) {
        const offset = points.length * 144;
        let sum = 0,
          sq = 0,
          k = offset;
        for (let j = 0; j < 12; j++)
          for (let i = 0; i < 12; i++) {
            const a =
              Math.floor(y + ((j - 5.5) * d) / 12 - 0.5) * w +
              Math.floor(x + ((i - 5.5) * d) / 12 - 0.5);
            const v =
              (gray[a] + gray[a + 1] + gray[a + w] + gray[a + w + 1]) * 0.25;
            sum += v;
            sq += v * v;
            patches[k++] = v;
          }
        const m = sum / 144;
        if (m < 135 || sq / 144 - m * m < 165) continue;
        for (let i = offset; i < k; i++) patches[i] = (patches[i] - m) / 48;
        points.push([x, y, d]);
        if (points.length === 512) await run();
      }
    }
  await run();
  const found = [];
  for (const hit of hits.sort((a, b) => b.score - a.score)) {
    if (found.some((p) => Math.hypot(p.x - hit.x, p.y - hit.y) < hit.d * 0.6))
      continue;
    // A single bright effect can look like a monster. Require nearby support.
    if (
      !hits.some(
        (p) =>
          p.id === hit.id &&
          (p.x !== hit.x || p.y !== hit.y) &&
          Math.hypot(p.x - hit.x, p.y - hit.y) <= 5,
      )
    )
      continue;
    found.push(hit);
    if (found.length === 15) break;
  }
  return { found, engine };
}
function attach() {
  const v = document.getElementById("aiPlayer");
  if (!v || document.getElementById("aiZoom")) return;
  const wrap = document.createElement("details");
  wrap.id = "aiZoom";
  wrap.innerHTML =
    '<summary>Поиск мобов на текущем кадре · ONNX</summary><p>Проверка шести размеров на устройстве. WebGPU или WebAssembly. Загрузка при первом запуске около 22 МБ. Четыре класса, возможны ошибки.</p><button>Проверить кадр</button><p role="status"></p><canvas hidden style="max-width:100%;height:auto"></canvas>';
  const en = document.documentElement.lang === "en";
  if (en) {
    wrap.querySelector("summary").textContent =
      "Scan this frame for enemies · ONNX";
    wrap.querySelector("p").textContent =
      "Six sizes, on-device, via WebGPU or WebAssembly. About 22 MB on first use. Four classes only. Results may be incorrect.";
    wrap.querySelector("button").textContent = "Scan frame";
  }
  document.getElementById("aiOptions").append(wrap);
  const btn = wrap.querySelector("button"),
    canvas = wrap.querySelector("canvas"),
    status = wrap.querySelector("[role]");
  let revision = 0;
  v.addEventListener("loadstart", () => {
    revision++;
    canvas.hidden = true;
    status.textContent = "";
  });
  btn.onclick = async () => {
    if (v.readyState < 2) {
      status.textContent = en
        ? "Wait for the frame to load."
        : "Дождитесь загрузки кадра.";
      return;
    }
    const current = revision;
    btn.disabled = true;
    v.pause();
    const at = v.currentTime;
    canvas.width = 240;
    canvas.height = Math.min(
      700,
      Math.round((v.videoHeight * 240) / v.videoWidth),
    );
    const g = canvas.getContext("2d", { willReadFrequently: true });
    g.drawImage(v, 0, 0, 240, canvas.height);
    status.textContent = en ? "Scanning…" : "Проверяю кадр…";
    canvas.hidden = false;
    try {
      const { found, engine } = await inspect(canvas);
      if (!wrap.isConnected || current !== revision) return;
      const names = found.map(({ x, y, d, id }, i) => {
        g.lineWidth = 1.5;
        g.strokeStyle = g.fillStyle = "#5122d0";
        g.strokeRect(x - d / 2, y - d / 2, d, d);
        g.fillRect(x - d / 2, y - d / 2, 14, 12);
        g.fillStyle = "white";
        g.fillText(i + 1, x - d / 2 + 1, y - d / 2 + 9);
        return i + 1 + " · " + Sim.monsters[id - 1][0];
      });
      status.textContent =
        engine +
        " · " +
        AICoach.stamp(at) +
        " · " +
        (names.join(", ") || (en ? "No matches" : "Совпадений нет"));
    } catch {
      session = null;
      if (current === revision)
        status.textContent = en
          ? "Model unavailable. Main video analysis still works."
          : "Модель недоступна. Основной анализ видео продолжает работать.";
    } finally {
      btn.disabled = false;
    }
  };
}
window.addEventListener("hashchange", attach);
document.addEventListener("DOMContentLoaded", attach);
attach();

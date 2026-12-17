// The Pages workflow replaces the revision on every deployment.
const id = "doodle-lab-200.0-REVISION";
const files = [
  "./",
  "index.html",
  "vision/inspect.mjs",
  "style.css",
  "catalog.js",
  "charts.js",
  "art.js",
  "upgrades.js",
  "gemdata.js",
  "simulation.js",
  "qrcode.js",
  "creatures.js",
  "planner.js",
  "reader.js",
  "lab.js",
  "english.js",
  "journey.js",
  "ultimate.js",
  "expedition.js",
  "aimodel.js",
  "aicoach.js",
  "analysisWorker.js",
  "league.js",
  "toolkit.js",
  "ruen.js",
  "locale.js",
  "field.js",
  "app.js",
  "manifest.webmanifest",
  "assets/logo.svg",
  "assets/coach-demo.webm",
  "assets/mage.svg",
  "assets/manrope.ttf",
  "assets/app192.png",
  "assets/app512.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(id);
      await cache.addAll(
        files.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("doodle-lab-") && name !== id)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
const optional = [
  "vision/ort.webgpu.bundle.min.mjs",
  "vision/ort-wasm-simd-threaded.jsep.wasm",
  "vision/coach.onnx",
  "ocr/tesseract.min.js",
  "ocr/worker.min.js",
  "ocr/tesseract-core-lstm.wasm.js",
  "ocr/eng.traineddata",
  "ocr/rus.traineddata",
];
self.addEventListener("message", (event) => {
  const part = event.data?.part;
  const port = event.ports[0];
  if (!port || !["check", "ocr", "vision"].includes(part)) return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(id);
        const has = async (path) =>
          !!(await cache.match(new URL(path, self.registration.scope)));
        const requested = optional.filter((path) =>
          path.startsWith(part + "/"),
        );
        for (const [i, path] of requested.entries()) {
          if (!(await has(path)))
            await cache.add(new URL(path, self.registration.scope));
          port.postMessage({ done: i + 1, total: requested.length });
        }
        const ready = async (paths) =>
          (await Promise.all(paths.map(has))).every(Boolean);
        port.postMessage({
          base: await ready(files),
          vision: await ready(
            optional.filter((path) => path.startsWith("vision/")),
          ),
          ocr: await ready(optional.filter((path) => path.startsWith("ocr/"))),
        });
      } catch {
        port.postMessage({ error: true });
      }
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  const path = req.url.slice(self.registration.scope.length).split("#")[0];
  // Keep the optional OCR and ONNX runtimes available after first use.
  if (optional.includes(path)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(id);
        const cached = await cache.match(req);
        if (cached) return cached;
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone()).catch(() => {});
        return response;
      })(),
    );
    return;
  }
  if (!files.includes(path || "./")) return;
  event.respondWith(
    (async () => (await (await caches.open(id)).match(req)) || fetch(req))(),
  );
});

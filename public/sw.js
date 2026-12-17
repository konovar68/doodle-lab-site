// The Pages workflow replaces the revision on every deployment.
const id = "doodle-lab-190.0-REVISION";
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
  "ruen.js","locale.js","field.js","app.js",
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
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  const path = req.url.slice(self.registration.scope.length).split("#")[0];
  // Keep the optional OCR and ONNX runtimes available after first use.
  if (["vision/ort.webgpu.bundle.min.mjs", "vision/ort-wasm-simd-threaded.jsep.wasm",
       "vision/coach.onnx", "ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/tesseract-core-lstm.wasm.js",
       "ocr/eng.traineddata", "ocr/rus.traineddata"].includes(path)) {
    event.respondWith((async () => {
      const cache = await caches.open(id);
      const cached = await cache.match(req);
      if (cached) return cached;
      const response = await fetch(req);
      if (response.ok) await cache.put(req, response.clone()).catch(() => {});
      return response;
    })());
    return;
  }
  if (!files.includes(path || "./")) return;
  event.respondWith(
    (async () => (await (await caches.open(id)).match(req)) || fetch(req))(),
  );
});

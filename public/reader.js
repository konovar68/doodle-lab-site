// Android supplies its own offline picker. Pages uses same-origin assets only.
const Reader = (() => {
  const picker = () =>
    document.documentElement.hasAttribute("data-offline")
      ? "<small>Вставьте текст со скриншота. Автораспознавание доступно на сайте и в полном APK.</small>"
      : `<label class="file">Выбрать скриншот<input type="file" accept="image/png,image/jpeg,image/webp" id="scanFile"></label><small id="ocrStatus" role="status">Фото обрабатывается на устройстве. При первом запуске загрузятся языковые модели и движок, около 12 МБ.</small>`;
  async function recognize(file, status) {
    if (file.size > 15 * 1024 * 1024)
      throw Error("Размер файла превышает 15 МБ");
    const image = await createImageBitmap(file);
    const canvas = document.createElement("canvas"),
      ratio = Math.min(2, 2400 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const url = (f) => new URL("ocr/" + f, document.baseURI).href;
    if (!window.Tesseract)
      await new Promise((ok, fail) => {
        const js = document.createElement("script");
        js.onload = ok;
        js.onerror = fail;
        js.src = url("tesseract.min.js");
        document.head.append(js);
      });
    const worker = await Tesseract.createWorker(["rus", "eng"], 1, {
      workerPath: url("worker.min.js"),
      workerBlobURL: false,
      corePath: url("tesseract-core-lstm.wasm.js"),
      langPath: url(""),
      gzip: false,
      logger: (m) => {
        if (m.status === "recognizing text")
          status.textContent =
            "Распознавание · " + Math.round(m.progress * 100) + "%";
      },
    });
    try {
      return (await worker.recognize(canvas)).data.text.slice(0, 6000);
    } finally {
      await worker.terminate();
    }
  }
  document.addEventListener("change", async (e) => {
    const input = e.target;
    if (input.id !== "scanFile" || !input.files.length) return;
    const box = document.querySelector("#scan"),
      status = document.querySelector("#ocrStatus");
    const old = box.value;
    input.disabled = true;
    status.textContent = "Подготовка распознавания…";
    try {
      const value = await recognize(input.files[0], status);
      if (!box.isConnected) return;
      if (
        old !== box.value ||
        (old.trim() && !confirm("Заменить введённый текст?"))
      ) {
        status.textContent = "Текст оставлен без изменений.";
        return;
      }
      box.value = value;
      box.dispatchEvent(new Event("input"));
      status.textContent = value.trim()
        ? "Сверьте текст и нажмите «Проверить»."
        : "Текст не найден. Попробуйте обрезать снимок.";
    } catch {
      status.textContent =
        "Не удалось распознать изображение. Проверьте подключение и размер файла до 15 МБ или вставьте текст.";
    } finally {
      input.disabled = false;
      input.value = "";
    }
  });
  return { picker };
})();

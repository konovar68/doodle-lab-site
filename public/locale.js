// Static translations stay local, including when the guide runs inside Android.
const Locale = (() => {
  const terms = { ...englishText };
  for (const t of Sim.trees) {
    terms[t.ru] = t.en;
    for (const n of t.nodes) if (n.en) terms[n.ru] = n.en;
  }
  for (const [ru, en] of Sim.monsters) terms[ru] = en;
  Object.assign(terms, {
    "Плотные волны · поиск в шести размерах, медленнее":"Crowds · six sizes, slower",
    "Проверка мобов":"Enemy review",
    "Устойчивых совпадений нет. Если видите противника, укажите его вручную в разборе потерь.":"No stable matches. If you see an enemy, select it manually in the damage review.",
    "Проверьте один и тот же силуэт в трёх кадрах. Только подтверждённый тип попадёт в список угроз. Правки действуют в этом разборе.":"Compare the same silhouette across three frames. Only confirmed types count as threats. Edits apply to this analysis.",
    "Кто на кадрах?":"Which enemy is this?",
    "Предыдущий след":"Previous track",
    "Следующий след":"Next track",
    "Ложное совпадение":"False match",
    "Загружаю кадры…":"Loading frames…",
    "Нажмите на кадр, чтобы открыть его в плеере.":"Tap a frame to open it in the player.",
    "Кадр недоступен. Откройте время в плеере.":"Frame unavailable. Open the timestamp in the player.",
    "требует проверки":"needs review",
    "Подтверждено":"Confirmed",
    "Исключено":"Excluded",
    "На поле":"On field",
    "У стены":"At the wall",
    "Применить":"Apply",
    "Отменить правку":"Undo edit",
    "До проверки":"Before review",
    "кадров":"frames",
    "ПЕРСОНАЛЬНЫЙ ПЛАН":"PERSONAL PLAN",
    "СОВЕТ ТРЕНЕРА":"COACH TIP",
    "Что выбрать из трёх карт?":"Which of the three cards should I pick?",
    "Копия аккаунта":"Account snapshot",
    "Прогноз по профилю":"Build forecast",
    "Копия":"Snapshot",
    "Сохранить копию":"Save snapshot",
    "Удалить копию":"Delete snapshot",
    "Добавить скриншот":"Add screenshot",
    "Проверить шансы":"Estimate odds",
    "Подбор под этап и ХМ":"Stage and Hard Mode builds",
    "Этап и ХМ":"Stage & HM",
    "Расходы":"Spending",
    "База побед · подбор по этапу":"Victory archive by stage",
    "Победы в модели":"Simulated victories",
    "Конструктор учеников":"Apprentice builder",
    "Экономная прокачка":"Budget upgrades",
    "Сравнить расходы":"Compare costs",
    "Сравнить пару и порядок прокачки":"Compare team and upgrade order",
    "Сохраните исход боя для личной статистики.":"Save a battle result to see your own stats.",
    "Карта скоплений и ранги":"Heatmap and ranks",
    "Выбор и пропущенные карты":"Picked and skipped cards",
    "Альтернативное прохождение и антирейтинг":"Alternative routes and the cost of each card",
    "Куда пропал урон?":"Where did the damage go?",
    "Обновить из GitHub":"Refresh from GitHub",
    "Очистить локальную базу":"Clear local archive",
    "Слоты":"Slots",
    "Потери урона":"Lost damage",
    "По времени":"Timeline",
    "Развилки":"Alternatives",
    "Карта поля":"Heatmap",
    "Резерв":"Reserve",
    "Подобрать сборку":"Find a build",
    ХМ: "HM",
    RU: "RU",
    и: "and",
    В: "In",
    в: "in",
    с: "s",
    п: "p",
    м: "m",
    к: "to",
    на: "on",
    от: "from",
    до: "to",
    До: "To",
    по: "by",
    за: "for",
    из: "of",
    За: "For",
    Да: "Yes",
    Нет: "No",
    "Нет данных": "No data",
    или: "or",
    Все: "All",
    Для: "For",
    без: "without",
    для: "for",
    не: "not",
    ур: "lv",
    уровень: "level",
    Ур: "Lv",
    Герой: "Hero",
    Героя: "Hero",
    Главная: "Home",
    Профиль: "Profile",
    Бой: "Battle",
    Билд: "Build",
    Карты: "Cards",
    Этапы: "Stages",
    Этап: "Stage",
    этап: "stage",
    Обычный: "Normal",
    Навыки: "Skills",
    Калькулятор: "Costs",
    Самоцветы: "Gems",
    Противники: "Enemies",
    Скачать: "Download",
    "Скачать Doodle Lab": "Download Doodle Lab",
    "Тёмная тема": "Dark mode",
    Стена: "Wall",
    Стратегия: "Strategy",
    Разбор: "Analysis",
    Волны: "Waves",
    Монеты: "Coins",
    Осколки: "Shards",
    Ученики: "Apprentices",
    Ученик: "Apprentice",
    "Рунные камни": "Runestones",
    Уровень: "Level",
    Урон: "Damage",
    Атака: "Attack",
    Скорость: "Speed",
    Здоровье: "Health",
    Убийства: "Kills",
    Обычные: "Normal",
    Редкий: "Rare",
    Улучшенный: "Fine",
    Эпический: "Epic",
    Легендарный: "Legendary",
    Несравненный: "Nonpareil",
    Мифический: "Mythic",
    "Нет карты": "No card",
    "Залп сосулек": "Icicle Volley",
    Карта: "Card",
    Путь: "Path",
    Взять: "Pick",
    "Начать бой": "Start battle",
    Старт: "Start",
    Пауза: "Pause",
    Сначала: "Restart",
    Волна: "Wave",
    Победа: "Victory",
    Поражение: "Defeat",
    убито: "kills",
    уб: "kills",
    урона: "damage",
    побед: "wins",
    стена: "wall",
    Броня: "Armor",
    Игрок: "Player",
    Источник: "Source",
    Источники: "Sources",
    История: "History",
    Помощник: "Advisor",
    Импорт: "Import",
    Вещи: "Gear",
    Инвентарь: "Inventory",
    Бестиарий: "Bestiary",
    Прокачка: "Upgrades",
    "Профили магов": "Wizard profiles",
    Применить: "Apply",
    Сохранить: "Save",
    Выбрать: "Select",
    Сбросить: "Reset",
    Удалить: "Delete",
    Остановить: "Stop",
    Сравнить: "Compare",
    Проверить: "Check",
    Загрузить: "Load",
    Восстановить: "Restore",
    Отключить: "Disable",
    "Отключить новые правила": "Disable experimental rules",
    Включить: "Enable",
    "Уже есть": "Owned",
    Цель: "Target",
    Файлы: "Files",
    Бюджет: "Budget",
    Книги: "Books",
    Крит: "Crit",
    "Какую карту взять": "Which card to pick",
    Взято: "Selected",
    "Шаг назад": "Undo",
    Найдено: "Found",
    "Распознать названия": "Find card names",
    Добавить: "Add",
    "Мой профиль": "My profile",
    "Поиск по справочнику": "Search the guide",
    Сверка: "Calibration",
    "К бою": "Battle",
    "Атлас навыков": "Skill atlas",
    "Навыки ХМ": "Hard Mode skills",
    "Выбор карты": "Card coach",
    "Механика и видео": "Mechanics and video",
    "Самоцветы на вещах": "Gear sockets",
    "Энциклопедия этапов": "Stage guide",
    "Выбрать скриншот": "Choose screenshot",
    Параметры: "Settings",
    Настройки: "Settings",
    "Архив и профили авторов": "Archive and authors",
    "Что даёт каждый камень": "Gem impact",
    Обновить: "Refresh",
    Симулятор: "Simulator",
    "Учебная модель": "Experimental model",
    "Подбор билда": "Build finder",
    Сценарий: "Scenario",
    "Урон навыков": "Skill damage",
    "Школа учеников": "Apprentice school",
    таблица: "table",
    Лёд: "Ice",
    Ветер: "Wind",
    Огонь: "Fire",
    Электричество: "Lightning",
    "Физический урон": "Physical damage",
    Магия: "Magic",
    "Мой путь": "My path",
    Серия: "Series",
    "Мои наблюдения": "My notes",
    Режим: "Mode",
    "Выберите карту": "Choose a card",
    Время: "Time",
    "Вклад камней": "Gem impact",
    Архив: "Archive",
    Обсудить: "Discuss",
    "По умолчанию": "Default",
    Итог: "Result",
    Итого: "Total",
    "Весь бой": "Entire battle",
    Разделы: "Sections",
    Таблица: "Table",
    "Требует проверки": "Needs verification",
    "Версия игры": "Game version",
    Шаг: "Step",
    стоимость: "cost",
    Доступно: "Available",
    Сохранено: "Saved",
  });
  Object.assign(terms, {
    АТЛАС: "ATLAS",
    "ВЕТКИ НАВЫКОВ": "SKILL TREES",
    НАВЫК: "SKILL",
    ВИДЕО: "VIDEO",
    СНИМОК: "SCREENSHOT",
    УР: "LV",
    СООБЩЕСТВО: "COMMUNITY",
    "Изменения в справочнике": "Guide revisions",
    Название: "Name",
    "Описание эффекта": "Effect",
    "Источники и статус": "Sources and status",
    "Условия выбора": "Requirements",
    "По материалам": "Sources from",
    "годов. Версия игры неизвестна. Источники и описания на":
      "· Game version unknown. Sources and descriptions at",
    "Прокачка навыка": "Skill upgrades",
    "Калькулятор прокачки": "Upgrade calculator",
    "Все расчёты прокачки": "All upgrade costs",
    "Библиотека билдов": "Build library",
    "Билды из источников": "Documented builds",
    Предмет: "Item",
    "Прохождения и проверка данных": "Runs and fact checks",
    "Сверка серий боёв": "Battle calibration",
    "Стратегия на этап": "Stage strategy",
    автовыбор: "auto-pick",
    редкостей: "rarities",
    Редкость: "Rarity",
    навыков: "skills",
    улучшений: "upgrades",
    "Защищённая копия и перенос": "Encrypted backup and transfer",
    "и новее. Для большинства современных телефонов подходит":
      "or newer. Most recent phones use",
    "Залп даёт ещё один снаряд. Берите его до Ледоруба. Уже взятый Залп сохраняется":
      "Volley adds one projectile. Pick it before Ice Pick to keep both",
    "Залп можно взять до Ледоруба. После выбора Ледоруба Залп больше не предлагается. Пробивающая сосулька и Серия сосулек совместимы с Залпом":
      "Pick Icicle Volley before Ice Pick. Ice Pick blocks future picks of Volley. Piercing Icicle and Serial Icicles are both compatible with Volley",
    "В исходной схеме был указан конфликт с Пробивающей сосулькой и Серией. По уточнению игрока в справочнике исправлен порядок выбора с Ледорубом. Версия игры неизвестна":
      "The original diagram showed conflicts with Piercing Icicle and Serial Icicles. A player clarified the pick order with Ice Pick. Game version unknown",
    "Соблюдайте порядок в списке. Уже выбранный Залп сохраняется после Ледоруба":
      "Follow the listed order. An existing Volley remains active after Ice Pick",
    "Урон осколков": "Shard damage",
    Ледоруба: "Ice Pick",
    Ледорубом: "Ice Pick",
    "Ещё один снаряд": "One extra projectile",
    "Три малые сосульки": "Three small icicles",
  });
  Object.assign(terms, {
    "Карта прохождения": "Progress map",
    "Карта этапов": "Stage map",
    "Проверка данных": "Evidence review",
    "Разбор видео": "Video analysis",
    "Снимок мага": "Wizard snapshot",
    "Шанс победы": "Win estimate",
    "Окупаемость улучшений": "Upgrade value",
    "Карта синергий": "Synergy map",
    Окупаемость: "Upgrade value",
    "События и коды": "Events and codes",
    "Выгодный обмен": "Event shop optimizer",
    Промокоды: "Gift codes",
    "Распознать текст кадра": "Read text from frame",
    "Выбрать кадр": "Select frame",
    "Потери стены": "Wall HP losses",
    "Номер волны": "Wave number",
    "Отметить начало на видео": "Mark wave start",
    "Сбросить метки": "Clear markers",
    "Найти потери": "Find HP drops",
    "Скачать разбор": "Download report",
    "Задать профиль": "Set profile",
    "Как сократить потери": "How to reduce losses",
    "Проверить замены": "Compare alternatives",
    "Задайте своего мага перед загрузкой":
      "Set up your wizard before loading the video",
    "Запись боя": "Battle recording",
    "Что видно при потере HP": "What happened as HP dropped",
    Неясно: "Unclear",
    "Прорыв группы": "Mob breakthrough",
    "Атака босса": "Boss attack",
    "Дальний удар": "Ranged hit",
    Промахи: "Misses",
    "Противник на записи": "Enemy in the recording",
    "Последовательность волн": "Wave sequence",
    "Рассчитать план": "Calculate plan",
    "Сравнить с текущими волнами": "Compare with current waves",
    "Сравните текущий профиль": "Compare your current profile",
    "Проверка камней": "Gem check",
    "Взять в бой": "Use in battle",
    Энергия: "Energy",
    Монеты: "Coins",
    "Шаг замера": "Sample interval",
    Замеров: "Samples",
    Замена: "Replacement",
    Синергии: "Synergies",
    "Вклад камней": "Gem impact",
    "Выбор карты": "Card coach",
    Рейтинг: "Ranking",
    "Действует по": "Valid through",
    "Мой код": "My code",
    Упреждение: "Predictive aim",
    Синхронизация: "Sync",
    "Галерея прохождений": "Run gallery",
    "По голосам": "By votes",
    События: "Events",
    "Связанные карты": "Linked cards",
    "Иммунитеты в модели": "Simulated immunities",
    "Камни в модели": "Simulated gems",
  });
  Object.assign(terms, {
    "Конец боя на этом кадре": "End battle here",
    "До конца файла": "Use full recording",
    Конец: "End",
    "нет шкалы на кадрах": "frames without health bar",
    "Отброшено коротких скачков": "Ignored short drops",
    "Выделить текст разбора": "Select report text",
    "Шкала не найдена. Проверьте границы и цвет заливки":
      "Health bar not found. Check its position and fill color",
  });
  Object.assign(terms, {
    "Разобрать бой": "Analyze battle",
    "Ручной разбор": "Manual analysis",
    "Регистрация": "Sign up",
    "Выберите запись боя. Анализ выполняется на устройстве, видео остаётся у вас": "Choose a battle recording. Processing stays on this device",
    "Запись боя": "Battle recording",
    "Разбор потерь": "Damage review",
    "Итоги боя": "Battle summary",
    "Разбор готов": "Analysis complete",
    "Проверка замен": "Test alternatives",
    "Подтверждённый противник": "Confirmed enemy",
    "Сравнить варианты": "Compare builds",
    "Лента боя": "Battle timeline",
    "Лента": "Timeline",
    "Читать названия карт на устройстве": "Read card names on this device",
    "Искать мобов": "Detect enemies",
    "Разметить моба на кадре": "Label an enemy in this frame",
    "Сохранить отчёт": "Save report",
    "Мои отчёты": "My reports",
    "Показать рамки на ближайшем кадре": "Show boxes on nearest frame",
    "Исход боя": "Battle outcome",
    "Здоровье стены": "Wall health",
    "Выбор навыков": "Skill selection",
    "Получить текст": "Get report text",
    "Остановить": "Stop",
    "Как получить совет": "How to get advice",
    "Волны и таймер": "Waves and timer",
    "Карты": "Cards",
    "Наблюдения": "Observations",
    "Проверьте порядок": "Check selection order",
    "Что проверить": "Things to check",
    "Скачать отчёт": "Download report",
    "До десяти последних сохранённых разборов на этом устройстве. Видео и кадры не сохраняются": "Up to ten reports saved on this device. No video or frames are stored",
  });
  Object.assign(terms, {
    "Разобрать видео":"Analyze video", "Видео":"Video", "Выбрать видео":"Choose video",
    "Выбрать другое видео":"Choose another video", "Попробовать на примере":"Try a sample",
    "Взять из профиля":"Use profile stage", "Этап не распознан":"Stage not recognized",
    "С видео":"From video", "Из профиля":"From profile", "Введено вручную":"Entered manually",
    "Этап боя":"Battle stage", "Проверить и исправить HP":"Review and correct HP",
    "Сколько взять с конца записи":"How much of the ending should I analyze",
    "Всё видео":"Full video", "Задать свой интервал":"Custom interval",
    "Распознать этап и карты на устройстве":"Read stage and cards on this device",
    "Читаю этап и названия карт":"Reading stage and cards",
    "Видео обрабатывается на устройстве и остаётся у вас":"Your video stays on this device",
    "Проверить HP":"Check HP", "Исключить":"Exclude", "Вернуть замер":"Undo change"
  });
  Object.assign(terms, {
    "План на следующие бои":"Practice plan",
    "Задать вопрос тренеру":"Ask the coach",
    "Загрузить сборку со скриншотов":"Import build from screenshots",
    "Ключевые моменты":"Key moments",
    "Создать клип":"Create clip",
    "Подобрать сборку":"Find a build",
    "Итоги боя":"Battle summary",
    "Сравнить две записи":"Compare two recordings",
    "Сравнить карты":"Compare cards",
    "Что было бы при другом выборе":"What if I picked a different card",
    "Победные сборки":"Winning builds",
    "Спросить":"Ask",
    "Подбор":"Build search",
    "План":"Plan",
    "Разбор потерь":"Damage review"
  });
  Object.assign(terms, {"Тренер":"Coach","Следующий шаг":"Next step","Инструменты тренера":"Coach tools","Два повтора":"Compare replays","Экипировка":"Gear","Урон":"Damage","Прогноз":"Forecast","Враги":"Enemies","Покупки":"Budget","Обучение":"Training","Победы":"Wins","Отчёты":"Reports","Спросить":"Ask","Сверьте кадр":"Check the frame","Уточните этап":"Check the stage","Укажите исход боя":"Set battle outcome","Оцените сборку":"Rate build","Откройте план тренировок":"See practice plan"});
  Object.assign(terms, {"Видео":"Video","Аккаунт":"Account","История":"History","Маршруты":"Paths","Составить план":"Make a plan","План готов":"Your plan is ready","Полный план по бою":"Full battle plan","Полный план":"Full plan","Рост аккаунта":"Account progress","Запомнить показатели":"Record stats","Разобрать все":"Review all","Остановить очередь":"Stop queue","Карточка PNG":"PNG card","Скачать PNG":"Download PNG","Первый шаг":"First step","Похожие победы":"Similar wins","Мой план":"My plan","Подбор по целям":"Matchups","Проверить маршрут":"Check path","Проверить источники":"Check sources","Матрица сопротивлений":"Resistance matrix","Пробивание":"Penetration","Совместимость и порядок выбора":"Compatibility and pick order","Устойчивость сборки":"Build resilience","Элита":"Elite","Босс":"Boss","База примеров":"Training examples","Ближайшие":"Next","Проверьте бой или составьте план для аккаунта":"Review a battle or plan your account upgrades"});
  const ru = /[А-Яа-яЁё]/;
  function translate(s) {
    if (!s || !ru.test(s)) return s;
    if (terms[s]) return terms[s];
    return s.replace(
      /[А-Яа-яЁё]+(?:[ ,–—«»()/.-]+[А-Яа-яЁё]+)*/g,
      (chunk) =>
        terms[chunk] || chunk.replace(/[А-Яа-яЁё]+/g, (w) => terms[w] || w),
    );
  }
  let enabled = false;
  const english = () => enabled;
  function init() {
    try {
      enabled = localStorage.getItem("lab.lang") === "en";
    } catch {}
    const button = document.getElementById("language");
    function set(on) {
      try {
        localStorage.setItem("lab.lang", on ? "en" : "ru");
      } catch {}
      if (/^#home/.test(location.hash))
        history.replaceState(null, "", on ? "#home/1" : "#home/0");
      location.reload();
    }
    button.onclick = () => set(!enabled);
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-language]");
      if (!a) return;
      e.preventDefault();
      set(a.dataset.language === "1");
    });
    if (!enabled) return;
    button.textContent = "RU";
    document.documentElement.lang = "en";
    function render(node) {
      if (node.nodeType === 3) {
        const el = node.parentElement;
        if (
          !el ||
          el.closest('script,style,textarea,[translate="no"],code,pre')
        )
          return;
        const t = translate(node.data);
        if (t !== node.data) node.data = t;
        return;
      }
      if (
        node.nodeType !== 1 ||
        node.matches('script,style,textarea,[translate="no"]')
      )
        return;
      for (const k of ["placeholder", "aria-label", "title", "alt"]) {
        const v = node.getAttribute(k),
          out = translate(v);
        if (v !== out) node.setAttribute(k, out);
      }
      for (const n of node.childNodes) render(n);
    }
    render(document.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "childList") {
          for (const node of m.addedNodes) if (node.isConnected) render(node);
        } else render(m.target);
      }
    }).observe(document.documentElement, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt"],
    });
  }
  return { init, english, translate };
})();

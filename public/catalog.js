const catalog = {
  "source": "Advanced Skill Info · 15 схем и дополнения ХМ · 2023–2026",
  "reviewed": "2026-12-17",
  "gameVersion": "UNKNOWN",
  "status": "TRANSCRIBED",
  "doodleLab": "140.0.0",
  "legend": {
    "source": "Номер изображения с единицы",
    "id": "Номер блока внутри схемы. Ссылки incoming и excludes относятся к той же схеме.",
    "incoming": "Входящие линии. Пустой список означает связь с корнем. При нескольких линиях логика И или ИЛИ не установлена.",
    "blockedAfter": "Карту можно взять только до перечисленных карт. Ранее выбранная карта сохраняется.",
    "excludes": "Явные несовместимости, записаны в обе стороны.",
    "level": "Число на подписи Lv. Не является порогом Hard Mode. null означает отсутствие надёжно прочитанного порога.",
    "levelStatus": "shown — прочитано, unclear — требуется проверка, unmarked — не подписано",
    "ru": "Рабочий перевод",
    "linkedTree": "Ссылка на другую схему по названию",
    "linkedNode": "Другой блок с таким же названием [схема, блок].",
    "status": "screen — снимок игры, patch — заметки обновлений, community — сведения сообщества, name — по названию, scheme — связи на схеме, unknown — нет данных; video — кадр боя; stage — одно название у разных ступеней; alias — расхождение названий",
    "hard": "Частичные схемы ХМ. Линии показывают принадлежность к навыку. Порядок карт и полные требования не установлены.",
    "costs": "Прокачка одного обычного навыка. Элемент с индексом 0 оплачивает уровень 1. Маг — осколки и монеты, ученик — книги."
  },
  "trees": [
    {
      "source": 1,
      "en": "Lightning Chain",
      "ru": "Цепная молния",
      "nodes": [
        {
          "id": 1,
          "en": "High-Pressure Electric Shock",
          "ru": "Сильный разряд",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_PRESSURE_ELECTRIC_SHOCK",
          "effect": "Паралич 1 с · урон +30%",
          "detail": "Урон Цепной молнии +30%. Цель парализуется на 1 с.",
          "status": "video",
          "refs": [
            "ref33",
            "ref21"
          ]
        },
        {
          "id": 2,
          "en": "Plasma Blast",
          "ru": "Взрыв плазмы",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "PLASMA_BLAST",
          "effect": "Взрыв при попадании",
          "detail": "Каждое попадание Цепной молнии вызывает взрыв.",
          "status": "video",
          "refs": [
            "ref34",
            "ref35",
            "1ifzll8_49"
          ]
        },
        {
          "id": 3,
          "en": "Plasma Voltage",
          "ru": "Напряжение плазмы",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PLASMA_VOLTAGE",
          "effect": "Взрыв +40% · паралич 1 с",
          "detail": "Урон Взрыва плазмы +40%. Цель парализуется на 1 с.",
          "status": "video",
          "refs": [
            "ref36",
            "ref21"
          ]
        },
        {
          "id": 4,
          "en": "Sympathetic Electric Shock",
          "ru": "Резонансный разряд",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SYMPATHETIC_ELECTRIC_SHOCK",
          "effect": "Разряд при уроне",
          "detail": "Когда враг, парализованный Цепной молнией, получает урон, он бьёт током случайного врага в радиусе 500 от себя. Единица расстояния в подсказке не указана.",
          "status": "video",
          "refs": [
            "1hjz02z_99",
            "shock"
          ]
        },
        {
          "id": 5,
          "en": "Lightning DMG Boost",
          "ru": "Усиление урона молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон Цепной молнии +60%.",
          "status": "video",
          "refs": [
            "ref37",
            "ref35"
          ]
        },
        {
          "id": 6,
          "en": "Forked Lightning",
          "ru": "Разветвлённая молния",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FORKED_LIGHTNING",
          "effect": "Ещё одна начальная цель",
          "detail": "Цепная молния сразу поражает ещё одну цель. В декабре 2023 года подсказка также указывала −20% урона. В записях декабря 2024 и мая 2025 года этот штраф не указан.",
          "status": "video",
          "refs": [
            "1hjz02z_295",
            "1kvg8km_77",
            "ref37",
            "ref35"
          ]
        },
        {
          "id": 7,
          "en": "Lightning Extension",
          "ru": "Продление молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_EXTENSION",
          "effect": "Урон +30% · отскоки +2",
          "detail": "Цепная молния наносит на 30% больше урона и совершает ещё два отскока.",
          "status": "video",
          "refs": [
            "1hjz02z_107",
            "1kvg8km_97"
          ]
        },
        {
          "id": 8,
          "en": "Current Conduction",
          "ru": "Проводимость тока",
          "role": "upgrade",
          "incoming": [
            5,
            7
          ],
          "level": 17,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "CURRENT_CONDUCTION",
          "effect": "−60% урона · бьёт по пути",
          "detail": "Урон цепной молнии снижается на 60%, зато разряд поражает и врагов на пути между целями. На снимке нет фиксированного числа дополнительных целей. Игрок получил Проводимость после Напряжения плазмы. По схеме нужны Усиление урона и Продление молнии. Игроки расходятся в том, нужен ли ещё Сильный разряд для паралича.",
          "status": "screen",
          "refs": [
            "chain",
            "chainVideo",
            "afterVoltage",
            "chainThird",
            "chainTwo"
          ]
        },
        {
          "id": 9,
          "en": "Lightning Strike",
          "ru": "Удар молнии",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 3,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 10,
          "en": "Lightning Magic Boost",
          "ru": "Усиление магии молний",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LIGHTNING_MAGIC_BOOST",
          "effect": "Эффект не подтверждён",
          "detail": "Японское дерево также связывает эту карту с Ударом молнии. Усиление магии молний и Мастерство магии молний занимают разные места на схемах. Нельзя переносить бонусы с одной карты на другую.",
          "status": "unknown",
          "refs": [
            "jaBolt"
          ]
        }
      ],
      "kind": "CHAIN",
      "description": "Молния перескакивает между врагами и наносит урон в три этапа. С июня 2024 года при нехватке целей она может возвращаться к уже поражённым врагам.",
      "guide": "guide3"
    },
    {
      "source": 2,
      "en": "Hurricane",
      "ru": "Ураган",
      "nodes": [
        {
          "id": 1,
          "en": "Hurricane Boost",
          "ru": "Усиление урагана",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HURRICANE_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон урагана +60%.",
          "status": "video",
          "refs": [
            "ref15",
            "ref16"
          ]
        },
        {
          "id": 2,
          "en": "Multi-Hurricane",
          "ru": "Множественный ураган",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MULTI_HURRICANE",
          "effect": "Повторный запуск",
          "detail": "Ураган запускается ещё раз. В декабре 2023 года в подсказке указан штраф −15% урона. В апрельской записи штраф не указан. На схеме две ступени с одинаковым названием.",
          "status": "stage",
          "refs": [
            "ref100",
            "ref101",
            "ref38",
            "ref16"
          ]
        },
        {
          "id": 3,
          "en": "Multi-Hurricane",
          "ru": "Множественный ураган",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MULTI_HURRICANE_2",
          "effect": "Повторный запуск",
          "detail": "Ураган запускается ещё раз. В декабре 2023 года в подсказке указан штраф −15% урона. В апрельской записи штраф не указан. На схеме две ступени с одинаковым названием.",
          "status": "stage",
          "refs": [
            "ref100",
            "ref101",
            "ref38",
            "ref16"
          ]
        },
        {
          "id": 4,
          "en": "Multi-Hurricane II",
          "ru": "Множественный ураган II",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "MULTI_HURRICANE_II",
          "effect": "Ещё 2 урагана · урон −30%",
          "detail": "Добавляет два урагана и уменьшает урон Урагана на 30%. На снимке явно указана ступень II. Этот штраф не переносится на предыдущие карты.",
          "status": "screen",
          "refs": [
            "multi2"
          ]
        },
        {
          "id": 5,
          "en": "Hurricane Raid",
          "ru": "Налёт урагана",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HURRICANE_RAID",
          "effect": "Урон +40% · отброс +50%",
          "detail": "Урон урагана +40%, отбрасывание +50%.",
          "status": "video",
          "refs": [
            "ref17",
            "ref16"
          ]
        },
        {
          "id": 6,
          "en": "Penetrating Wind",
          "ru": "Пронзающий ветер",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PENETRATING_WIND",
          "effect": "Пробивание +6",
          "detail": "Пробивание урагана +6.",
          "status": "video",
          "refs": [
            "ref39",
            "ref16"
          ]
        },
        {
          "id": 7,
          "en": "Wind Drag",
          "ru": "Притяжение ветром",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "WIND_DRAG",
          "effect": "Замедление на 3 с",
          "detail": "Ураган замедляет цель на 3 с. В декабрьском кадре указано +30% урона, а в февральском написано +30 без знака процента. Единица прибавки требует уточнения.",
          "status": "video",
          "refs": [
            "ref15",
            "ref16",
            "ref40"
          ]
        },
        {
          "id": 8,
          "en": "Vacuum",
          "ru": "Вакуум",
          "role": "upgrade",
          "incoming": [],
          "level": 9,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "VACUUM",
          "effect": "Взрыв и притяжение",
          "detail": "При попадании ураган наносит небольшой урон по области и притягивает ближайших врагов.",
          "status": "video",
          "refs": [
            "ref79",
            "ref80"
          ]
        },
        {
          "id": 9,
          "en": "Vacuum Collapse",
          "ru": "Схлопывание вакуума",
          "role": "upgrade",
          "incoming": [
            8
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "VACUUM_COLLAPSE",
          "effect": "Урон +50% · оглушение 2 с",
          "detail": "Урон Вакуума увеличивается на 50%. Попадание оглушает цель на 2 секунды.",
          "status": "video",
          "refs": [
            "1hjz02z_245",
            "1kvg8km_77"
          ]
        },
        {
          "id": 10,
          "en": "Turbulent Flow",
          "ru": "Турбулентный поток",
          "role": "upgrade",
          "incoming": [],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "TURBULENT_FLOW",
          "effect": "Малый ураган за цель",
          "detail": "За каждого задетого врага Ураган выпускает один малый ураган. У него ниже урон и пробивание.",
          "status": "video",
          "refs": [
            "1hjz02z_99",
            "1kvg8km_161"
          ]
        },
        {
          "id": 11,
          "en": "Evolving Turbulent Flow",
          "ru": "Развитие турбулентного потока",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EVOLVING_TURBULENT_FLOW",
          "effect": "Ещё 1 вихрь за цель",
          "detail": "За каждого задетого врага Ураган выпускает ещё один малый ураган с пониженным уроном и пробиванием. Величина снижения не указана.",
          "status": "video",
          "refs": [
            "1hjz02z_127",
            "1j5s7w1_21"
          ]
        },
        {
          "id": 12,
          "en": "Tornado",
          "ru": "Торнадо",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 7,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 13,
          "en": "Gathering Storm",
          "ru": "Надвигающаяся буря",
          "role": "upgrade",
          "incoming": [
            12
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "GATHERING_STORM",
          "effect": "Малый торнадо",
          "detail": "Когда ураган задевает первого врага, он выпускает малый торнадо.",
          "status": "video",
          "refs": [
            "ref83",
            "ref84"
          ]
        }
      ],
      "kind": "HURRICANE",
      "description": "Поток воздуха пронзает несколько врагов и отбрасывает их.",
      "guide": "wind"
    },
    {
      "source": 3,
      "en": "Lightning Strike",
      "ru": "Удар молнии",
      "nodes": [
        {
          "id": 1,
          "en": "Lightning Strike DMG Boost",
          "ru": "Усиление урона удара молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_STRIKE_DMG_BOOST",
          "effect": "Урон +80%",
          "detail": "Урон Удара молнии +80%.",
          "status": "video",
          "refs": [
            "ref22",
            "ref21"
          ]
        },
        {
          "id": 2,
          "en": "Lightning Sanction",
          "ru": "Кара молнии",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LIGHTNING_SANCTION",
          "effect": "Прямой урон +150%",
          "detail": "Прямой урон Удара молнии +150%. После убийства следует удар по одной цели поблизости.",
          "status": "screen",
          "refs": [
            "ref41",
            "ref42"
          ]
        },
        {
          "id": 3,
          "en": "High-Pressure Lightning Strike",
          "ru": "Мощный удар молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_PRESSURE_LIGHTNING_STRIKE",
          "effect": "Урон +30% · ещё 1,5 с",
          "detail": "Урон Удара молнии повышается на 30%, длительность паралича увеличивается на 1,5 секунды.",
          "status": "video",
          "refs": [
            "1ifzll8_98"
          ]
        },
        {
          "id": 4,
          "en": "Divine Thunder",
          "ru": "Божественный гром",
          "role": "upgrade",
          "incoming": [
            2,
            3
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "DIVINE_THUNDER",
          "effect": "Урон +200%",
          "detail": "Удар молнии превращается в Божественный гром. Урон +200%.",
          "status": "screen",
          "refs": [
            "ref18",
            "ref19"
          ]
        },
        {
          "id": 5,
          "en": "Magnetic Storm",
          "ru": "Магнитная буря",
          "role": "upgrade",
          "incoming": [],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "MAGNETIC_STORM",
          "effect": "Взрыв по области",
          "detail": "При попадании Удара молнии происходит взрыв по области.",
          "status": "video",
          "refs": [
            "ref37",
            "ref35"
          ]
        },
        {
          "id": 6,
          "en": "Splitting EM",
          "ru": "Электромагнитное расщепление",
          "role": "upgrade",
          "incoming": [
            3,
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SPLITTING_EM",
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 7,
          "en": "High-Pressure Particle",
          "ru": "Частица высокого давления",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_PRESSURE_PARTICLE",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 8,
          "en": "EM Field",
          "ru": "Электромагнитное поле",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EM_FIELD",
          "effect": "Поле замедляет врагов",
          "detail": "Магнитная буря создаёт в своей зоне поле, которое замедляет врагов и наносит небольшой урон. В июне 2024 года интервал между ударами сократили, сохранив длительность поля.",
          "status": "video",
          "refs": [
            "ref34",
            "ref35",
            "june"
          ]
        },
        {
          "id": 9,
          "en": "High-Pressure Electric Field",
          "ru": "Электрическое поле высокого напряжения",
          "role": "upgrade",
          "incoming": [
            8
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_PRESSURE_ELECTRIC_FIELD",
          "effect": "Урон поля +400%",
          "detail": "Урон электромагнитного поля +400%.",
          "status": "video",
          "refs": [
            "ref20",
            "ref21"
          ]
        },
        {
          "id": 10,
          "en": "Stable Electric Field",
          "ru": "Стабильное электрическое поле",
          "role": "upgrade",
          "incoming": [
            8
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "STABLE_ELECTRIC_FIELD",
          "effect": "Урон +50 · время +2 с",
          "detail": "Урон поля +50, длительность +2 с. На карточке после 50 нет знака процента. Единица урона не уточнена.",
          "status": "video",
          "refs": [
            "ref22",
            "ref21"
          ]
        },
        {
          "id": 11,
          "en": "Magnetic Storm DMG Boost",
          "ru": "Усиление урона магнитной бури",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MAGNETIC_STORM_DMG_BOOST",
          "effect": "Урон бури +80%",
          "detail": "Урон Магнитной бури +80%. На старой схеме урон и область разделены. В ноябре 2024 года игроки сообщили, что оба эффекта объединили в одну карту. Размер бонусов объединённой карты неизвестен.",
          "status": "video",
          "refs": [
            "ref43",
            "ref21",
            "stormCombined",
            "stormCost"
          ]
        },
        {
          "id": 12,
          "en": "Magnetic Storm Expansion",
          "ru": "Расширение магнитной бури",
          "role": "upgrade",
          "incoming": [
            11
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MAGNETIC_STORM_EXPANSION",
          "effect": "Увеличение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены. На старой схеме урон и область разделены. В ноябре 2024 года игроки сообщили, что оба эффекта объединили в одну карту. Размер бонусов объединённой карты неизвестен.",
          "status": "name",
          "refs": [
            "stormCombined",
            "stormCost"
          ]
        },
        {
          "id": 13,
          "en": "Serial Lightning Strikes",
          "ru": "Серия ударов молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_LIGHTNING_STRIKES",
          "effect": "Повторный удар",
          "detail": "На схеме несколько карт с названием Serial Lightning Strikes. На записи виден один выбор. Удар молнии срабатывает ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21"
          ]
        },
        {
          "id": 14,
          "en": "Serial Lightning Strikes",
          "ru": "Серия ударов молнии",
          "role": "upgrade",
          "incoming": [
            13
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_LIGHTNING_STRIKES_2",
          "effect": "Повторный удар",
          "detail": "На схеме несколько карт с названием Serial Lightning Strikes. На записи виден один выбор. Удар молнии срабатывает ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21"
          ]
        },
        {
          "id": 15,
          "en": "Serial Lightning Strikes",
          "ru": "Серия ударов молнии",
          "role": "upgrade",
          "incoming": [
            14
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_LIGHTNING_STRIKES_3",
          "effect": "Повторный удар",
          "detail": "На схеме несколько карт с названием Serial Lightning Strikes. На записи виден один выбор. Удар молнии срабатывает ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21"
          ]
        },
        {
          "id": 16,
          "en": "Serial Lightning Strikes",
          "ru": "Серия ударов молнии",
          "role": "upgrade",
          "incoming": [
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_LIGHTNING_STRIKES_4",
          "effect": "Повторный удар",
          "detail": "На схеме несколько карт с названием Serial Lightning Strikes. На записи виден один выбор. Удар молнии срабатывает ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21"
          ]
        },
        {
          "id": 17,
          "en": "Lightning Chain",
          "ru": "Цепная молния",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 1,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 18,
          "en": "Lightning Magic Mastery",
          "ru": "Мастерство магии молний",
          "role": "upgrade",
          "incoming": [
            17
          ],
          "level": 21,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LIGHTNING_MAGIC_MASTERY",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        }
      ],
      "kind": "STRIKE",
      "description": "Молния поражает цель, парализует её и наносит урон в небольшой области вокруг.",
      "guide": "guide2"
    },
    {
      "source": 4,
      "en": "Grenade",
      "ru": "Граната",
      "nodes": [
        {
          "id": 1,
          "en": "Grenade DMG Boost",
          "ru": "Усиление урона гранаты",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "GRENADE_DMG_BOOST",
          "effect": "Усиление урона",
          "detail": "На схеме несколько карт с названием Grenade DMG Boost. На записи виден один выбор. Урон гранаты +60%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref25",
            "ref26"
          ]
        },
        {
          "id": 2,
          "en": "Grenade DMG Boost",
          "ru": "Усиление урона гранаты",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "GRENADE_DMG_BOOST_2",
          "effect": "Усиление урона",
          "detail": "На схеме несколько карт с названием Grenade DMG Boost. На записи виден один выбор. Урон гранаты +60%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref25",
            "ref26"
          ]
        },
        {
          "id": 3,
          "en": "Blockbuster",
          "ru": "Мощный взрыв",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BLOCKBUSTER",
          "effect": "Урон +150% · откат +30%",
          "detail": "Урон гранаты +150%, время перезарядки увеличивается на 30%.",
          "status": "video",
          "refs": [
            "ref23",
            "ref24"
          ]
        },
        {
          "id": 4,
          "en": "Bomb of Doom",
          "ru": "Бомба рока",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "BOMB_OF_DOOM",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 5,
          "en": "Bouncing Grenade",
          "ru": "Прыгающая граната",
          "role": "upgrade",
          "incoming": [],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "BOUNCING_GRENADE",
          "effect": "Отскок гранаты",
          "detail": "Судя по названию, граната отскакивает. Число отскоков и урон при повторном попадании не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 6,
          "en": "Bomb Thrower",
          "ru": "Метатель бомб",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BOMB_THROWER",
          "effect": "Перезарядка −20%",
          "detail": "Время перезарядки гранаты −20%.",
          "status": "video",
          "refs": [
            "ref25",
            "ref26"
          ]
        },
        {
          "id": 7,
          "en": "Grenade Blast Boost",
          "ru": "Усиление взрыва гранаты",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "GRENADE_BLAST_BOOST",
          "effect": "Зона взрыва +100%",
          "detail": "Область взрыва гранаты +100%.",
          "status": "video",
          "refs": [
            "ref27",
            "ref26"
          ]
        },
        {
          "id": 8,
          "en": "Serial Bombings",
          "ru": "Серия взрывов",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_BOMBINGS",
          "effect": "Повторный запуск",
          "detail": "Граната запускается ещё раз.",
          "status": "video",
          "refs": [
            "ref45",
            "ref26"
          ]
        },
        {
          "id": 9,
          "en": "Shock Bomb",
          "ru": "Ударная бомба",
          "role": "upgrade",
          "incoming": [],
          "level": 9,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SHOCK_BOMB",
          "effect": "Оглушение на 1,5 с",
          "detail": "При взрыве гранаты цель оглушается на 1,5 секунды. В подсказке нет дополнительного бонуса к урону или отдельного шанса срабатывания.",
          "status": "screen",
          "refs": [
            "shockScreen",
            "stunBomb",
            "bombLevel"
          ]
        }
      ],
      "kind": "BURST",
      "description": "Граната наносит физический урон врагам в области падения.",
      "guide": "guide4"
    },
    {
      "source": 5,
      "en": "Meteorite",
      "ru": "Метеорит",
      "nodes": [
        {
          "id": 1,
          "en": "Meteorite Expansion",
          "ru": "Расширение метеорита",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "METEORITE_EXPANSION",
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 2,
          "en": "Meteorite Smite",
          "ru": "Удар метеорита",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "METEORITE_SMITE",
          "effect": "Урон +30% · оглушение +1 с",
          "detail": "Урон метеорита +30%, оглушение длится на 1 с дольше.",
          "status": "video",
          "refs": [
            "ref28",
            "ref26"
          ]
        },
        {
          "id": 3,
          "en": "Flame Sphere",
          "ru": "Огненная сфера",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 15,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 4,
          "en": "Precise Strike",
          "ru": "Точный удар",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PRECISE_STRIKE",
          "effect": "Урон в центре +150%",
          "detail": "Урон метеорита +150% в небольшой центральной области попадания.",
          "status": "video",
          "refs": [
            "ref46",
            "ref26",
            "ja"
          ]
        },
        {
          "id": 5,
          "en": "Meteorite DMG Boost",
          "ru": "Усиление урона метеорита",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "METEORITE_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон метеорита +60%.",
          "status": "video",
          "refs": [
            "ref47",
            "ref26"
          ]
        },
        {
          "id": 6,
          "en": "Blazing Meteorite",
          "ru": "Пылающий метеорит",
          "role": "upgrade",
          "incoming": [
            3,
            4,
            5
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "BLAZING_METEORITE",
          "effect": "Угли наносят урон",
          "detail": "Метеорит становится огненным и оставляет на земле тлеющие угли. Они наносят периодический урон. В июне 2024 года урон углей повысили. Размер прибавки в заметке не указан.",
          "status": "screen",
          "refs": [
            "burnMeteor",
            "june",
            "comboJune"
          ]
        },
        {
          "id": 7,
          "en": "Blistering Ember",
          "ru": "Раскалённый уголёк",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BLISTERING_EMBER",
          "effect": "Возможно, больше урона",
          "detail": "В описании огненной сборки игрок упоминает усиление урона углей. У Пылающего метеорита есть две ветки. Название взятой карты не показано, поэтому связь с Blistering Ember пока предположительная.",
          "status": "community",
          "refs": [
            "meteorDrops",
            "burnMeteor"
          ],
          "needsCheck": true
        },
        {
          "id": 8,
          "en": "Ember Extension",
          "ru": "Продление тления",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EMBER_EXTENSION",
          "effect": "Продление действия",
          "detail": "Название указывает на продление действия. Точная длительность и влияние на перезарядку неизвестны.",
          "status": "name",
          "refs": []
        },
        {
          "id": 9,
          "en": "Serial Meteorites",
          "ru": "Серия метеоритов",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_METEORITES",
          "effect": "Повторный запуск",
          "detail": "На схеме несколько карт с названием Serial Meteorites. На записи виден один выбор. Метеорит запускается ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref48",
            "ref26",
            "ja"
          ]
        },
        {
          "id": 10,
          "en": "Serial Meteorites",
          "ru": "Серия метеоритов",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_METEORITES_2",
          "effect": "Повторный запуск",
          "detail": "На схеме несколько карт с названием Serial Meteorites. На записи виден один выбор. Метеорит запускается ещё раз. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref48",
            "ref26"
          ]
        },
        {
          "id": 11,
          "en": "Serial Meteorites II",
          "ru": "Серия метеоритов II",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SERIAL_METEORITES_II",
          "effect": "Ещё 2 метеорита",
          "detail": "Падают ещё 2 метеорита.",
          "status": "video",
          "refs": [
            "ref49",
            "ref26"
          ]
        },
        {
          "id": 12,
          "en": "Meteorite Rain",
          "ru": "Метеоритный дождь",
          "role": "upgrade",
          "incoming": [
            5,
            10
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "METEORITE_RAIN",
          "effect": "Возможна серия падений",
          "detail": "Игрок описывает длительное падение ослабленных метеоритов отдельно от дополнительных пусков. Название карты в сообщении не указано. Для проверки нужны подсказка и длительность эффекта.",
          "status": "community",
          "refs": [
            "meteorDrops"
          ],
          "needsCheck": true
        },
        {
          "id": 13,
          "en": "Meteorite Crash",
          "ru": "Крушение метеорита",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "METEORITE_CRASH",
          "effect": "Урон +30% · скорость +50%",
          "detail": "Урон метеорита +30%, скорость падения +50%.",
          "status": "video",
          "refs": [
            "ref27",
            "ref26"
          ]
        }
      ],
      "kind": "METEOR",
      "description": "Метеорит наносит физический урон по области и оглушает врагов в месте падения.",
      "guide": "guide3"
    },
    {
      "source": 6,
      "en": "EM Net",
      "ru": "Электросеть",
      "nodes": [
        {
          "id": 1,
          "en": "EM Net Boost",
          "ru": "Усиление электросети",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EM_NET_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон электросети +60%.",
          "status": "video",
          "refs": [
            "ref44",
            "ref21",
            "ja"
          ]
        },
        {
          "id": 2,
          "en": "High-Frequency Power Grid",
          "ru": "Высокочастотная сеть",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_FREQUENCY_POWER_GRID",
          "effect": "Повтор · урон −40%",
          "detail": "Электросеть срабатывает ещё раз. В подсказке указано снижение урона на 40%.",
          "status": "video",
          "refs": [
            "ref85",
            "ref84"
          ]
        },
        {
          "id": 3,
          "en": "Lightning Expansion",
          "ru": "Расширение молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_EXPANSION",
          "effect": "Область сети +70%",
          "detail": "Область действия электросети +70%.",
          "status": "video",
          "refs": [
            "ref50",
            "ref21"
          ]
        },
        {
          "id": 4,
          "en": "Power Grid Overdrive",
          "ru": "Форсаж сети",
          "role": "upgrade",
          "incoming": [
            1,
            2,
            3
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "POWER_GRID_OVERDRIVE",
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 5,
          "en": "Power Grid Overload",
          "ru": "Перегрузка сети",
          "role": "upgrade",
          "incoming": [
            4
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "POWER_GRID_OVERLOAD",
          "effect": "Повтор · откат +25%",
          "detail": "Урон Электросети +30%. Сеть срабатывает ещё один раз, время перезарядки увеличивается на 25%.",
          "status": "screen",
          "refs": [
            "img1bjw9ud"
          ]
        },
        {
          "id": 6,
          "en": "Power Grid Resistance",
          "ru": "Сопротивление сети",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "POWER_GRID_RESISTANCE",
          "effect": "Урон и отбрасывание",
          "detail": "У карты Power Grid Resistance есть две записанные подсказки. В одной урон электросети +30% и слабое отбрасывание, в другой +40% и двойное отбрасывание. Порядок ступеней и способ сложения бонусов не установлены.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21",
            "1ifzll8_49"
          ]
        },
        {
          "id": 7,
          "en": "Power Grid Resistance",
          "ru": "Сопротивление сети",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "POWER_GRID_RESISTANCE_2",
          "effect": "Урон и отбрасывание",
          "detail": "У карты Power Grid Resistance есть две записанные подсказки. В одной урон электросети +30% и слабое отбрасывание, в другой +40% и двойное отбрасывание. Порядок ступеней и способ сложения бонусов не установлены.",
          "status": "stage",
          "refs": [
            "ref44",
            "ref21",
            "1ifzll8_49"
          ]
        },
        {
          "id": 8,
          "en": "High-Pressure Power Grid",
          "ru": "Высоковольтная сеть",
          "role": "upgrade",
          "incoming": [],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "HIGH_PRESSURE_POWER_GRID",
          "effect": "Название требует сверки",
          "detail": "На видео карта High-pressure Lightning даёт электросети +40% урона и продлевает паралич на 1 с. На схеме подпись High-Pressure Power Grid. Совпадение этих карт пока не подтверждено.",
          "status": "alias",
          "refs": [
            "ref90",
            "ref84"
          ],
          "needsCheck": true
        },
        {
          "id": 9,
          "en": "Lightning Chain",
          "ru": "Цепная молния",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 1,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 10,
          "en": "Current Continuation",
          "ru": "Продолжение тока",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "CURRENT_CONTINUATION",
          "effect": "Молния за каждую цель",
          "detail": "За каждого задетого противника электросеть вызывает одну молнию.",
          "status": "screen",
          "refs": [
            "ref51",
            "ref52"
          ]
        },
        {
          "id": 11,
          "en": "Electric Excitation",
          "ru": "Электрическое возбуждение",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ELECTRIC_EXCITATION",
          "effect": "Возможны доп. отскоки",
          "detail": "По описанию игрока, после вызова Цепной молнии от электросети её можно улучшить ещё раз, чтобы увеличить число отскоков. Название второго улучшения не показано.",
          "status": "community",
          "refs": [
            "arcaneDmg",
            "netChain"
          ],
          "needsCheck": true
        }
      ],
      "kind": "NET",
      "description": "Сеть перед стеной несколько раз наносит электрический урон по широкой области.",
      "guide": "guide4"
    },
    {
      "source": 7,
      "en": "Tornado",
      "ru": "Торнадо",
      "nodes": [
        {
          "id": 1,
          "en": "Tornado Extension",
          "ru": "Продление торнадо",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "TORNADO_EXTENSION",
          "effect": "Длительность +100%",
          "detail": "Длительность торнадо +100%.",
          "status": "video",
          "refs": [
            "ref29",
            "ref30"
          ]
        },
        {
          "id": 2,
          "en": "Tornado Raid",
          "ru": "Налёт торнадо",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "TORNADO_RAID",
          "effect": "Скор. +40% · время +30%",
          "detail": "Торнадо движется на 40% быстрее и действует на 30% дольше.",
          "status": "video",
          "refs": [
            "ref72",
            "ref73",
            "tornado"
          ]
        },
        {
          "id": 3,
          "en": "Lightning Chain",
          "ru": "Цепная молния",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 1,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 4,
          "en": "Wrecking Tornado",
          "ru": "Разрушительный торнадо",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "WRECKING_TORNADO",
          "effect": "Притяжение +50%",
          "detail": "Сила притяжения торнадо +50%.",
          "status": "video",
          "refs": [
            "ref29",
            "ref30"
          ]
        },
        {
          "id": 5,
          "en": "Tornado DMG Boost",
          "ru": "Усиление урона торнадо",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "TORNADO_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон торнадо +60%.",
          "status": "video",
          "refs": [
            "ref29",
            "ref30"
          ]
        },
        {
          "id": 6,
          "en": "Tornado Expansion",
          "ru": "Расширение торнадо",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "TORNADO_EXPANSION",
          "effect": "Область действия +60%",
          "detail": "Область действия торнадо +60%.",
          "status": "video",
          "refs": [
            "ref36",
            "ref21"
          ]
        },
        {
          "id": 7,
          "en": "Converging Storm",
          "ru": "Сходящаяся буря",
          "role": "upgrade",
          "incoming": [
            1,
            2
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "CONVERGING_STORM",
          "effect": "Большой вихрь в конце",
          "detail": "Когда торнадо заканчивается, на том же месте возникает большой торнадо. Игрок сообщил, что после выбора Грозового торнадо большой вихрь в конце перестал появляться. Название бури в сообщении отличается. Запрет на выбор второй карты не подтверждён.",
          "status": "video",
          "refs": [
            "ref70",
            "ref71",
            "endStorm"
          ]
        },
        {
          "id": 8,
          "en": "Lightning Tornado",
          "ru": "Грозовой торнадо",
          "role": "upgrade",
          "incoming": [
            2,
            3,
            6
          ],
          "level": 9,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LIGHTNING_TORNADO",
          "effect": "Случайные разряды",
          "detail": "Торнадо становится электрическим и продолжает поражать случайных врагов в своей области. Игрок сообщил, что после выбора Грозового торнадо большой вихрь в конце перестал появляться. Название бури в сообщении отличается. Запрет на выбор второй карты не подтверждён.",
          "status": "video",
          "refs": [
            "ref50",
            "ref21",
            "tornado",
            "old",
            "endStorm",
            "comboJune"
          ]
        },
        {
          "id": 9,
          "en": "Double-Tornado",
          "ru": "Двойной торнадо",
          "role": "upgrade",
          "incoming": [
            1,
            6
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "DOUBLE_TORNADO",
          "effect": "Два вихря",
          "detail": "Создаёт два торнадо. По данным игроков, нужны Продление торнадо и Расширение торнадо через усиление урона. Игроки брали Двойной торнадо вместе со Сходящейся бурей. Урон каждого вихря неизвестен.",
          "status": "community",
          "refs": [
            "twoPath",
            "twoStorms",
            "twoStorms2"
          ]
        }
      ],
      "kind": "WIND",
      "description": "Вихрь непрерывно наносит урон и притягивает врагов. Перезарядка начинается, когда вихрь исчезает.",
      "guide": "tornado"
    },
    {
      "source": 8,
      "en": "Lightning Ball",
      "ru": "Шаровая молния",
      "nodes": [
        {
          "id": 1,
          "en": "Lightning Ball Extension",
          "ru": "Продление шаровой молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_BALL_EXTENSION",
          "effect": "Длительность +60%",
          "detail": "Длительность шаровой молнии +60%.",
          "status": "video",
          "refs": [
            "ref53",
            "ref54"
          ]
        },
        {
          "id": 2,
          "en": "Lightning Ball DMG Boost",
          "ru": "Усиление урона шаровой молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_BALL_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон шаровой молнии +60%.",
          "status": "video",
          "refs": [
            "ref55",
            "ref56"
          ]
        },
        {
          "id": 3,
          "en": "Lightning Ball Expansion",
          "ru": "Расширение шаровой молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_BALL_EXPANSION",
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 4,
          "en": "Singular Point",
          "ru": "Особая точка",
          "role": "upgrade",
          "incoming": [
            1,
            2,
            3
          ],
          "level": 21,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SINGULAR_POINT",
          "effect": "Эффект не подтверждён",
          "detail": "Книга навыков подтверждает уровень 21. По сообщению игрока, чёрная дыра притягивает врагов к центру и наносит урон. Автор не уверен в названии карты. Для подтверждения нужна игровая подсказка.",
          "status": "unknown",
          "refs": [
            "img1amtgi8",
            "ref103"
          ]
        },
        {
          "id": 5,
          "en": "Splitting Lightning Ball",
          "ru": "Разделение шаровой молнии",
          "role": "upgrade",
          "incoming": [
            1,
            2
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SPLITTING_LIGHTNING_BALL",
          "effect": "Разделение шара",
          "detail": "Название указывает на разделение шаровой молнии. Число новых шаров и их урон не указаны.",
          "status": "name",
          "refs": []
        },
        {
          "id": 6,
          "en": "Lightning Chain",
          "ru": "Цепная молния",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 1,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 7,
          "en": "Lightning Strike",
          "ru": "Удар молнии",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 3,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 8,
          "en": "Storm Nexus",
          "ru": "Узел бури",
          "role": "upgrade",
          "incoming": [
            2,
            6
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "STORM_NEXUS",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 9,
          "en": "Trigger Lightning",
          "ru": "Вызов молнии",
          "role": "upgrade",
          "incoming": [
            2,
            7
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "TRIGGER_LIGHTNING",
          "effect": "Подтверждён ур. 13",
          "detail": "Книга навыков подтверждает открытие Trigger Lightning на уровне 13. Сам эффект карты в кадре не раскрыт.",
          "status": "unknown",
          "refs": [
            "img1amtgi8"
          ]
        },
        {
          "id": 10,
          "en": "EM Pull",
          "ru": "Электромагнитное притяжение",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EM_PULL",
          "effect": "Притяжение · урон +40%",
          "detail": "Урон шаровой молнии +40%. Добавляется слабое притяжение к шару.",
          "status": "video",
          "refs": [
            "ref55",
            "ref56"
          ]
        },
        {
          "id": 11,
          "en": "Lightning Ball Acceleration",
          "ru": "Ускорение шаровой молнии",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LIGHTNING_BALL_ACCELERATION",
          "effect": "Урон +40% · скорость +20%",
          "detail": "Урон шаровой молнии +40%, скорость +20%.",
          "status": "video",
          "refs": [
            "ref34",
            "ref35"
          ]
        },
        {
          "id": 12,
          "en": "High-Pressure Lightning Ball",
          "ru": "Высоковольтная шаровая молния",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HIGH_PRESSURE_LIGHTNING_BALL",
          "effect": "Паралич +2 с",
          "detail": "Шаровая молния парализует врагов на 2 секунды дольше.",
          "status": "video",
          "refs": [
            "ref86",
            "ref87"
          ]
        }
      ],
      "kind": "BALL",
      "description": "Шар непрерывно поражает врагов поблизости и ненадолго парализует их. Перезарядка начинается после исчезновения шара.",
      "guide": "ball"
    },
    {
      "source": 9,
      "en": "Arcane Missile",
      "ru": "Магическая стрела",
      "nodes": [
        {
          "id": 1,
          "en": "Icicle",
          "ru": "Ледяная сосулька",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 10,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 2,
          "en": "Penetrating Missile",
          "ru": "Пробивающая стрела",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PENETRATING_MISSILE",
          "effect": "Пробивание",
          "detail": "Название указывает на пробивание. Сколько целей может пройти снаряд, неизвестно.",
          "status": "name",
          "refs": []
        },
        {
          "id": 3,
          "en": "Penetrating Missile",
          "ru": "Пробивающая стрела",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PENETRATING_MISSILE_2",
          "effect": "Пробивание",
          "detail": "Название указывает на пробивание. Сколько целей может пройти снаряд, неизвестно.",
          "status": "name",
          "refs": []
        },
        {
          "id": 4,
          "en": "Charging Missile",
          "ru": "Заряженная стрела",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "CHARGING_MISSILE",
          "effect": "Эффект не подтверждён",
          "detail": "В японском дереве Заряженная стрела следует за двумя картами пробивания. Что меняется при зарядке, в источнике не указано.",
          "status": "unknown",
          "refs": [
            "jaPen"
          ]
        },
        {
          "id": 5,
          "en": "Arcane Missile Boost",
          "ru": "Усиление магической стрелы",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCANE_MISSILE_BOOST",
          "effect": "Усиление урона",
          "detail": "На схеме несколько карт с названием Arcane Missile Boost. На записи виден один выбор. Урон магической стрелы +60%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref57",
            "ref16"
          ]
        },
        {
          "id": 6,
          "en": "Serial Missiles",
          "ru": "Серия стрел",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_MISSILES",
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 7,
          "en": "Arcane Missile Boost",
          "ru": "Усиление магической стрелы",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCANE_MISSILE_BOOST_2",
          "effect": "Усиление урона",
          "detail": "На схеме несколько карт с названием Arcane Missile Boost. На записи виден один выбор. Урон магической стрелы +60%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref57",
            "ref16"
          ]
        },
        {
          "id": 8,
          "en": "Missile Storm",
          "ru": "Буря стрел",
          "role": "upgrade",
          "incoming": [
            7
          ],
          "level": 21,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "MISSILE_STORM",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 9,
          "en": "Scattering Missile",
          "ru": "Рассеивание стрелы",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "SCATTERING_MISSILE",
          "effect": "Две малые стрелы",
          "detail": "Попадание по врагу выпускает 2 дополнительные стрелы.",
          "status": "video",
          "refs": [
            "ref58",
            "ref16"
          ]
        },
        {
          "id": 10,
          "en": "Missile Boost",
          "ru": "Усиление стрелы",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "MISSILE_BOOST",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 11,
          "en": "Missile Splash",
          "ru": "Область поражения стрелы",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MISSILE_SPLASH",
          "effect": "Разлёт в 4 стороны",
          "detail": "При попадании дополнительные стрелы разлетаются в 4 направлениях.",
          "status": "video",
          "refs": [
            "ref59",
            "ref16"
          ]
        },
        {
          "id": 12,
          "en": "Sub-Missile Boost",
          "ru": "Усиление дополнительных стрел",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SUB_MISSILE_BOOST",
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 13,
          "en": "Flame Sphere",
          "ru": "Огненная сфера",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 15,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 14,
          "en": "Fireball Impact",
          "ru": "Удар огненного шара",
          "role": "upgrade",
          "incoming": [
            13
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedNode": [
            15,
            7
          ],
          "perk": "FIREBALL_IMPACT",
          "effect": "Карта другой ветки",
          "detail": "Для связки нужна карта из ветки «Огненная сфера». Перейдите к ней по ссылке ниже.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 15,
          "en": "Blast Missile",
          "ru": "Взрывная стрела",
          "role": "upgrade",
          "incoming": [
            13
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BLAST_MISSILE",
          "effect": "Взрыв при попадании",
          "detail": "Магическая стрела взрывается при попадании по врагу.",
          "status": "video",
          "refs": [
            "ref17",
            "ref16"
          ]
        },
        {
          "id": 16,
          "en": "Flaming Missile",
          "ru": "Пылающая стрела",
          "role": "upgrade",
          "incoming": [
            14,
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FLAMING_MISSILE",
          "effect": "Стрела поджигает врагов",
          "detail": "Игроки описывают превращение Взрывной стрелы в Пылающую после Удара огненного шара. Такая стрела вызывает горение. Сопротивление поджогу снижает пользу этой связки. Величина и длительность урона пока неизвестны.",
          "status": "community",
          "refs": [
            "flameArrow",
            "fireOrder",
            "flameImmune",
            "jaFlame"
          ],
          "needsCheck": true
        },
        {
          "id": 17,
          "en": "Blast Boost",
          "ru": "Усиление взрыва",
          "role": "upgrade",
          "incoming": [
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BLAST_BOOST",
          "effect": "Урон взрыва +80%",
          "detail": "Урон взрыва магической стрелы +80%.",
          "status": "video",
          "refs": [
            "ref31",
            "ref16"
          ]
        },
        {
          "id": 18,
          "en": "Explosion Spread",
          "ru": "Распространение взрыва",
          "role": "upgrade",
          "incoming": [
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "EXPLOSION_SPREAD",
          "effect": "Зона взрыва +80%",
          "detail": "Область взрыва магической стрелы +80%.",
          "status": "video",
          "refs": [
            "ref47",
            "ref26"
          ]
        },
        {
          "id": 19,
          "en": "Secondary Blast",
          "ru": "Вторичный взрыв",
          "role": "upgrade",
          "incoming": [
            12,
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SECONDARY_BLAST",
          "effect": "Взрыв малых стрел",
          "detail": "Дополнительная стрела взрывается при попадании по врагу.",
          "status": "video",
          "refs": [
            "ref59",
            "ref16"
          ]
        },
        {
          "id": 20,
          "en": "Missile Volley",
          "ru": "Залп стрел",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MISSILE_VOLLEY",
          "effect": "Залп со снижением урона",
          "detail": "На схеме несколько карт с названием Missile Volley. На записи виден один выбор. В залпе на 1 стрелу больше, урон −20%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref60",
            "ref16"
          ]
        },
        {
          "id": 21,
          "en": "Missile Volley",
          "ru": "Залп стрел",
          "role": "upgrade",
          "incoming": [
            20
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "MISSILE_VOLLEY_2",
          "effect": "Залп со снижением урона",
          "detail": "На схеме несколько карт с названием Missile Volley. На записи виден один выбор. В залпе на 1 стрелу больше, урон −20%. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref60",
            "ref16"
          ]
        },
        {
          "id": 22,
          "en": "Laser Pulse",
          "ru": "Лазерный импульс",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 11,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 23,
          "en": "Arcane Boost α",
          "ru": "Усиление магии α",
          "role": "upgrade",
          "incoming": [
            22
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCANE_BOOST_ALPHA",
          "effect": "Стрела и импульс",
          "detail": "Дерево сообщества связывает α с Магической стрелой и Лазерным импульсом. Игроки сообщают об усилении урона от комбинаций стрелы с лазерами. Отдельная подсказка для α не найдена.",
          "status": "community",
          "refs": [
            "jaArc",
            "jaPulse",
            "arcaneDmg"
          ],
          "needsCheck": true
        }
      ],
      "kind": "MISSILE",
      "description": "Магическая стрела наносит урон первому врагу на пути.",
      "guide": "guide1"
    },
    {
      "source": 10,
      "en": "Icicle",
      "ru": "Ледяная сосулька",
      "nodes": [
        {
          "id": 1,
          "en": "Piercing Icicle",
          "ru": "Пробивающая сосулька",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PIERCING_ICICLE",
          "effect": "Урон +30% · пробивание +2",
          "detail": "Урон сосульки +30%, пробивание +2.",
          "status": "video",
          "refs": [
            "ref74",
            "ref75",
            "ice",
            "iceJ"
          ]
        },
        {
          "id": 2,
          "en": "Heavy Icicle",
          "ru": "Тяжёлая сосулька",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "HEAVY_ICICLE",
          "effect": "Урон +50% · скорость −30%",
          "detail": "Скорость сосульки −30%, урон +50%, пробивание +1. Для Ледоруба эта карта по схеме не требуется.",
          "status": "video",
          "refs": [
            "ref76",
            "ref77",
            "iceJ"
          ]
        },
        {
          "id": 3,
          "en": "Icicle DMG Boost",
          "ru": "Усиление урона сосульки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ICICLE_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон сосульки +60%.",
          "status": "video",
          "refs": [
            "ref61",
            "ref30",
            "iceJ"
          ]
        },
        {
          "id": 4,
          "en": "Arctic Icicle",
          "ru": "Арктическая сосулька",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCTIC_ICICLE",
          "effect": "Урон +30% · заморозка 2 с",
          "detail": "Урон сосульки +30%. Сосулька замораживает поражённых врагов на 2 секунды.",
          "status": "video",
          "refs": [
            "ref40",
            "ref71",
            "iceJ"
          ]
        },
        {
          "id": 5,
          "en": "Ice Pick",
          "ru": "Ледоруб",
          "role": "upgrade",
          "incoming": [
            1,
            3,
            4
          ],
          "level": 9,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "ICE_PICK",
          "effect": "Раскол при попадании",
          "detail": "Сосулька превращается в ледоруб. При попадании он раскалывается на сосульки, которые наследуют все усиления. Количество дочерних сосулек в подсказке не указано. На схеме Тяжёлая сосулька не входит в условия открытия. Если нужен Залп сосулек, возьмите его перед Ледорубом. Уже взятый Залп сохраняется.",
          "status": "screen",
          "refs": [
            "ice",
            "iceJ",
            "icicleFeedback"
          ]
        },
        {
          "id": 6,
          "en": "Icicle Volley",
          "ru": "Залп сосулек",
          "role": "upgrade",
          "incoming": [
            4
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "ICICLE_VOLLEY",
          "effect": "Ещё один снаряд",
          "detail": "Добавляет 1 снаряд к каждому пуску (+1). Залп можно взять до Ледоруба. После выбора Ледоруба Залп больше не предлагается. Пробивающая сосулька и Серия сосулек совместимы с Залпом.",
          "status": "community",
          "refs": [
            "icicleFeedback"
          ],
          "blockedAfter": [
            5
          ]
        },
        {
          "id": 7,
          "en": "Bitter Cold",
          "ru": "Лютый холод",
          "role": "upgrade",
          "incoming": [
            4
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BITTER_COLD",
          "effect": "Обморожение 10 с · до 5 раз",
          "detail": "Попадание накладывает обморожение на 10 с. Эффект складывается до 5 раз. Это обморожение. Длительность заморозки карта не указывает.",
          "status": "video",
          "refs": [
            "ref62",
            "ref63",
            "shockScreen"
          ]
        },
        {
          "id": 8,
          "en": "Serial Icicles",
          "ru": "Серия сосулек",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_ICICLES",
          "effect": "Повторный запуск",
          "detail": "Сосулька запускается ещё раз.",
          "status": "video",
          "refs": [
            "ref88",
            "ref84"
          ]
        },
        {
          "id": 9,
          "en": "Icicle Impact",
          "ru": "Удар сосульки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ICICLE_IMPACT",
          "effect": "Отброс и пробивание",
          "detail": "Отбрасывание +200%, пробивание +2. Эти бонусы даёт только верхний блок «Удар сосульки».",
          "status": "video",
          "refs": [
            "ref64",
            "ref65"
          ]
        },
        {
          "id": 10,
          "en": "Splitting Icicle",
          "ru": "Расщепление сосульки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SPLITTING_ICICLE",
          "effect": "Три малые сосульки",
          "detail": "При попадании по первой цели сосулька расщепляется на три маленькие. От этого блока открываются усиления осколков.",
          "status": "video",
          "refs": [
            "ref66",
            "icicleFeedback"
          ]
        },
        {
          "id": 11,
          "en": "Ice Shard DMG Boost",
          "ru": "Усиление урона ледяных осколков",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ICE_SHARD_DMG_BOOST",
          "effect": "Урон осколков +80%",
          "detail": "Урон маленьких сосулек +80%. Бонус относится к осколкам.",
          "status": "video",
          "refs": [
            "ref78",
            "ref73",
            "iceJ"
          ]
        },
        {
          "id": 12,
          "en": "Piercing Ice Shard",
          "ru": "Пробивающий ледяной осколок",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PIERCING_ICE_SHARD",
          "effect": "Пробивание осколков +4",
          "detail": "Пробивание маленьких сосулек +4. Бонус относится к осколкам.",
          "status": "video",
          "refs": [
            "ref40",
            "ref71",
            "iceJ"
          ]
        },
        {
          "id": 13,
          "en": "Frigid Ice Edge",
          "ru": "Ледяное лезвие",
          "role": "upgrade",
          "incoming": [
            7,
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FRIGID_ICE_EDGE",
          "effect": "Обморожение от осколков",
          "detail": "Малые сосульки тоже накапливают на цели эффект обморожения.",
          "status": "video",
          "refs": [
            "ref89",
            "ref87"
          ]
        }
      ],
      "kind": "SHARD",
      "description": "Сосулька пронзает нескольких врагов и слегка отбрасывает их.",
      "guide": "guide1"
    },
    {
      "source": 11,
      "en": "Laser Pulse",
      "ru": "Лазерный импульс",
      "nodes": [
        {
          "id": 1,
          "en": "Pulse DMG Boost",
          "ru": "Усиление урона импульса",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "PULSE_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон Лазерного импульса +60%.",
          "status": "video",
          "refs": [
            "ref90",
            "ref84"
          ]
        },
        {
          "id": 2,
          "en": "Potent Laser",
          "ru": "Мощный лазер",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "POTENT_LASER",
          "effect": "Область действия +150%",
          "detail": "Область действия Лазерного импульса увеличивается на 150%. В подсказке указан параметр Range.",
          "status": "video",
          "refs": [
            "ref91",
            "ref84"
          ]
        },
        {
          "id": 3,
          "en": "Decomposing Ray",
          "ru": "Разлагающий луч",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "DECOMPOSING_RAY",
          "effect": "Урон +25% на 5 с",
          "detail": "Лазерный импульс наносит врагам на 25% больше урона в течение 5 секунд. Эффект не суммируется.",
          "status": "video",
          "refs": [
            "ref92",
            "ref84"
          ]
        },
        {
          "id": 4,
          "en": "Stable Ray",
          "ru": "Стабильный луч",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "STABLE_RAY",
          "effect": "Попадания +5",
          "detail": "Лазерный импульс наносит ещё 5 ударов.",
          "status": "video",
          "refs": [
            "ref88",
            "ref84"
          ]
        },
        {
          "id": 5,
          "en": "Laser Overdrive",
          "ru": "Форсаж лазера",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LASER_OVERDRIVE",
          "effect": "Более частые удары",
          "detail": "По данным игроков, импульс наносит удары чаще. Один игрок также упоминает более долгую перезарядку. Величина изменений неизвестна. Вместе с Мощным лазером открывает путь к Пульсирующей световой волне.",
          "status": "community",
          "refs": [
            "pulseRate",
            "pulseDelay",
            "wavePath"
          ]
        },
        {
          "id": 6,
          "en": "Laser Flash",
          "ru": "Лазерная вспышка",
          "role": "upgrade",
          "incoming": [
            1,
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [
            10
          ],
          "perk": "LASER_FLASH",
          "effect": "Эффект не подтверждён",
          "detail": "Обе схемы ведут к вспышке через Усиление урона импульса и Форсаж лазера. Текст эффекта не найден. Не следует приписывать вспышке свойства Пульсирующей световой волны.",
          "status": "unknown",
          "refs": [
            "jaBeam"
          ]
        },
        {
          "id": 7,
          "en": "Pulsing Light Wave",
          "ru": "Пульсирующая световая волна",
          "role": "upgrade",
          "incoming": [
            2,
            5
          ],
          "level": 9,
          "levelStatus": "shown",
          "excludes": [
            10
          ],
          "perk": "PULSING_LIGHT_WAVE",
          "effect": "Сплошной луч",
          "detail": "На снимке виден сплошной луч, поражающий врагов вдоль полосы на поле. В обсуждении указаны Усиление урона импульса, Мощный лазер и Форсаж лазера. Название волны подтверждают игроки. Длительность и изменение урона требуют проверки.",
          "status": "community",
          "refs": [
            "waveBeam",
            "lightwave",
            "wavePath",
            "post1fd6vis",
            "beam",
            "beamBuild",
            "jaBeam"
          ],
          "needsCheck": true
        },
        {
          "id": 8,
          "en": "Debilitating Ray",
          "ru": "Ослабляющий луч",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "DEBILITATING_RAY",
          "effect": "Скорость врага −80% на 1 с",
          "detail": "Лазерный импульс снижает скорость передвижения врага на 80% на 1 секунду.",
          "status": "video",
          "refs": [
            "ref83",
            "ref84"
          ]
        },
        {
          "id": 9,
          "en": "Focused Laser",
          "ru": "Сфокусированный лазер",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 14,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 10,
          "en": "Laser Strafe",
          "ru": "Лазерный обстрел",
          "role": "upgrade",
          "incoming": [
            8,
            9
          ],
          "level": 17,
          "levelStatus": "shown",
          "excludes": [
            6,
            7
          ],
          "perk": "LASER_STRAFE",
          "effect": "Луч движется по полю",
          "detail": "Лазерный луч проходит по полю. По схеме нужны Ослабляющий луч и Сфокусированный лазер. Один игрок видел карту без Сфокусированного лазера. Обстрел от самоцвета может срабатывать отдельно, поэтому движение луча в бою само по себе не доказывает совместимость карт. Есть также сообщение от 14.06.2024 о необходимости Сфокусированного лазера. Противоречие остаётся.",
          "status": "community",
          "refs": [
            "strafeSweep",
            "strafeReq",
            "strafeReport",
            "strafeGem",
            "comboJune"
          ],
          "needsCheck": true
        },
        {
          "id": 11,
          "en": "Arcane Boost γ",
          "ru": "Усиление магии γ",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCANE_BOOST_GAMMA",
          "effect": "Пара лазеров",
          "detail": "Японское дерево связывает γ с Лазерным импульсом и Сфокусированным лазером. Игрок упоминает усиление сразу двух лазеров. Параметр и размер бонуса требуют проверки.",
          "status": "community",
          "refs": [
            "jaLasers",
            "jaPulse",
            "bothLasers"
          ],
          "needsCheck": true
        }
      ],
      "kind": "LASER_PULSE",
      "description": "Луч несколько раз поражает врагов на своей линии. Перезарядка начинается в конце действия.",
      "guide": "guide2"
    },
    {
      "source": 12,
      "en": "Rolling Log",
      "ru": "Катящееся бревно",
      "nodes": [
        {
          "id": 1,
          "en": "Rolling Log DMG Boost",
          "ru": "Усиление урона бревна",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ROLLING_LOG_DMG_BOOST",
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
        },
        {
          "id": 2,
          "en": "Serial Rolling Logs",
          "ru": "Серия брёвен",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_ROLLING_LOGS",
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 3,
          "en": "Serial Rolling Logs",
          "ru": "Серия брёвен",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_ROLLING_LOGS_2",
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 4,
          "en": "Serial Rolling Logs II",
          "ru": "Серия брёвен II",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SERIAL_ROLLING_LOGS_II",
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 5,
          "en": "Rolling Log Expansion",
          "ru": "Расширение бревна",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ROLLING_LOG_EXPANSION",
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
        },
        {
          "id": 6,
          "en": "Giant Rolling Log",
          "ru": "Гигантское бревно",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [
            13
          ],
          "perk": "GIANT_ROLLING_LOG",
          "effect": "Блокировка не действует",
          "detail": "После обновления 21 декабря 2023 года Giant Log нельзя заблокировать. Связь с Giant Rolling Log на схеме установлена по описанию игроков. Они указывают тот же путь от урона через увеличение размера к гигантскому бревну. Изменение урона не указано.",
          "status": "patch",
          "refs": [
            "ref102",
            "logPath",
            "logBlock",
            "jaLog"
          ]
        },
        {
          "id": 7,
          "en": "Crippling Rolling Log",
          "ru": "Калечащее бревно",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "CRIPPLING_ROLLING_LOG",
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 8,
          "en": "Backup Rolling Log",
          "ru": "Запасное бревно",
          "role": "upgrade",
          "incoming": [
            5,
            7
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "BACKUP_ROLLING_LOG",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 9,
          "en": "Rolling Log Impact",
          "ru": "Удар бревна",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ROLLING_LOG_IMPACT",
          "effect": "Оглушение на 2 с · 20%",
          "detail": "По данным обновления от 18 июня 2024 года, при попадании бревно с вероятностью 20% оглушает цель на 2 секунды. Величина дополнительного отброса не указана.",
          "status": "patch",
          "refs": [
            "june"
          ]
        },
        {
          "id": 10,
          "en": "Batter",
          "ru": "Таран",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "BATTER",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 11,
          "en": "Rolling Log Rush",
          "ru": "Разгон бревна",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ROLLING_LOG_RUSH",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 12,
          "en": "Flame Sphere",
          "ru": "Огненная сфера",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 15,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 13,
          "en": "Rolling Log Ignition",
          "ru": "Поджог бревна",
          "role": "upgrade",
          "incoming": [
            5,
            12
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [
            6,
            17
          ],
          "perk": "ROLLING_LOG_IGNITION",
          "effect": "Может поджечь врага",
          "detail": "Бревно превращается в пылающее и может поджигать монстров. В подсказке нет шанса поджога, длительности или урона горения.",
          "status": "screen",
          "refs": [
            "burnLog",
            "comboJune"
          ]
        },
        {
          "id": 14,
          "en": "Frostnova",
          "ru": "Морозная вспышка",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 13,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 15,
          "en": "Icicle",
          "ru": "Ледяная сосулька",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 10,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 16,
          "en": "Arctic Icicle",
          "ru": "Арктическая сосулька",
          "role": "upgrade",
          "incoming": [
            15
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedNode": [
            10,
            4
          ],
          "perk": "ARCTIC_ICICLE",
          "effect": "Карта другой ветки",
          "detail": "Для связки нужна карта из ветки «Ледяная сосулька». Перейдите к ней по ссылке ниже.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 17,
          "en": "Ice-Breaking",
          "ru": "Раскол льда",
          "role": "upgrade",
          "incoming": [
            14,
            16
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [
            13
          ],
          "perk": "ICE_BREAKING",
          "effect": "Ледяная ветка",
          "detail": "К Расколу льда ведут Морозная вспышка и Арктическая сосулька. Сочетание с Поджогом бревна исключено. Эффект при попадании не указан.",
          "status": "scheme",
          "refs": []
        }
      ],
      "kind": "LOG",
      "description": "Бревно наносит физический урон всем врагам на пути, отбрасывает и замедляет их.",
      "guide": "guide2"
    },
    {
      "source": 13,
      "en": "Frostnova",
      "ru": "Морозная вспышка",
      "nodes": [
        {
          "id": 1,
          "en": "Nova DMG Boost",
          "ru": "Усиление урона вспышки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "NOVA_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон Морозной вспышки +60%.",
          "status": "video",
          "refs": [
            "ref32",
            "ref16"
          ]
        },
        {
          "id": 2,
          "en": "Nova Expansion",
          "ru": "Расширение вспышки",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "NOVA_EXPANSION",
          "effect": "Область действия +100%",
          "detail": "Область действия Морозной вспышки +100%.",
          "status": "video",
          "refs": [
            "ref67",
            "ref21"
          ]
        },
        {
          "id": 3,
          "en": "Chained Frost Blast",
          "ru": "Цепной морозный взрыв",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "CHAINED_FROST_BLAST",
          "effect": "Повторная вспышка",
          "detail": "Морозная вспышка срабатывает ещё раз.",
          "status": "video",
          "refs": [
            "ref32",
            "ref16"
          ]
        },
        {
          "id": 4,
          "en": "Frigid Nova",
          "ru": "Ледяная вспышка",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FRIGID_NOVA",
          "effect": "Урон +30% · заморозка +2 с",
          "detail": "Урон Морозной вспышки +30%, длительность заморозки +2 с.",
          "status": "video",
          "refs": [
            "ref57",
            "ref16"
          ]
        },
        {
          "id": 5,
          "en": "Frosty Heart",
          "ru": "Ледяное сердце",
          "role": "upgrade",
          "incoming": [
            4
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FROSTY_HEART",
          "effect": "Повторный удар в центре",
          "detail": "Морозная вспышка повторно наносит урон противнику в центре области.",
          "status": "video",
          "refs": [
            "ref93",
            "ref87"
          ]
        },
        {
          "id": 6,
          "en": "Absolute Zero",
          "ru": "Абсолютный ноль",
          "role": "upgrade",
          "incoming": [
            5
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ABSOLUTE_ZERO",
          "effect": "Эффект не подтверждён",
          "detail": "Японская схема также ставит Абсолютный ноль после Ледяного сердца. Продолжительность и тип заморозки по ней установить нельзя.",
          "status": "unknown",
          "refs": [
            "jaIce"
          ]
        },
        {
          "id": 7,
          "en": "Icicle",
          "ru": "Ледяная сосулька",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 10,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 8,
          "en": "Splintered Crystal",
          "ru": "Расколотый кристалл",
          "role": "upgrade",
          "incoming": [
            7
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "SPLINTERED_CRYSTAL",
          "effect": "Малые сосульки",
          "detail": "На схеме несколько карт с названием Splintered Crystal. На записи виден один выбор. При расколе кристалла появляются ещё 4 маленькие сосульки. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref61",
            "ref30"
          ]
        },
        {
          "id": 9,
          "en": "Splintered Crystal",
          "ru": "Расколотый кристалл",
          "role": "upgrade",
          "incoming": [
            8
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SPLINTERED_CRYSTAL_2",
          "effect": "Малые сосульки",
          "detail": "На схеме несколько карт с названием Splintered Crystal. На записи виден один выбор. При расколе кристалла появляются ещё 4 маленькие сосульки. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref61",
            "ref30"
          ]
        },
        {
          "id": 10,
          "en": "Biting Frost",
          "ru": "Жгучий мороз",
          "role": "upgrade",
          "incoming": [
            7
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "BITING_FROST",
          "effect": "−1% макс. HP в секунду",
          "detail": "После заморозки Морозной вспышкой враг теряет 1% максимального запаса здоровья в секунду. Подсказка не уточняет длительность эффекта и ограничения против боссов.",
          "status": "screen",
          "refs": [
            "img18imjs4"
          ]
        },
        {
          "id": 11,
          "en": "Ice Magic Mastery",
          "ru": "Мастерство магии льда",
          "role": "upgrade",
          "incoming": [
            7
          ],
          "level": 21,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "ICE_MAGIC_MASTERY",
          "effect": "Перезарядка короче",
          "detail": "Игроки описывают сокращение перезарядки при сочетании Морозной вспышки и Сосульки. В прохождении этапа 67 указана Морозная вспышка, в январском обсуждении упомянуты оба навыка. Процент и точный список целей ещё нужно сверить с подсказкой.",
          "status": "community",
          "refs": [
            "iceCD",
            "ice56",
            "post1ermgrn",
            "jaIce"
          ],
          "needsCheck": true
        }
      ],
      "kind": "FROSTNOVA",
      "description": "Вспышка замораживает врагов и продолжает наносить урон по области. Пока действует заморозка, враги не могут двигаться.",
      "guide": "guide3"
    },
    {
      "source": 14,
      "en": "Focused Laser",
      "ru": "Сфокусированный лазер",
      "nodes": [
        {
          "id": 1,
          "en": "Focused DMG Boost",
          "ru": "Усиление сфокусированного урона",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FOCUSED_DMG_BOOST",
          "effect": "Урон +60%",
          "detail": "Урон сфокусированного лазера +60%.",
          "status": "video",
          "refs": [
            "ref38",
            "ref16"
          ]
        },
        {
          "id": 2,
          "en": "Laser Refraction",
          "ru": "Преломление лазера",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LASER_REFRACTION",
          "effect": "Преломление луча",
          "detail": "На схеме несколько карт с названием Laser Refraction. На записи виден один выбор. Лазер получает одно дополнительное преломление. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref81",
            "ref82"
          ]
        },
        {
          "id": 3,
          "en": "Laser Refraction",
          "ru": "Преломление лазера",
          "role": "upgrade",
          "incoming": [
            2
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LASER_REFRACTION_2",
          "effect": "Преломление луча",
          "detail": "На схеме несколько карт с названием Laser Refraction. На записи виден один выбор. Лазер получает одно дополнительное преломление. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref81",
            "ref82"
          ]
        },
        {
          "id": 4,
          "en": "Laser Refraction",
          "ru": "Преломление лазера",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "LASER_REFRACTION_3",
          "effect": "Преломление луча",
          "detail": "На схеме несколько карт с названием Laser Refraction. На записи виден один выбор. Лазер получает одно дополнительное преломление. Какая это ступень, по кадру неясно.",
          "status": "stage",
          "refs": [
            "ref81",
            "ref82"
          ]
        },
        {
          "id": 5,
          "en": "Laser Extension",
          "ru": "Продление лазера",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "LASER_EXTENSION",
          "effect": "Ещё 15 срабатываний",
          "detail": "Число срабатываний урона лазера +15. В оригинале DMG Instance. Длительность в секундах не указана.",
          "status": "video",
          "refs": [
            "ref68",
            "ref16",
            "shockScreen"
          ]
        },
        {
          "id": 6,
          "en": "Focal Point",
          "ru": "Точка фокусировки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FOCAL_POINT",
          "effect": "По главной цели +200%",
          "detail": "Основная цель лазера получает дополнительно 200% урона.",
          "status": "video",
          "refs": [
            "ref69",
            "ref16"
          ]
        },
        {
          "id": 7,
          "en": "Focal-Point Blast",
          "ru": "Взрыв в фокусе",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "FOCAL_POINT_BLAST",
          "effect": "Взрыв у главной цели",
          "detail": "В точке основной цели лазер вызывает взрыв.",
          "status": "video",
          "refs": [
            "ref59",
            "ref16",
            "shockScreen"
          ]
        },
        {
          "id": 8,
          "en": "Adjust Focus",
          "ru": "Настройка фокуса",
          "role": "upgrade",
          "incoming": [
            6
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "ADJUST_FOCUS",
          "effect": "Постепенно до 200%",
          "detail": "Урон Точки фокусировки по основным целям постепенно растёт до 200%. Подсказка не уточняет базу расчёта. Складывать этот предел с бонусом Точки фокусировки оснований нет.",
          "status": "screen",
          "refs": [
            "img1abtz0o"
          ]
        },
        {
          "id": 9,
          "en": "Arcane Missile",
          "ru": "Магическая стрела",
          "role": "skill",
          "incoming": [
            6
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 9,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 10,
          "en": "Guided Missile",
          "ru": "Самонаводящаяся стрела",
          "role": "upgrade",
          "incoming": [
            9
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "GUIDED_MISSILE",
          "effect": "Стрелы по главной цели",
          "detail": "Лазер продолжает выпускать в основную цель слабые магические стрелы, наследующие эффект залпа.",
          "status": "video",
          "refs": [
            "ref68",
            "ref16"
          ]
        },
        {
          "id": 11,
          "en": "Arcane Missile",
          "ru": "Магическая стрела",
          "role": "skill",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "linkedTree": 9,
          "effect": "Нужен этот навык",
          "detail": "Для этой связки нужен навык из другой ветки. Нажмите на его название, чтобы посмотреть схему.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 12,
          "en": "Arcane Boost β",
          "ru": "Усиление магии β",
          "role": "upgrade",
          "incoming": [
            11
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ARCANE_BOOST_BETA",
          "effect": "Стрела и фокусировка",
          "detail": "В японском дереве β относится к Магической стреле и Сфокусированному лазеру. В руководстве для новичков описано усиление обоих навыков, но нет буквы варианта и величины бонуса.",
          "status": "community",
          "refs": [
            "jaArc",
            "jaLasers",
            "post199l47w"
          ],
          "needsCheck": true
        }
      ],
      "kind": "FOCUSED",
      "description": "Луч многократно поражает одну цель. После её гибели переключается на ближайшего врага. Перезарядка начинается в конце действия.",
      "guide": "guide2"
    },
    {
      "source": 15,
      "en": "Flame Sphere",
      "ru": "Огненная сфера",
      "nodes": [
        {
          "id": 1,
          "en": "Fireball Blast",
          "ru": "Взрыв огненного шара",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FIREBALL_BLAST",
          "effect": "Урон взрыва +80%",
          "detail": "Урон взрыва огненного шара +80%. В более ранней записи название карты — Flame Sphere Blast.",
          "status": "video",
          "refs": [
            "ref96",
            "ref97",
            "ref57",
            "ref16"
          ]
        },
        {
          "id": 2,
          "en": "Fireball Burst",
          "ru": "Всплеск огненного шара",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FIREBALL_BURST",
          "effect": "Зона взрыва +80%",
          "detail": "Область взрыва огненного шара +80%.",
          "status": "video",
          "refs": [
            "ref94",
            "ref95"
          ]
        },
        {
          "id": 3,
          "en": "Scorching Fireball",
          "ru": "Обжигающий огненный шар",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SCORCHING_FIREBALL",
          "effect": "Ветка горения",
          "detail": "По названию улучшение связано с горением. Урон в секунду и длительность не указаны.",
          "status": "name",
          "refs": []
        },
        {
          "id": 4,
          "en": "Conflagration",
          "ru": "Пожар",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "CONFLAGRATION",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
        },
        {
          "id": 5,
          "en": "Passing Torch",
          "ru": "Передача пламени",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": 5,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "PASSING_TORCH",
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет. Игрок 03.12.2023 сообщил об открытии опции на уровне 5. Действие карты в сообщении не описано.",
          "status": "unknown",
          "refs": [
            "torchDec"
          ]
        },
        {
          "id": 6,
          "en": "Spark",
          "ru": "Искра",
          "role": "upgrade",
          "incoming": [
            1
          ],
          "level": 1,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "FIRE_SPARK",
          "effect": "Выпускает 5 искр",
          "detail": "В обновлении от 18 июня 2024 года огненный шар с этим улучшением выпускает пять искр под более широким углом. Урон каждой искры в заметке не указан.",
          "status": "patch",
          "refs": [
            "june"
          ]
        },
        {
          "id": 7,
          "en": "Fireball Impact",
          "ru": "Удар огненного шара",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FIREBALL_IMPACT",
          "effect": "Урон при попадании +80%",
          "detail": "Урон огненного шара при попадании +80%. Бонус к взрыву указан на отдельной карте.",
          "status": "video",
          "refs": [
            "ref96",
            "ref97",
            "ref38",
            "ref16"
          ]
        },
        {
          "id": 8,
          "en": "Fireball Mastery",
          "ru": "Мастерство огненного шара",
          "role": "upgrade",
          "incoming": [
            1,
            2,
            7
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "FIREBALL_MASTERY",
          "effect": "Проверяется откат",
          "detail": "Игрок обсуждает сокращение перезарядки в сборке с Fireball Mastery и отдельным Fire Magic Mastery. По этому сообщению нельзя выделить эффект каждой карты. Общий бонус сборки здесь не учитывается.",
          "status": "community",
          "refs": [
            "fireCD"
          ],
          "needsCheck": true
        },
        {
          "id": 9,
          "en": "Fireblast",
          "ru": "Огненный взрыв",
          "role": "upgrade",
          "incoming": [
            1,
            2
          ],
          "level": 13,
          "levelStatus": "shown",
          "excludes": [],
          "perk": "FIREBLAST",
          "effect": "Взрыв с ур. 13",
          "detail": "Книга открывает Огненный взрыв на уровне 13. По схеме сначала увеличьте урон взрыва и его область. Игрок с навыком 13-го уровня показал двойной взрыв. Полная последовательность выбора карт и множитель урона неизвестны.",
          "status": "screen",
          "refs": [
            "fireBook",
            "fireDouble",
            "fireOct",
            "fireMay"
          ]
        },
        {
          "id": 10,
          "en": "Serial Fireballs",
          "ru": "Серия огненных шаров",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_FIREBALLS",
          "effect": "Повторный запуск",
          "detail": "Огненный шар запускается ещё раз. В ноябрьской записи Serial Fireballs штраф не указан. В декабре 2023 года карта Serial Flame Spheres показывала −20% урона. Название на схеме повторяется, ступень на видео не видна. В мае 2024 года игрок сообщал, что Серия закрывает Огненный взрыв до уровня 25. В октябре сообщали о сочетании с одним дополнительным пуском. Для нескольких пусков порядок не проверен.",
          "status": "stage",
          "refs": [
            "ref98",
            "ref95",
            "ref32",
            "ref16",
            "ref55",
            "fireMay",
            "fireOct"
          ]
        },
        {
          "id": 11,
          "en": "Serial Fireballs",
          "ru": "Серия огненных шаров",
          "role": "upgrade",
          "incoming": [
            10
          ],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "SERIAL_FIREBALLS_2",
          "effect": "Повторный запуск",
          "detail": "Огненный шар запускается ещё раз. В ноябрьской записи Serial Fireballs штраф не указан. В декабре 2023 года карта Serial Flame Spheres показывала −20% урона. Название на схеме повторяется, ступень на видео не видна. В мае 2024 года игрок сообщал, что Серия закрывает Огненный взрыв до уровня 25. В октябре сообщали о сочетании с одним дополнительным пуском. Для нескольких пусков порядок не проверен.",
          "status": "stage",
          "refs": [
            "ref98",
            "ref95",
            "ref32",
            "ref16",
            "ref55",
            "fireMay",
            "fireOct"
          ]
        },
        {
          "id": 12,
          "en": "Serial Fireballs II",
          "ru": "Серия огненных шаров II",
          "role": "upgrade",
          "incoming": [
            11
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "SERIAL_FIREBALLS_II",
          "effect": "Ещё 2 запуска · урон −30%",
          "detail": "Два дополнительных запуска огненного шара, урон −30%. Порог уровня в схеме неразборчив.",
          "status": "video",
          "refs": [
            "ref99",
            "ref95"
          ]
        },
        {
          "id": 13,
          "en": "Fireblast + Serial Fireballs",
          "ru": "Совместимость огненного взрыва и серии",
          "role": "note",
          "incoming": [],
          "level": 25,
          "levelStatus": "shown",
          "excludes": [],
          "effect": "Снятие ограничений",
          "detail": "На уровне 25 книга указывает снятие требований и ограничения Огненного взрыва, а также прибавку 1 к пробиванию Pyroblast. Какие именно условия отменяются, не перечислено. До уровня 25 есть пример двойного взрыва. Оба порядка выбора Серии и Взрыва требуют проверки.",
          "status": "screen",
          "refs": [
            "fireBook",
            "fireDouble",
            "fireMay",
            "fireOct"
          ]
        }
      ],
      "kind": "FIRE",
      "description": "Огненная сфера взрывается при столкновении с первым врагом и отбрасывает его.",
      "guide": "guide1"
    }
  ],
  "enemies": [
    {
      "species": "GEL",
      "hp": 100,
      "speed": 100,
      "impact": 100,
      "resistance": {},
      "shields": 0,
      "immune": []
    },
    {
      "species": "BAT",
      "hp": 65,
      "speed": 170,
      "impact": 70,
      "resistance": {
        "NOVA": 25,
        "RAY": -20
      },
      "shields": 0,
      "immune": []
    },
    {
      "species": "GOLEM",
      "hp": 185,
      "speed": 65,
      "impact": 150,
      "resistance": {
        "RAY": 55,
        "NOVA": -25
      },
      "shields": 0,
      "immune": [
        "PUSH"
      ]
    },
    {
      "species": "FROST",
      "hp": 120,
      "speed": 85,
      "impact": 100,
      "resistance": {
        "ICE": 80,
        "SOLAR": -50
      },
      "shields": 0,
      "immune": [
        "FREEZE",
        "SLOW"
      ]
    },
    {
      "species": "EMBER",
      "hp": 90,
      "speed": 125,
      "impact": 110,
      "resistance": {
        "SOLAR": 90,
        "ICE": -40
      },
      "shields": 0,
      "immune": [
        "STUN"
      ]
    },
    {
      "species": "WARDEN",
      "hp": 130,
      "speed": 90,
      "impact": 120,
      "resistance": {
        "PULSE": 40
      },
      "shields": 2,
      "immune": [
        "PUSH",
        "STUN"
      ]
    }
  ],
  "sources": {
    "ice": {
      "title": "Снимок игры · Ice Pick, ур. 9",
      "url": "https://i.redd.it/deqhzeur2vfc1.png"
    },
    "chain": {
      "title": "Снимок игры · Current Conduction, ур. 17",
      "url": "https://i.redd.it/9gxcl1kkulwc1.png"
    },
    "base": {
      "title": "Basic Skill Information · 14.12.2023",
      "url": "https://preview.redd.it/wff40c33q66c1.jpg?width=1200&format=pjpg&auto=webp&s=cea53fd2b9ba72322aa4f19554dc7b1dd1c73506"
    },
    "wind": {
      "title": "Схема Hurricane · 17.01.2024",
      "url": "https://preview.redd.it/s1y30qkc2zcc1.jpg?width=1200&format=pjpg&auto=webp&s=43c89f4e43a7eefd5bbdac783087ba5ecd30ddbc"
    },
    "ball": {
      "title": "Схема Lightning Ball · 17.01.2024",
      "url": "https://preview.redd.it/4ao1cd6f2zcc1.jpg?width=1200&format=pjpg&auto=webp&s=1d29efecf7decc2713b314c11295943c21751dbf"
    },
    "tornado": {
      "title": "Схема Tornado · 10.01.2024",
      "url": "https://preview.redd.it/bpubi3dmqdbc1.jpg?width=1200&format=pjpg&auto=webp&s=8f52905f47310e4d1e2349ba1e8ab13cff9549aa"
    },
    "june": {
      "title": "Изменения от 18.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dhn5v8/doodle_magic_weekly_maintenance_update_on_june/"
    },
    "shock": {
      "title": "Изменения от 11.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dccn4a/doodle_magic_weekly_maintenance_update_on_june/"
    },
    "old": {
      "title": "Ранние сочетания · 22.11.2023",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1813695/game_guide_20_skill_guide/"
    },
    "iceJ": {
      "title": "Японское дерево сообщества · 07.04.2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L327-L389"
    },
    "ja": {
      "title": "Японское дерево сообщества · 07.04.2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L744-L777"
    },
    "guide1": {
      "title": "Advanced Skill Info 1.0 · 28.12.2023",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18statb/advanced_skill_information_10/"
    },
    "guide2": {
      "title": "Advanced Skill Info 2.0 · 04.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18y9mei/advanced_skill_information_20/"
    },
    "guide3": {
      "title": "Advanced Skill Info 3.0 · 10.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1934uzg/advanced_skill_information_30/"
    },
    "guide4": {
      "title": "Advanced Skill Info 4.0 · 17.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/198t4of/advanced_skill_information_40/"
    },
    "ref15": {
      "title": "Кадр 03:02 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=182"
    },
    "ref16": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/189zq55/"
    },
    "ref17": {
      "title": "Кадр 00:49 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=49"
    },
    "ref18": {
      "title": "Снимок игры · 04.05.2024",
      "url": "https://preview.redd.it/gph05v8rqbyc1.jpg?width=854&format=pjpg&auto=webp&s=7a0988baa43f1ca63efe0d2d54733c4af8b41aff"
    },
    "ref19": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cjq9j3/"
    },
    "ref20": {
      "title": "Кадр 02:01 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=121"
    },
    "ref21": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/199tzm9/"
    },
    "ref22": {
      "title": "Кадр 01:16 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=76"
    },
    "ref23": {
      "title": "Кадр 00:01 · 18.01.2024",
      "url": "https://v.redd.it/6hoidrryy4dc1/DASH_720.mp4#t=1"
    },
    "ref24": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/199iu0r/"
    },
    "ref25": {
      "title": "Кадр 02:25 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=145"
    },
    "ref26": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/188fakm/"
    },
    "ref27": {
      "title": "Кадр 03:19 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=199"
    },
    "ref28": {
      "title": "Кадр 01:10 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=70"
    },
    "ref29": {
      "title": "Кадр 03:03 · 09.06.2024",
      "url": "https://v.redd.it/fxwbv8q6mm5d1/DASH_720.mp4#t=183"
    },
    "ref30": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dc6vws/"
    },
    "ref31": {
      "title": "Кадр 02:32 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=152"
    },
    "ref32": {
      "title": "Кадр 01:56 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=116"
    },
    "ref33": {
      "title": "Кадр 00:01 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=1"
    },
    "ref34": {
      "title": "Кадр 00:45 · 22.12.2023",
      "url": "https://v.redd.it/7e7m7vuqws7c1/DASH_720.mp4#t=45"
    },
    "ref35": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18o9m5y/"
    },
    "ref36": {
      "title": "Кадр 02:17 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=137"
    },
    "ref37": {
      "title": "Кадр 00:02 · 22.12.2023",
      "url": "https://v.redd.it/7e7m7vuqws7c1/DASH_720.mp4#t=2"
    },
    "ref38": {
      "title": "Кадр 00:57 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=57"
    },
    "ref39": {
      "title": "Кадр 03:35 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=215"
    },
    "ref40": {
      "title": "Кадр 00:38 · 11.02.2024",
      "url": "https://v.redd.it/0lvlekr3nzhc1/DASH_720.mp4#t=38"
    },
    "ref41": {
      "title": "Снимок игры · 08.02.2024",
      "url": "https://i.redd.it/m9oemvy4bchc1.jpeg"
    },
    "ref42": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1alsuys/"
    },
    "ref43": {
      "title": "Кадр 01:02 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=62"
    },
    "ref44": {
      "title": "Кадр 00:35 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=35"
    },
    "ref45": {
      "title": "Кадр 02:06 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=126"
    },
    "ref46": {
      "title": "Кадр 00:54 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=54"
    },
    "ref47": {
      "title": "Кадр 01:40,5 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=100.5"
    },
    "ref48": {
      "title": "Кадр 01:02 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=62"
    },
    "ref49": {
      "title": "Кадр 02:58 · 01.12.2023",
      "url": "https://v.redd.it/ptz096wyfp3c1/DASH_720.mp4#t=178"
    },
    "ref50": {
      "title": "Кадр 02:30 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=150"
    },
    "ref51": {
      "title": "Снимок игры · 25.02.2024",
      "url": "https://i.redd.it/c85pbro7lqkc1.jpeg"
    },
    "ref52": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1azoeav/"
    },
    "ref53": {
      "title": "Кадр 00:00 · 01.04.2024",
      "url": "https://v.redd.it/0pxb5q2wmurc1/DASH_720.mp4#t=0"
    },
    "ref54": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1bt0nun/"
    },
    "ref55": {
      "title": "Кадр 00:34 · 12.03.2024",
      "url": "https://v.redd.it/s99fjkif3unc1/DASH_720.mp4#t=34"
    },
    "ref56": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1bcox0t/"
    },
    "ref57": {
      "title": "Кадр 02:07 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=127"
    },
    "ref58": {
      "title": "Кадр 03:51 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=231"
    },
    "ref59": {
      "title": "Кадр 04:11 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=251"
    },
    "ref60": {
      "title": "Кадр 01:11 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=71"
    },
    "ref61": {
      "title": "Кадр 02:58 · 09.06.2024",
      "url": "https://v.redd.it/fxwbv8q6mm5d1/DASH_720.mp4#t=178"
    },
    "ref62": {
      "title": "Кадр 00:01 · 09.01.2024",
      "url": "https://v.redd.it/8b9zrycwfgbc1/DASH_720.mp4#t=1"
    },
    "ref63": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/192l4kz/"
    },
    "ref64": {
      "title": "Кадр 00:21,5 · 05.04.2024",
      "url": "https://v.redd.it/g32pw5q10rsc1/DASH_720.mp4#t=21.5"
    },
    "ref65": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1bwx25m/"
    },
    "ref66": {
      "title": "Кадр 01:53 · 26.01.2024",
      "url": "https://v.redd.it/pestouajfvec1/DASH_720.mp4#t=113"
    },
    "ref67": {
      "title": "Кадр 01:45 · 18.01.2024",
      "url": "https://v.redd.it/73bxo7uu58dc1/DASH_720.mp4#t=105"
    },
    "ref68": {
      "title": "Кадр 03:18 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=198"
    },
    "ref69": {
      "title": "Кадр 00:25 · 03.12.2023",
      "url": "https://v.redd.it/8caoj31zh44c1/DASH_720.mp4#t=25"
    },
    "ref70": {
      "title": "Кадр 00:01 · 11.02.2024",
      "url": "https://v.redd.it/0lvlekr3nzhc1/DASH_720.mp4#t=1"
    },
    "ref71": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1aocufn/"
    },
    "ref72": {
      "title": "Кадр 00:52 · 11.02.2024",
      "url": "https://v.redd.it/2rjq8h7wpzhc1/DASH_720.mp4#t=52"
    },
    "ref73": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1aod6pg/"
    },
    "ref74": {
      "title": "Кадр 00:16 · 20.02.2024",
      "url": "https://v.redd.it/xp9gpmdllpjc1/DASH_720.mp4#t=16"
    },
    "ref75": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1avdn1l/"
    },
    "ref76": {
      "title": "Кадр 00:20 · 23.03.2024",
      "url": "https://v.redd.it/refanu4bg4qc1/DASH_720.mp4#t=20"
    },
    "ref77": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1bly9pi/"
    },
    "ref78": {
      "title": "Кадр 00:01 · 11.02.2024",
      "url": "https://v.redd.it/2rjq8h7wpzhc1/DASH_720.mp4#t=1"
    },
    "ref79": {
      "title": "Кадр 00:01 · 10.02.2024",
      "url": "https://v.redd.it/tuatu6zv1uhc1/DASH_720.mp4#t=1"
    },
    "ref80": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1ans0qq/"
    },
    "ref81": {
      "title": "Кадр 02:31 · 26.01.2024",
      "url": "https://v.redd.it/pestouajfvec1/DASH_720.mp4#t=151"
    },
    "ref82": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1abwo1o/"
    },
    "ref83": {
      "title": "Кадр 04:14 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=254"
    },
    "ref84": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cdxvjq/"
    },
    "ref85": {
      "title": "Кадр 00:29 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=29"
    },
    "ref86": {
      "title": "Кадр 04:52 · 11.02.2024",
      "url": "https://v.redd.it/0iq9svx4qzhc1/DASH_720.mp4#t=292"
    },
    "ref87": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1aod8vi/"
    },
    "ref88": {
      "title": "Кадр 00:35 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=35"
    },
    "ref89": {
      "title": "Кадр 05:07 · 11.02.2024",
      "url": "https://v.redd.it/0iq9svx4qzhc1/DASH_720.mp4#t=307"
    },
    "ref90": {
      "title": "Кадр 00:18 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=18"
    },
    "ref91": {
      "title": "Кадр 01:44 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=104"
    },
    "ref92": {
      "title": "Кадр 00:08 · 26.04.2024",
      "url": "https://v.redd.it/bucsgd0obwwc1/DASH_720.mp4#t=8"
    },
    "ref93": {
      "title": "Кадр 04:22 · 11.02.2024",
      "url": "https://v.redd.it/0iq9svx4qzhc1/DASH_720.mp4#t=262"
    },
    "ref94": {
      "title": "Кадр 00:45 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=45"
    },
    "ref95": {
      "title": "Публикация на Reddit",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1gmvl0u/"
    },
    "ref96": {
      "title": "Кадр 01:23 · 21.10.2024",
      "url": "https://v.redd.it/eu6im6yft4wd1/DASH_720.mp4#t=83"
    },
    "ref97": {
      "title": "Обсуждение записи",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1g8t609/"
    },
    "ref98": {
      "title": "Кадр 00:16 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=16"
    },
    "ref99": {
      "title": "Кадр 00:34 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=34"
    },
    "ref100": {
      "title": "Кадр 00:01 · 24.04.2024",
      "url": "https://v.redd.it/qy7wee3owewc1/DASH_720.mp4#t=1"
    },
    "ref101": {
      "title": "Обсуждение записи",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cbvosj/"
    },
    "ref102": {
      "title": "Обновление · 21.12.2023",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18miza4/maintenance_notice/"
    },
    "ref103": {
      "title": "Обсуждение · Singular Point",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cy9qtp/comment/l5882qv/"
    },
    "1hjz02z_99": {
      "title": "Кадр 01:39 · 22.12.2024",
      "url": "https://v.redd.it/bex3fpxmne8e1/DASH_720.mp4#t=99"
    },
    "1hjz02z_295": {
      "title": "Кадр 04:55 · 22.12.2024",
      "url": "https://v.redd.it/bex3fpxmne8e1/DASH_720.mp4#t=295"
    },
    "1kvg8km_77": {
      "title": "Кадр 01:17 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=77"
    },
    "1hjz02z_107": {
      "title": "Кадр 01:47 · 22.12.2024",
      "url": "https://v.redd.it/bex3fpxmne8e1/DASH_720.mp4#t=107"
    },
    "1kvg8km_97": {
      "title": "Кадр 01:37 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=97"
    },
    "1hjz02z_245": {
      "title": "Кадр 04:05 · 22.12.2024",
      "url": "https://v.redd.it/bex3fpxmne8e1/DASH_720.mp4#t=245"
    },
    "1kvg8km_161": {
      "title": "Кадр 02:41 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=161"
    },
    "1hjz02z_127": {
      "title": "Кадр 02:07 · 22.12.2024",
      "url": "https://v.redd.it/bex3fpxmne8e1/DASH_720.mp4#t=127"
    },
    "1j5s7w1_21": {
      "title": "Кадр 00:21 · 07.03.2025",
      "url": "https://v.redd.it/xsnd8e9elane1/DASH_720.mp4#t=21"
    },
    "1ifzll8_49": {
      "title": "Сопротивление сети · 00:49 · 02.02.2025",
      "url": "https://v.redd.it/l37ekj64uqge1/DASH_720.mp4#t=49"
    },
    "1ifzll8_98": {
      "title": "Кадр 01:38 · 02.02.2025",
      "url": "https://v.redd.it/l37ekj64uqge1/DASH_720.mp4#t=98"
    },
    "img1bjw9ud": {
      "title": "Перегрузка сети · 21.03.2024",
      "url": "https://i.redd.it/authqzmyplpc1.jpeg"
    },
    "img1abtz0o": {
      "title": "Настройка фокуса · 26.01.2024",
      "url": "https://i.redd.it/pgxecmv7vuec1.jpeg"
    },
    "post1ermgrn": {
      "title": "Прохождение этапа 67 · 13.08.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1ermgrn/"
    },
    "post199l47w": {
      "title": "Советы новичкам · 18.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/199l47w/beginners_tips/"
    },
    "post1fd6vis": {
      "title": "Обновление · 11.09.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fd6vis/doodle_magic_weekly_maintenance_update_on/"
    },
    "img1ewjdyu": {
      "title": "Книга навыков · 20.08.2024",
      "url": "https://i.redd.it/nqfocea34qjd1.jpeg"
    },
    "crescent3": {
      "title": "Книга навыков · 16.07.2024",
      "url": "https://preview.redd.it/nhmvbe9goycd1.png?width=1080&format=pjpg&auto=webp&s=4924aa8b8556229caf1d59f778dbf7fe1ad7808e"
    },
    "img1p6juql": {
      "title": "Раздел Hard · 25.11.2025",
      "url": "https://i.redd.it/uw7gs4li2g3g1.jpeg"
    },
    "post1bhhrsu": {
      "title": "Открытие ХМ · 19.03.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1bhhrsu/doodle_magic_serverclose_update_on_mar_19th_2024/"
    },
    "post1c4anki": {
      "title": "Расширение ХМ · 16.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c4anki/doodle_magic_weekly_maintenance_update_on_apr/"
    },
    "post1dn2cak": {
      "title": "Обновление · 25.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dn2cak/doodle_magic_weekly_maintenance_update_on_june/"
    },
    "post1dxx8zx": {
      "title": "Обновление · 09.07.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dxx8zx/doodle_magic_weekly_maintenance_update_on_july/"
    },
    "postlr96wgq": {
      "title": "Этапы по данным игрока · 10.10.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1g0anqt/best_hard_mode_skills/lr96wgq/"
    },
    "img1gmpx4q": {
      "title": "Blazing Fireball · 08.11.2024",
      "url": "https://i.redd.it/vqq1mrui4qzd1.jpeg"
    },
    "postnan0x1o": {
      "title": "Наблюдения игрока · 25.08.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1mixwbi/hard_mode_skills_upgrade_conditions/nan0x1o/"
    },
    "1kvg8km_51": {
      "title": "Кадр 00:51 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=51"
    },
    "1kvg8km_247": {
      "title": "Кадр 04:07 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=247"
    },
    "1kvg8km_275": {
      "title": "Кадр 04:35 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=275"
    },
    "1kvg8km_225": {
      "title": "Кадр 03:45 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=225"
    },
    "1kvg8km_287": {
      "title": "Кадр 04:47 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=287"
    },
    "1kvg8km_57": {
      "title": "Кадр 00:57 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=57"
    },
    "1gmvl0u_1": {
      "title": "Кадр 00:01 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=1"
    },
    "1kvg8km_125": {
      "title": "Кадр 02:05 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=125"
    },
    "1gmvl0u_68": {
      "title": "Кадр 01:08 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=68"
    },
    "1gmvl0u_45": {
      "title": "Кадр 00:45 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=45"
    },
    "1gmvl0u_33": {
      "title": "Кадр 00:33 · 08.11.2024",
      "url": "https://v.redd.it/54s2lky9crzd1/DASH_720.mp4#t=33"
    },
    "1ifzll8_21": {
      "title": "Кадр 00:21 · 02.02.2025",
      "url": "https://v.redd.it/l37ekj64uqge1/DASH_720.mp4#t=21"
    },
    "1kvg8km_49": {
      "title": "Кадр 00:49 · 25.05.2025",
      "url": "https://v.redd.it/olnn8yk4k03f1/DASH_720.mp4#t=49"
    },
    "post1p6juql": {
      "title": "Обсуждение ХМ · 25.11.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1p6juql/"
    },
    "img18imjs4": {
      "title": "Книга навыков · 14.12.2023",
      "url": "https://i.redd.it/9c3918fzmc6c1.jpeg"
    },
    "img1amtgi8": {
      "title": "Шаровая молния · 09.02.2024",
      "url": "https://i.redd.it/arf1wzcmglhc1.jpeg"
    },
    "cpPaths": {
      "title": "Две формы импульса · 01.12.2025",
      "url": "https://i.redd.it/s7yt930sli4g1.jpeg"
    },
    "blizArea": {
      "title": "Область и заморозка · 01.12.2025",
      "url": "https://i.redd.it/jryog5etli4g1.jpeg"
    },
    "blizDamage": {
      "title": "Циклоны · 01.12.2025",
      "url": "https://i.redd.it/bxlbveiuli4g1.jpeg"
    },
    "blizHits": {
      "title": "Попадания и повтор · 01.12.2025",
      "url": "https://i.redd.it/a5m55lqvli4g1.jpeg"
    },
    "chargeMap": {
      "title": "Схема рывка · 29.01.2026",
      "url": "https://i.redd.it/fo4n6o5yccgg1.jpeg"
    },
    "stormMap": {
      "title": "Схема бури · 29.01.2026",
      "url": "https://i.redd.it/b2cn6sbzccgg1.jpeg"
    },
    "sawMap": {
      "title": "Схема пилы · 29.01.2026",
      "url": "https://i.redd.it/vpkufcn0dcgg1.jpeg"
    },
    "iceCD": {
      "title": "Обсуждение отката · 17.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1992t3b/comment/kibw2sd/"
    },
    "lightwave": {
      "title": "Прохождение этапов 33–34 · 22.02.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1ax4fai/comment/krngbjp/"
    },
    "wavePath": {
      "title": "Выбор карт · сентябрь 2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fg0hym/comment/ln20m07/"
    },
    "blizHM": {
      "title": "Метель в ХМ · 28.03.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1jm0d6a/comment/mk895ze/"
    },
    "gravity": {
      "title": "Обсуждение сочетаний ХМ · 28.11.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1p6juql/comment/nr7wgfa/"
    },
    "gravityBuild": {
      "title": "Сборка игрока · 08.09.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1n85xwf/comment/nd2egvz/"
    },
    "logPath": {
      "title": "Порядок выбора · 20.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c8pevn/comment/l0hfkup/"
    },
    "logBlock": {
      "title": "Свойство бревна · 20.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c8pevn/comment/l0gnvyw/"
    },
    "bombLevel": {
      "title": "Уровень оглушения · 28.02.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1b2a6nc/comment/ksk9ag8/"
    },
    "waveBeam": {
      "title": "Вид луча · 21.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c7n1dz/comment/l0o3fpx/"
    },
    "fireCD": {
      "title": "Обсуждение сборки · 08.10.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fz6y8e/comment/lr0e9a2/"
    },
    "burnLog": {
      "title": "Поджог бревна · 25.01.2024",
      "url": "https://i.redd.it/7m4sl3my5oec1.jpeg"
    },
    "burnMeteor": {
      "title": "Угли метеорита · 25.01.2024",
      "url": "https://i.redd.it/qvbymsh16oec1.jpeg"
    },
    "beam": {
      "title": "Луч в бою · 20.04.2024",
      "url": "https://i.redd.it/pou9c7kq2qvc1.jpeg"
    },
    "beamBuild": {
      "title": "Карты луча · 21.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c94739/comment/l0jbzqc/"
    },
    "stunBomb": {
      "title": "Оглушение и ледяные куклы · 13.03.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18ub750/comment/kuntkff/"
    },
    "flameArrow": {
      "title": "Горение · 29.02.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1aw199q/comment/ksmhyv2/"
    },
    "fireOrder": {
      "title": "Превращение стрелы · 07.03.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1b8xtyn/comment/ktsmp6r/"
    },
    "flameImmune": {
      "title": "Сопротивление горению · 04.03.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1b5yovp/comment/kt93e3n/"
    },
    "arcaneDmg": {
      "title": "Магия и молнии · 24.02.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1axa2p5/comment/kryzi6e/"
    },
    "bothLasers": {
      "title": "Бонус к двум лазерам · 17.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/198htbe/comment/ki8yqyo/"
    },
    "meteorDrops": {
      "title": "Угли и метеориты · 02.11.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1o3ncnz/comment/nmnxiey/"
    },
    "fireBuild": {
      "title": "Мастерство огня · 04.10.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fvszl6/comment/lqbb2uq/"
    },
    "soulBlast": {
      "title": "Взрыв в бою · 23.09.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1nocczk/comment/nfstvkn/"
    },
    "netChain": {
      "title": "Молнии от сети · 31.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1aezo8s/comment/kob0qzy/"
    },
    "jaArc": {
      "title": "Пары α и β · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L239-L250"
    },
    "jaLasers": {
      "title": "Пары β и γ · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L625-L636"
    },
    "jaPulse": {
      "title": "Пары с импульсом · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L547-L558"
    },
    "jaLog": {
      "title": "Расширение бревна · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L488-L493"
    },
    "jaBolt": {
      "title": "Связь с Ударом молнии · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L736-L740"
    },
    "jaBeam": {
      "title": "Две ветви лазера · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L567-L583"
    },
    "jaIce": {
      "title": "Магия льда · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L666-L690"
    },
    "jaFlame": {
      "title": "Огненная стрела · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L231-L238"
    },
    "jaPen": {
      "title": "Пробивание и заряд · Япония, 2024",
      "url": "https://github.com/YutaUra/doodlemagic-skill-tree/blob/57a21cd868c103901f7d5c10c06ceb9940f56523/src/modules/skill-tree/modules/skill/magic.ts#L202-L216"
    },
    "shockScreen": {
      "title": "Четыре карты · 03.01.2024",
      "url": "https://i.redd.it/659mz2kga8ac1.jpeg"
    },
    "multi2": {
      "title": "Множественный ураган II · 13.03.2025",
      "url": "https://i.redd.it/dspuq7voijoe1.jpeg"
    },
    "ice56": {
      "title": "Сборка для этапа 56 · 20.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1gv7oh3/comment/ly47td8/"
    },
    "charge10": {
      "title": "Открытие рывка · 06.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1d9hfzv/comment/l7g6gx3/"
    },
    "barrageReport": {
      "title": "Изменение рывка · 06.08.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1mixwbi/"
    },
    "fireSet": {
      "title": "Огненная сборка · 08.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1gmpx4q/"
    },
    "icicleFeedback": {
      "title": "Уточнение игрока · 16.12.2026",
      "url": "https://github.com/konovar68/doodle-lab-site#icicle"
    },
    "fireBook": {
      "title": "Книга навыков · 07.10.2024",
      "url": "https://i.redd.it/g7fswymgqetd1.jpg"
    },
    "fireDouble": {
      "title": "Два взрыва · 07.10.2024",
      "url": "https://i.redd.it/vguc1zmgqetd1.jpg"
    },
    "fireMay": {
      "title": "Серия до взрыва · 18.05.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cug4ag/comment/l4lw6gq/"
    },
    "fireOct": {
      "title": "Дополнительный пуск · 09.10.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fyk2qm/comment/lr0z2rk/"
    },
    "afterVoltage": {
      "title": "Порядок выбора · 24.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c7xfp4/comment/l10yj2d/"
    },
    "chainThird": {
      "title": "Версия с параличом · 29.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1h1s1sx/comment/lzhrv9t/"
    },
    "chainTwo": {
      "title": "Версия без паралича · 29.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1h1s1sx/comment/lzhtvmt/"
    },
    "stormCombined": {
      "title": "Объединение карт · 28.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1h1s1sx/comment/lzfgi6m/"
    },
    "stormCost": {
      "title": "Одна карта · 29.11.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1h1s1sx/comment/lzhrnim/"
    },
    "endStorm": {
      "title": "Эффект в конце · 11.04.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1c1pw36/"
    },
    "twoStorms": {
      "title": "Сочетание вихрей · 07.05.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cmni8e/"
    },
    "twoStorms2": {
      "title": "Сочетание вихрей · 16.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dfdueq/comment/l8vb8p7/"
    },
    "twoPath": {
      "title": "Путь к двум вихрям · 14.06.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dfz4xm/comment/l8n8mxg/"
    },
    "pulseRate": {
      "title": "Частота ударов · 15.05.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cp4dic/comment/l44ecps/"
    },
    "pulseDelay": {
      "title": "Перезарядка · 14.05.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1cp4dic/comment/l40h1ya/"
    },
    "strafeSweep": {
      "title": "Движение луча · 03.01.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/18xt4um/comment/kg6gjwy/"
    },
    "strafeReq": {
      "title": "Условия обстрела · 26.05.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1coj5ow/comment/l5q59wb/"
    },
    "strafeReport": {
      "title": "Другой путь · 14.09.2024",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1fgnfj8/comment/ln39gs8/"
    },
    "strafeGem": {
      "title": "Эффект самоцвета · 10.02.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1ilogvy/comment/mc0dspp/"
    },
    "chainVideo": {
      "title": "Проводимость · 01:09 · 02.02.2025",
      "url": "https://v.redd.it/l37ekj64uqge1/DASH_720.mp4#t=69"
    },
    "torchDec": {
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/187qhee/comment/kbspmwk/",
      "title": "Передача пламени · игрок · 03.12.2023"
    },
    "comboJune": {
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1dfz4xm/comment/l8n00f1/",
      "title": "Связи навыков · игрок · 14.06.2024"
    },
    "solarPatch": {
      "title": "App Store · 1.21.1 · 04.06.2026",
      "url": "https://apps.apple.com/us/app/doodle-magic-wizard-vs-slime/id6467103305"
    },
    "soulPatch": {
      "title": "App Store · 1.8.1 · 24.12.2024",
      "url": "https://apps.apple.com/us/app/doodle-magic-wizard-vs-slime/id6467103305"
    },
    "solarVideo": {
      "title": "Видео игрока · Solar, 130F · 01.10.2026",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1wvelj2/"
    },
    "solo90": {
      "title": "Solo 90 · 28.11.2025",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1p8vvbd/"
    },
    "solo100": {
      "title": "Solo 100 · 01.02.2026",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1qsyyiu/"
    },
    "solo110": {
      "title": "Solo 110 · 06.02.2026",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1qxeyd1/"
    },
    "solo120": {
      "title": "Solo 120 · 09.02.2026",
      "url": "https://www.reddit.com/r/Doodle_Magic/comments/1qzx2kv/"
    },
    "solo90card": {
      "title": "Solo 90 · 28.11.2025 · 2:53",
      "url": "https://v.redd.it/8453qqwt904g1/CMAF_480.mp4#t=173.25"
    },
    "solo100card": {
      "title": "Solo 100 · 01.02.2026 · 0:51",
      "url": "https://v.redd.it/oxxs3awz0wgg1/CMAF_480.mp4#t=51.42"
    },
    "kr5858531": {
      "title": "Naver · 08.04.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/5858531"
    },
    "kr6700235": {
      "title": "Naver · 23.09.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/6700235"
    },
    "kr6208365": {
      "title": "Naver · 17.06.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/6208365"
    },
    "kr6817483": {
      "title": "Naver · 21.10.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/6817483"
    },
    "kr7069244": {
      "title": "Naver · 16.12.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/7069244"
    },
    "kr5825754": {
      "title": "Naver · 01.04.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/5825754"
    },
    "kr5700416": {
      "title": "Naver · 04.03.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/5700416"
    },
    "kr6994644": {
      "title": "Naver · 25.11.2025",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/6994644"
    },
    "kr8525763": {
      "title": "Naver · 01.12.2026",
      "url": "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/8525763"
    }
  },
  "costs": {
    "shards": [
      75,
      150,
      225,
      300,
      375,
      525,
      675,
      825,
      975,
      1125,
      1350,
      1575,
      1800,
      2025,
      2250,
      2550,
      2850,
      3150,
      3450,
      3750,
      4200,
      4650,
      5100,
      5550,
      6000,
      8000,
      10000,
      12000,
      14000,
      16000,
      19000,
      22000,
      25000,
      30000,
      35000,
      40000,
      45000,
      50000,
      55000,
      60000
    ],
    "coins": [
      500,
      1000,
      1500,
      2000,
      2500,
      3500,
      4500,
      5500,
      6500,
      7500,
      9000,
      10500,
      12000,
      13500,
      15000,
      17000,
      19000,
      21000,
      23000,
      25000,
      28000,
      31000,
      34000,
      37000,
      40000,
      60000,
      80000,
      100000,
      120000,
      140000,
      160000,
      180000,
      200000,
      250000,
      300000,
      350000,
      400000,
      450000,
      500000,
      550000
    ],
    "books": [
      10,
      11,
      17,
      28,
      43,
      62,
      86,
      114,
      147,
      184,
      226,
      272,
      322,
      377,
      437,
      501,
      572,
      647,
      727
    ]
  },
  "hardRefs": [
    "post1bhhrsu",
    "post1c4anki",
    "img1p6juql",
    "gravity",
    "gravityBuild"
  ],
  "hard": [
    {
      "source": 16,
      "hard": true,
      "kind": "CRESCENT",
      "ru": "Серповидный импульс",
      "en": "Crescent Pulse",
      "description": "Магический снаряд наносит урон первому задетому врагу и отбрасывает его. По снимку игрока навык открылся после ХМ 5. Уровни в блоках относятся к книге навыков. Числа из боевых подсказок могут учитывать уже полученные усиления. На коллаже игроков показаны две формы. Пробивной импульс встречается в обеих ветках.",
      "guide": "img1ewjdyu",
      "refs": [
        "crescent3",
        "1kvg8km_51",
        "cpPaths"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Несколько импульсов",
          "en": "Multi Crescent Pulse",
          "role": "card",
          "level": 1,
          "levelStatus": "shown",
          "incoming": [],
          "excludes": [],
          "effect": "Ещё 2 пуска",
          "detail": "На уровне 1 карта добавляется в выбор. В записи мая 2025 года она даёт два дополнительных пуска. Размер начального штрафа в книге не указан.",
          "status": "video",
          "refs": [
            "1kvg8km_247",
            "img1ewjdyu",
            "cpPaths"
          ]
        },
        {
          "id": 2,
          "ru": "Отмена штрафа",
          "en": "Multi Crescent Pulse",
          "role": "book",
          "level": 5,
          "levelStatus": "shown",
          "incoming": [],
          "excludes": [],
          "effect": "Без снижения урона",
          "detail": "С 5-го уровня выбор нескольких импульсов больше не уменьшает урон. Это постоянное изменение карты в книге.",
          "status": "screen",
          "refs": [
            "img1ewjdyu"
          ]
        },
        {
          "id": 3,
          "ru": "Расширение импульса",
          "en": "Crescent Pulse Expansion",
          "role": "card",
          "level": 9,
          "levelStatus": "shown",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +240% · зона шире",
          "detail": "С уровня 9 доступна карта расширения. В записи боя она увеличивает урон на 240%, отбрасывание на 200% и область поражения. Числа для области нет.",
          "status": "video",
          "refs": [
            "1kvg8km_275",
            "img1ewjdyu",
            "cpPaths"
          ]
        },
        {
          "id": 4,
          "ru": "Усиление импульса",
          "en": "Crescent Pulse DMG Boost",
          "role": "card",
          "level": 13,
          "levelStatus": "shown",
          "incoming": [],
          "excludes": [],
          "effect": "На записи урон +120%",
          "detail": "На уровне 13 книга усиливает эту карту. На записи боя карта даёт +120% урона. Отдельный вклад уровня 13 и исходный бонус не указаны.",
          "status": "video",
          "refs": [
            "1kvg8km_225",
            "img1ewjdyu"
          ]
        },
        {
          "id": 5,
          "ru": "Заряженный импульс",
          "en": "Charging Crescent Pulse",
          "role": "card",
          "level": 17,
          "levelStatus": "shown",
          "incoming": [
            3,
            7,
            8
          ],
          "excludes": [],
          "effect": "Мощнее, но ближе и реже",
          "detail": "На уровне 17 книга добавляет карту в выбор. По боевой подсказке удар становится мощнее, дальность сокращается, перезарядка длится дольше. Чисел для этих изменений нет.",
          "status": "screen",
          "refs": [
            "cpPaths",
            "crescent3"
          ],
          "pathRef": "cpPaths"
        },
        {
          "id": 6,
          "ru": "Серия импульсов",
          "en": "Serial Crescent Pulse",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Ещё 1 пуск",
          "detail": "Импульс выпускается ещё один раз.",
          "status": "video",
          "refs": [
            "1kvg8km_225",
            "cpPaths"
          ]
        },
        {
          "id": 7,
          "ru": "Обжигающий импульс",
          "en": "Scorching Crescent Pulse",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +30% · огонь 2 с",
          "detail": "Урон импульса увеличивается на 30%. Поджигает задетых врагов на 2 секунды.",
          "status": "video",
          "refs": [
            "1kvg8km_225",
            "cpPaths"
          ]
        },
        {
          "id": 8,
          "ru": "Пробивной импульс",
          "en": "Penetrating Crescent Pulse",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Пробивание +8 · урон +30%",
          "detail": "Пробивание импульса увеличивается на 8, урон повышается на 30%.",
          "status": "video",
          "refs": [
            "1kvg8km_287",
            "cpPaths"
          ]
        },
        {
          "id": 9,
          "ru": "Залп импульсов",
          "en": "Crescent Pulse Volley",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Снаряды +3",
          "detail": "Добавляет три снаряда к залпу. Карты серии и нескольких импульсов меняют число пусков.",
          "status": "video",
          "refs": [
            "1kvg8km_287",
            "cpPaths"
          ]
        },
        {
          "id": 10,
          "ru": "Шквал импульсов",
          "en": "Crescent Pulse Blow",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            8,
            6,
            1,
            9
          ],
          "excludes": [],
          "effect": "Урон вдвое ниже",
          "detail": "Урон импульса уменьшается вдвое, перезарядка длится дольше. Усиливаются эффекты залпа и серии. Точное число дополнительных снарядов и пусков не указано.",
          "status": "screen",
          "refs": [
            "cpPaths"
          ],
          "pathRef": "cpPaths"
        }
      ]
    },
    {
      "source": 17,
      "hard": true,
      "kind": "CHARGE",
      "ru": "Огненный рывок",
      "en": "Flame Charge",
      "description": "По сообщению игрока, навык открывается после ХМ 10. На снимке виден отскок Пылающего шара. На схеме сообщества показаны пути к нему и к заряженному рывку. Условия и уровни из этой схемы пока не проверены в бою. Названия форм со слов игроков переведены условно.",
      "guide": "img1gmpx4q",
      "refs": [
        "1kvg8km_57",
        "postnan0x1o",
        "chargeMap",
        "charge10"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Усиление рывка",
          "en": "Flame Charge DMG Boost",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +60%",
          "detail": "Урон Огненного рывка увеличивается на 60%.",
          "status": "video",
          "refs": [
            "1gmvl0u_1"
          ]
        },
        {
          "id": 2,
          "ru": "Пылающий шар",
          "en": "Blazing Fireball",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            7,
            12
          ],
          "excludes": [
            8
          ],
          "effect": "Один отскок при ударе",
          "detail": "При попадании во врага Огненный рывок отскакивает один раз и наследует усиление огненного шара от Pyroblast. Игрок сообщает, что для открытия нужны Fireball и Burning, а Return мешает выбору. Условия требуют проверки.",
          "status": "screen",
          "refs": [
            "img1gmpx4q",
            "postnan0x1o",
            "chargeMap"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 3,
          "ru": "Благословение огня",
          "en": "Fire Bless",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Бонус от ученика",
          "detail": "По заметкам от июня 2024 года благословение огня ученика распространяется на Огненный рывок. Это взаимодействие с учеником.",
          "status": "patch",
          "refs": [
            "post1dn2cak"
          ]
        },
        {
          "id": 4,
          "ru": "Разделение",
          "en": "Decomposing",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Эффект уточняется",
          "detail": "На схеме игроков есть блок «Decomposing». Текст игровой подсказки пока не найден.",
          "status": "community",
          "refs": [
            "chargeMap"
          ]
        },
        {
          "id": 5,
          "ru": "Скорость",
          "en": "Speed",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Связь с Charging",
          "detail": "По схеме игроков скорость нужна для Charging. Как меняется скорость рывка, неизвестно.",
          "status": "community",
          "refs": [
            "chargeMap"
          ]
        },
        {
          "id": 6,
          "ru": "Увеличение",
          "en": "Giant",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [
            10
          ],
          "effect": "Конфликт с Charging",
          "detail": "Игроки отмечают несовместимость Giant и Charging. Точного описания действия Giant нет.",
          "status": "community",
          "refs": [
            "chargeMap"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 7,
          "ru": "Горение",
          "en": "Burning",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Две ветви развития",
          "detail": "На схеме от Burning идут стрелки к превращению и Пылающему шару. Длительность и урон горения не указаны.",
          "status": "community",
          "refs": [
            "chargeMap"
          ]
        },
        {
          "id": 8,
          "ru": "Возврат",
          "en": "Return",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [
            10,
            2
          ],
          "effect": "Два ограничения",
          "detail": "По схеме Return исключает Charging и Blazing. Что именно происходит при возврате, в источнике не указано. По наблюдению игрока, уже взятый Возврат мешает получить Пылающий шар. Обратный порядок отдельно не проверен.",
          "status": "community",
          "refs": [
            "chargeMap",
            "postnan0x1o"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 9,
          "ru": "Превращение",
          "en": "Transform",
          "role": "branch",
          "level": 5,
          "levelStatus": "community",
          "incoming": [
            7
          ],
          "excludes": [],
          "effect": "Ведёт к Charging и Dark",
          "detail": "На схеме подпись «Transfom». Игроки ставят эту карту после Burning. Для тёмной формы возможны дополнительные требования.",
          "status": "community",
          "refs": [
            "chargeMap"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 10,
          "ru": "Заряженный рывок",
          "en": "Charging",
          "role": "branch",
          "level": 17,
          "levelStatus": "community",
          "incoming": [
            5,
            9
          ],
          "excludes": [
            6,
            8
          ],
          "effect": "Нужны Speed и Transform?",
          "detail": "К этой карте ведут стрелки от Speed и Transform. По данным игроков, она несовместима с Giant и Return.",
          "status": "community",
          "refs": [
            "chargeMap"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 11,
          "ru": "Тёмная форма",
          "en": "Dark",
          "role": "branch",
          "level": 21,
          "levelStatus": "community",
          "incoming": [
            9
          ],
          "excludes": [],
          "effect": "Условия уточняются",
          "detail": "Автор схемы указывает путь через Burning и Transform. Участие Giant, DMG и Decomposing отмечено как предположение.",
          "status": "community",
          "refs": [
            "chargeMap"
          ],
          "pathRef": "chargeMap"
        },
        {
          "id": 12,
          "ru": "Огненная сфера",
          "en": "Fireball",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Связь с отскоком",
          "detail": "На схеме игроков навык Fireball вместе с Burning ведёт к Пылающему шару. В описании отскока упоминается наследование эффекта Fireblast.",
          "status": "community",
          "refs": [
            "chargeMap"
          ],
          "linkedTree": 15
        },
        {
          "id": 13,
          "ru": "Залп рывка",
          "en": "Barrage (reported)",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            9
          ],
          "excludes": [],
          "effect": "Рывок переходит в залп",
          "detail": "По наблюдению игрока, для залпа нужны Горение и Превращение. Дополнительные требования к урону и скорости, а также возможная блокировка после Возврата или Увеличения не подтверждены. Залп и Заряженный рывок могут быть названиями одной формы.",
          "status": "community",
          "refs": [
            "barrageReport",
            "postnan0x1o"
          ],
          "needsCheck": true,
          "pathRef": "postnan0x1o"
        }
      ]
    },
    {
      "source": 18,
      "hard": true,
      "kind": "SAW",
      "ru": "Дисковая пила",
      "en": "Flywheel Saw",
      "description": "По сообщению игрока пила открывается после ХМ 15. В записи видны пять карт. Уровни и путь от Steady к Derived взяты со схемы игроков.",
      "guide": "1kvg8km_125",
      "refs": [
        "postlr96wgq",
        "sawMap"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Усиление пилы",
          "en": "Flywheel Saw DMG Boost",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +60%",
          "detail": "Урон пилы увеличивается на 60%.",
          "status": "video",
          "refs": [
            "1gmvl0u_68"
          ]
        },
        {
          "id": 2,
          "ru": "Гигантская пила",
          "en": "Giant Saw",
          "role": "card",
          "level": 13,
          "levelStatus": "community",
          "incoming": [],
          "excludes": [],
          "effect": "Зона +50% · урон +120%",
          "detail": "Область поражения пилы увеличивается на 50%, урон на 120%.",
          "status": "video",
          "refs": [
            "1gmvl0u_1",
            "sawMap"
          ],
          "pathRef": "sawMap"
        },
        {
          "id": 3,
          "ru": "Устойчивая пила",
          "en": "Steady Saw",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Ещё 10 попаданий",
          "detail": "Пила наносит ещё десять ударов.",
          "status": "video",
          "refs": [
            "1gmvl0u_68"
          ]
        },
        {
          "id": 4,
          "ru": "Электрическая пила",
          "en": "Electrical Saw",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +30% · паралич 2 с",
          "detail": "Добавляет паралич на 2 секунды и повышает урон пилы на 30%.",
          "status": "video",
          "refs": [
            "1gmvl0u_45"
          ]
        },
        {
          "id": 5,
          "ru": "Грозовая пила",
          "en": "Lightning Saw",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Вызывает удар молнии",
          "detail": "После нескольких попаданий пила вызывает Удар молнии. Точный порог срабатывания в подсказке не указан.",
          "status": "video",
          "refs": [
            "1gmvl0u_33"
          ]
        },
        {
          "id": 6,
          "ru": "Серия пил",
          "en": "Serial",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Эффект уточняется",
          "detail": "На схеме игроков есть блок «Serial». Текст игровой подсказки пока не найден.",
          "status": "community",
          "refs": [
            "sawMap"
          ]
        },
        {
          "id": 7,
          "ru": "Производная пила",
          "en": "Derived",
          "role": "branch",
          "level": 21,
          "levelStatus": "community",
          "incoming": [
            3
          ],
          "excludes": [],
          "effect": "После устойчивой пилы",
          "detail": "На схеме к Derived ведёт стрелка от Steady. Эффект новой карты пока неизвестен.",
          "status": "community",
          "refs": [
            "sawMap"
          ],
          "pathRef": "sawMap"
        },
        {
          "id": 8,
          "ru": "Стремительная пила",
          "en": "Swift",
          "role": "branch",
          "level": 17,
          "levelStatus": "community",
          "incoming": [],
          "excludes": [],
          "effect": "Условия неизвестны",
          "detail": "На схеме указано открытие на уровне 17 без связей с другими картами. Боевой эффект пока неизвестен.",
          "status": "community",
          "refs": [
            "sawMap"
          ],
          "pathRef": "sawMap"
        }
      ]
    },
    {
      "source": 19,
      "hard": true,
      "kind": "FIRESTORM",
      "ru": "Огненная буря",
      "en": "Firestorm",
      "description": "По сообщению игрока навык открывается после ХМ 20. Три карты видны в бою. Пунктиром отмечены связи по данным игроков. Условия «Мастерства огня» дополнены по сообщению сообщества от 16.12.2026.",
      "guide": "1gmvl0u_45",
      "refs": [
        "postlr96wgq",
        "stormMap"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Усиление бури",
          "en": "Firestorm DMG Boost",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +60%",
          "detail": "Урон Огненной бури увеличивается на 60%.",
          "status": "video",
          "refs": [
            "1gmvl0u_45"
          ]
        },
        {
          "id": 2,
          "ru": "Расширение бури",
          "en": "Firestorm Expansion",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Область +100%",
          "detail": "Область действия Огненной бури увеличивается на 100%.",
          "status": "video",
          "refs": [
            "1gmvl0u_33"
          ]
        },
        {
          "id": 3,
          "ru": "Расходящаяся буря",
          "en": "Radiating Storm",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Два малых огненных шара",
          "detail": "По окончании действия Огненная буря разделяется на два малых огненных шара.",
          "status": "video",
          "refs": [
            "1ifzll8_21"
          ]
        },
        {
          "id": 4,
          "ru": "Серия бурь",
          "en": "Serial",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Эффект уточняется",
          "detail": "На схеме игроков есть блок «Serial». Текст игровой подсказки пока не найден.",
          "status": "community",
          "refs": [
            "stormMap"
          ]
        },
        {
          "id": 5,
          "ru": "Буйная буря",
          "en": "Violent",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Эффект уточняется",
          "detail": "На схеме игроков есть блок «Violent». Текст игровой подсказки пока не найден.",
          "status": "community",
          "refs": [
            "stormMap"
          ]
        },
        {
          "id": 6,
          "ru": "Мастерство бури",
          "en": "Firestorm Mastery",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Эффект уточняется",
          "detail": "На схеме игроков есть блок «Firestorm Mastery». Текст игровой подсказки пока не найден.",
          "status": "community",
          "refs": [
            "stormMap"
          ]
        },
        {
          "id": 7,
          "ru": "Непрерывная буря",
          "en": "Continuous",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            5,
            6
          ],
          "excludes": [],
          "effect": "Две входящие связи",
          "detail": "В схеме игроков сходятся ветви Violent и Firestorm Mastery. Неизвестно, требуются ли обе карты одновременно.",
          "status": "community",
          "refs": [
            "stormMap"
          ],
          "pathRef": "stormMap"
        },
        {
          "id": 8,
          "ru": "Сердце бури",
          "en": "Heart",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            2
          ],
          "excludes": [],
          "effect": "После расширения",
          "detail": "Между расширением бури и Pure игроки указывают Heart. Текст боевой карты пока не найден.",
          "status": "community",
          "refs": [
            "stormMap"
          ],
          "pathRef": "stormMap"
        },
        {
          "id": 9,
          "ru": "Чистая буря",
          "en": "Pure",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            8
          ],
          "excludes": [],
          "effect": "После сердца бури",
          "detail": "На схеме Pure следует за Heart. Действие карты пока неизвестно.",
          "status": "community",
          "refs": [
            "stormMap"
          ],
          "pathRef": "stormMap"
        },
        {
          "id": 10,
          "ru": "Затухание",
          "en": "Fading",
          "role": "branch",
          "level": 13,
          "levelStatus": "community",
          "incoming": [],
          "excludes": [],
          "effect": "Связь с расширением?",
          "detail": "Связь с расширением отмечена знаком вопроса даже на самой схеме. Пока неизвестно, как получить карту.",
          "status": "community",
          "refs": [
            "stormMap"
          ],
          "pathRef": "stormMap"
        },
        {
          "id": 11,
          "ru": "Мастерство огня",
          "en": "Fire Skill Mastery",
          "role": "branch",
          "level": 21,
          "levelStatus": "community",
          "incoming": [
            12,
            13,
            14
          ],
          "excludes": [],
          "effect": "Феникс · пончик · шар",
          "detail": "Игроки указывают сочетание «Феникс + пончик + шар». По обсуждениям сборок это Огненный рывок, Огненная буря и Огненная сфера. Все три навыка должны быть в одном билде по версии сообщества. Уровень 21 взят из схемы игроков. Эффект и величина бонуса не подтверждены игровой подсказкой.",
          "status": "community",
          "refs": [
            "stormMap",
            "fireCD",
            "fireBuild",
            "fireSet"
          ],
          "pathRef": "stormMap",
          "needsCheck": true
        },
        {
          "id": 12,
          "ru": "Огненный рывок",
          "en": "Flame Charge",
          "alias": "Феникс",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "«Феникс» · часть сочетания",
          "detail": "«Феникс» — предполагаемое название этого навыка в сообществе. По сообщению игрока от 16.12.2026 для Мастерства огня нужны три огненных навыка одновременно. Порядок их выбора не указан.",
          "status": "community",
          "refs": [
            "fireCD",
            "fireBuild",
            "stormMap"
          ],
          "linkedTree": 17
        },
        {
          "id": 13,
          "ru": "Огненная буря",
          "en": "Firestorm",
          "alias": "Пончик",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "«Пончик» · часть сочетания",
          "detail": "«Пончик» — предполагаемое название этого навыка в сообществе. По сообщению игрока от 16.12.2026 для Мастерства огня нужны три огненных навыка одновременно. Порядок их выбора не указан.",
          "status": "community",
          "refs": [
            "fireCD",
            "fireBuild",
            "stormMap"
          ]
        },
        {
          "id": 14,
          "ru": "Огненная сфера",
          "en": "Flame Sphere",
          "alias": "Шар",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "«Шар» · часть сочетания",
          "detail": "«Шар» — предполагаемое название этого навыка в сообществе. По сообщению игрока от 16.12.2026 для Мастерства огня нужны три огненных навыка одновременно. Порядок их выбора не указан.",
          "status": "community",
          "refs": [
            "fireCD",
            "fireBuild",
            "stormMap"
          ],
          "linkedTree": 15
        },
        {
          "id": 15,
          "ru": "Благословение огня",
          "en": "Fire Bless",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Бонус от ученика",
          "detail": "В заметках от 24.06.2024 исправлено действие благословения огня ученика на Flamestorm. Отнесение этого названия к Firestorm предположительно. Размер бонуса не указан.",
          "status": "patch",
          "refs": [
            "post1dn2cak"
          ],
          "needsCheck": false
        }
      ]
    },
    {
      "source": 20,
      "hard": true,
      "kind": "CIRCLE",
      "ru": "Электрический круг",
      "en": "Electric Circle",
      "description": "На видео видна карта изучения Electric Circle. Для этого навыка удалось найти только упоминание в книге. Боевые эффекты и ветви пока не подтверждены. Игроки упоминают фиолетовую форму, но точного рецепта нет. Названия форм со слов игроков переведены условно.",
      "guide": "1kvg8km_49",
      "refs": [
        "gravity"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Медленный круг",
          "en": "Slow Electric Circle",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Запись в книге",
          "detail": "В июне 2024 года исправили возможность выбрать Slow Electric Circle до его изучения. Эффект и уровень в описании исправления не указаны. Принадлежность к ветке предполагается по названию.",
          "status": "patch",
          "refs": [
            "june"
          ]
        },
        {
          "id": 2,
          "ru": "Фиолетовая форма",
          "en": "Purple form (reported)",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Изменение формы",
          "detail": "Игрок сообщает о фиолетовой форме Электрического круга. Название, эффект и условия открытия не подтверждены. Связь с Медленным кругом неизвестна.",
          "status": "community",
          "refs": [
            "gravity"
          ],
          "needsCheck": true
        }
      ]
    },
    {
      "source": 21,
      "hard": true,
      "kind": "PHANTOM",
      "ru": "Призрачный шаг",
      "en": "Phantom Step",
      "description": "У Призрачного шага видны карты удара, яда и повторных пусков. В Solo 90 игрок взял Phantom Kick и затем расширил область удара и яда. Ниже отдельно приведены сообщения игроков о самоцветах и форме.",
      "guide": "1kvg8km_247",
      "refs": [
        "gravity"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Пробивание",
          "en": "Penetrating Gem",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Действует на шаг",
          "detail": "В июне 2024 года исправили работу самоцвета пробивания с Призрачным шагом. Величина прибавки в заметке не указана.",
          "status": "patch",
          "refs": [
            "post1dn2cak"
          ]
        },
        {
          "id": 2,
          "ru": "Физический урон",
          "en": "Physical Boost Gems",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Действует на шаг",
          "detail": "В сентябре 2024 года исправили применение самоцветов усиления физического урона к Призрачному шагу.",
          "status": "patch",
          "refs": [
            "post1fd6vis"
          ]
        },
        {
          "id": 3,
          "ru": "Призрачный удар",
          "en": "Phantom Kick",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Оглушение · КД +200%",
          "detail": "Удар сверху оглушает врагов. Область увеличивается, время перезарядки +200%.",
          "status": "video",
          "refs": [
            "solo90card"
          ],
          "needsCheck": false
        }
      ]
    },
    {
      "source": 22,
      "hard": true,
      "kind": "SOUL",
      "ru": "Извлечение души",
      "en": "Soul Extraction",
      "description": "Извлечение души может получить дополнительные цели, контроль, поджог и восстановление стены. Эффекты карт из боя и сведения из книги приведены отдельно.",
      "guide": "post1dxx8zx",
      "refs": [
        "post1p6juql",
        "soulBlast"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Благословение магии",
          "en": "Arcane Bless",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Бонус от ученика",
          "detail": "В июне 2024 года исправили действие магического благословения ученика на Извлечение души.",
          "status": "patch",
          "refs": [
            "post1dn2cak"
          ]
        },
        {
          "id": 2,
          "ru": "Длительный урон",
          "en": "Continuous Skill DMG",
          "role": "interaction",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Бонус от самоцветов",
          "detail": "В июле 2024 года исправили работу зачарованных самоцветов, усиливающих длительный урон навыков, с Извлечением души.",
          "status": "patch",
          "refs": [
            "post1dxx8zx"
          ]
        },
        {
          "id": 3,
          "ru": "Взрыв души",
          "en": "Soul Explosion",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Взрыв при убийстве",
          "detail": "Убитый Извлечением души монстр вызывает мощный взрыв.",
          "status": "video",
          "refs": [
            "solo100card"
          ],
          "needsCheck": false
        },
        {
          "id": 4,
          "ru": "Красная форма",
          "en": "Red form (reported)",
          "role": "branch",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Изменение формы",
          "detail": "В обсуждении игрок отдельно упоминает красный вариант навыка. Связь со взрывом и рецепт превращения не установлены.",
          "status": "community",
          "refs": [
            "post1p6juql"
          ],
          "needsCheck": true
        }
      ],
      "alias": "Bloodthirsty Extraction Кровожадное извлечение"
    },
    {
      "source": 23,
      "hard": true,
      "kind": "BLIZZARD",
      "ru": "Метель",
      "en": "Blizzard",
      "description": "Метель сбрасывает сосульки, которые взрываются при падении. На снимках видны восемь карт. Игроки выделяют пути к дополнительному пуску и к краже здоровья. Уровни открытия неизвестны.",
      "guide": "blizArea",
      "refs": [
        "blizDamage",
        "blizHits",
        "blizHM"
      ],
      "nodes": [
        {
          "id": 1,
          "ru": "Усиление метели",
          "en": "Storm Snow DMG Boost",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Урон +60%",
          "detail": "Урон Метели увеличивается на 60%.",
          "status": "screen",
          "refs": [
            "blizDamage"
          ]
        },
        {
          "id": 2,
          "ru": "Калечащий циклон",
          "en": "Maiming Cyclone",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            1
          ],
          "excludes": [],
          "effect": "40% урона за 3 с?",
          "detail": "Буквально в карточке сказано, что задетый Метелью враг получит 40% урона в течение 3 секунд. Не указано, от чего считается процент. Считать его прибавкой ко всему входящему урону пока нельзя.",
          "status": "screen",
          "refs": [
            "blizDamage"
          ],
          "pathRef": "blizDamage"
        },
        {
          "id": 3,
          "ru": "Кровавый циклон",
          "en": "Bloody Cyclone",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            2
          ],
          "excludes": [],
          "effect": "Кража здоровья",
          "detail": "Взрыв сосульки Метели может похищать здоровье. Доля и шанс срабатывания не указаны.",
          "status": "screen",
          "refs": [
            "blizDamage"
          ],
          "pathRef": "blizDamage"
        },
        {
          "id": 4,
          "ru": "Порыв бури",
          "en": "Storm Surge",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "10 попаданий",
          "detail": "В подсказке написано «Blizzard’s Hits 10». Знака прибавки нет. Неизвестно, означает ли это общее число попаданий или дополнительные удары.",
          "status": "screen",
          "refs": [
            "blizHits"
          ]
        },
        {
          "id": 5,
          "ru": "Повторная метель",
          "en": "Multi-Storm",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [
            4
          ],
          "excludes": [],
          "effect": "Ещё 1 пуск",
          "detail": "Метель срабатывает ещё один раз. В комментарии к снимку игрок связывает повтор с улучшением числа попаданий.",
          "status": "screen",
          "refs": [
            "blizHits"
          ],
          "pathRef": "blizHits"
        },
        {
          "id": 6,
          "ru": "Расширение метели",
          "en": "Blizzard Range Expansion",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "Зона +80% · удары +4",
          "detail": "Область вызова Метели увеличивается на 80%. Число попаданий увеличивается на 4.",
          "status": "screen",
          "refs": [
            "blizArea"
          ]
        },
        {
          "id": 7,
          "ru": "Глубокая заморозка",
          "en": "Storm Freezing",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "10% на заморозку на 1 с",
          "detail": "При нанесении урона Метель с вероятностью 10% накладывает глубокую заморозку на 1 секунду. Она игнорирует сопротивление заморозке.",
          "status": "screen",
          "refs": [
            "blizArea"
          ]
        },
        {
          "id": 8,
          "ru": "Морозный взрыв",
          "en": "Frost Burst",
          "role": "card",
          "level": null,
          "levelStatus": "unmarked",
          "incoming": [],
          "excludes": [],
          "effect": "30% на вспышку",
          "detail": "Когда сосульки падают и взрываются, с вероятностью 30% срабатывает мощная Морозная вспышка. Требование изучить отдельный навык в тексте не указано.",
          "status": "screen",
          "refs": [
            "blizArea"
          ]
        }
      ]
    }
  ],
  "hardExtras": [
    {
      "source": 24,
      "ru": "Гравитационный шар",
      "en": "Gravity Ball",
      "alias": "шар гравитации гравитационная сфера",
      "label": "Гравитация и сочетания",
      "description": "Игроки описывают несколько сочетаний Гравитационного шара с другими навыками. На ХМ 48 его брали вместе с электромагнитной сетью и ледяной новой. Это пример билда, условие открытия навыка неизвестно. В Solo 100 для одного шара выбраны и цепная молния, и торнадо.",
      "refs": [
        "gravity",
        "gravityBuild"
      ]
    },
    {
      "source": 25,
      "ru": "Солнечное извержение",
      "en": "Solar Eruption",
      "alias": "солнечная вспышка ХМ 65",
      "label": "После прохождения ХМ 65",
      "description": "Пройдите ХМ 65, чтобы открыть навык и его книгу в магазине испытаний. Обновление 1.21.1 также добавило связанные с навыком исследования ассоциации. На записи «Solar» с этажа 130 видны расходящиеся огненные лучи (0–5 с и 17–19 с). Список карт в кадре отсутствует. По ролику нельзя определить базовое число лучей, урон и перезарядку.",
      "refs": [
        "solarPatch",
        "solarVideo"
      ]
    },
    {
      "source": 26,
      "ru": "Астральный ветер",
      "en": "Astral Wind",
      "alias": "звёздный ветер",
      "label": "Ветер и притяжение",
      "description": "В одном бою игрок изучил Астральный ветер и Извлечение души. У дополнительных потоков разные условия запуска. Две карты прямо указывают, что поток не усилен.",
      "refs": [
        "solo110"
      ]
    },
    {
      "source": 27,
      "ru": "Жертвенный огненный круг",
      "en": "Sacrificial Flame Array",
      "alias": "жертвенный огонь массив пламени",
      "label": "Карта изучения",
      "description": "В Solo 120 карту предложили вместе с Plasma Blast и Сосулькой. Игрок выбрал Plasma Blast. Урон, ветки и совместимость огненного круга по этому кадру определить нельзя.",
      "refs": [
        "solo120"
      ]
    }
  ],
  "hardClips": {
    "90": "8453qqwt904g1",
    "100": "oxxs3awz0wgg1",
    "110": "2192q9lbyuhg1",
    "120": "mix20vk8zeig1"
  },
  "hardLearn": {
    "17": [
      120,
      63.25
    ],
    "18": [
      100,
      23.58
    ],
    "19": [
      120,
      69.58
    ],
    "20": [
      120,
      25.08
    ],
    "21": [
      90,
      54.08
    ],
    "22": [
      110,
      111.42
    ],
    "23": [
      120,
      38.25
    ],
    "24": [
      100,
      14.25
    ],
    "26": [
      110,
      31.75
    ],
    "27": [
      120,
      116.08
    ]
  },
  "hardVideo": {
    "21": [
      {
        "ru": "Усиление шага",
        "en": "Phantom Step DMG Boost",
        "effect": "Урон Призрачного шага +60%.",
        "seen": [
          [
            90,
            82.08,
            1
          ]
        ]
      },
      {
        "ru": "Взрывной удар",
        "en": "Explosive Kick",
        "effect": "Шаг вызывает взрыв при попадании по монстру.",
        "seen": [
          [
            90,
            90.42,
            1
          ]
        ]
      },
      {
        "ru": "Распространение яда",
        "en": "Poison Diffusion",
        "effect": "Область призрачного яда +30%.",
        "seen": [
          [
            90,
            104.75,
            1
          ]
        ]
      },
      {
        "ru": "Серия шагов",
        "en": "Serial Phantom Step",
        "effect": "Дополнительный пуск шага. Формулировка карты обрывается, предел повторов неизвестен.",
        "seen": [
          [
            90,
            106.58,
            1
          ],
          [
            90,
            207.42,
            1
          ]
        ]
      },
      {
        "ru": "Пробивающий удар",
        "en": "Penetrating Kick",
        "effect": "Пробивание шага +2, урон +30%.",
        "seen": [
          [
            90,
            158.42,
            1
          ]
        ]
      },
      {
        "ru": "Призрачный удар",
        "en": "Phantom Kick",
        "effect": "Удар сверху оглушает врагов. Область увеличивается, время перезарядки +200%.",
        "seen": [
          [
            90,
            173.25,
            1
          ]
        ]
      },
      {
        "ru": "Расширение удара",
        "en": "Kick Expansion",
        "effect": "Область Призрачного удара и яда +50%.",
        "seen": [
          [
            90,
            226.75,
            1
          ]
        ]
      },
      {
        "ru": "Продление яда",
        "en": "Poison Extension",
        "effect": "Длительность действия яда +2 с.",
        "seen": [
          [
            90,
            245.58,
            1
          ]
        ]
      }
    ],
    "22": [
      {
        "ru": "Усиление извлечения",
        "en": "Soul Extraction DMG Boost",
        "effect": "Урон Извлечения души +60%.",
        "seen": [
          [
            110,
            123.75,
            0
          ],
          [
            110,
            153.08,
            0
          ]
        ]
      },
      {
        "ru": "Контроль души",
        "en": "Soul Control",
        "effect": "При уроне по 25% на заморозку, оглушение и паралич на 1 с. Общая вероятность не указана.",
        "seen": [
          [
            110,
            123.75,
            1
          ],
          [
            120,
            187.75,
            1
          ]
        ]
      },
      {
        "ru": "Взрыв души",
        "en": "Soul Explosion",
        "effect": "Убитый Извлечением души монстр вызывает мощный взрыв.",
        "seen": [
          [
            100,
            51.42,
            1
          ],
          [
            110,
            125.08,
            1
          ],
          [
            120,
            148.08,
            1
          ]
        ]
      },
      {
        "ru": "Ускоренное извлечение",
        "en": "Accelerate Extraction",
        "effect": "Время перезарядки −20%.",
        "seen": [
          [
            110,
            125.08,
            0
          ],
          [
            120,
            269.08,
            1
          ]
        ]
      },
      {
        "ru": "Расширение извлечения",
        "en": "Soul Expansion",
        "effect": "Дальность атаки +200, целей +1. Для дальности на карте нет знака процента.",
        "seen": [
          [
            100,
            33.75,
            1
          ],
          [
            110,
            129.92,
            1
          ],
          [
            120,
            237.92,
            1
          ]
        ]
      },
      {
        "ru": "Множественное извлечение",
        "en": "Multiple Extraction",
        "effect": "Число целей +2.",
        "seen": [
          [
            110,
            135.25,
            0
          ],
          [
            100,
            161.75,
            0
          ]
        ]
      },
      {
        "ru": "Ожог души",
        "en": "Soul Scorch",
        "effect": "Извлечение души поджигает врагов на 6 с.",
        "seen": [
          [
            100,
            27.42,
            1
          ],
          [
            110,
            170.42,
            0
          ]
        ]
      },
      {
        "ru": "Восстановление души",
        "en": "Soul Restoration",
        "effect": "Восстановление здоровья стены +20.",
        "seen": [
          [
            100,
            140.75,
            1
          ],
          [
            110,
            170.42,
            0
          ]
        ]
      },
      {
        "ru": "Дополнительные удары",
        "en": "Bonus Extraction",
        "effect": "В Solo 120 число попаданий +20. В корейской заметке карту удалили.",
        "seen": [
          [
            120,
            187.75,
            0
          ],
          [
            120,
            299.08,
            1
          ]
        ]
      },
      {
        "ru": "Сильная тяга",
        "en": "Strong Draw",
        "effect": "Замедление противников на 40% на 2 с.",
        "seen": [
          [
            100,
            79.75,
            1
          ]
        ]
      },
      {
        "ru": "Быстрое извлечение",
        "en": "Quick Extraction",
        "effect": "Целей +3, восстановление здоровья стены −5.",
        "seen": [
          [
            100,
            203.25,
            1
          ]
        ]
      }
    ],
    "24": [
      {
        "ru": "Усиление шара",
        "en": "Gravity Ball DMG Boost",
        "effect": "Урон Гравитационного шара +60%.",
        "seen": [
          [
            120,
            30.25,
            0
          ],
          [
            100,
            140.75,
            0
          ]
        ]
      },
      {
        "ru": "Усиление притяжения",
        "en": "Gravity AMP",
        "effect": "Сила притяжения шара +50%.",
        "seen": [
          [
            120,
            63.25,
            1
          ],
          [
            100,
            235.92,
            1
          ]
        ]
      },
      {
        "ru": "Скорость шара",
        "en": "Speed Gravity",
        "effect": "Время перезарядки −10%, скорость шара +100%.",
        "seen": [
          [
            120,
            107.58,
            1
          ],
          [
            100,
            109.75,
            1
          ]
        ]
      },
      {
        "ru": "Расширение зоны",
        "en": "Gravity Expansion",
        "effect": "Область урона шара +30%.",
        "seen": [
          [
            100,
            126.08,
            1
          ],
          [
            120,
            169.58,
            1
          ]
        ]
      },
      {
        "ru": "Гравитационный взрыв",
        "en": "Gravity Explosion",
        "effect": "Урон и притяжение при взрыве шара +120%.",
        "seen": [
          [
            100,
            203.25,
            0
          ],
          [
            100,
            288.58,
            1
          ],
          [
            120,
            299.08,
            0
          ]
        ]
      },
      {
        "ru": "Гравитационная молния",
        "en": "Lightning Gravity",
        "effect": "После накопления урона шар выпускает цепную молнию. Порог урона не указан.",
        "seen": [
          [
            100,
            161.75,
            1
          ]
        ]
      },
      {
        "ru": "Гравитационный торнадо",
        "en": "Gravity Tornado",
        "effect": "Когда шар исчезает, он выпускает Разрушительный торнадо (Wrecking Tornado).",
        "seen": [
          [
            100,
            184.08,
            1
          ]
        ]
      }
    ],
    "26": [
      {
        "ru": "Усиление ветра",
        "en": "Astral Wind DMG Boost",
        "effect": "Урон Астрального ветра +60%.",
        "seen": [
          [
            110,
            77.25,
            0
          ],
          [
            110,
            135.25,
            0
          ]
        ]
      },
      {
        "ru": "Дополнительный ветер",
        "en": "Extra Astral Wind",
        "effect": "Дополнительный неусиленный поток под более узким углом.",
        "seen": [
          [
            110,
            125.08,
            0
          ],
          [
            110,
            135.25,
            1
          ]
        ]
      },
      {
        "ru": "Дальний ветер",
        "en": "Long-range Astral Wind",
        "effect": "Дополнительный поток с увеличенной дальностью.",
        "seen": [
          [
            110,
            129.92,
            0
          ]
        ]
      },
      {
        "ru": "Могучий ветер",
        "en": "Mighty Astral Wind",
        "effect": "Область и сила притяжения ветра +60%.",
        "seen": [
          [
            110,
            170.42,
            1
          ]
        ]
      },
      {
        "ru": "Возвращение ветра",
        "en": "Astral Wind Resurgence",
        "effect": "Когда ветер завершается, на его месте возникает неусиленный поток.",
        "seen": [
          [
            110,
            182.75,
            1
          ]
        ]
      }
    ]
  },
  "hardNotes": {
    "23": [
      [
        "kr5700416",
        "В заметке от 4 марта 2025 года упомянута книга ХМ «Метель» (눈보라)."
      ],
      [
        "kr5825754",
        "С 1 апреля 2025 года «Метель» упоминается в исследованиях ассоциации. Это отдельное улучшение аккаунта, условия появления карт в бою требуют проверки."
      ]
    ],
    "22": [
      [
        "kr5858531",
        "В апреле 2025 года в корейской заметке сообщили об удалении карты на 20 попаданий и добавлении «Смертельного извлечения» (사망 뽑기). Оно восстанавливает 100 здоровья стены при убийстве врага Извлечением души. В английской записи Solo 120 от февраля 2026 года игрок всё же выбирает Bonus Extraction на 20 попаданий. Доступность может зависеть от версии или режима, точная причина расхождения неизвестна."
      ],
      [
        "kr6700235",
        "Для «Кровожадного извлечения» на уровне книги 32 упомянуто восстановление здоровья +80. Из фрагмента неясно, что запускает восстановление. Не складывайте это значение с эффектом за убийство."
      ]
    ],
    "25": [
      [
        "kr8525763",
        "В заметке об изменении баланса говорится о повышении коэффициента взрыва на 50%. Для «Солнечного катаклизма» (태양 격변) указано увеличение коэффициента урона на 500%. Также упомянуты снятие предварительного условия «Гнев солнца» (태양의 분노) и повышение вероятности выбора. Направление связи между картами ещё нужно проверить в бою. Это изменения коэффициентов в корейской версии, их нельзя применять как прямые прибавки к урону."
      ]
    ],
    "26": [
      [
        "kr6208365",
        "После ХМ 45 в магазине испытаний упомянута книга 강풍 («Сильный ветер»). Связь с Astral Wind предварительная."
      ],
      [
        "kr6817483",
        "В заметке от 21 октября 2025 указан другой порог — ХМ 50 для чертежа бессмертного самоцвета в магазине. Этот порог относится к чертежу."
      ],
      [
        "kr6700235",
        "В корейской заметке о «Сильном ветре» (강풍) гигантская форма на уровне книги 32 отдаёт приоритет самому далёкому от стены монстру. Соответствие этой формы английскому Astral Wind пока предположительно."
      ]
    ],
    "27": [
      [
        "kr7069244",
        "В декабре 2025 в корейской заметке упомянуты новые самоцветы для огненного круга (제물 염진). Значения бонусов требуют проверки."
      ],
      [
        "kr6994644",
        "После прохождения ХМ 55 книга огненного круга может появиться при обновлении магазина испытаний. Условие относится к ассортименту магазина. Оно не подтверждает обязательный уровень для боевых карт."
      ]
    ]
  }
};

const catalog = {
  "source": "Advanced Skill Info · 15 схем 2023–2024 годов",
  "reviewed": "2026-12-16",
  "gameVersion": "UNKNOWN",
  "status": "TRANSCRIBED",
  "doodleLab": "3.1.0",
  "legend": {
    "source": "Номер изображения с единицы",
    "id": "Номер блока внутри схемы. Ссылки incoming и excludes относятся к той же схеме.",
    "incoming": "Входящие линии. Пустой список означает связь с корнем. При нескольких линиях логика И или ИЛИ не установлена.",
    "excludes": "Явные несовместимости, записаны в обе стороны.",
    "level": "Число на подписи Lv. Не является порогом Hard Mode. null означает отсутствие надёжно прочитанного порога.",
    "levelStatus": "shown — прочитано, unclear — требуется проверка, unmarked — не подписано",
    "ru": "Рабочий перевод",
    "linkedTree": "Ссылка на другую схему по названию",
    "linkedNode": "Другой блок с таким же названием [схема, блок].",
    "status": "screen — снимок игры, patch — заметки обновлений, community — сведения сообщества, name — по названию, scheme — связи на схеме, unknown — нет данных"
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условный эффект",
          "detail": "В июне 2024 года карте добавили срабатывающий эффект. Условие срабатывания и его длительность в заметке не раскрыты.",
          "status": "patch",
          "refs": [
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Ветвление разряда",
          "detail": "Название указывает на разветвление молнии. Сколько ветвей образуется и как распределяется урон, неизвестно.",
          "status": "name",
          "refs": []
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
          "effect": "Путь к Проводимости",
          "detail": "Улучшение ведёт к Проводимости тока. По названию нельзя установить, меняется ли дальность разряда или число переходов.",
          "status": "scheme",
          "refs": []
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
          "detail": "Урон цепной молнии снижается на 60%, зато разряд поражает и врагов на пути между целями. На снимке нет фиксированного числа дополнительных целей.",
          "status": "screen",
          "refs": [
            "chain"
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Несколько вихрей",
          "detail": "Название указывает на несколько вихрей. Условия их появления и урон каждого требуют проверки.",
          "status": "name",
          "refs": []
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
          "effect": "Несколько вихрей",
          "detail": "Название указывает на несколько вихрей. Условия их появления и урон каждого требуют проверки.",
          "status": "name",
          "refs": []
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
          "effect": "Несколько вихрей",
          "detail": "Название указывает на несколько вихрей. Условия их появления и урон каждого требуют проверки.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Пробивание",
          "detail": "Название указывает на пробивание. Сколько целей может пройти снаряд, неизвестно.",
          "status": "name",
          "refs": []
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
          "effect": "Притяжение",
          "detail": "Название указывает на притяжение. Радиус и сила воздействия неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Повторные удары поля",
          "detail": "Поле наносит урон серией ударов. В июне 2024 года интервал между ними сократили, сохранив длительность поля. Процент из заметки сравнивает версии игры. Бонус за выбор карты там не указан.",
          "status": "patch",
          "refs": [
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Урон в центре удара",
          "detail": "По дереву сообщества карта усиливает урон в небольшой зоне в центре попадания метеорита. Размер прибавки в текущей версии не подтверждён.",
          "status": "community",
          "refs": [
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Оставляет угли",
          "detail": "После падения метеорита угли наносят урон. В июне 2024 года разработчики повысили урон углей. Доля от исходного удара в заметке не указана.",
          "status": "patch",
          "refs": [
            "june"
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "detail": "Японский справочник описывает дополнительное срабатывание метеорита. Интервал между падениями не указан.",
          "status": "community",
          "refs": [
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Усиление урона сети",
          "detail": "В дереве сообщества карта увеличивает урон электросети в процентах. Точное значение для текущей версии не подтверждено.",
          "status": "community",
          "refs": [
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
          "effect": "Частота срабатывания",
          "detail": "Название указывает на изменение частоты ударов сети. Интервал и число ударов неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Первая ступень",
          "detail": "На схеме две последовательные карты с одним названием. Неизвестно, на что именно влияет сопротивление сети.",
          "status": "scheme",
          "refs": []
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
          "effect": "Вторая ступень",
          "detail": "Вторая карта с тем же названием требует первую. Дополнительный эффект этой ступени не указан.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Продление действия",
          "detail": "Название указывает на продление действия. Точная длительность и влияние на перезарядку неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Путь к Грозовому торнадо",
          "detail": "Входит в условия двух улучшений торнадо. По схеме нельзя определить, меняет ли карта время перезарядки.",
          "status": "scheme",
          "refs": [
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Связка с цепной молнией",
          "detail": "На схеме нужны Цепная молния, Налёт торнадо и Расширение торнадо. Длительность и сам факт оглушения не подтверждены.",
          "status": "scheme",
          "refs": [
            "tornado",
            "old"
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
          "effect": "Несколько вихрей",
          "detail": "Название указывает на несколько вихрей. Условия их появления и урон каждого требуют проверки.",
          "status": "name",
          "refs": []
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
          "effect": "Продление действия",
          "detail": "Название указывает на продление действия. Точная длительность и влияние на перезарядку неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Притяжение",
          "detail": "Название указывает на притяжение. Радиус и сила воздействия неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Ускорение шара",
          "detail": "Название указывает на ускорение шаровой молнии. Влияние на скорость движения и частоту ударов требует проверки.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Рассеивание стрел",
          "detail": "От этой карты идут ветви усиления стрелы, урона по области и дополнительных стрел. Число стрел не указано.",
          "status": "scheme",
          "refs": []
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
          "effect": "Урон по области",
          "detail": "Судя по названию, попадание затрагивает область вокруг цели. Радиус и доля урона неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Взрывная стрела",
          "detail": "Ветка с Огненной сферой ведёт к Пылающей стреле, усилениям взрыва и Вторичному взрыву. Урон и радиус не указаны.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Повторный взрыв",
          "detail": "Название указывает на дополнительный взрыв. Неизвестно, когда он происходит и как рассчитывается урон.",
          "status": "name",
          "refs": []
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
          "effect": "Залп стрел",
          "detail": "Судя по названию, карта меняет залп. Число снарядов и их урон не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Залп стрел",
          "detail": "Судя по названию, карта меняет залп. Число снарядов и их урон не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "excludes": [
            6
          ],
          "perk": "PIERCING_ICICLE",
          "effect": "Число целей неизвестно",
          "detail": "Базовая сосулька уже пронзает врагов. Сколько пробитий добавляет эта карта, неизвестно. В книге навыков показан общий параметр сосульки.",
          "status": "scheme",
          "refs": [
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
          "effect": "Ветка пробивания",
          "detail": "Становится доступна после Пробивающей сосульки. Это отдельная ветка. Изменения урона, скорости или пробивания пока не подтверждены.",
          "status": "scheme",
          "refs": [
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
          "effect": "Урон · величина неизвестна",
          "detail": "Карта усиления урона нужна для Ледоруба. Размер прибавки и способ её расчёта по доступным материалам установить нельзя.",
          "status": "scheme",
          "refs": [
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
          "effect": "Путь к Ледорубу и Залпу",
          "detail": "Нужна для Ледоруба, Залпа сосулек и Лютого холода. Длительность заморозки требует проверки.",
          "status": "scheme",
          "refs": [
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
          "detail": "Сосулька превращается в ледоруб. При попадании он раскалывается на сосульки, которые наследуют все усиления. Количество дочерних сосулек в подсказке не указано. На схеме Тяжёлая сосулька не входит в условия открытия.",
          "status": "screen",
          "refs": [
            "ice",
            "iceJ"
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
          "excludes": [
            1,
            8
          ],
          "perk": "ICICLE_VOLLEY",
          "effect": "Без серии и пробивания",
          "detail": "По схеме Залп нельзя сочетать с Серией сосулек или Пробивающей сосулькой. Число снарядов в залпе не указано.",
          "status": "scheme",
          "refs": []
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
          "effect": "Путь к Ледяному лезвию",
          "detail": "Открывается после Арктической сосульки. Для Ледяного лезвия нужна также ветка осколков. Длительность заморозки не подтверждена.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 8,
          "en": "Serial Icicles",
          "ru": "Серия сосулек",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [
            6
          ],
          "perk": "SERIAL_ICICLES",
          "effect": "Несовместима с залпом",
          "detail": "На схеме серия и залп исключают друг друга. Число повторных запусков не указано.",
          "status": "scheme",
          "refs": []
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
          "effect": "Отдельная ветка удара",
          "detail": "На исходной схеме два блока Icicle Impact. От этого блока нет стрелки к осколкам. Величина отброса неизвестна.",
          "status": "scheme",
          "refs": []
        },
        {
          "id": 10,
          "en": "Icicle Impact",
          "ru": "Удар сосульки",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unmarked",
          "excludes": [],
          "perk": "ICICLE_IMPACT_2",
          "effect": "Ветка осколков",
          "detail": "На исходной схеме название Icicle Impact повторяется. Японское дерево называет этот узел разделением сосульки. От него идут ветви урона и пробивания осколков.",
          "status": "community",
          "refs": [
            "iceJ"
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
          "effect": "Урон осколков",
          "detail": "Судя по названию, эта карта относится к осколкам. Переносить её эффект на основную сосульку оснований нет. Величина бонуса неизвестна.",
          "status": "scheme",
          "refs": [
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
          "effect": "Пробивание осколков",
          "detail": "Судя по названию, эта карта относится к осколкам. Переносить её эффект на основную сосульку оснований нет. Величина бонуса неизвестна.",
          "status": "scheme",
          "refs": [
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
          "effect": "Холод и осколки",
          "detail": "Входящие стрелки ведут от Лютого холода и второго блока Icicle Impact. Величина и тип эффекта не подтверждены.",
          "status": "scheme",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Ослабление цели",
          "detail": "Название указывает на ослабление цели. Какие параметры меняются и на какое время, неизвестно.",
          "status": "name",
          "refs": []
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
          "effect": "Исключает две карты",
          "detail": "Для обстрела на схеме указаны Ослабляющий луч и Сфокусированный лазер. Обстрел несовместим с Лазерной вспышкой и Пульсирующей световой волной.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Огненная ветка",
          "detail": "На схеме Поджог связан с Огненной сферой и Расширением бревна. Он исключает Гигантское бревно и Раскол льда. Урон от горения неизвестен.",
          "status": "scheme",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Расширение области",
          "detail": "Название указывает на расширение области действия. Размер изменения и единицы измерения не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Первая ступень",
          "detail": "Ветка открывается через Ледяную сосульку. На схеме подряд идут два блока с одинаковым названием. Число осколков неизвестно.",
          "status": "scheme",
          "refs": []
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
          "effect": "Вторая ступень",
          "detail": "Следует за первым Расколотым кристаллом. Чем отличается эта ступень, схема не уточняет.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Повышение урона",
          "detail": "В названии заявлено усиление урона. Величина бонуса, база расчёта и порядок суммирования неизвестны.",
          "status": "name",
          "refs": []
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
          "detail": "Название указывает на преломление лазера. Количество лучей и правила выбора цели неизвестны.",
          "status": "name",
          "refs": []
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
          "detail": "Название указывает на преломление лазера. Количество лучей и правила выбора цели неизвестны.",
          "status": "name",
          "refs": []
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
          "detail": "Название указывает на преломление лазера. Количество лучей и правила выбора цели неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Продление действия",
          "detail": "Название указывает на продление действия. Точная длительность и влияние на перезарядку неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Взрыв в точке фокуса",
          "detail": "Название указывает на взрыв в точке фокусировки луча. Условие срабатывания, урон и радиус неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Наведение стрелы",
          "detail": "Название указывает на самонаведение. Алгоритм выбора цели и влияние на урон неизвестны.",
          "status": "name",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Ветка взрыва",
          "detail": "От карты идут ветви Всплеска, Обжигающего огненного шара и Искры. Размер взрыва и изменение урона не указаны.",
          "status": "scheme",
          "refs": []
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
          "effect": "Путь к Огненному взрыву",
          "detail": "Схема связывает Всплеск с Мастерством огненного шара и Огненным взрывом. Эффект самого Всплеска не описан.",
          "status": "scheme",
          "refs": []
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
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Условие открытия",
          "detail": "Схема показывает, какие улучшения зависят от этой карты. Её собственный эффект пока не подтверждён.",
          "status": "scheme",
          "refs": []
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
          "effect": "Эффект не подтверждён",
          "detail": "В источниках есть название и место карты в ветке. Точного описания её действия пока нет.",
          "status": "unknown",
          "refs": []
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
          "effect": "Связка с серией",
          "detail": "На схеме к Огненному взрыву ведут Взрыв и Всплеск огненного шара. Совместимость с серией отмечена на уровне 25. Урон неизвестен.",
          "status": "scheme",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Серия применений",
          "detail": "Название указывает на серию применений. Число повторов, интервал и урон каждого попадания не подтверждены.",
          "status": "name",
          "refs": []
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
          "effect": "Совместимы с ур. 25",
          "detail": "В подписи к схеме указана совместимость Огненного взрыва и Серии огненных шаров с уровня 25. Ограничение до этого уровня в калькуляторе остаётся предположением.",
          "status": "scheme",
          "refs": []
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
    }
  }
};

const catalog = {
  "source": "Advanced Skill Info · 15 пользовательских изображений в порядке получения",
  "reviewed": "2026-12-16",
  "gameVersion": "UNKNOWN",
  "status": "TRANSCRIBED",
  "simulationStatus": "EXPERIMENTAL",
  "doodleLab": "3.1.0",
  "legend": {
    "source": "Номер изображения с единицы",
    "id": "Номер блока внутри схемы. Ссылки incoming и excludes относятся к той же схеме.",
    "incoming": "Входящие линии. Пустой список означает связь с корнем. При нескольких линиях логика И или ИЛИ не установлена.",
    "excludes": "Явные несовместимости, записаны в обе стороны.",
    "level": "Число на подписи Lv. Не является порогом Hard Mode. null означает отсутствие надёжно прочитанного порога.",
    "levelStatus": "shown — прочитано, unclear — требуется проверка, unmarked — не подписано",
    "ru": "Рабочий перевод",
    "possibleKind": "Ближайшее соответствие в модели 3.0 по названию. Не означает совпадения механики.",
    "linkedTree": "Ссылка на другую схему по названию",
    "linkedNode": "Другой блок с таким же названием [схема, блок]."
  },
  "trees": [
    {
      "source": 1,
      "en": "Lightning Chain",
      "ru": "Цепная молния",
      "possibleKind": "CHAIN",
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
          "modifier": "STUN",
          "amount": 5,
          "effect": "Оглушение +0,25 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,25 с"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,4 → 0,5"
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "32 → 42"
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
          "modifier": "STUN",
          "amount": 7,
          "effect": "Оглушение +0,35 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,25 с → 0,6 с"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "32 → 40"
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
          "modifier": "PIERCE",
          "amount": 2,
          "effect": "Доп. цели +2",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "3 → 5"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,4 → 0,5"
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
          "modifier": "PIERCE",
          "amount": 3,
          "effect": "Доп. цели +3",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "3 → 6"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 16,
          "effect": "Сила удара +16",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "32 → 48"
        }
      ],
      "kind": "CHAIN",
      "stats": {
        "kind": "CHAIN",
        "power": 32,
        "cooldown": 30,
        "radius": 0.4,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 3,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 2,
      "en": "Hurricane",
      "ru": "Ураган",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "23 → 30"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
        },
        {
          "id": 4,
          "en": "Multi-Hurricane II",
          "ru": "Множественный ураган II",
          "role": "upgrade",
          "incoming": [
            3
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "MULTI_HURRICANE_II",
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "HASTE",
          "amount": 3,
          "effect": "Период −0,15 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,15 с → 1 с"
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
          "modifier": "PIERCE",
          "amount": 2,
          "effect": "Доп. цели +2",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "0 → 2"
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
          "modifier": "PUSH",
          "amount": 5,
          "effect": "Отброс +0,05 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0,06 → 0,11"
        },
        {
          "id": 8,
          "en": "Vacuum",
          "ru": "Вакуум",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "VACUUM",
          "modifier": "PUSH",
          "amount": 6,
          "effect": "Отброс +0,06 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0,06 → 0,12"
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
          "modifier": "STUN",
          "amount": 8,
          "effect": "Оглушение +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,4 с"
        },
        {
          "id": 10,
          "en": "Turbulent Flow",
          "ru": "Турбулентный поток",
          "role": "upgrade",
          "incoming": [],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "TURBULENT_FLOW",
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "23 → 31"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,19 → 0,29"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
        },
        {
          "id": 13,
          "en": "Gathering Storm",
          "ru": "Надвигающаяся буря",
          "role": "upgrade",
          "incoming": [
            12
          ],
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "GATHERING_STORM",
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
        }
      ],
      "kind": "HURRICANE",
      "stats": {
        "kind": "HURRICANE",
        "power": 23,
        "cooldown": 23,
        "radius": 0.19,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 6
        }
      }
    },
    {
      "source": 3,
      "en": "Lightning Strike",
      "ru": "Удар молнии",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 9,
          "effect": "Сила удара +9",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "62 → 71"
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
          "modifier": "STUN",
          "amount": 6,
          "effect": "Оглушение +0,3 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,25 с → 0,55 с"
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "62 → 72"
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
          "modifier": "DAMAGE",
          "amount": 26,
          "effect": "Сила удара +26",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "81 → 107"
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
          "modifier": "RADIUS",
          "amount": 12,
          "effect": "Радиус +0,12 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,08 → 0,2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "72 → 79"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,2 → 0,3"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "62 → 70"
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
          "modifier": "STUN",
          "amount": 5,
          "effect": "Оглушение +0,25 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,25 с → 0,5 с"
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
          "modifier": "DAMAGE",
          "amount": 9,
          "effect": "Сила удара +9",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "62 → 71"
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
          "modifier": "RADIUS",
          "amount": 11,
          "effect": "Радиус +0,11 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,2 → 0,31"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "4 → 5"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 20,
          "effect": "Сила удара +20",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "62 → 82"
        }
      ],
      "kind": "STRIKE",
      "stats": {
        "kind": "STRIKE",
        "power": 62,
        "cooldown": 32,
        "radius": 0.08,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 5,
          "push": 0
        }
      }
    },
    {
      "source": 4,
      "en": "Grenade",
      "ru": "Граната",
      "possibleKind": "BURST",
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "24 → 31"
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "31 → 38"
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
          "modifier": "DAMAGE",
          "amount": 18,
          "effect": "Сила удара +18",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "38 → 56"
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
          "modifier": "DAMAGE",
          "amount": 24,
          "effect": "Сила удара +24",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "31 → 55"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "HASTE",
          "amount": 5,
          "effect": "Период −0,25 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "2,1 с → 1,85 с"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,18 → 0,28"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "STUN",
          "amount": 8,
          "effect": "Оглушение +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,4 с"
        }
      ],
      "kind": "BURST",
      "stats": {
        "kind": "BURST",
        "power": 24,
        "cooldown": 42,
        "radius": 0.18,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 3,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 5,
      "en": "Meteorite",
      "ru": "Метеорит",
      "possibleKind": "METEOR",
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
          "modifier": "RADIUS",
          "amount": 9,
          "effect": "Радиус +0,09 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,32 → 0,41"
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
          "modifier": "STUN",
          "amount": 5,
          "effect": "Оглушение +0,25 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,25 с → 0,5 с"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 12,
          "effect": "Сила удара +12",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "94 → 106"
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
          "modifier": "DAMAGE",
          "amount": 24,
          "effect": "Сила удара +24",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "94 → 118"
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
          "modifier": "BURN",
          "amount": 25,
          "effect": "Горение +25% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "0% → 25%"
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
          "modifier": "BURN",
          "amount": 20,
          "effect": "Горение +20% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "25% → 45%"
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
          "modifier": "BURN",
          "amount": 12,
          "effect": "Горение +12% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "25% → 37%"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "SHOTS",
          "amount": 2,
          "effect": "Снаряды +2 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 5"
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
          "modifier": "STUN",
          "amount": 9,
          "effect": "Оглушение +0,45 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,25 с → 0,7 с"
        }
      ],
      "kind": "METEOR",
      "stats": {
        "kind": "METEOR",
        "power": 94,
        "cooldown": 65,
        "radius": 0.32,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 5,
          "push": 0
        }
      }
    },
    {
      "source": 6,
      "en": "EM Net",
      "ru": "Электросеть",
      "possibleKind": "NET",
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "20 → 28"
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
          "modifier": "HASTE",
          "amount": 5,
          "effect": "Период −0,25 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,95 с → 1,7 с"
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
          "modifier": "RADIUS",
          "amount": 9,
          "effect": "Радиус +0,09 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,33 → 0,42"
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
          "modifier": "DAMAGE",
          "amount": 14,
          "effect": "Сила удара +14",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "28 → 42"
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
          "modifier": "STUN",
          "amount": 8,
          "effect": "Оглушение +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,6 с → 1 с"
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
          "modifier": "STUN",
          "amount": 4,
          "effect": "Оглушение +0,2 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,6 с → 0,8 с"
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
          "modifier": "STUN",
          "amount": 4,
          "effect": "Оглушение +0,2 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,8 с → 1 с"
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "20 → 30"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "HASTE",
          "amount": 4,
          "effect": "Период −0,2 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,95 с → 1,75 с"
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
          "modifier": "STUN",
          "amount": 8,
          "effect": "Оглушение +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,6 с → 1 с"
        }
      ],
      "kind": "NET",
      "stats": {
        "kind": "NET",
        "power": 20,
        "cooldown": 39,
        "radius": 0.33,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 12,
          "push": 0
        }
      }
    },
    {
      "source": 7,
      "en": "Tornado",
      "ru": "Торнадо",
      "possibleKind": "WIND",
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
          "modifier": "RADIUS",
          "amount": 7,
          "effect": "Радиус +0,07 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,22 → 0,29"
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
          "modifier": "HASTE",
          "amount": 2,
          "effect": "Период −0,1 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "0,8 с → 0,7 с"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "PUSH",
          "amount": 5,
          "effect": "Отброс +0,05 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0,04 → 0,09"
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
          "modifier": "DAMAGE",
          "amount": 6,
          "effect": "Сила удара +6",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "14 → 20"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,22 → 0,32"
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
          "modifier": "DAMAGE",
          "amount": 11,
          "effect": "Сила удара +11",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "14 → 25"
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
          "modifier": "STUN",
          "amount": 9,
          "effect": "Оглушение +0,45 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,45 с"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
        }
      ],
      "kind": "WIND",
      "stats": {
        "kind": "WIND",
        "power": 14,
        "cooldown": 16,
        "radius": 0.22,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 4
        }
      }
    },
    {
      "source": 8,
      "en": "Lightning Ball",
      "ru": "Шаровая молния",
      "possibleKind": null,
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
          "modifier": "RADIUS",
          "amount": 8,
          "effect": "Радиус +0,08 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,21 → 0,29"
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "27 → 34"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,21 → 0,31"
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
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "note": "Тонкие линии у левого блока. Направление связей требует проверки.",
          "perk": "SINGULAR_POINT",
          "modifier": "STUN",
          "amount": 9,
          "effect": "Оглушение +0,45 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,1 с → 0,55 с"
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
          "level": null,
          "levelStatus": "unclear",
          "excludes": [],
          "perk": "SPLITTING_LIGHTNING_BALL",
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 18,
          "effect": "Сила удара +18",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "34 → 52"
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
          "note": "Диагональная линия от Lightning Strike проходит рядом со Storm Nexus. Связь требует проверки.",
          "perk": "TRIGGER_LIGHTNING",
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "PUSH",
          "amount": 5,
          "effect": "Отброс +0,05 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0 → 0,05"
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
          "modifier": "HASTE",
          "amount": 4,
          "effect": "Период −0,2 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,3 с → 1,1 с"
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "27 → 37"
        }
      ],
      "kind": "BALL",
      "stats": {
        "kind": "BALL",
        "power": 27,
        "cooldown": 26,
        "radius": 0.21,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 2,
          "push": 0
        }
      }
    },
    {
      "source": 9,
      "en": "Arcane Missile",
      "ru": "Магическая стрела",
      "possibleKind": null,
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "0 → 1"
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "1 → 2"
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
          "modifier": "DAMAGE",
          "amount": 12,
          "effect": "Сила удара +12",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "29 → 41"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "29 → 37"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "37 → 45"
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
          "modifier": "SHOTS",
          "amount": 2,
          "effect": "Снаряды +2 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "37 → 45"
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
          "modifier": "RADIUS",
          "amount": 12,
          "effect": "Радиус +0,12 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0 → 0,12"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "37 → 45"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "PUSH",
          "amount": 4,
          "effect": "Отброс +0,04 пути",
          "detail": "Общая карта из ветки «Огненная сфера». Бонус относится к ней и учитывается один раз."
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0 → 0,1"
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
          "modifier": "BURN",
          "amount": 30,
          "effect": "Горение +30% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "0% → 30%"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "29 → 37"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,1 → 0,2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 14,
          "effect": "Сила удара +14",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "29 → 43"
        }
      ],
      "kind": "MISSILE",
      "stats": {
        "kind": "MISSILE",
        "power": 29,
        "cooldown": 18,
        "radius": 0,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 10,
      "en": "Icicle",
      "ru": "Ледяная сосулька",
      "possibleKind": "SHARD",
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
          "modifier": "PIERCE",
          "amount": 2,
          "effect": "Доп. цели +2",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "2 → 4"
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
          "modifier": "DAMAGE",
          "amount": 13,
          "effect": "Сила удара +13",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "31 → 44"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "31 → 39"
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
          "modifier": "FREEZE",
          "amount": 6,
          "effect": "Заморозка +0,3 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,4 с → 0,7 с"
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
          "modifier": "DAMAGE",
          "amount": 17,
          "effect": "Сила удара +17",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "39 → 56"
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
          "note": "В подписи к залпу отдельно указан запрет сочетания с пробитием.",
          "perk": "ICICLE_VOLLEY",
          "modifier": "SHOTS",
          "amount": 2,
          "effect": "Снаряды +2 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 3"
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
          "modifier": "FREEZE",
          "amount": 8,
          "effect": "Заморозка +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,7 с → 1,1 с"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "PUSH",
          "amount": 3,
          "effect": "Отброс +0,03 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0 → 0,03"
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
          "note": "На схеме два блока Icicle Impact на разных ответвлениях. Их названия совпадают.",
          "perk": "ICICLE_IMPACT_2",
          "modifier": "PUSH",
          "amount": 4,
          "effect": "Отброс +0,04 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0 → 0,04"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "31 → 39"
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "2 → 3"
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
          "modifier": "FREEZE",
          "amount": 12,
          "effect": "Заморозка +0,6 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "1,1 с → 1,7 с"
        }
      ],
      "kind": "SHARD",
      "stats": {
        "kind": "SHARD",
        "power": 31,
        "cooldown": 22,
        "radius": 0,
        "freeze": 8,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 2,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 11,
      "en": "Laser Pulse",
      "ru": "Лазерный импульс",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "38 → 45"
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "45 → 55"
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
          "modifier": "DAMAGE",
          "amount": 6,
          "effect": "Сила удара +6",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "38 → 44"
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
          "modifier": "HASTE",
          "amount": 2,
          "effect": "Период −0,1 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,3 с → 1,2 с"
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
          "modifier": "HASTE",
          "amount": 3,
          "effect": "Период −0,15 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "1,3 с → 1,15 с"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "RADIUS",
          "amount": 12,
          "effect": "Радиус +0,12 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,16 → 0,28"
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
          "modifier": "STUN",
          "amount": 6,
          "effect": "Оглушение +0,3 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,3 с"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "note": "Слово Flash сопоставлено с Laser Flash в этой же ветке.",
          "perk": "LASER_STRAFE",
          "modifier": "SHOTS",
          "amount": 2,
          "effect": "Снаряды +2 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 3"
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
          "modifier": "DAMAGE",
          "amount": 14,
          "effect": "Сила удара +14",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "38 → 52"
        }
      ],
      "kind": "LASER_PULSE",
      "stats": {
        "kind": "LASER_PULSE",
        "power": 38,
        "cooldown": 26,
        "radius": 0.16,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 12,
      "en": "Rolling Log",
      "ru": "Катящееся бревно",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 9,
          "effect": "Сила удара +9",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "44 → 53"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,23 → 0,33"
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
          "modifier": "DAMAGE",
          "amount": 18,
          "effect": "Сила удара +18",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "53 → 71"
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
          "modifier": "STUN",
          "amount": 6,
          "effect": "Оглушение +0,3 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,3 с"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "PUSH",
          "amount": 4,
          "effect": "Отброс +0,04 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0,09 → 0,13"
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
          "modifier": "DAMAGE",
          "amount": 7,
          "effect": "Сила удара +7",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "44 → 51"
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
          "modifier": "HASTE",
          "amount": 4,
          "effect": "Период −0,2 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "2,15 с → 1,95 с"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "BURN",
          "amount": 30,
          "effect": "Горение +30% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "0% → 30%"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "FREEZE",
          "amount": 6,
          "effect": "Заморозка +0,3 с",
          "detail": "Общая карта из ветки «Ледяная сосулька». Бонус относится к ней и учитывается один раз."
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
          "modifier": "FREEZE",
          "amount": 10,
          "effect": "Заморозка +0,5 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0 с → 0,5 с"
        }
      ],
      "kind": "LOG",
      "stats": {
        "kind": "LOG",
        "power": 44,
        "cooldown": 43,
        "radius": 0.23,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 9
        }
      }
    },
    {
      "source": 13,
      "en": "Frostnova",
      "ru": "Морозная вспышка",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "24 → 32"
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
          "modifier": "RADIUS",
          "amount": 10,
          "effect": "Радиус +0,1 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,25 → 0,35"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "FREEZE",
          "amount": 6,
          "effect": "Заморозка +0,3 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,9 с → 1,2 с"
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
          "modifier": "FREEZE",
          "amount": 7,
          "effect": "Заморозка +0,35 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "1,2 с → 1,55 с"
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
          "modifier": "FREEZE",
          "amount": 12,
          "effect": "Заморозка +0,6 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "1,55 с → 2,15 с"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "FREEZE",
          "amount": 8,
          "effect": "Заморозка +0,4 с",
          "detail": "Прибавка к длительности до учёта иммунитета и ограничений ХМ.",
          "example": "0,9 с → 1,3 с"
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
          "modifier": "DAMAGE",
          "amount": 18,
          "effect": "Сила удара +18",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "24 → 42"
        }
      ],
      "kind": "FROSTNOVA",
      "stats": {
        "kind": "FROSTNOVA",
        "power": 24,
        "cooldown": 41,
        "radius": 0.25,
        "freeze": 18,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 14,
      "en": "Focused Laser",
      "ru": "Сфокусированный лазер",
      "possibleKind": null,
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
          "modifier": "DAMAGE",
          "amount": 5,
          "effect": "Сила удара +5",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "11 → 16"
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "0 → 1"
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "1 → 2"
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
          "modifier": "PIERCE",
          "amount": 1,
          "effect": "Доп. цели +1",
          "detail": "Дополнительные цели на линии пробития или прыжки цепи при наличии целей.",
          "example": "2 → 3"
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
          "modifier": "HASTE",
          "amount": 1,
          "effect": "Период −0,05 с",
          "detail": "Перезарядка ускоряется. Минимальный период 0,05 с.",
          "example": "0,25 с → 0,2 с"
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
          "modifier": "DAMAGE",
          "amount": 6,
          "effect": "Сила удара +6",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "11 → 17"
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
          "modifier": "RADIUS",
          "amount": 12,
          "effect": "Радиус +0,12 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0 → 0,12"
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
          "modifier": "DAMAGE",
          "amount": 8,
          "effect": "Сила удара +8",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "17 → 25"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "effect": "Нужен активный навык",
          "detail": "Для этой связки включите навык в билде."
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
          "modifier": "DAMAGE",
          "amount": 10,
          "effect": "Сила удара +10",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "11 → 21"
        }
      ],
      "kind": "FOCUSED",
      "stats": {
        "kind": "FOCUSED",
        "power": 11,
        "cooldown": 5,
        "radius": 0,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 0,
          "stun": 0,
          "push": 0
        }
      }
    },
    {
      "source": 15,
      "en": "Flame Sphere",
      "ru": "Огненная сфера",
      "possibleKind": "FIRE",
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
          "modifier": "RADIUS",
          "amount": 6,
          "effect": "Радиус +0,06 поля",
          "detail": "Увеличивает радиус поражения или дальность прыжка цепи.",
          "example": "0,15 → 0,21"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "BURN",
          "amount": 15,
          "effect": "Горение +15% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "30% → 45%"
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
          "modifier": "BURN",
          "amount": 25,
          "effect": "Горение +25% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "45% → 70%"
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
          "modifier": "BURN",
          "amount": 12,
          "effect": "Горение +12% от удара/с",
          "detail": "Прибавка к доле исходного урона за один тик. Три тика через 1 с, защита применяется снова.",
          "example": "45% → 57%"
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
          "modifier": "DAMAGE",
          "amount": 6,
          "effect": "Сила удара +6",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "36 → 42"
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
          "modifier": "PUSH",
          "amount": 4,
          "effect": "Отброс +0,04 пути",
          "detail": "Доля полного пути к стене до поправок на иммунитет и ограничения ХМ.",
          "example": "0 → 0,04"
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
          "modifier": "DAMAGE",
          "amount": 14,
          "effect": "Сила удара +14",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "36 → 50"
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
          "modifier": "DAMAGE",
          "amount": 22,
          "effect": "Сила удара +22",
          "detail": "К базовой силе до множителей уровня, атаки, крита и защиты.",
          "example": "36 → 58"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "1 → 2"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "2 → 3"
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
          "modifier": "SHOTS",
          "amount": 1,
          "effect": "Снаряды +1 за пуск",
          "detail": "Для каждого дополнительного снаряда цель выбирается заново.",
          "example": "3 → 4"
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
          "note": "Внизу схемы написано FIREBLASE. Вероятно, имеется в виду Fireblast. На уровне 25 указана совместимость с Serial Fireballs. Условие до 25-го уровня требует проверки.",
          "effect": "Можно сочетать с ур. 25",
          "detail": "Fireblast и Serial Fireballs. Ограничение ниже уровня 25 — допущение модели."
        }
      ],
      "kind": "FIRE",
      "stats": {
        "kind": "FIRE",
        "power": 36,
        "cooldown": 24,
        "radius": 0.15,
        "freeze": 0,
        "technique": {
          "level": 1,
          "chance": 100,
          "shots": 1,
          "pierce": 0,
          "burn": 30,
          "stun": 0,
          "push": 0
        }
      }
    }
  ],
  "effectSource": "Doodle Lab 3.1.0 · авторские эффекты, gameVersion UNKNOWN · 2026-12-16",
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
  "gems": {
    "RUBY": {
      "attack": 8
    },
    "JADE": {
      "wall": 80
    },
    "OPAL": {
      "crit": 5
    }
  }
};

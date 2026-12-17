// Doodle Lab 180.0 • independent experimental model, 2026-12-17.
// One tick = 100 ms. Spell and enemy base values are laboratory parameters.
// Keys in effects point to catalog.js (tree and card), never parsed from prose.
const Sim = (() => {
  const names = ["Капля", "Крылан", "Гранит", "Кристалл", "Искра", "Страж"];
  const elementsBySchool = {
    bolt: "RAY",
    arc: "PULSE",
    wind: "NOVA",
    rock: "NOVA",
    ice: "ICE",
    fire: "SOLAR",
  };
  // Base hit, cooldown ticks, target limit, control, ticks.
  const spells = [
    null,
    [48, 14, 3],
    [75, 15, 2, "PUSH", 3],
    [155, 15, 1, "STUN", 4],
    [118, 23, 3],
    [155, 32, 4, "STUN", 5],
    [43, 24, 5, "STUN", 5],
    [38, 16, 5, "PUSH", 4],
    [50, 14, 3],
    [76, 8, 1],
    [85, 12, 1],
    [48, 18, 4],
    [72, 19, 4, "PUSH", 5],
    [48, 26, 5, "FREEZE", 9],
    [55, 5, 1],
    [94, 18, 3],
    [125, 15, 2, "PUSH", 4],
    [108, 16, 3],
    [55, 9, 3],
    [112, 23, 4],
    [74, 17, 4, "STUN", 4],
    [132, 13, 2],
    [93, 9, 1],
    [54, 21, 5, "SLOW", 8],
  ];
  // Area and penetration are represented by a target cap in this model.
  const effects = {
    1: {
      1: { power: 30, STUN: 10 },
      5: { power: 60 },
      6: { targets: 1 },
      7: { power: 30, targets: 2 },
    },
    2: {
      1: { power: 60 },
      5: { power: 40, push: 1.5 },
      6: { targets: 6 },
      7: { SLOW: 30 },
      9: { power: 50, STUN: 20 },
    },
    3: {
      1: { power: 80 },
      2: { power: 150 },
      3: { power: 30, STUN: 15 },
      4: { power: 200 },
      5: { targets: 2 },
    },
    4: { 6: { cd: 0.8 }, 7: { area: 2 }, 8: { repeat: 1 }, 9: { STUN: 15 } },
    5: {
      2: { power: 30, STUN: 10 },
      4: { first: 150 },
      5: { power: 60 },
      13: { power: 30 },
    },
    6: {
      1: { power: 60 },
      2: { repeat: 1, power: -40 },
      3: { area: 1.7 },
      5: { repeat: 1, power: 30, cd: 1.25 },
    },
    7: { 4: { push: 1.5 }, 5: { power: 60 }, 6: { area: 1.6 } },
    8: {
      2: { power: 60 },
      10: { power: 40, PUSH: 3 },
      11: { power: 40 },
      12: { STUN: 20 },
    },
    9: { 9: { targets: 2 }, 15: { targets: 2 } },
    10: {
      1: { power: 30, targets: 2 },
      2: { power: 50 },
      3: { power: 60 },
      4: { power: 30, FREEZE: 20 },
      5: { icePick: 1 },
      6: { volley: 1 },
      8: { repeat: 1 },
      9: { PUSH: 3, targets: 2 },
      10: { shards: 3 },
      11: { shardPower: 80 },
      12: { shardPierce: 4 },
    },
    11: {
      1: { power: 60 },
      2: { area: 2.5 },
      3: { vulnerable: 50 },
      8: { SLOW: 10 },
    },
    12: { 9: { STUN: 20, chance: 0.2 } },
    13: {
      1: { power: 60 },
      2: { area: 2 },
      3: { repeat: 1 },
      4: { power: 30, FREEZE: 20 },
      5: { first: 100 },
    },
    14: { 1: { power: 60 }, 6: { first: 200 }, 7: { targets: 2 } },
    15: { 1: { splash: 80 }, 2: { area: 1.8 }, 7: { first: 80 } },
    16: {
      1: { repeat: 2 },
      3: { power: 240, push: 3, targets: 1 },
      4: { power: 120 },
      6: { repeat: 1 },
      7: { power: 30, burn: 1 },
      8: { targets: 8, power: 30 },
      9: { volley: 3 },
    },
    17: { 1: { power: 60 } },
    18: {
      1: { power: 60 },
      2: { area: 1.5, power: 120 },
      3: { extraHits: 10 },
      4: { power: 30, STUN: 20 },
    },
    19: { 1: { power: 60 }, 2: { area: 2 }, 3: { fireballs: 2 } },
    23: {
      1: { power: 60 },
      6: { area: 1.8, targets: 4 },
      7: { FREEZE: 10, chance: 0.1, deep: true },
      8: { burst: 0.3 },
    },
  };
  const schools = [
    "",
    "bolt",
    "wind",
    "bolt",
    "rock",
    "rock",
    "bolt",
    "wind",
    "bolt",
    "arc",
    "ice",
    "arc",
    "rock",
    "ice",
    "arc",
    "fire",
    "arc",
    "fire",
    "rock",
    "fire",
    "bolt",
    "rock",
    "arc",
    "ice",
  ];
  // Listed skill IDs refer only to base attacks. Cards can change damage type.
  const monsters = [
    [
      "Стихийный гигант",
      "Elemental Giant",
      "Стихии",
      "Невосприимчив к стихийному урону и эффектам. В руководстве рекомендуют физический урон и оглушение.",
      [1, 3, 6, 8, 10, 13, 15, 17, 19, 20, 23],
      [5, 4],
      "1cn0ujw",
      "08.05.2024",
    ],
    [
      "Летучая мышь",
      "Bat",
      "Земля",
      "Летает над наземными атаками. Граната и бревно не попадают.",
      [4, 12],
      [],
      "18kxn62/comment/kdu9ka4",
      "18.12.2023",
    ],
    [
      "Земляной голем",
      "Earth Golem",
      "Молния",
      "Иммунитет к электричеству. Проверьте долю молний в билде.",
      [1, 3, 6, 8, 20],
      [],
      "18kxn62/comment/kdu9ka4",
      "18.12.2023",
    ],
    [
      "Ледяной голем",
      "Ice Golem",
      "Лёд",
      "Игрок сообщает об иммунитете к ледяному урону.",
      [10, 13, 23],
      [],
      "1adupc8/comment/kocgzz2",
      "31.01.2024",
    ],
    [
      "Ледяная кукла",
      "Ice Puppet",
      "Лёд",
      "Игроки на этапе 35 сообщают об иммунитете ко льду и рекомендуют гранату.",
      [10, 13, 23],
      [4],
      "1be13u1/comment/kur5fcj",
      "13.03.2024",
    ],
    [
      "Кристальный рыцарь",
      "Crystal Knight",
      "Лёд",
      "Босс атакует издалека. Невосприимчив ко льду, наземным атакам, горению, оглушению и параличу. Получает на 100% больше урона огнём.",
      [10, 13, 4, 12, 23],
      [15, 2, 7],
      "1900tkq",
      "06.01.2024",
      { screen: true, immune: ["STUN"], weak: "fire" },
    ],
    [
      "Паучок",
      "Spiderling",
      "Стена",
      "Уклоняется с вероятностью 75%. Не даёт опыта. После удара погибает и снижает максимум здоровья стены. Размер потери неизвестен.",
      [],
      [1, 3],
      "1c65zym",
      "17.04.2024",
      { dodge: 75 },
    ],
    [
      "Большой паук",
      "Big Spider",
      "Отбрасывание",
      "Движется медленно, выводит паучков и не поддаётся отбрасыванию. Сосредоточьте атаки на нём, пока он не заполнил поле.",
      [],
      [1, 3, 13, 7],
      "1c65zym",
      "17.04.2024",
      { immune: ["PUSH"] },
    ],
    [
      "Повелитель огня",
      "Fire Lord",
      "Стихии",
      "Атакует стену с расстояния. Иммунитет к огню, льду, поджогу и заморозке. Оглушение и паралич действуют.",
      [10, 13, 15, 17, 19, 23],
      [5, 4, 3, 2, 14],
      "1cbudaz",
      "24.04.2024",
      { immune: ["FREEZE"] },
    ],
    [
      "Скелет-берсерк",
      "Skeleton Berserker",
      "Ярость",
      "При падении здоровья ниже 10% на 6 секунд ускоряется и становится неуязвимым для урона и ослаблений. Иммунитет к оглушению и параличу. В заголовке упомянут иммунитет к заморозке, но в описании рекомендована Морозная вспышка. Модель допускает заморозку вне ярости.",
      [],
      [13, 1, 7],
      "1cbudaz",
      "24.04.2024",
      { immune: ["STUN"], rage: true },
    ],
    [
      "Огненный дух",
      "Flame Spirit",
      "Заморозка",
      "Быстро движется. Игрок сообщает, что заморозка не действует. Иммунитет к урону льдом не подтверждён.",
      [],
      [],
      "1b5rhvf/comment/kt7t3wl",
      "03.03.2024",
      { immune: ["FREEZE"] },
    ],
    [
      "Скелет",
      "Skeleton",
      "Оглушение",
      "По наблюдению игрока, оглушение не останавливает обычных скелетов.",
      [],
      [],
      "1d52jdf/comment/l6o87lt",
      "01.06.2024",
      { immune: ["STUN"] },
    ],
    [
      "Жнец",
      "Reaper",
      "Отбрасывание",
      "В Бездне игрок не заметил отбрасывания от атак двух ледяных учеников. Перенос этого наблюдения на все источники отбрасывания — гипотеза модели.",
      [],
      [],
      "1fzhl6a/comment/m2jpjxo",
      "17.12.2024",
      { immune: ["PUSH"] },
    ],
    [
      "Электрический демон",
      "Electric Devil",
      "Электричество",
      "Элитный противник. Иммунитет к электрическим навыкам, параличу, оглушению и заморозке. При гибели поражает ближайших монстров молнией. Посмертный удар в расчёт не входит.",
      [1, 3, 6, 8, 20],
      [],
      "1jr0d9q/comment/mlb3j5j",
      "04.04.2025",
      { screen: true, immune: ["STUN", "FREEZE"] },
    ],
    [
      "Демоническая слизь",
      "Demon Slime",
      "Баллистика",
      "Босс получает на 40% меньше урона от баллистических навыков и поглощает часть магического урона. Состав этой группы и размер поглощения неизвестны. В модели сохранена гипотеза о защите от отбрасывания.",
      [],
      [],
      "1gakbb6",
      "23.10.2024",
      { screen: true, immune: ["PUSH"] },
    ],
    [
      "Дух воды",
      "Water Spirit",
      "Уязвимость",
      "По наблюдению на этапе 14 уязвим к огню и молнии. Величина неизвестна. В расчёте нет дополнительного множителя.",
      [],
      [3, 15, 1],
      "18bgf65/comment/kc5wc7f",
      "06.12.2023",
    ],
    [
      "Огненный элементаль",
      "Fire Elemental",
      "Заморозка",
      "Игрок отмечает сопротивление огню, уязвимость ко льду и иммунитет к заморозке и горению. Модель учитывает только два иммунитета.",
      [],
      [10],
      "18bgf65/comment/kc5wc7f",
      "06.12.2023",
      { immune: ["FREEZE"] },
    ],
    [
      "Летающая стая",
      "Flying group",
      "Земля",
      "Сводный профиль летающих целей этапа 14. По сообщению игрока, наземные атаки не достигают стаи. Не переносите это на всех летающих врагов.",
      [4, 5, 12],
      [9, 14, 3],
      "18bgf65/comment/kc5wc7f",
      "06.12.2023",
    ],
    [
      "Лиса",
      "Fox",
      "Уклонение",
      "Высокая скорость, особая траектория движения и 30% уклонения. В модели учтено уклонение.",
      [],
      [],
      "1g0u9a0/comment/lrbt4wi",
      "10.10.2024",
      { screen: true, dodge: 30 },
    ],
    // Reports without calibrated combat modifiers. Keep previous IDs stable.
    [
      "Повелитель бури",
      "Storm Lord",
      "Контроль",
      "Босс ХМ 20. Игроку не удалось заморозить, оглушить, парализовать или отбросить босса. Полный иммунитет не подтверждён.",
      [],
      [],
      "1i21py5",
      "15.01.2025",
    ],
    [
      "Чёрная черепаха",
      "Black Tortoise",
      "Босс ассоциации",
      "В обновлении от 3 сентября увеличили урон физических навыков по боссу и снизили шанс призыва элитного василиска. Размер бонуса не указан.",
      [],
      [],
      "1f6wzfn",
      "02.09.2024",
    ],
    [
      "Элитный василиск",
      "Elite Basilisk",
      "Призыв",
      "Его призывает Чёрная черепаха в бою ассоциации. В объявлении об обновлении упоминается снижение частоты призыва.",
      [],
      [],
      "1f6wzfn",
      "02.09.2024",
    ],
    [
      "Крыса",
      "Rat",
      "Группа",
      "На этапе 16 крысы встречаются вместе с летучими мышами.",
      [],
      [],
      "1afecju",
      "31.01.2024",
    ],
    [
      "Крысиный босс",
      "Rat Boss",
      "Прорыв",
      "Игрок описывает быстрый прорыв к стене на этапе 26. Название условное.",
      [],
      [],
      "1dmb09j",
      "23.06.2024",
    ],
    [
      "Энт",
      "Treant",
      "Лечение",
      "На этапе 11 игрок заметил, что древни в заднем ряду восстанавливают здоровье до выхода на переднюю линию.",
      [],
      [],
      "1b9z3fu",
      "08.03.2024",
    ],
    [
      "Кролик",
      "Rabbit",
      "Контроль",
      "На этапе 65 игрок не смог отбросить кроликов или притянуть их торнадо. Это наблюдение для обычного режима.",
      [],
      [],
      "1boh00w/comment/kwoxrm8",
      "26.03.2024",
    ],
    [
      "Гигантская креветка",
      "Giant Shrimp",
      "Мало данных",
      "Игроки обсуждают подбор навыков против креветки. Подтверждения уязвимости к отдельной стихии пока нет.",
      [],
      [],
      "1b0bksw",
      "26.02.2024",
    ],
    [
      "Змея",
      "Snake",
      "Выбор цели",
      "На последней волне игрок наблюдал, как змея пересекла поле без попаданий. Причина пропуска цели неизвестна.",
      [],
      [],
      "17beo5k/comment/kbo124i",
      "02.12.2023",
    ],
    [
      "Зомби",
      "Zombie",
      "Мало данных",
      "Упоминаются в обсуждении тактики с метеоритом. Сведения о сопротивлениях отсутствуют.",
      [],
      [],
      "18bmr0q/comment/kcjsp8j",
      "08.12.2023",
    ],
    [
      "Слизень",
      "Slime",
      "Выбор цели",
      "Слизни могут скапливаться по краям поля. Проверьте на записи, попадают ли туда атаки по площади.",
      [],
      [],
      "185ri1f",
      "28.11.2023",
    ],
    [
      "Гигантский скелет",
      "Giant Skeleton",
      "Урон стене",
      "Игрок отмечает высокий урон по стене. Возможно, так называют один из других видов скелетов.",
      [],
      [],
      "1at9xmp/comment/kqw0ni9",
      "17.02.2024",
    ],
    [
      "Дракон",
      "Dragon",
      "Испытание",
      "В обсуждении Dragon 70 игрок отмечает большой входящий урон при одиночном прохождении. Состав волн неизвестен.",
      [],
      [],
      "1igev2k",
      "03.02.2025",
    ],
    [
      "Босс ХМ 15",
      "HM 15 Boss",
      "Рывок",
      "Резко сближается со стеной. Игроку не удалось остановить рывок эффектами контроля. В ответе показан элитный Электрический демон. Совпадение с боссом пока не подтверждено.",
      [],
      [],
      "1jr0d9q",
      "04.04.2025",
    ],
    [
      "Босс ХМ 40",
      "HM 40 Boss",
      "Мало данных",
      "Игрок сообщает об успехе с дисковой пилой. Точные сопротивления физике и огню неизвестны. Имя требует сверки.",
      [],
      [],
      "1nrezx9/comment/ngepgyk",
      "27.09.2025",
    ],
    [
      "Пальцы",
      "Thumb Thumbs",
      "Выбор цели",
      "Прозвище противников ХМ 43. Игрок отмечает, что навыки иногда выбирают их целью только у самой стены.",
      [],
      [],
      "1ixmlln",
      "25.02.2025",
    ],
    [
      "Быстрые коты",
      "Fast Cats",
      "Скорость",
      "Так игрок описывает быстрых противников в конце ХМ 48. Официальное название предстоит уточнить.",
      [],
      [],
      "1wrq0pc",
      "27.09.2026",
    ],
    [
      "Призрак",
      "Ghost",
      "Уклонение",
      "Уклоняется с вероятностью 50% и при этом перемещается дальше обычного. Атакует с большой дистанции. Иммунитет к урону физических навыков.",
      [4, 5, 12, 18, 21],
      [],
      "1hprig2/comment/m4l1kxm",
      "30.12.2024",
      { dodge: 50, screen: true },
    ],
    [
      "Большое каменное отродье",
      "Great Rockspawn",
      "Пробивание",
      "Медленный дальнобойный босс. Невосприимчив к ослаблениям и отбрасыванию. Выдерживает 12 уровней пробивания и может блокировать навыки с низкой начальной базовой атакой. После получения определённого количества урона выпускает малых отродий. Порог атаки, пробивание и призыв в расчёт не входят.",
      [],
      [],
      "1l985ap/comment/mxe689q",
      "12.06.2025",
      {
        screen: true,
        immune: ["PUSH", "FREEZE", "STUN", "SLOW"],
        burnProof: true,
      },
    ],
    [
      "Малое каменное отродье",
      "Minor Rockspawn",
      "Призыв",
      "Появляется после получения урона большим каменным отродьем. Упомянуто в карточке босса. Собственные иммунитеты и порог призыва неизвестны.",
      [],
      [],
      "1l985ap/comment/mxe689q",
      "12.06.2025",
      { screen: true },
    ],
    [
      "Земляной дух",
      "Earth Sprite",
      "Щит",
      "Щит поглощает урон шесть раз. До разрушения щита дух невосприимчив к ослаблениям. Постоянно защищён от горения и электрических навыков. В модели заряд снимается попаданием с ненулевым уроном до поглощения. Порядок расходования зарядов в игре требует проверки.",
      [1, 3, 6, 8, 20],
      [],
      "1dmb09j/comment/l9wb8pm",
      "23.06.2024",
      { screen: true, shields: 6, burnProof: true },
    ],
    [
      "Гигантский кристальный краб",
      "Giant Spar Crab",
      "Накопление защиты",
      "Медленно движется, не поддаётся отбрасыванию. Вероятность иммунитета к ослаблениям и другим особым эффектам 95%. При получении урона получает 8% снижения урона на 5 с, до 20 накоплений. Правило сложения неизвестно. В бою учтён только запрет отбрасывания.",
      [],
      [],
      "1f66jep",
      "01.09.2024",
      { screen: true, immune: ["PUSH"] },
    ],
    [
      "Малый огненный бес",
      "Minor Fire Evil",
      "Огонь и лёд",
      "Получает на 60% меньше урона огнём и на 100% больше урона льдом. Невосприимчив к горению и заморозке. Возможно, игроки называют его огненным элементалем. Свойства привязаны к названию на снимке.",
      [],
      [10, 13, 23],
      "1csc29i/comment/l4b9nw4",
      "16.05.2024",
      {
        screen: true,
        immune: ["FREEZE"],
        weak: "ice",
        burnProof: true,
        resistance: { fire: 60 },
      },
    ],
    [
      "Огр",
      "Ogre",
      "Восстановление",
      "По сообщению игрока, последний босс ХМ 12 постоянно восстанавливает здоровье. Игрок прошёл этап с молниями и снижением лечения. Скорость восстановления неизвестна.",
      [],
      [],
      "1lykjdr",
      "13.07.2025",
    ],
    [
      "Питон",
      "Python",
      "Испытание",
      "В испытании Python’s Plague игрок отмечает, что после 20-го уровня питон продолжает усиливаться. Наблюдение относится к версии испытания в феврале 2024 года.",
      [],
      [],
      "1aikjnq",
      "04.02.2024",
    ],
    [
      "Белый тигр",
      "White Tiger",
      "Босс ассоциации",
      "В корейском объявлении о смене босса ассоциации указан Белый тигр (백호). Этапы ХМ и сопротивления не указаны.",
      [],
      [],
      "naver/6670459",
      "16.09.2025",
    ],
    [
      "Тарбаган",
      "Tarbagan",
      "Исправление попаданий",
      "В заметке об исправлении упоминается проблема с попаданиями Призрачного удара по Тарбагану (타르바간). Постоянный иммунитет к этому навыку не подтверждён.",
      [],
      [],
      "naver/5669619",
      "25.02.2025",
    ],
    [
      "Забытый",
      "Forgotten One",
      "Уточнение описания",
      "Для монстра 잊힌 자 поправили текст описания. В заметке отдельно указано, что сам эффект не менялся. Его величина пока неизвестна.",
      [],
      [],
      "naver/6817483",
      "21.10.2025",
    ],
    [
      "Алая птица",
      "Vermilion Bird",
      "Босс ассоциации",
      "В корейской заметке о смене босса указана 주작. Неизвестны защита и состав атак. Этот источник не привязывает босса к этапу ХМ.",
      [], [], "naver/5700416", "04.03.2025",
    ],
    [
      "Многоглазый древесный демон",
      "Many-eyed Tree Demon",
      "Босс ассоциации",
      "В объявлении о ротации ассоциации назван 다목 나무요괴. Сведений о лечении или иммунитетах нет. Свойства древня с обычного этапа 11 к нему не применяем.",
      [], [], "naver/6513288", "12.08.2025",
    ],
  ];
  // Stable one-based IDs in shares and records. Zero keeps the original lab waves.
  function traits(id) {
    const row = monsters[id - 1];
    return row
      ? {
          name: row[0],
          blocked: row[4],
          immune: [],
          burnProof: [1, 6, 9, 10, 17].includes(id),
          ...row[8],
        }
      : null;
  }
  function traitResistance(profile, id) {
    return profile.blocked.includes(id)
      ? 100
      : profile.weak === schools[id]
        ? -100
        : (profile.resistance?.[schools[id]] ?? 0);
  }
  function rageStarts(profile, hp, max, used) {
    return !!profile?.rage && !used && hp > 0 && hp * 10 < max;
  }
  const trees = [...catalog.trees, ...catalog.hard];
  const integer = (n, min, max, fallback = min) =>
    Number.isInteger(n) && n >= min && n <= max ? n : fallback;
  const { slots, ranks, gems } = GemBook;
  // Green tier, 2024-03-27, https://www.reddit.com/r/Doodle_Magic/comments/1boy6oj/
  const talents = [
    ["Arcane-", "cd", -0.83, [9, 11, 14]],
    ["Ice-", "cd", -0.83, [10, 13]],
    ["Blessings", "damage", 2],
    ["Wind-", "cd", -0.83, [2, 7]],
    ["Fire-", "cd", -0.83, [15]],
    ["Thunder-", "cd", -0.83, [3]],
    ["Suppression", "fresh", 12],
    ["CD-", "cd", -0.83],
    ["DMG+", "damage", 2],
    ["Ruler", "boss", 13],
    ["Physical-", "cd", -0.83, [4]],
    ["Vanguard+", "early", 16],
  ];
  function talentEffects(c, p) {
    const effects = { cd: 0, damage: 0, fresh: 0, boss: 0, early: 0 };
    c.pupils.forEach(({ skill, talents: ids }, idx) => {
      if (!skill || (p.pupil && p.pupil !== idx + 1)) return;
      for (const id of ids) {
        const [, key, value, skills] = talents[id];
        if (!skills || skills.includes(p.i)) effects[key] += value;
      }
    });
    return effects;
  }
  const expand = (gear) =>
    gear.flatMap((g) => [
      g,
      ...(g.more || []).map((id) => ({
        level: 0,
        gem: Math.floor(id / 3),
        rank: id % 3,
      })),
    ]);
  function hero(obj) {
    return {
      attack: integer(obj.attack, 1, 100000, 100),
      crit: integer(obj.crit, 0, 100, 10),
      rampart: integer(obj.rampart, 1, 100),
      guard: integer(obj.guard, 0, 50),
      gear: slots.map((_, i) => {
        const item = obj.gear?.[i];
        const more = Array.isArray(item?.more)
          ? item.more
              .filter(
                (id) =>
                  Number.isInteger(id) &&
                  id >= 3 &&
                  id < 3 * gems.length &&
                  GemBook.available(Math.floor(id / 3), i, id % 3),
              )
              .slice(0, 5)
          : [];
        let gem = integer(item?.gem, 0, gems.length - 1);
        const rank = integer(item?.rank, 0, 2);
        if (!GemBook.available(gem, i, rank)) gem = 0;
        return {
          ...(more.length ? { more } : {}),
          level: integer(item?.level, 0, 200),
          gem,
          rank,
        };
      }),
      pupils: [0, 1].map((i) => ({
        skill: integer(obj.pupils?.[i]?.skill, 0, obj.hm === true ? 23 : 15),
        level: integer(obj.pupils?.[i]?.level, 0, 19, 1),
        talents: [
          ...new Set(
            Array.isArray(obj.pupils?.[i]?.talents)
              ? obj.pupils[i].talents
              : [],
          ),
        ]
          .filter((n) => Number.isInteger(n) && n >= 0 && n < talents.length)
          .slice(0, 7),
      })),
    };
  }
  function bonuses(c) {
    const b = {
      attack: c.attack,
      crit: c.crit,
      damage: 0,
      cd: 0,
      critDamage: 65,
      hp: 900 + (c.rampart - 1) * 60,
      guard: c.guard,
      heal: 0,
      repair: 0,
      boss: 0,
      early: 0,
      fresh: 0,
      duration: 0,
      ignore: 0,
    };
    for (const { level, gem, rank } of expand(c.gear)) {
      const [, key, values] = gems[gem];
      b.attack += level;
      b[key] = (b[key] || 0) + values[rank];
      if (key === "hp") b.guard += values[rank] / 100;
    }
    if (b.learn) b.learn *= c.skills.length;
    return b;
  }
  function config(obj = {}) {
    const hm = obj.hm === true;
    const slots = hm ? integer(obj.slots, 1, 5, 4) : 5;
    const skills = [...new Set(Array.isArray(obj.skills) ? obj.skills : [])]
      .filter((i) => integer(i, 1, hm ? 23 : 15, 0))
      .slice(0, slots);
    if (!skills.length) skills.push(10);
    return {
      ...hero(obj),
      spatial: obj.spatial === true,
      scale: integer(obj.scale, 50, 200, 100),
      stack: integer(obj.stack, 0, 1),
      pierce: integer(obj.pierce, 0, 100),
      bypass: integer(obj.bypass, 0, 100),
      bossControl: integer(obj.bossControl, 0, 100, 45),
      hm,
      slots,
      skills,
      stage: integer(obj.stage, 1, 100, 3),
      seed: integer(obj.seed, 1, 99999999, 42),
      waves: integer(obj.waves, 2, 20, 6),
      reduction: hm ? integer(obj.reduction, 0, 85, 20) : 0,
      limit: hm ? integer(obj.limit, 0, 19, 4) : 19,
      level: integer(obj.level, 1, 40, 13),
      levels: Object.fromEntries(
        trees.flatMap(({ source: i }) => {
          const n = integer(obj.levels?.[i], 1, 40, 0);
          return n && n !== integer(obj.level, 1, 40, 13) ? [[i, n]] : [];
        }),
      ),
      arena:
        obj.arena && typeof obj.arena === "object"
          ? {
              mode: integer(obj.arena.mode, 0, 3),
              floor: integer(obj.arena.floor, 1, 999),
              rows: Array.isArray(obj.arena.rows)
                ? obj.arena.rows
                    .slice(0, 20)
                    .map((r) => [
                      integer(r?.[0], 0, monsters.length),
                      integer(r?.[1], 1, 40, 8),
                      integer(r?.[2], 25, 500, 100),
                      integer(r?.[3], 25, 200, 100),
                      integer(r?.[4], 0, 1),
                      integer(r?.[5], 0, 3),
                    ])
                : [],
            }
          : null,
      physics:
        obj.physics && typeof obj.physics === "object"
          ? {
              phase: integer(obj.physics.phase, 0, 3),
              resist: integer(obj.physics.resist, 0, 100),
              element: integer(obj.physics.element, 0, 6),
              combo: integer(obj.physics.combo, 0, 100),
              moving: obj.physics.moving === true,
              ...(obj.physics.lead === true ? { lead: true } : {}),
              ...(obj.physics.cadence
                ? { cadence: integer(obj.physics.cadence, 1, 50) }
                : {}),
            }
          : null,
      fort:
        obj.fort && typeof obj.fort === "object"
          ? {
              shield: integer(obj.fort.shield, 0, 5000),
              reduce: integer(obj.fort.reduce, 0, 90),
              pulse: integer(obj.fort.pulse, 0, 10),
              heal: integer(obj.fort.heal, 0, 500),
            }
          : null,
      trial: integer(obj.trial, 0, monsters.length),
      target: integer(obj.target, -1, 4, -1),
    };
  }
  function available(c, chosen, atlas = false) {
    const options = [];
    for (const i of c.skills) {
      const t = trees[i - 1];
      const has = (k) => {
        const n = t.nodes[k - 1];
        return n.linkedTree
          ? c.skills.includes(n.linkedTree)
          : n.linkedNode
            ? chosen.includes(n.linkedNode.join("."))
            : chosen.includes(i + "." + k);
      };
      const keys = atlas
        ? t.nodes
            .filter((n) => !n.linkedTree && !n.linkedNode && n.role !== "note")
            .map((n) => n.id)
        : Object.keys(effects[i] || {});
      for (const key of keys) {
        const id = i + "." + key,
          n = t.nodes[key - 1];
        if (
          (atlas || id !== "16.7" || c.spatial) &&
          !chosen.includes(id) &&
          n.levelStatus !== "unclear" &&
          !(n.level > (c.levels?.[i] ?? c.level)) &&
          n.incoming.every(has) &&
          !n.excludes.some(has) &&
          !n.blockedAfter?.some(has)
        )
          options.push(id);
      }
    }
    return options;
  }
  function card(id) {
    const [i, k] = id.split(".").map(Number);
    return trees[i - 1].nodes[k - 1];
  }
  function params(i, c, chosen) {
    const [power, cd, targets, control, duration] = spells[i];
    const p = {
      i,
      power: 100,
      cd: 1,
      targets,
      area: 1,
      repeat: 1,
      first: 0,
      splash: 0,
      push: 1,
      chance: 1,
      vulnerable: 0,
    };
    if (control) p[control] = duration;
    for (const id of chosen) {
      const [a, b] = id.split(".").map(Number);
      if (a !== i) continue;
      for (const [key, v] of Object.entries(effects[a]?.[b] || {})) {
        if (["cd", "area", "push", "chance", "deep"].includes(key)) p[key] = v;
        else p[key] = (p[key] || 0) + v;
      }
    }
    p.projectiles = 1 + (p.volley || 0);
    p.hit = power * (1 + ((c.levels?.[i] ?? c.level) - 1) * 0.025);
    p.cooldown = Math.max(1, Math.round(cd * p.cd));
    p.targets = Math.ceil(p.targets * p.area);
    return p;
  }
  function rng(seed) {
    let x = seed | 0;
    return () => {
      x = (Math.imul(x, 1664525) + 1013904223) | 0;
      return (x >>> 0) / 4294967296;
    };
  }
  function matchCards(pool, text) {
    const normalize = (s) =>
      s
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-я0-9]+/g, " ")
        .trim();
    const src = " " + normalize(text) + " ";
    return pool
      .filter((id) =>
        [card(id).ru, card(id).en].some(
          (label) => label && src.includes(" " + normalize(label) + " "),
        ),
      )
      .slice(0, 3);
  }
  // Fit only the damage scale. The last independent source stays out of training.
  function records(values) {
    if (!Array.isArray(values) || values.length > 30)
      throw Error("Допустимо до 30 записей");
    const seen = new Set();
    return values.map((v) => {
      if (
        !v ||
        typeof v.source !== "string" ||
        !v.source.trim() ||
        v.source.length > 180 ||
        typeof v.version !== "string" ||
        !v.version.trim() ||
        v.version.length > 40 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(v.date) ||
        !Number.isFinite(Date.parse(v.date)) ||
        ![v.wall, v.kills, v.seconds].every(Number.isFinite) ||
        v.wall < 0 ||
        v.wall > 100 ||
        !Number.isInteger(v.kills) ||
        v.kills < 0 ||
        v.kills > 100000 ||
        v.seconds <= 0 ||
        v.seconds > 36000 ||
        !v.c ||
        !Array.isArray(v.c.skills)
      )
        throw Error("Проверьте источник, версию, дату, параметры и итог боя");
      const source = v.source.trim(),
        id = source.toLowerCase();
      if (seen.has(id))
        throw Error(
          "Эта запись уже есть. Укажите уникальный идентификатор боя.",
        );
      seen.add(id);
      return {
        source,
        version: v.version.trim(),
        date: v.date,
        wall: v.wall,
        kills: v.kills,
        seconds: v.seconds,
        c: config(v.c),
      };
    });
  }
  function observation(v, scale = v.c.scale) {
    const r = run({ ...v.c, scale });
    const wall = (100 * r.wall) / r.maxWall,
      kills = r.kills,
      seconds = r.tick / 10;
    const loss =
      (Math.abs(wall - v.wall) / 100 +
        Math.abs(kills - v.kills) / Math.max(1, v.kills) +
        Math.abs(seconds - v.seconds) / v.seconds) /
      3;
    return { wall, kills, seconds, loss };
  }
  function fit(values) {
    const rows = records(values);
    if (rows.length < 3 || rows.some((v) => v.version !== rows[0].version))
      throw Error("Нужно не менее трёх записей одной версии");
    if (rows.some((v) => v.c.spatial !== rows[0].c.spatial))
      throw Error("Для сверки нужны бои в одном режиме траекторий");
    const check = rows.pop();
    const loss = (s) =>
      rows.reduce((sum, v) => sum + observation(v, s).loss, 0) / rows.length;
    const base = loss(100);
    let scale = 100,
      error = base;
    for (const n of [90, 110, 80, 120, 70, 130, 60, 140]) {
      const l = loss(n);
      if (l < error) {
        error = l;
        scale = n;
      }
    }
    // Refine the best 10-point band without consulting the held-out battle.
    const center = scale;
    for (let delta = 1; delta <= 9; delta++)
      for (const n of [center - delta, center + delta]) {
        if (n < 60 || n > 140) continue;
        const l = loss(n);
        if (l < error) {
          scale = n;
          error = l;
        }
      }
    return {
      expected: {
        wall: check.wall,
        kills: check.kills,
        seconds: check.seconds,
      },
      predicted: observation(check, scale),
      baseline: observation(check, 100),
      scale,
      base,
      error,
      source: check.source,
      spatial: check.c.spatial,
      before: observation(check, 100).loss,
      after: observation(check, scale).loss,
    };
  }
  function stack(values, mode) {
    return mode
      ? values.reduce((a, v) => a * (1 + v / 100), 1)
      : 1 + values.reduce((a, v) => a + v, 0) / 100;
  }
  function defense(resist, pierce, ignore) {
    return resist <= 0 ? resist : ignore ? 0 : Math.max(0, resist - pierce);
  }
  const resistance = (e, i) => e.resistance[elementsBySchool[schools[i]]] || 0;
  const mitigate = (raw, reduction, resist) =>
    Math.round(raw * (1 - reduction / 100) * (1 - resist / 100));
  function gemTargets(i, b) {
    return i === 1 ? b.chain || 0 : i === 2 ? b.hurricane || 0 : 0;
  }
  function cooldown(p, b) {
    return Math.max(
      1,
      Math.round((p.cooldown * (100 + b.cd + (b["cd" + p.i] || 0))) / 100),
    );
  }
  function gemControl(i, b) {
    if (i === 9 && b.paralyze) return ["STUN", 10, b.paralyze, false];
    if (i === 9 && b.freeze) return ["FREEZE", 30, b.freeze, false];
    if (i === 11 && b.pulseStun) return ["STUN", 10, b.pulseStun, false];
    if (i === 13 && b.deepFreeze) return ["FREEZE", 20, b.deepFreeze, true];
  }
  // Distances in logical canvas pixels. Sweeping the whole segment avoids
  // tunnelling through small enemies when the step is longer than their diameter.
  function segmentContact(x, y, dx, dy, m, radius) {
    const mx = m.x * 620 - x,
      my = m.y * 294 - y;
    const d = dx * dx + dy * dy;
    const t = d ? Math.min(1, Math.max(0, (mx * dx + my * dy) / d)) : 0;
    return (mx - t * dx) ** 2 + (my - t * dy) ** 2 <= radius ** 2 ? t : null;
  }
  // Use relative displacement and solve for first contact, including tangency.
  // Solve |relative position + velocity * t| = projectile speed * t.
  function leadTicks(x, y, vx, vy, speed) {
    const a = vx * vx + vy * vy - speed * speed,
      b = 2 * (x * vx + y * vy),
      d = x * x + y * y,
      disc = b * b - 4 * a * d;
    if (disc < 0 || !d || speed <= 0) return 0;
    if (Math.abs(a) < 1e-8) return b < 0 ? -d / b : 0;
    const times = [
      (-b - Math.sqrt(disc)) / (2 * a),
      (-b + Math.sqrt(disc)) / (2 * a),
    ].filter((t) => t >= 0);
    return times.length ? Math.min(...times) : 0;
  }
  function movingContact(x, y, dx, dy, m, radius) {
    const a = x - 620 * m.x,
      b = y - 294 * m.y,
      rx = dx - 620 * (m.dx || 0),
      ry = dy - 294 * (m.dy || 0);
    const c = a * a + b * b - radius * radius;
    if (c <= 0) return 0;
    const speed = rx * rx + ry * ry,
      dot = a * rx + b * ry,
      delta = dot * dot - speed * c;
    if (!speed || delta < 0 || dot >= 0) return null;
    const t = (-dot - Math.sqrt(delta)) / speed;
    return t <= 1 ? t : null;
  }
  function near(center, all, radius, except) {
    const dist = (m) =>
      ((m.x - center.x) * 620) ** 2 + ((m.y - center.y) * 294) ** 2;
    return all
      .filter((m) => m.hp > 0 && !except?.has(m.id) && dist(m) <= radius ** 2)
      .sort((a, b) => dist(a) - dist(b) || a.id - b.id);
  }
  function chainPath(first, all, limit, range) {
    const route = [first],
      seen = new Set([first.id]);
    while (route.length < limit) {
      const m = near(route.at(-1), all, range, seen)[0];
      if (!m) break;
      seen.add(m.id);
      route.push(m);
    }
    return route;
  }
  function interval(wins, n) {
    const p = wins / n,
      z = 1.96,
      a = (z * z) / n;
    const center = (p + a / 2) / (1 + a),
      delta = (z * Math.sqrt((p * (1 - p) + a / 4) / n)) / (1 + a);
    return [Math.max(0, center - delta), Math.min(1, center + delta)];
  }
  function run(input, options = {}) {
    const c = config(input),
      baseProfile = traits(c.trial),
      secondary = rng(c.seed ^ 0x27a2d),
      evade = rng(c.seed ^ 0x6acd),
      encounter = rng(c.seed),
      random = rng(c.seed ^ 0x54321),
      gemRoll = rng(c.seed ^ 0x3fa4b),
      draw = rng(c.seed ^ 0x26ab5c);
    let profile = baseProfile,
      row = null;
    // Optional counters only. Preserve random draws and damage in the reference run.
    const controlLog = options.controlLog ? {
      FREEZE:0, STUN:0, SLOW:0, PUSH:0, distance:0, overlap:0, wallPulse:0
    } : null;
    const capture = !!options.capture,
      frames = [],
      chosen =
        c.limit && options.initial && available(c, []).includes(options.initial)
          ? [options.initial]
          : [],
      decisions = [],
      stats = {},
      impacts = [],
      trail = [],
      history = [];
    if (Array.isArray(options.path)) {
      for (const id of options.path) {
        if (
          chosen.length >= c.limit ||
          !available(c, chosen, true).includes(id)
        )
          break;
        chosen.push(id);
      }
    }
    const b = bonuses(c);
    const events = {
      blocked: 0,
      restored: 0,
      phases: 0,
      comboHits: 0,
      resisted: 0,
      bossDamage: 0,
      ranged: 0,
      summons: 0,
      pulses: 0,
      launches: 0,
      misses: 0,
      pierces: 0,
      bounces: 0,
      burn: 0,
      dodges: 0,
      immune: 0,
      protected: 0,
      rages: 0,
      denied: 0,
      bonus: 0,
    };
    let shield = c.fort?.shield || 0,
      wall = b.hp,
      maxWall = wall,
      tick = 0,
      wave = 0,
      stopped = 0,
      activeTicks = 0,
      controlledTicks = 0,
      wallLoss = 0,
      timeout = false,
      escaped = 0,
      damage = 0,
      kills = 0,
      mobId = 0;
    let mobs = [],
      offers = [];
    const skills = c.skills.map((i) => ({ ...params(i, c, chosen), ready: 0 }));
    c.pupils.forEach(({ skill, level }, i) => {
      if (skill)
        skills.push({
          ...params(skill, { ...c, level: 1, levels: {} }, []),
          pupil: i + 1,
          scale: 0.18 + 0.02 * level,
          ready: 0,
        });
    });
    for (const p of skills) p.effects = talentEffects(c, p);
    for (const p of skills)
      stats[p.pupil ? "p" + p.pupil : p.i] = {
        damage: 0,
        casts: 0,
        extras: 0,
        extraDamage: 0,
        kills: 0,
        control: 0,
        blocked: 0,
      };
    function frame() {
      if (!capture) return;
      frames.push({
        trial: row?.[0] ?? c.trial,
        tick,
        wave,
        wall,
        maxWall,
        activeTicks,
        controlledTicks,
        escaped,
        wallLoss,
        kills,
        damage,
        mobs: mobs.map((m) => ({
          id: m.id,
          x: m.x,
          y: m.y,
          type: m.type,
          hp: m.hp / m.max,
          shield: m.shield,
          fired: m.fired === tick,
          fire: !!m.fire,
          cc: m.stop > tick || m.slow > tick,
          effects: [
            "freeze",
            "stun",
            "paralysis",
            "pushed",
            "slow",
            "rageUntil",
          ].filter((key) => m[key] > tick),
        })),
        shots: flying.map((s) => ({
          i: s.p.i,
          x: s.x,
          y: s.y - (s.lob ? Math.sin((s.age * Math.PI) / s.steps) * 55 : 0),
          vx: s.vx,
          vy: s.vy,
        })),
        impacts: impacts.splice(0),
        fx: trail.splice(0),
      });
    }
    const duration = (m) =>
      Math.max(
        0,
        1 +
          b.duration / 100 -
          (c.arena?.mode === 1 ? c.arena.floor * (m.boss ? 0.01 : 0.005) : 0),
      );
    function spawn(boss) {
      const type = boss
          ? 5
          : profile
            ? 0
            : c.target < 0
              ? Math.floor(encounter() * 5)
              : c.target,
        e = profile
          ? {
              ...catalog.enemies[type],
              immune: profile.immune,
              shields: profile.shields ?? 0,
            }
          : catalog.enemies[type];
      const hp = Math.round(
        (((90 + c.stage * 29 + wave * 23) * e.hp) / 100) *
          (c.arena?.mode === 3 ? 1 + 0.15 * (c.arena.floor - 1) : 1) *
          ((row?.[2] ?? 100) / 100) *
          (boss ? 3 : 1) *
          (c.hm ? 1.32 : 1) *
          (0.87 + encounter() * 0.26),
      );
      mobs.push({
        type,
        e,
        id: ++mobId,
        hp,
        max: hp,
        x: 0.1 + encounter() * 0.8,
        y: 0,
        speed:
          (((row?.[3] ?? 100) / 100) *
            ((0.007 + c.stage * 0.00035) * e.speed)) /
          100,
        shield: e.shields,
        stop: 0,
        slow: 0,
        vulnerable: 0,
        boss,
      });
    }
    // Projectiles snapshot their spell at launch. Only the presentation records trails.
    const flying = [];
    function launch(p, stat, limit, r) {
      const alive = mobs.filter((m) => m.hp > 0);
      if (!alive.length) return;
      const target = alive[r % alive.length];
      const x = 310,
        y = 294;
      let dx = 620 * target.x - x,
        dy = 294 * target.y - y;
      const speed = p.i === 15 ? 44 : 62;
      if (
        c.physics?.lead &&
        tick >= target.stop &&
        [2, 4, 5, 9, 10, 12, 15, 16, 17, 18, 19].includes(p.i)
      ) {
        const vy =
          target.speed *
          (tick < target.rageUntil ? 2 : tick < target.slow ? 0.35 : 1);
        const vx =
          row?.[5] === 1 ? 0.095 * 11 * Math.cos(target.y * 11) * vy : 0;
        const eta = leadTicks(dx, dy, 620 * vx, 294 * vy, speed);
        dx = Math.max(-291, Math.min(291, dx + eta * 620 * vx));
        dy = Math.min(0, dy + eta * 294 * vy);
      }
      const distance = Math.max(1, Math.hypot(dx, dy));
      const angle =
        Math.atan2(dy, dx) +
        ((r % p.projectiles) - (p.projectiles - 1) / 2) * 0.048;
      const shot = { ...p };
      if ([1, 8, 20].includes(p.i)) {
        const path = chainPath(target, alive, limit, p.i === 1 ? 184 : 120);
        events.bounces += path.length - 1;
        strike(shot, stat, limit, path);
      } else if ([2, 4, 5, 9, 10, 12, 15, 16, 17, 18, 19].includes(p.i)) {
        // Lobbed attacks land at the predicted position instead of hitting in transit.
        const lob = [4, 5, 19].includes(p.i);
        const steps = Math.max(1, Math.ceil(distance / speed));
        flying.push({
          p: shot,
          stat,
          limit,
          x,
          y,
          vx: lob ? dx / steps : speed * Math.cos(angle),
          vy: lob ? dy / steps : speed * Math.sin(angle),
          lob,
          steps,
          age: 0,
          hits: new Set(),
        });
        events.launches++;
      } else if ([11, 14, 21].includes(p.i)) {
        const width = (p.i === 11 ? 32 : 17) * Math.sqrt(p.area);
        const line = alive
          .map((m) => [m, segmentContact(x, y, dx * 2, dy * 2, m, width)])
          .filter((a) => a[1] !== null)
          .sort((a, b) => a[1] - b[1]);
        strike(
          shot,
          stat,
          limit,
          line.map((a) => a[0]),
        );
      } else {
        const radius = 90 * Math.sqrt(p.area);
        strike(shot, stat, limit, near(target, alive, radius), radius);
        if (p.burst && secondary() < p.burst) {
          const nova = subspell(13);
          extra(nova, stat, 1, nova.targets, near(target, alive, radius));
        }
      }
    }
    function fly() {
      for (let j = flying.length - 1; j >= 0; j--) {
        const s = flying[j],
          { p, stat, x, y, vx, vy } = s;
        s.x += vx;
        s.y += vy;
        s.age++;
        if (s.lob) {
          if (s.age === s.steps) {
            const center = { x: s.x / 620, y: s.y / 294 },
              radius = 85 * Math.sqrt(p.area);
            const hits = near(center, mobs, radius);
            if (hits.length) {
              strike(p, stat, s.limit, hits, radius);
              if (p.fireballs)
                extra(
                  subspell(15),
                  stat,
                  p.fireballs,
                  1,
                  near(center, mobs, radius),
                );
            } else events.misses++;
            s.limit = 0;
          }
        } else {
          const candidates = [];
          for (const m of mobs) {
            if (m.hp <= 0 || s.hits.has(m.id)) continue;
            const t = (c.physics?.moving ? movingContact : segmentContact)(
              x,
              y,
              vx,
              vy,
              m,
              (m.boss ? 30 : 21) + (p.i === 12 ? 50 : 0),
            );
            if (t !== null) candidates.push([m, t]);
          }
          candidates.sort((a, b) => a[1] - b[1] || a[0].id - b[0].id);
          for (const [m] of candidates) {
            if (s.limit <= 0) break;
            if (m.hp <= 0) continue;
            if (s.hits.size) events.pierces++;
            s.hits.add(m.id);
            if (p.i === 15) {
              const radius = 76 * Math.sqrt(p.area);
              strike(
                p,
                stat,
                s.limit,
                [m, ...near(m, mobs, radius, s.hits)],
                radius,
              );
              s.limit = 0;
            } else {
              const hit = strike(p, stat, 1, [m]);
              s.limit--;
              if (hit && p.shards) {
                const shard = {
                  ...p,
                  power: p.power + (p.shardPower || 0),
                  PUSH: 0,
                  shards: 0,
                };
                for (let a = 0; a < p.shards; a++)
                  extra(
                    shard,
                    stat,
                    1,
                    1 + (p.shardPierce || 0),
                    near(m, mobs, 88),
                  );
              }
              if (hit && p.extraHits) extra(p, stat, p.extraHits, 1, [m]);
            }
          }
        }
        const outside =
          s.x < 0 || s.x > 620 || s.y < 0 || s.y > 294 || s.age >= 14;
        if (outside || !s.limit) {
          if (!s.lob && !s.hits.size) events.misses++;
          flying.splice(j, 1);
        }
      }
    }
    function burn() {
      for (const m of mobs) {
        const fire = m.fire;
        if (!fire || !m.hp || tick < fire.next) continue;
        fire.next += 5;
        const loss = Math.min(m.hp, fire.amount);
        if (tick < m.rageUntil) {
          m.fire = null;
          continue;
        }
        m.hp -= loss;
        fire.stat.damage += loss;
        if (m.boss) events.bossDamage += loss;
        damage += loss;
        events.burn += loss;
        if (capture)
          trail.push({
            i: fire.i,
            x: m.x,
            y: m.y,
            over: fire.amount - loss,
            dealt: loss,
            kill: !m.hp,
            burning: true,
          });
        if (!m.hp) finishEnemy(m, fire.stat);
        else if (rageStarts(profile, m.hp, m.max, m.rageUntil)) rage(m);
        if (fire.next > fire.end) m.fire = null;
      }
    }
    function finishEnemy(m, stat) {
      kills++;
      stat.kills++;
      wall = Math.min(
        maxWall,
        wall +
          b.heal +
          (m.boss ? Math.round((maxWall * (b.bossHeal || 0)) / 100) : 0),
      );
    }
    function rage(m) {
      m.rageUntil = tick + 60;
      m.slow =
        m.stop =
        m.vulnerable =
        m.freeze =
        m.stun =
        m.paralysis =
        m.pushed =
          0;
      m.fire = null;
      events.rages++;
    }
    function cast(p) {
      const stat = stats[p.pupil ? "p" + p.pupil : p.i];
      stat.casts++;
      const t = p.effects;
      // Preserve fractions across casts but never bank idle time.
      const period =
        Math.max(1, (cooldown(p, b) * (100 + t.cd)) / 100) + (p.fraction || 0);
      p.ready = tick + Math.floor(period);
      p.fraction = period % 1;
      const repeats = p.repeat * (b.again && gemRoll() < b.again / 100 ? 2 : 1);
      const limit = p.targets + gemTargets(p.i, b);
      for (let r = 0; r < repeats * p.projectiles; r++) {
        if (c.spatial) {
          launch(p, stat, limit, r);
          continue;
        }
        const firstHit = strike(p, stat, limit);
        if (firstHit && p.shards) {
          const shard = { ...p, power: p.power + (p.shardPower || 0), PUSH: 0 };
          extra(shard, stat, p.shards, 1 + (p.shardPierce || 0));
        }
        // Secondary hits belong to the triggering card. They cannot roll
        // another release, trigger a nested spell, or reset the cast clock.
        if (p.extraHits) extra(p, stat, p.extraHits, 1);
        if (p.fireballs) extra(subspell(15), stat, p.fireballs, 1);
        if (p.burst && secondary() < p.burst) {
          const nova = subspell(13);
          extra(nova, stat, 1, nova.targets);
        }
      }
    }
    function subspell(id) {
      const base = params(id, { level: 1 }, []);
      return { ...base, effects: talentEffects(c, base) };
    }
    function extra(spell, stat, n, limit, targets = mobs) {
      for (let j = 0; j < n && targets.some((m) => m.hp > 0); j++) {
        const before = stat.damage;
        strike(spell, stat, limit, targets);
        stat.extras++;
        stat.extraDamage += stat.damage - before;
      }
    }
    function strike(p, stat, limit, targets = mobs, radius = 0) {
      const t = p.effects,
        control = gemControl(p.i, b);
      let count = 0,
        firstHit = false;
      for (const m of targets) {
        if (m.hp <= 0) continue;
        if (count >= limit) break;
        const first = count++ === 0;
        if (profile?.dodge && evade() * 100 < profile.dodge) {
          events.dodges++;
          continue;
        }
        if (tick < m.rageUntil) {
          events.protected++;
          continue;
        }
        const original = profile
          ? traitResistance(profile, p.i)
          : resistance(m.e, p.i);
        const phy = c.physics;
        const resist =
          phy &&
          (!phy.element ||
            schools[p.i] ===
              ["", "arc", "bolt", "fire", "ice", "wind", "rock"][
                phy.element
              ]) &&
          original < 100
            ? Math.min(100, original + phy.resist)
            : original;
        const combo =
          phy?.combo &&
          ((m.fire && schools[p.i] === "ice") ||
            (m.frozenUntil > tick && schools[p.i] === "fire"))
            ? phy.combo
            : 0;
        const raw =
          (1 + combo / 100) *
          ((p.hit * (p.power + (first ? p.first : p.splash))) / 100) *
          (p.scale || 1) *
          (b.attack / 100) *
          (c.scale / 100) *
          stack(
            [
              b.damage + t.damage,
              b.learn || 0,
              p.i === 11 || p.i === 14 ? b.laser || 0 : 0,
              wall < maxWall * 0.3 ? b.lastStand || 0 : 0,
              m.stop > tick || m.slow > tick || m.vulnerable > tick
                ? b.debuff || 0
                : 0,
              b[schools[p.i]] || 0,
              b["spell" + p.i] || 0,
              m.boss ? b.boss + t.boss : 0,
              wave <= 5 ? b.early + t.early : 0,
              m.hp > m.max * 0.7 ? b.fresh + t.fresh : 0,
            ],
            c.stack,
          ) *
          (random() < b.crit / 100 ? 1 + b.critDamage / 100 : 1) *
          (p.i === 11 && tick < m.vulnerable ? 1.25 : 1);
        const potential = mitigate(
          raw,
          c.reduction,
          defense(
            resist,
            c.pierce,
            resist > 0 && b.ignore && random() < b.ignore / 100,
          ),
        );
        events.resisted += Math.max(
          0,
          mitigate(raw, c.reduction, 0) - potential,
        );
        if (resist === 100 && !potential && raw >= 1) events.immune++;
        if (profile && resist < 0)
          events.bonus +=
            Math.min(m.hp, potential) -
            Math.min(m.hp, mitigate(raw, c.reduction, 0));
        const dealt = m.shield ? 0 : Math.min(m.hp, potential);
        if (combo && dealt) events.comboHits++;
        if (first) firstHit = dealt > 0;
        if (m.shield && (!profile?.shields || potential > 0)) m.shield--;
        stat.blocked +=
          Math.max(0, Math.round(raw) - potential) + (dealt ? 0 : potential);
        m.hp -= dealt;
        if (m.boss) events.bossDamage += dealt;
        damage += dealt;
        stat.damage += dealt;
        if (capture)
          trail.push({
            i: p.i,
            x: m.x,
            y: m.y,
            dealt,
            blocked:
              Math.max(0, Math.round(raw) - potential) +
              (dealt ? 0 : potential),
            over: dealt ? potential - dealt : 0,
            immune: resist === 100 && !potential && raw >= 1,
            shielded: !dealt && potential > 0,
            kill: m.hp === 0,
            radius: first ? radius : 0,
            from:
              c.spatial && [1, 8, 20].includes(p.i) && !first
                ? [targets[count - 2].x, targets[count - 2].y]
                : null,
          });
        if (m.hp === 0) {
          finishEnemy(m, stat);
          continue;
        }
        if (!dealt) continue;
        if (rageStarts(profile, m.hp, m.max, m.rageUntil)) {
          rage(m);
          continue;
        }
        if (
          c.spatial &&
          !profile?.burnProof &&
          ((p.i === 15 && !p.pupil && (c.levels[15] ?? c.level) >= 21) ||
            p.burn)
        ) {
          // Two seconds from the skill card. Tick rate, refresh and strength are model assumptions.
          m.fire = {
            stat,
            i: p.i,
            amount: Math.max(1, Math.round(dealt * 0.1)),
            next: m.fire?.next ?? tick + 5,
            end: tick + 20,
          };
        }
        if (p.vulnerable) m.vulnerable = tick + p.vulnerable;
        if (
          control &&
          gemRoll() < control[2] / 100 &&
          (!m.boss || c.bossControl)
        ) {
          const [mode, ticks, , deep] = control;
          if (
            deep ||
            !m.e.immune.includes(mode) ||
            gemRoll() < c.bypass / 100
          ) {
            if (!duration(m)) {
              events.denied++;
            } else if (options.omitControl !== mode) {
              const length = Math.max(
                1,
                Math.round(
                  ticks * duration(m) * (m.boss ? c.bossControl / 100 : 1),
                ),
              );
              if (mode === "FREEZE")
                m.frozenUntil = Math.max(m.frozenUntil || 0, tick + length);
              m.stop = Math.max(m.stop, tick + length);
              const tag =
                mode === "FREEZE" ? "freeze" : p.i === 9 ? "paralysis" : "stun";
              if (capture || controlLog) m[tag] = Math.max(m[tag] || 0, tick + length);
              stat.control++;
            }
          } else events.denied++;
        }
        // Blizzard's chance only applies to the freeze, not its base slow.
        const proc = random() < p.chance;
        if (!proc && p.i !== 23) continue;
        for (const mode of ["FREEZE", "STUN", "SLOW", "PUSH"]) {
          if (
            !p[mode] ||
            (m.boss && !c.bossControl) ||
            (!proc && mode === "FREEZE")
          )
            continue;
          if (
            !(p.deep && mode === "FREEZE") &&
            m.e.immune.includes(mode) &&
            (!c.bypass || random() >= c.bypass / 100)
          ) {
            events.denied++;
            continue;
          }
          if (mode !== "PUSH" && !duration(m)) {
            events.denied++;
            continue;
          }
          if (options.omitControl === mode) continue;
          const len = Math.max(
            1,
            Math.round(
              p[mode] *
                (mode === "PUSH" ? 1 : duration(m)) *
                (m.boss ? c.bossControl / 100 : 1),
            ),
          );
          if ((capture || controlLog) && mode !== "SLOW") {
            const tag =
              mode === "PUSH"
                ? "pushed"
                : mode === "FREEZE"
                  ? "freeze"
                  : schools[p.i] === "bolt"
                    ? "paralysis"
                    : "stun";
            m[tag] = Math.max(m[tag] || 0, tick + (mode === "PUSH" ? 4 : len));
          }
          if (mode === "PUSH") {
            const before = m.y;
            m.y = Math.max(0, m.y - len * p.push * 0.008);
            if (controlLog && m.y < before) {
              controlLog.PUSH++;
              controlLog.distance += before - m.y;
            }
          }
          else {
            const k = mode === "SLOW" ? "slow" : "stop";
            if (mode === "FREEZE")
              m.frozenUntil = Math.max(m.frozenUntil || 0, tick + len);
            m[k] = Math.max(m[k], tick + len);
          }
          stat.control++;
        }
      }
      return firstHit;
    }
    // Short, labelled excerpts can start in a later wave. Use the same
    // absolute wave index for scaling and the original upgrade schedule.
    const firstWave = integer(options.startWave, 1, c.waves, 1);
    const lastWave = integer(options.endWave, firstWave, c.waves, c.waves);
    if (Number.isFinite(options.wallPercent))
      wall = Math.round(maxWall * Math.max(0, Math.min(100,options.wallPercent)) / 100);
    for (wave = firstWave; wave <= lastWave; wave++) {
      if (options.fixed && Array.isArray(options.schedule)) {
        for (const step of options.schedule) {
          if (
            step.wave !== wave ||
            chosen.length >= c.limit ||
            !available(c, chosen, true).includes(step.key)
          )
            continue;
          chosen.push(step.key);
          for (const p of skills)
            if (!p.pupil) Object.assign(p, params(p.i, c, chosen));
        }
      }
      row = c.arena?.rows[wave - 1];
      profile = row ? traits(row[0]) : baseProfile;
      const arrivals = options.arrivals?.[wave];
      const recorded = Array.isArray(arrivals) && arrivals.length && arrivals.length <= 40 &&
        arrivals.every((a,i)=>a && Number.isInteger(a.tick) && a.tick>=0 && a.tick<=1200 &&
          (!i || a.tick>=arrivals[i-1].tick) && [a.x,a.y,a.speed].every(Number.isFinite));
      const count = recorded ? arrivals.length :
          c.arena?.mode === 2
            ? 1
            : (row?.[1] ?? 6 + wave + Math.floor(c.stage / 2)),
        gap = c.physics?.cadence || Math.max(5, 13 - Math.floor(c.stage / 3));
      flying.length = 0;
      let next = 0;
      for (let t = 0; t < 1500; t++) {
        tick++;
        if (recorded) {
          while(next < count && arrivals[next].tick === t){
            const a = arrivals[next++];
            spawn(a.boss === true);
            const m = mobs.at(-1);
            m.x = Math.min(.98,Math.max(.02,a.x));
            m.y = Math.min(.98,Math.max(0,a.y));
            if(a.speed>0)m.speed = Math.min(.06,Math.max(.002,a.speed));
          }
        } else if (next < count && t % gap === 0) {
          spawn(
            ++next === count &&
              (c.arena?.mode === 2 || (row ? row[4] === 1 : wave % 2 === 0)),
          );
        }
        if (c.fort?.pulse && t % 50 === 49) {
          for (const m of mobs)
            if (m.y >= 0.6 && !m.boss && tick >= m.stop) {
              m.stop = tick + c.fort.pulse;
              events.pulses++;
            }
        }
        if (c.spatial) burn();
        mobs.sort((a, b) => b.y - a.y || a.id - b.id);
        for (const p of skills)
          if (p.ready <= tick && mobs.some((m) => m.hp > 0)) cast(p);
        if (c.physics?.phase) {
          for (const m of mobs)
            if (m.boss && m.hp > 0 && !m.phase && m.hp * 2 <= m.max) {
              events.phases++;
              m.phase = true;
              if (c.physics.phase === 1) m.shield += 2;
              if (c.physics.phase === 2) {
                m.speed *= 1.5;
                m.stop = tick;
                m.slow = tick;
                m.frozenUntil = tick;
                if (controlLog) m.freeze = m.stun = m.paralysis = tick;
              }
              if (c.physics.phase === 3) {
                spawn(false);
                const child = mobs.at(-1);
                child.child = true;
                child.y = m.y * 0.5;
                events.summons++;
              }
            }
        }
        if (c.spatial && c.physics?.moving)
          for (const m of mobs) {
            m.dy =
              tick < m.stop
                ? 0
                : m.speed * (tick < m.rageUntil ? 2 : tick < m.slow ? 0.35 : 1);
            m.dx =
              row?.[5] === 1 && tick >= m.stop
                ? Math.min(
                    0.97,
                    Math.max(
                      0.03,
                      (m.center ?? m.x) + 0.095 * Math.sin((m.y + m.dy) * 11),
                    ),
                  ) - m.x
                : 0;
          }
        if (c.spatial) fly();
        for (const m of mobs)
          if (m.hp > 0) {
            activeTicks++;
            if (tick < m.stop || tick < m.slow) controlledTicks++;
            if (controlLog) {
              // One state per live target and tick. Count overlaps separately.
              const ice = tick < m.stop && tick < m.freeze;
              const stun = tick < m.stop && (tick < m.stun || tick < m.paralysis);
              if (+ice + +stun + +(tick < m.slow) > 1) controlLog.overlap++;
              if (ice) controlLog.FREEZE++;
              else if (stun) controlLog.STUN++;
              else if (tick < m.stop) controlLog.wallPulse++;
              else if (tick < m.slow && !(tick < m.rageUntil)) controlLog.SLOW++;
            }
            if (tick < m.stop) stopped++;
            else
              m.y +=
                m.speed * (tick < m.rageUntil ? 2 : tick < m.slow ? 0.35 : 1);
            if (row?.[5] === 1 && tick >= m.stop) {
              m.center ??= m.x;
              m.x = Math.min(
                0.97,
                Math.max(0.03, m.center + 0.095 * Math.sin(m.y * 11)),
              );
            }
            if (
              row?.[5] === 3 &&
              !m.child &&
              !m.called &&
              m.y >= 0.45 &&
              tick >= m.stop
            ) {
              m.called = true;
              spawn(false);
              const child = mobs.at(-1);
              child.child = true;
              child.max = child.hp = Math.max(1, Math.round(child.hp / 2));
              child.y = m.y * 0.5;
              events.summons++;
            }
            const ranged =
              row?.[5] === 2 &&
              !m.fired &&
              m.y >= 0.55 &&
              m.y < 1 &&
              tick >= m.stop;
            if (m.y >= 1 || ranged) {
              if (ranged) {
                m.fired = tick;
                events.ranged++;
              }
              const oldWall = wall;
              const raw = Math.max(
                0,
                Math.round(m.e.impact * (1 + c.stage * 0.05)) - b.guard,
              );
              const reduced = Math.round((raw * (c.fort?.reduce || 0)) / 100),
                absorb = Math.min(shield, raw - reduced);
              shield -= absorb;
              events.blocked += reduced + absorb;
              wall = Math.max(0, wall - (raw - reduced - absorb));
              if (!ranged) {
                escaped++;
                m.hp = 0;
              }
              if (capture)
                impacts.push({ x: m.x, y: m.y, lost: oldWall - wall });
              wallLoss += oldWall - wall;
            }
          }
        mobs = mobs.filter((m) => m.hp > 0);
        frame();
        if (!wall || (!mobs.length && next === count)) break;
      }
      if (mobs.length && wall) {
        timeout = true;
        wall = 0;
        if (capture) frames.at(-1).wall = 0;
      }
      if (wall && c.fort?.heal) {
        const restore = Math.min(maxWall - wall, c.fort.heal);
        events.restored += restore;
        wall += restore;
        if (capture) frames.at(-1).wall = wall;
      }
      if (wall && b.repair) {
        wall = Math.min(maxWall, wall + Math.round((maxWall * b.repair) / 100));
        if (capture) frames.at(-1).wall = wall;
      }
      history.push({
        wave,
        tick,
        wall,
        kills,
        damage,
        escaped,
        wallLoss,
        activeTicks,
        controlledTicks,
      });
      if (!wall) break;
      if (options.fixed || wave === lastWave || chosen.length >= c.limit)
        continue;
      const pool = available(c, chosen);
      if (!pool.length) continue;
      offers = [];
      while (offers.length < 3 && pool.length)
        offers.push(pool.splice(Math.floor(draw() * pool.length), 1)[0]);
      // A strategy may rank the current deal, never grant an unoffered card.
      const preferred = options.priority?.[chosen.length]?.find(k => offers.includes(k));
      const pick =
        options.choices?.[chosen.length] ||
        (!options.manual ? preferred || offers[0] : null);
      if (!offers.includes(pick)) break;
      decisions.push({ tick, offers, pick });
      chosen.push(pick);
      offers = [];
      for (const p of skills)
        if (!p.pupil) Object.assign(p, params(p.i, c, chosen));
    }
    return {
      wall,
      maxWall,
      tick,
      wave: Math.min(wave, lastWave),
      damage,
      kills,
      stats,
      stopped,
      activeTicks,
      controlledTicks,
      ...(controlLog ? { controlLog } : {}),
      wallLoss,
      timeout,
      escaped,
      events,
      spatial: c.spatial,
      trial: c.trial,
      won: wave > lastWave,
      offers,
      chosen,
      decisions,
      frames,
      history,
    };
  }
  // Total DMG rows, in thousands as rounded on the victory screens. Game version unknown.
  const samples = [
    {
      stage: 15,
      skills: [3, 1, 6, 19],
      seconds: 490,
      damage: [27345, 739637, 132284, 104550],
      date: "02.02.2025",
      post: "1ifzll8",
      video: "l37ekj64uqge1",
      at: 171,
    },
    {
      stage: 19,
      skills: [10, 13, 7],
      seconds: 486,
      damage: [1089000, 475498, 56077],
      date: "03.02.2025",
      post: "1igg4s6",
      video: "3p4r0e6eiuge1",
      at: 105,
    },
  ];
  function benchmark(c, sample) {
    const scenario = config({
      ...c,
      arena: null,
      stage: sample.stage,
      skills: sample.skills,
      hm: true,
      slots: sample.skills.length,
      waves: 20,
      target: -1,
      trial: 0,
      reduction: c.hm ? c.reduction : 20,
      limit: c.hm ? c.limit : 19,
    });
    const result = run(scenario);
    const shares = (values) => {
      const total = values.reduce((a, b) => a + b, 0);
      return values.map((v) => (total ? v / total : null));
    };
    return {
      scenario,
      result,
      observed: shares(sample.damage),
      predicted: shares(sample.skills.map((i) => result.stats[i].damage)),
    };
  }
  return {
    samples,
    benchmark,
    leadTicks,
    movingContact,
    segmentContact,
    chainPath,
    interval,
    monsters,
    sourceUrl: (id) => String(id).startsWith("naver/")
      ? "https://game.naver.com/lounge/Doodle_Magic_Wizard_vs_Slime/board/detail/" + id.slice(6)
      : "https://www.reddit.com/r/Doodle_Magic/comments/" + id + "/",
    traits,
    traitResistance,
    rageStarts,
    slots,
    ranks,
    gems,
    expand,
    bonuses,
    talents,
    talentEffects,
    cooldown,
    gemControl,
    gemTargets,
    names,
    trees,
    spells,
    schools,
    config,
    card,
    params,
    fit,
    observation,
    records,
    stack,
    defense,
    resistance,
    mitigate,
    matchCards,
    available,
    run,
    rng,
  };
})();

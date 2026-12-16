// Original vector figures for the Doodle Lab atlas.
const icons = {
  video: "M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3zM10 8l6 4-6 4z",
  lab: "M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  coin: "M3 7a9 4 0 1 0 18 0 9 4 0 1 0-18 0v10a9 4 0 0 0 18 0V7M3 12a9 4 0 0 0 18 0M8 11v9m8-9v9",
  atlas: "M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-6-2-10 1v15",
  calc: "M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M8 7h8M8 12h.2M12 12h.2M16 12h.2M8 17h.2M12 17h.2M16 17h.2",
  enemies:
    "M5 10 3 4l6 3a12 12 0 0 1 6 0l6-3-2 6q6 11-7 11T5 10M8 12l2 2m4 0 2-2",
  gems: "M2 9l5-6h10l5 6-10 12zM2 9h20M12 3 8 9l4 12 4-12z",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6",
  download: "M12 2v13m-5-5 5 5 5-5M3 16v4q0 1 2 1h14q2 0 2-1v-4",
  bookmark: "M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z",
  branch: "M9 2h6v6H9zM3 16h6v6H3zM15 16h6v6h-6zM12 8v4M6 16v-4h12v4",
  external: "M5 19 19 5M6 5h13v13",
  go: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  all: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  bolt: "M14 2 3 14h8l-1 8 11-13h-8z",
  wind: "M2 8h10a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3",
  fire: "M12 2q2 6-2 9L7 7Q-2 21 12 22q16-2 0-20Z",
  ice: "M12 1v22M9 3l3 3 3-3M9 21l3-3 3 3M2 6l20 12M2 18 22 6M2 10l4-2-1-4m14 16-1-4 4-2M2 14l4 2-1 4M19 4l-1 4 4 2",
  arc: "M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6",
  rock: "M3 8l7-5 10 3 2 9-8 6-9-2zM3 8l8 3 9-5M11 11l3 10",
  sort: "M8 4h13M8 10h10M8 16h7M3 3v18m-2-3 2 3 3-3",
};
function icon(name, size = 19) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
const elements = {
  all: ["Все", "#6745db"],
  bolt: ["Молния", "#8450e9"],
  fire: ["Огонь", "#ef6031"],
  ice: ["Лёд", "#2299df"],
  wind: ["Ветер", "#10a48f"],
  arc: ["Магия", "#cf4cab"],
  rock: ["Физика", "#ac6635"],
};
const family = [
  "",
  "bolt",
  "wind",
  "bolt",
  "rock",
  "fire",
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
function drawing(id) {
  const color = elements[family[id]][1];
  const shape = (d, fill = "white", w = 3) =>
    `<path d="${d}" fill="${fill}" stroke-width="${w}"/>`;
  const mark = (d) => shape(d, "none", 2.4);
  const orb = (x, y, r, c) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const bolt =
    shape("M50 10 19 57 42 54 32 92 81 36 57 39 73 10Z", "#ffcb42") +
    shape("M53 15 30 49 47 45 45 57 53 40 47 41 63 15Z", "#fff7ad", 0);
  const fire =
    shape(
      "M26 39Q32 61 39 46Q27 29 51 9Q48 23 68 39L73 29C102 79 58 99 32 84Q6 68 26 39Z",
      "#ff6b34",
    ) +
    shape("M38 61Q48 64 54 40Q85 79 53 85Q30 84 38 61", "#ffd339", 0) +
    shape("M54 61Q69 82 51 82Q40 77 54 61", "#fff8ac", 0);
  const ice =
    shape("M46 9 63 29 54 81 34 85 32 26Z", "#6bddff") +
    shape("M46 9 44 31 34 85 32 26Z", "#e7ffff", 1.8) +
    shape("M44 31 63 29 54 81 34 85Z", "#51a8ff", 1.8);
  const fig = {
    1:
      shape("M15 56 10 45 31 34 37 39M59 72 77 57 84 62 91 45", "#bba6ff") +
      bolt +
      mark("M18 20l6 6m62-3-5 5M68 84l-2-6"),
    2:
      shape(
        "M13 44Q31 8 75 23Q95 37 80 59Q63 91 19 81Q49 75 62 57Q41 71 8 61Q41 58 56 42Q39 33 13 44Z",
        "#47e2cb",
      ) +
      shape("M15 51Q45 13 81 41Q56 28 15 51", "#e1fffc", 0) +
      mark("M26 18q20-10 39-5M82 70Q73 84 57 87"),
    3:
      shape("M13 86l19-15-9-9 22 7 27-7-4 12 19 10-42 6Z", "#bca4fe") +
      `<g transform="translate(6 -3) scale(.93)">${bolt}</g>`,
    4:
      mark("M58 31Q68 1 82 23L87 29") +
      shape("M34 36l7-14 23 8-6 15Z", "#9692b0") +
      orb(44, 59, 30, "#706c90") +
      shape("M17 57Q19 37 39 35Q29 42 29 55Z", "#e0e0fc", 0) +
      mark("M65 64Q64 72 56 76") +
      shape("M79 26l3-13 6 9 8-3-6 12Z", "#ffd24f", 2),
    5:
      shape("M14 58L43 17 42 31 90 7 71 48 84 42 66 77Z", "#ff7136") +
      shape("M30 53L76 23 56 65Z", "#ffe148", 0) +
      shape("M10 63 23 43 49 39 65 61 54 84 29 91 13 80Z", "#ae5860") +
      shape("M13 62L28 50 42 50 36 61 24 58 19 70Z", "#ffae59", 0) +
      mark("M34 90l5-15 13-9 12 1M63 16l-7 4"),
    6:
      shape("M26 16L86 29 71 85 12 64Z", "#cdb9ff") +
      mark("M46 21L30 71M65 25 50 78M22 33l59 13M16 49l60 15") +
      `<g transform="translate(25 20) scale(.57)">${bolt}</g>`,
    7:
      shape("M31 57L66 59Q38 77 61 89Q28 85 31 57Z", "#57cecb") +
      shape("M19 51Q7 67 52 68T76 48Z", "#74f6e2") +
      shape("M16 36Q10 59 59 54T85 29Z", "#41c6c8") +
      shape("M10 33C0 10 97 6 90 23S17 51 10 33Z", "#98ffed") +
      mark("M25 29Q48 21 74 25M9 61l7 7M81 63l9-10"),
    8:
      orb(50, 50, 33, "#a681ff") +
      mark("M22 44Q36 20 57 21M80 48l13-14M27 67 12 83M66 74l9 15") +
      `<g transform="translate(15 15) scale(.69)">${bolt}</g>`,
    9:
      shape("M12 65Q9 39 87 11L67 35 89 27 53 80Q26 100 12 65Z", "#d292ff") +
      orb(37, 61, 21, "#ffb1f8") +
      shape("M19 60Q22 45 38 45L33 52 26 55Z", "white", 0) +
      mark("M15 34l26-15M68 75l10-13"),
    10:
      `<g transform="rotate(36 50 50)">${ice}</g>` +
      mark("M17 41l18-20M57 81l25-26"),
    11:
      shape("M13 78 68 11 79 17 22 83 90 31 94 42 25 90Z", "#fc85d9") +
      orb(20, 80, 10, "#fff4c9") +
      mark("M16 59l16-18M55 79l19-10"),
    12:
      shape("M15 44L68 16Q97 16 89 57L36 85Z", "#ce8245") +
      mark("M32 47l43-22M44 58l30-16M55 67l24-12") +
      shape("M35 86C10 91 0 47 18 42S58 79 35 86", "#ffcf80") +
      mark("M24 71Q14 53 24 53T34 74Q29 79 26 65"),
    13:
      `<g transform="rotate(-35 49 80) scale(.86)">${ice}</g><g transform="translate(19 13) rotate(29 44 67) scale(.8)">${ice}</g>${ice}` +
      mark("M16 85l71-7M41 92l28-3"),
    14:
      shape("M9 82 83 9 91 22 18 90Z", "#fb87cd") +
      mark("M16 59l28-27M56 77l21-18") +
      shape("M27 47L31 66 50 73 31 77 26 95 21 78 4 73 21 66Z", "#ffed91"),
    15: fire,
    16:
      shape("M9 78Q49 -38 91 78Q50 22 9 78Z", "#b79aff") +
      mark("M20 79Q49 41 80 79M35 86L50 71L65 86"),
    17:
      shape("M8 80L28 50L14 47Q55 30 88 17Q87 44 59 65L63 48Z", "#ff7b32") +
      shape("M31 83L49 60L64 74Z", "#ffda53") +
      mark("M14 30L42 18M66 83L83 67"),
    18:
      shape(
        "M50 8L61 21L78 15L79 32L94 41L82 56L87 72L69 74L60 91L45 81L28 90L25 72L8 64L18 48L11 31L30 28L35 11L48 25Z",
        "#bbbacd",
      ) +
      orb(50, 51, 23, "#fff1c8") +
      orb(50, 51, 10, "#eaac62"),
    19:
      fire +
      shape("M9 65Q51 74 87 43Q77 73 18 77Z", "#fff3b1") +
      mark("M9 53L19 54M82 34L92 28"),
    20: orb(50, 50, 37, "#cabcff") + orb(50, 50, 26, "#fff") + bolt,
    21:
      shape(
        "M8 29L45 50L64 43L89 24Q80 66 44 84L25 76L36 66L19 54L30 51Z",
        "#b4d7f0",
      ) + mark("M42 61L72 45M11 68L23 66M10 80L17 78"),
    22:
      shape(
        "M72 13C109 62 57 98 21 86C46 68 20 57 22 40Q26 18 48 35Q63 43 72 13Z",
        "#c890ed",
      ) +
      orb(44, 55, 7, "#fff") +
      orb(63, 52, 5, "#fff") +
      mark("M7 43L16 32M12 63L20 58"),
    23:
      shape(
        "M9 34Q8 21 24 20Q36 1 57 16Q80 7 85 29Q96 44 71 46H23Q7 46 9 34Z",
        "#c0edff",
      ) +
      shape(
        "M23 51L37 51L15 79ZM49 50L66 50L36 93ZM76 52L89 52L64 80Z",
        "#5ac5ff",
      ) +
      mark("M32 29H65M16 50L9 60M53 86L59 78"),
  };
  return `<svg class="spell" aria-hidden="true" viewBox="0 0 100 100" stroke="#282044" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2"><path fill="${color}" opacity=".13" stroke="none" d="M7 43Q19 4 65 8T91 68Q78 96 33 91T7 43"/>${fig[id]}<path stroke="none" fill="${color}" d="M9 9l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM87 73l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`;
}

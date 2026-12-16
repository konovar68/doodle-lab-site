// Each array starts with the cost to reach level 1.
const resources = {
  shards: ["Осколки", "gems"],
  coins: ["Монеты", "coin"],
  books: ["Книги", "atlas"],
};
const upgradeTypes = {
  mage: ["shards", "coins"],
  student: ["books"],
};
const formatCost = new Intl.NumberFormat("ru-RU").format;
function costBetween(key, from, to) {
  return catalog.costs[key]
    .slice(from, to)
    .reduce((sum, amount) => sum + amount, 0);
}
function calculatorTabs(active, branch = "#calc") {
  return `<div class="calc-tabs">${[
    ["upgrade", "#upgrade", "Прокачка"],
    ["calc", branch, "Сочетания карт"],
  ]
    .map(
      ([key, url, label]) =>
        `<a href="${url}" ${active === key ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</div>`;
}
function upgrades() {
  const [, type, from, to] = location.hash.split("/");
  const role = type === "student" ? "student" : "mage";
  main.innerHTML =
    calculatorTabs("upgrade") +
    heading(
      "Прокачка навыка",
      "Выберите начальный и целевой уровни одного навыка. У навыков ХМ отдельная стоимость.",
    ) +
    `<div class="upgrade-layout">
    <section class="sheet">
     <h2>Кого прокачиваем</h2><a href="#equipment">Цены ХМ и экипировки →</a>
     <div class="roles">${[
       ["mage", "Маг", "arc"],
       ["student", "Ученик", "atlas"],
     ]
       .map(
         ([key, label, art]) =>
           `<button data-role="${key}" aria-pressed="${role === key}">${icon(art, 22)}${label}</button>`,
       )
       .join("")}</div>
     <div class="configs levels"><label>Текущий уровень<select id="start"></select></label>${icon("go", 22)}<label>Цель<select id="goal"></select></label></div>
     <div class="limits"><button id="step">На один уровень</button><button id="max">До максимума</button></div>
     <p class="hint">Выберите 0, если первый уровень ещё не оплачен. Расходы на пройденные уровни исключены.</p>
    </section>
    <section class="sheet budget" aria-live="polite"></section></div>
    <details class="sheet breakdown"><summary>Стоимость по уровням</summary>
     <div class="limits"><button data-mode="each">За уровень</button><button data-mode="all">С первого уровня</button></div>
     <p class="hint">Выделены уровни, входящие в расчёт.</p>
     <table></table>
    </details>`;
  const start = $("#start"),
    goal = $("#goal");
  const plans = { mage: {}, student: {} };
  const maxLevel = (who) => catalog.costs[upgradeTypes[who][0]].length;
  const valid = (value, fallback) =>
    Number.isInteger(+value) && +value >= 0 && +value <= maxLevel(role)
      ? +value
      : fallback;
  plans[role] = { start: valid(from, 0), goal: valid(to, maxLevel(role)) };
  let who = role,
    cumulative = false;
  function options(select, low, chosen) {
    select.replaceChildren();
    for (let i = low; i <= maxLevel(who); i++)
      select.add(new Option(String(i), String(i), false, i === chosen));
  }
  function totals() {
    const keys = upgradeTypes[who],
      a = +start.value,
      b = +goal.value;
    plans[who] = { start: a, goal: b };
    const next = a === maxLevel(who) ? a : a + 1;
    $("#step").disabled = a === maxLevel(who);
    $("#max").disabled = b === maxLevel(who);
    $(".budget").innerHTML =
      `<div class="sub"><h2>Понадобится</h2><b>Ур. ${a} → ${b}</b></div>
    ${keys.map((key) => `<div class="amount ${key}"><span>${icon(resources[key][1], 28)}</span><div>${resources[key][0]}<strong data-cost="${key}">${formatCost(costBetween(key, a, b))}</strong></div></div>`).join("")}
    <div class="hint">${a === b ? (a === maxLevel(who) ? "Достигнут максимальный уровень." : "Цель уже достигнута.") : `В расчёте ${next === b ? "уровень " + b : "уровни " + next + "–" + b}.`}</div>`;
    for (const mode of document.querySelectorAll("[data-mode]"))
      mode.setAttribute(
        "aria-pressed",
        (mode.dataset.mode === "all") === cumulative,
      );
    $(".breakdown table").innerHTML =
      `<thead><tr><th>Ур.</th>${keys.map((k) => `<th>${resources[k][0]}</th>`).join("")}</tr></thead><tbody>${catalog.costs[keys[0]].map((_, i) => `<tr ${i >= a && i < b ? 'class="included"' : ""}><th scope="row">${i + 1}</th>${keys.map((key) => `<td>${formatCost(costBetween(key, cumulative ? 0 : i, i + 1))}</td>`).join("")}</tr>`).join("")}</tbody>`;
    if (location.protocol !== "file:")
      history.replaceState(null, "", `#upgrade/${who}/${a}/${b}`);
  }
  function switchRole(key) {
    who = key;
    for (const btn of document.querySelectorAll(".roles button"))
      btn.setAttribute("aria-pressed", btn.dataset.role === key);
    const plan = plans[key];
    options(start, 0, plan.start ?? 0);
    options(
      goal,
      +start.value,
      Math.max(+start.value, plan.goal ?? maxLevel(key)),
    );
    totals();
  }
  for (const btn of document.querySelectorAll(".roles button"))
    btn.onclick = () => switchRole(btn.dataset.role);
  start.onchange = () => {
    options(goal, +start.value, Math.max(+goal.value, +start.value));
    totals();
  };
  goal.onchange = totals;
  $("#step").onclick = () => {
    goal.value = +start.value + 1;
    totals();
  };
  $("#max").onclick = () => {
    goal.value = maxLevel(who);
    totals();
  };
  for (const mode of document.querySelectorAll("[data-mode]"))
    mode.onclick = () => {
      cumulative = mode.dataset.mode === "all";
      totals();
    };
  switchRole(role);
}

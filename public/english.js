// English summaries in atlas order, including uncertain effects and references.
const English = (() => {
  const effects = [
    "Paralysis 1 s · damage +30%|Explosion on hit|Blast +40% · paralysis 1 s|Discharge on damage|Damage +60%|One more starting target|Damage +30% · bounces +2|Damage −60% · hits along path|Skill required|Effect unconfirmed",
    "Damage +60%|Cast again|Cast again|2 extra hurricanes · damage −30%|Damage +40% · knockback +50%|Penetration +6|Slow for 3 s|Explosion and pull|Damage +50% · stun 2 s|Small hurricane per target|One more vortex per target|Skill required|Small tornado",
    "Damage +80%|Direct damage +150%|Damage +30% · extra 1.5 s|Damage +200%|Area explosion|Unlock condition|Effect unconfirmed|Field slows enemies|Field damage +400%|Damage +50 · duration +2 s|Storm damage +80%|Larger area|Strike again|Strike again|Strike again|Strike again|Skill required|Effect unconfirmed",
    "Damage boost|Damage boost|Damage +150% · cooldown +30%|Effect unconfirmed|Grenade bounces|Cooldown −20%|Blast area +100%|Cast again|Stun for 1.5 s",
    "Larger area|Damage +30% · stun +1 s|Skill required|Center damage +150%|Damage +60%|Embers deal damage|Possibly more damage|Longer effect|Cast again|Cast again|Two extra meteorites|Possible consecutive impacts|Damage +30% · speed +50%",
    "Damage +60%|Repeat · damage −40%|Area +70%|Unlock condition|Repeat · cooldown +25%|Damage and knockback|Damage and knockback|Name uncertain|Skill required|Lightning per target|Possible extra bounces",
    "Duration +100%|Speed +40% · duration +30%|Skill required|Pull +50%|Damage +60%|Area +60%|Large vortex at the end|Random discharges|Two vortexes",
    "Duration +60%|Damage +60%|Larger area|Effect unconfirmed|Splits the ball|Skill required|Skill required|Effect unconfirmed|Level 13 confirmed|Pull · damage +40%|Damage +40% · speed +20%|Paralysis +2 s",
    "Skill required|Penetration|Penetration|Effect unconfirmed|Damage boost|Repeated casts|Damage boost|Effect unconfirmed|Two small missiles|Effect unconfirmed|Scatters in four directions|Unlock condition|Skill required|Card in another tree|Explosion on hit|Ignites enemies|Blast damage +80%|Blast area +80%|Small missiles explode|Volley with lower damage|Volley with lower damage|Skill required|Missile and pulse",
    "Damage +30% · penetration +2|Damage +50% · speed −30%|Damage +60%|Damage +30% · freeze 2 s|Splits on hit|One extra projectile|Frostbite 10 s · up to 5 stacks|Cast again|Knockback and penetration|Three small icicles|Shard damage +80%|Shard penetration +4|Shards inflict frostbite",
    "Damage +60%|Area +150%|Damage +25% for 5 s|Hits +5|More frequent hits|Effect unconfirmed|Continuous beam|Enemy speed −80% for 1 s|Skill required|Beam sweeps the field|Laser pair",
    "Damage boost|Repeated casts|Repeated casts|Repeated casts|Larger area|Cannot be blocked|Unlock condition|Effect unconfirmed|20% chance to stun for 2 s|Effect unconfirmed|Effect unconfirmed|Skill required|Can ignite enemies|Skill required|Skill required|Card in another tree|Ice branch",
    "Damage +60%|Area +100%|Repeat blast|Damage +30% · freeze +2 s|Second hit in center|Effect unconfirmed|Skill required|Small icicles|Small icicles|−1% max HP per second|Shorter cooldown",
    "Damage +60%|Beam refraction|Beam refraction|Beam refraction|15 more damage instances|Main target +200%|Blast on primary target|Gradually up to 200%|Skill required|Missiles at primary target|Skill required|Missile and focus",
    "Blast damage +80%|Blast area +80%|Burn branch|Effect unconfirmed|Effect unconfirmed|Releases five sparks|Impact damage +80%|Cooldown unverified|Fireblast at level 13|Cast again|Cast again|2 extra casts · damage −30%|Restrictions lifted",
    "2 extra casts|Removes damage penalty|Damage +240% · wider area|Video shows damage +120%|Stronger, shorter range, less frequent|One extra cast|Damage +30% · burn 2 s|Penetration +8 · damage +30%|Projectiles +3|Half damage",
    "Damage +60%|One bounce on impact|Apprentice bonus|Effect uncertain|Linked to Charging|Conflicts with Charging|Two branches|Two restrictions|Leads to Charging and Dark|Speed and Transform required?|Conditions uncertain|Linked to bounce|Charge becomes a barrage",
    "Damage +60%|Area +50% · damage +120%|10 extra hits|Damage +30% · paralysis 2 s|Triggers Lightning Strike|Effect uncertain|After stable saw|Unknown requirements",
    "Damage +60%|Area +100%|Two small fireballs|Effect uncertain|Effect uncertain|Effect uncertain|Two prerequisites|After expansion|After storm heart|Needs expansion?|Phoenix · donut · ball|Phoenix component|Donut component|Ball component|Apprentice bonus",
    "Book entry|Form change",
    "Applies to step|Applies to step|Larger form",
    "Apprentice bonus|Gem bonus|Possible explosion|Form change",
    "Damage +60%|40% damage over 3 s?|Life steal|10 hits|One extra cast|Area +80% · hits +4|10% chance to freeze for 1 s|30% chance of a blast",
  ].map((s) => s.split("|"));
  const labels = {
    video: "Video",
    stage: "Tier uncertain",
    alias: "Name uncertain",
    screen: "Screenshot",
    patch: "Patch notes",
    community: "Community report",
    name: "Inferred from name",
    scheme: "Diagram",
    unknown: "Unknown",
  };
  function render(root, ctx, i, k) {
    const t = Sim.trees[i - 1] || Sim.trees[9],
      id = t.source,
      n = t.nodes[k - 1] || t.nodes[0];
    const link = (x) => `<a href="#en/${id}/${x}">${t.nodes[x - 1].en}</a>`;
    const route = Toolkit.assemble([id + "." + n.id]);
    const gate = Math.max(
      1,
      ...[...route.route.values()]
        .filter((r) => r.i === id)
        .map((r) => r.n.level || 0),
    );
    const cost = Planner.magicCost(!!t.hard, 0, gate);
    root.lang = "en";
    root.innerHTML =
      heading(
        "Skill atlas",
        "Choose a goal to see its prerequisites and effects. Hard Mode paths are partial community reports. The game version is unknown.",
      ) +
      `<div class="labgrid"><section class="sheet"><label>Skill<select id="enTree">${Sim.trees.map((s) => `<option value="${s.source}">${s.hard ? "HM · " : ""}${s.en}</option>`).join("")}</select></label><div class="picks">${t.nodes.map((v) => `<a href="#en/${id}/${v.id}" class="pick ${route.branches.get(id)?.has(v.id) ? "needed" : ""}"><b>${v.id} · ${v.en}</b><small>${effects[id - 1][v.id - 1]}</small></a>`).join("")}</div></section>
 <aside class="sheet" id="enDetail"><a href="#skill/${id}/${n.id}">Русская схема →</a><h2>${n.en}</h2><small>${labels[n.status]} · ${n.level ? "Level " + n.level + (n.levelStatus === "community" ? "?" : "") : n.levelStatus === "unclear" ? "Unknown level" : "No level shown"}</small>
 <h3>${effects[id - 1][n.id - 1]}</h3>
 ${n.excludes.length ? `<p>Conflicts with ${n.excludes.map(link).join(", ")}</p>` : ""}
 ${n.blockedAfter?.length ? `<p>Take this before ${n.blockedAfter.map(link).join(", ")}.</p>` : ""}
 ${id === 10 && n.id === 5 ? "<p>You can keep a previously selected Volley. Taking Ice Pick first blocks Volley.</p>" : ""}
 ${id === 15 ? "<p>A double blast was reported at level 13. Selection order below level 25 remains unverified.</p>" : ""}
 <p>Skills · ${[...route.active].map((j) => Sim.trees[j - 1].en).join(", ")}</p>
 <h3>Card sequence · ${route.route.size}</h3><ol>${[...route.route.values()].map(({ i, n }) => `<li><a href="#en/${i}/${n.id}">${n.en}</a></li>`).join("")}</ol>
 ${route.problems.length ? "<p>One or more requirements are uncertain.</p>" : gate > 1 && cost ? `<p>Book to level ${gate} from zero · ${cost.coins} coins and ${cost.shards} shards</p>` : ""}
 <div class="tokens">${[...new Set([t.guide, ...n.refs])].map((k, j) => `<a href="${catalog.sources[k].url}">Source ${j + 1} ↗</a>`).join("")}</div></aside></div>`;
    $("#enTree").value = id;
    $("#enTree").onchange = (e) => (location.hash = "en/" + e.target.value);
    if (k) $("#enDetail").scrollIntoView();
  }
  return { effects, render };
})();

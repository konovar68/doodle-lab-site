// Runs in a dedicated worker on Pages, or in small batches in the portable file.
const League = (() => {
  function batch({ builds, opts, count }, start, size, prior) {
    const rows =
      prior ||
      builds.map((_, i) => ({
        i,
        wins: 0,
        wall: 0,
        firstLoss: null,
        byWave: {},
      }));
    for (let n = start; n < Math.min(count, start + size); n++) {
      for (const row of rows) {
        const build = builds[row.i],
          seed = 1 + ((build.seed - 1 + n) % 99999999);
        const result = Sim.run({ ...build, seed }, opts);
        if (result.won) row.wins++;
        else if (!row.firstLoss) row.firstLoss = seed;
        row.wall += result.wall / result.maxWall;
        for (const h of result.history) {
          const w = (row.byWave[h.wave] ||= { entered: 0, lost: 0, wall: 0 });
          w.entered++;
          w.lost += +(h.wall === 0);
          w.wall += h.wall / result.maxWall;
        }
      }
    }
    return rows;
  }
  return { batch };
})();
if (typeof importScripts === "function") {
  importScripts("catalog.js", "gemdata.js", "simulation.js");
  self.onmessage = ({ data }) => {
    let rows;
    for (let start = 0; start < data.count; start += 5) {
      rows = League.batch(data, start, 5, rows);
      self.postMessage(
        start + 5 >= data.count ? { rows } : { done: start + 5 },
      );
    }
  };
}

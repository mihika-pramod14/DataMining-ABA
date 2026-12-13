/* Data mining pipeline. Data is synthetic, built around the sample TRACKS in app.js. */
(() => {
const F = ["energy", "valence", "dance", "acoustic", "tempo"];
let s = 42;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const pick = (a) => a[Math.floor(rnd() * a.length)];
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const count = (a) => a.reduce((o, v) => ((o[v] = (o[v] || 0) + 1), o), {});
const top = (a) => Object.entries(count(a)).sort((x, y) => y[1] - x[1])[0][0];
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const pct = (v) => (v * 100).toFixed(1) + "%";

/* 1. Raw data, with missing values and duplicate rows */
const raw = [];
for (let id = 0; id < 400; id++) {
  const seed = TRACKS[id % TRACKS.length];
  const r = { id, title: `${seed.title} #${Math.floor(id / TRACKS.length) + 1}`, mood: seed.mood };
  F.forEach((f) => {
    const v = seed[f] + gauss() * (f === "tempo" ? 9 : 0.09);
    r[f] = f === "tempo" ? v : Math.min(1, Math.max(0, v));
  });
  if (rnd() < 0.05) r[pick(F)] = null;
  raw.push(r);
  if (rnd() < 0.03) raw.push({ ...r });
}

/* 2. Preprocessing */
const songs = [...new Map(raw.map((r) => [r.id, { ...r }])).values()];
let missing = 0;
F.forEach((f) => {
  const known = songs.map((r) => r[f]).filter((v) => v !== null).sort((a, b) => a - b);
  songs.forEach((r) => { if (r[f] === null) { r[f] = known[known.length >> 1]; missing++; } });
});
songs.forEach((r) => (r.x = []));
F.forEach((f) => {
  const v = songs.map((r) => r[f]), lo = Math.min(...v), hi = Math.max(...v);
  songs.forEach((r) => r.x.push((r[f] - lo) / (hi - lo)));
});
const shuffled = [...songs].sort((a, b) => a.id * 7919 % 401 - b.id * 7919 % 401);
const cut = Math.floor(shuffled.length * 0.7);
const train = shuffled.slice(0, cut), test = shuffled.slice(cut);

/* 3. K-means (never sees the mood label) */
function kmeans(k) {
  let c = [songs[0].x];
  while (c.length < k) {
    c.push(songs.reduce((best, r) => {
      const d = Math.min(...c.map((m) => dist(r.x, m)));
      return d > best.d ? { d, x: r.x } : best;
    }, { d: -1 }).x);
  }
  let lab = [];
  for (let it = 0; it < 30; it++) {
    lab = songs.map((r) => { const d = c.map((m) => dist(r.x, m)); return d.indexOf(Math.min(...d)); });
    c = c.map((old, j) => {
      const m = songs.filter((_, i) => lab[i] === j);
      return m.length ? old.map((_, d) => mean(m.map((r) => r.x[d]))) : old;
    });
  }
  const sse = songs.reduce((t, r, i) => t + dist(r.x, c[lab[i]]) ** 2, 0);
  const sil = mean(songs.map((r, i) => {
    const d = c.map((_, j) => mean(songs.filter((o, n) => lab[n] === j && n !== i).map((o) => dist(r.x, o.x))));
    const a = d[lab[i]], b = Math.min(...d.filter((v, j) => j !== lab[i] && v > 0));
    return (b - a) / Math.max(a, b);
  }));
  return { k, lab, sse, sil };
}

/* 4. Classifiers */
const knn = (x) => top(train.map((r) => [dist(x, r.x), r.mood]).sort((a, b) => a[0] - b[0]).slice(0, 7).map((p) => p[1]));
const classes = [...new Set(train.map((r) => r.mood))];
const stats = classes.map((c) => {
  const m = train.filter((r) => r.mood === c);
  return { c, p: m.length / train.length, f: F.map((_, d) => {
    const v = m.map((r) => r.x[d]), mu = mean(v);
    return [mu, mean(v.map((y) => (y - mu) ** 2)) + 1e-4];
  }) };
});
const bayes = (x) => stats.map((q) => [q.c, Math.log(q.p) + q.f.reduce((t, [mu, v], d) => t - 0.5 * Math.log(v) - (x[d] - mu) ** 2 / (2 * v), 0)])
  .sort((a, b) => b[1] - a[1])[0][0];
const gini = (rows) => 1 - Object.values(count(rows.map((r) => r.mood))).reduce((t, n) => t + (n / rows.length) ** 2, 0);
function grow(rows, depth) {
  let best = null;
  if (depth < 4 && gini(rows) > 0) F.forEach((_, d) => {
    for (let t = 0.05; t < 1; t += 0.05) {
      const l = rows.filter((r) => r.x[d] <= t), g = rows.filter((r) => r.x[d] > t);
      if (!l.length || !g.length) continue;
      const score = (l.length * gini(l) + g.length * gini(g)) / rows.length;
      if (!best || score < best.score) best = { score, d, t, l, g };
    }
  });
  return best ? { d: best.d, t: best.t, l: grow(best.l, depth + 1), g: grow(best.g, depth + 1) } : top(rows.map((r) => r.mood));
}
const root = grow(train, 0);
const tree = (x, n = root) => typeof n === "string" ? n : tree(x, x[n.d] <= n.t ? n.l : n.g);

function score(name, model) {
  const pred = test.map((r) => model(r.x));
  const f1 = mean(classes.map((c) => {
    const tp = test.filter((r, i) => r.mood === c && pred[i] === c).length;
    const n = test.filter((r) => r.mood === c).length + pred.filter((p) => p === c).length;
    return n ? 2 * tp / n : 0;
  }));
  return { name, model, pred, f1, acc: mean(test.map((r, i) => +(r.mood === pred[i]))) };
}
const models = [score("K-nearest neighbours (k=7)", knn), score("Gaussian naive Bayes", bayes), score("Decision tree (depth 4)", tree)];
const best = [...models].sort((a, b) => b.f1 - a.f1)[0];

/* 5. Listening sessions and Apriori */
const slots = [];
for (let d = 0; d < 7; d++) for (let h = 0; h < 24; h++) slots.push({ d, h, ...cell(d, h) });
const total = slots.reduce((t, x) => t + x.weight, 0);
const sessions = Array.from({ length: 600 }, () => {
  let u = rnd() * total;
  const c = slots.find((x) => (u -= x.weight) <= 0);
  const mood = rnd() < 0.82 ? c.mood : pick(classes);
  let v = rnd() * 100;
  const device = DEVICES[mood].find((p) => (v -= p[1]) <= 0)?.[0] || "Phone";
  const Day = c.d >= 4 ? "Fri–Sun" : "Mon–Thu";
  const Time = c.h < 12 ? "Morning" : c.h < 18 ? "Afternoon" : "Evening";
  return { Day, Time, Device: device, Mood: mood };
});
const supp = (items) => sessions.filter((t) => items.every(([k, v]) => t[k] === v)).length / sessions.length;
const items = ["Day", "Time", "Device"].flatMap((k) => [...new Set(sessions.map((t) => t[k]))].map((v) => [k, v]));
const sets = items.filter((i) => supp([i]) >= 0.05).map((i) => [i]);
sets.slice().forEach(([a]) => sets.slice().forEach(([b]) => {
  if (items.indexOf(a) < items.indexOf(b) && a[0] !== b[0] && supp([a, b]) >= 0.05) sets.push([a, b]);
}));
const rules = sets.flatMap((lhs) => classes.map((m) => {
  const both = supp([...lhs, ["Mood", m]]), conf = both / supp(lhs);
  return { lhs: lhs.map((i) => i[1]).join(" + "), m, both, conf, lift: conf / supp([["Mood", m]]) };
})).filter((r) => r.both >= 0.05 && r.conf >= 0.5 && r.lift > 1.2).sort((a, b) => b.lift - a.lift).slice(0, 8);

/* Page */
const table = (head, rows) => `<div class="table-scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const panel = (title, note, body) => `<section class="panel"><div class="panel-head"><h3>${title}</h3><p>${note}</p></div>${body}</section>`;
const runs = [2, 3, 4, 5, 6, 7, 8].map(kmeans);
const km = runs.reduce((a, b) => (b.sil > a.sil ? b : a));
const clusters = Array.from({ length: km.k }, (_, j) => {
  const m = songs.filter((_, i) => km.lab[i] === j), main = top(m.map((r) => r.mood));
  return [j + 1, m.length, ...F.map((f) => mean(m.map((r) => r[f])).toFixed(f === "tempo" ? 0 : 2)), `${main} (${pct(m.filter((r) => r.mood === main).length / m.length)})`];
});
const recent = test.slice(0, 10);
const box = document.getElementById("view-mining");
box.innerHTML = `<div class="view-intro"><h2>Data mining</h2><p>Computed in your browser from a synthetic dataset. The other pages still show fixed sample figures.</p></div>` +
  panel("Predict your mood", "Tick the songs you just played", `<div id="picks">${recent.map((r, i) => `<label style="display:block"><input type="checkbox" value="${i}" ${i < 5 ? "checked" : ""}> ${r.title}</label>`).join("")}</div><p id="verdict" aria-live="polite"></p>`) +
  panel("1. Preprocessing", "Cleaning and min-max scaling", `<p>${raw.length} raw rows, ${raw.length - songs.length} duplicates removed, ${missing} missing values filled with the median. ${train.length} songs train the models and ${test.length} test them.</p><button type="button" id="csv" class="text-btn">Download cleaned CSV</button>`) +
  panel("2. K-means clustering", `Best silhouette at k=${km.k}`, table(["k", "SSE (elbow)", "Silhouette"], runs.map((r) => [r.k, r.sse.toFixed(1), r.sil.toFixed(3)])) + table(["Cluster", "Songs", ...F, "Main mood (purity)"], clusters)) +
  panel("3. Classification", "Scored on unseen songs", table(["Model", "Accuracy", "Macro F1"], models.map((m) => [m.name, pct(m.acc), pct(m.f1)])) + `<p>Confusion matrix for ${best.name}. Rows are actual, columns predicted.</p>` + table(["", ...classes], classes.map((a) => [a, ...classes.map((p) => test.filter((r, i) => r.mood === a && best.pred[i] === p).length)]))) +
  panel("4. Association rules (Apriori)", `${sessions.length} sessions, support ≥ 5%, confidence ≥ 50%, lift > 1.2`, table(["If", "Then mood", "Support", "Confidence", "Lift"], rules.map((r) => [r.lhs, r.m, pct(r.both), pct(r.conf), r.lift.toFixed(2)]))) +
  panel("5. OLAP roll-up", "Session count by dimension and mood", `<label>Dimension <select id="dim"><option>Day</option><option>Time</option><option>Device</option></select></label><div id="cube"></div>`) +
  panel("Limitations", "", `<p>The data is synthetic and the patterns were built into it, so these scores show that the methods work, not how real listeners behave. A song's mood label is also not the same as a person's feelings.</p>`);

const predict = () => {
  const chosen = [...box.querySelectorAll("#picks input:checked")].map((i) => recent[i.value]);
  const votes = count(chosen.map((r) => best.model(r.x)));
  box.querySelector("#verdict").innerHTML = chosen.length
    ? `<strong>Predicted: ${Object.entries(votes).sort((a, b) => b[1] - a[1]).map(([m, n]) => `${m} ${pct(n / chosen.length)}`).join(", ")}</strong> (${best.name})`
    : "Tick at least one song.";
};
const cube = () => {
  const k = box.querySelector("#dim").value;
  box.querySelector("#cube").innerHTML = table([k, ...classes], [...new Set(sessions.map((t) => t[k]))].map((v) => [v, ...classes.map((m) => sessions.filter((t) => t[k] === v && t.Mood === m).length)]));
};
box.querySelector("#picks").addEventListener("change", predict);
box.querySelector("#dim").addEventListener("change", cube);
box.querySelector("#csv").addEventListener("click", () => {
  const csv = [["title", ...F, "mood"], ...songs.map((r) => [`"${r.title}"`, ...F.map((f) => r[f].toFixed(3)), r.mood])].join("\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })), download: "songs_clean.csv" });
  a.click();
});
predict();
cube();
})();

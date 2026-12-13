const END = new Date(2026, 11, 13);
const MOODS = {
  Focus: "#8eb7ff",
  Calm: "#79d0cb",
  Energetic: "#ff7d9c",
  Melancholy: "#cbb6ff",
  Happy: "#f0c56a",
  Mixed: "#aeb8d8",
};
const DEMO_USER = "listener";
const DEMO_PASS = "moodlab";
const AUTH_KEY = "listening-lab-session";
const INK = "#1a1e0c";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const RANGES = {
  "7d": {
    label: "7-day window",
    hours: 16.8,
    tracks: 97,
    sessions: 18,
    skip: 12,
    finish: 84,
    mix: [["Focus", 44], ["Calm", 18], ["Energetic", 16], ["Melancholy", 16], ["Happy", 6]],
  },
  "30d": {
    label: "30-day window",
    hours: 64.2,
    tracks: 438,
    sessions: 74,
    skip: 17,
    finish: 78,
    mix: [["Focus", 34], ["Calm", 22], ["Energetic", 20], ["Melancholy", 14], ["Happy", 10]],
  },
  "90d": {
    label: "90-day window",
    hours: 186.4,
    tracks: 1264,
    sessions: 233,
    skip: 19,
    finish: 73,
    mix: [["Focus", 31], ["Energetic", 24], ["Calm", 21], ["Melancholy", 13], ["Happy", 11]],
  },
};

const MOOD_META = {
  Focus: { skip: 9, finish: 90, session: 64, device: "Laptop", when: "Weekday 20:00–23:00" },
  Calm: { skip: 15, finish: 80, session: 16, device: "Phone", when: "Morning 07:00–09:00" },
  Energetic: { skip: 28, finish: 64, session: 54, device: "Phone", when: "Fri–Sat 20:00–23:00" },
  Melancholy: { skip: 8, finish: 88, session: 41, device: "Phone", when: "Sunday 18:00–21:00" },
  Happy: { skip: 22, finish: 70, session: 18, device: "Phone", when: "Saturday 11:00–13:00" },
};

const DEVICES = {
  all: [["Phone", 58], ["Laptop", 32], ["Speaker", 10]],
  Focus: [["Laptop", 61], ["Phone", 31], ["Speaker", 8]],
  Calm: [["Phone", 64], ["Speaker", 22], ["Laptop", 14]],
  Energetic: [["Phone", 74], ["Speaker", 16], ["Laptop", 10]],
  Melancholy: [["Phone", 69], ["Laptop", 18], ["Speaker", 13]],
  Happy: [["Phone", 72], ["Speaker", 18], ["Laptop", 10]],
};

const RULES = [
  { mood: "Energetic", text: "Energy is at least 0.75 and danceability is at least 0.75." },
  { mood: "Happy", text: "Valence is at least 0.75 and energy is at least 0.55." },
  { mood: "Melancholy", text: "Valence is at most 0.28 and energy is at most 0.45." },
  { mood: "Calm", text: "Energy is at most 0.36, acousticness is at least 0.75, and valence is at least 0.40." },
  { mood: "Focus", text: "Energy is at most 0.45, danceability is at most 0.65, and valence sits between 0.30 and 0.60." },
];

const READ = {
  all: "Weekday nights hold the longest sessions. Tracks in that block are low energy and low danceability, so the rules label them Focus.",
  Focus: "Most of these minutes land on a laptop after 20:00, Monday to Thursday. A typical session is about 64 minutes, and about 9% of plays are skipped.",
  Calm: "Calm shows up in short morning sessions of about 16 minutes, with high acousticness. It starts the day more often than it fills an evening.",
  Energetic: "Friday and Saturday after 21:00 shift to high energy and high danceability. Sessions run longer, skips rise to about 28%, and the phone is the main device.",
  Melancholy: "Sunday 18:00 to 21:00 is a low-valence, high-acoustic pocket. These tracks are finished more often than they are skipped.",
  Happy: "Happy tracks are short daytime bursts, especially late Saturday morning. They score high on valence and do not drive the total hours.",
};

const SESSIONS = [
  { when: "Sun 13 Dec · 18:20", mood: "Melancholy", title: "Sunday acoustic hour", mins: 48, finish: 94 },
  { when: "Sat 12 Dec · 21:10", mood: "Energetic", title: "Weekend night mix", mins: 71, finish: 68 },
  { when: "Sat 12 Dec · 11:30", mood: "Happy", title: "Late morning burst", mins: 18, finish: 74 },
  { when: "Thu 10 Dec · 20:15", mood: "Focus", title: "Night study block", mins: 76, finish: 93 },
  { when: "Thu 10 Dec · 07:40", mood: "Calm", title: "Morning acoustic", mins: 14, finish: 86 },
];

const TRANSITIONS = [
  { from: "Calm", to: "Focus", when: "Weekday 19:30", note: "A short evening wind-down gives way to the night study block." },
  { from: "Focus", to: "Energetic", when: "Friday 21:00", note: "Danceability and energy jump, and the phone takes over from the laptop." },
  { from: "Happy", to: "Melancholy", when: "Sunday 18:00", note: "Valence drops and acousticness rises. These tracks get finished." },
  { from: "Calm", to: "Happy", when: "Saturday 11:00", note: "Late morning is the brightest pocket of the week, and it stays short." },
];

const TRACKS = [
  { title: "Night Market", artist: "Sable Keys", genre: "Lo-fi", min: 2.8, energy: 0.32, valence: 0.42, dance: 0.5, acoustic: 0.55, tempo: 84, played: 46 },
  { title: "Library Lamps", artist: "Soft Ledger", genre: "Lo-fi", min: 3.1, energy: 0.28, valence: 0.4, dance: 0.47, acoustic: 0.58, tempo: 78, played: 39 },
  { title: "Signal Hill", artist: "North Junction", genre: "Jazz hop", min: 4.4, energy: 0.38, valence: 0.48, dance: 0.6, acoustic: 0.4, tempo: 90, played: 28 },
  { title: "Paper Planes", artist: "Quiet Draft", genre: "Ambient", min: 3.6, energy: 0.24, valence: 0.36, dance: 0.34, acoustic: 0.7, tempo: 70, played: 33 },
  { title: "First Light", artist: "Mara Quill", genre: "Classical", min: 3.9, energy: 0.14, valence: 0.52, dance: 0.2, acoustic: 0.93, tempo: 66, played: 18 },
  { title: "Window Seat", artist: "Palm Route", genre: "Psychedelic", min: 4.1, energy: 0.33, valence: 0.57, dance: 0.55, acoustic: 0.8, tempo: 102, played: 22 },
  { title: "Tea Steam", artist: "Aso Lin", genre: "Acoustic", min: 2.9, energy: 0.22, valence: 0.6, dance: 0.38, acoustic: 0.9, tempo: 96, played: 15 },
  { title: "Golden Hour Bus", artist: "Kito Mare", genre: "Afrobeats", min: 3.3, energy: 0.8, valence: 0.7, dance: 0.86, acoustic: 0.12, tempo: 108, played: 24 },
  { title: "Roof Access", artist: "Dana Voss", genre: "Afrobeats", min: 3.7, energy: 0.84, valence: 0.62, dance: 0.82, acoustic: 0.08, tempo: 104, played: 19 },
  { title: "Neon Crosswalk", artist: "Lina Park", genre: "Pop", min: 3.2, energy: 0.81, valence: 0.7, dance: 0.79, acoustic: 0.06, tempo: 120, played: 17 },
  { title: "Late Bus Home", artist: "June Ell", genre: "Indie", min: 4.2, energy: 0.25, valence: 0.18, dance: 0.33, acoustic: 0.76, tempo: 92, played: 21 },
  { title: "Rain on Ring Road", artist: "The Low Beds", genre: "Indie", min: 3.8, energy: 0.3, valence: 0.2, dance: 0.36, acoustic: 0.7, tempo: 110, played: 14 },
  { title: "Sunday Analog", artist: "Holm", genre: "Folk", min: 4.6, energy: 0.2, valence: 0.15, dance: 0.28, acoustic: 0.85, tempo: 74, played: 16 },
  { title: "Mango Stickers", artist: "Calla James", genre: "Pop", min: 3.4, energy: 0.64, valence: 0.88, dance: 0.68, acoustic: 0.22, tempo: 114, played: 12 },
  { title: "Courtyard Speakers", artist: "Bright Motel", genre: "Indie pop", min: 3.5, energy: 0.7, valence: 0.82, dance: 0.72, acoustic: 0.18, tempo: 118, played: 11 },
];

const PLAY_SCALE = { "7d": 0.14, "30d": 0.38, "90d": 1 };
const VIEWS = ["overview", "behaviour", "moods", "insights", "mining"];

const state = {
  view: "overview",
  range: "30d",
  mood: "all",
  query: "",
  selected: null,
  player: "Night Market",
  playing: false,
};

function moodFromFeatures(t) {
  if (t.energy >= 0.75 && t.dance >= 0.75) return "Energetic";
  if (t.valence >= 0.75 && t.energy >= 0.55) return "Happy";
  if (t.valence <= 0.28 && t.energy <= 0.45) return "Melancholy";
  if (t.energy <= 0.36 && t.acoustic >= 0.75 && t.valence >= 0.4) return "Calm";
  if (t.energy <= 0.45 && t.dance <= 0.65 && t.valence >= 0.3 && t.valence <= 0.6) return "Focus";
  return "Mixed";
}

TRACKS.forEach((t) => {
  t.mood = moodFromFeatures(t);
});

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function dayIndex(date) {
  return (date.getDay() + 6) % 7;
}

function cell(dayIndexValue, hour) {
  const fri = dayIndexValue === 4;
  const sat = dayIndexValue === 5;
  const sun = dayIndexValue === 6;
  const weekday = dayIndexValue <= 3;

  if (hour <= 5) return { mood: "Calm", weight: 0.04 };
  if (hour === 6) return { mood: "Calm", weight: 0.1 };
  if (hour >= 7 && hour <= 9) return { mood: "Calm", weight: sun ? 0.2 : 0.5 };
  if (hour >= 10 && hour <= 16) {
    if (sat && hour >= 11 && hour <= 13) return { mood: "Happy", weight: 0.45 };
    if (sat || sun) return { mood: "Happy", weight: 0.28 };
    return { mood: "Focus", weight: 0.15 };
  }
  if (hour === 17) {
    if (sun) return { mood: "Melancholy", weight: 0.4 };
    if (sat) return { mood: "Happy", weight: 0.48 };
    return { mood: "Calm", weight: 0.34 };
  }
  if (hour >= 18 && hour <= 21 && sun) return { mood: "Melancholy", weight: 0.92 };
  if (hour >= 22 && sun) return { mood: "Melancholy", weight: 0.28 };
  if (hour >= 18 && hour <= 19) {
    if (sat) return { mood: "Happy", weight: 0.42 };
    return { mood: "Calm", weight: 0.38 };
  }
  if (hour >= 20 && hour <= 23) {
    if (fri || sat) return { mood: "Energetic", weight: 1 };
    if (weekday) return { mood: "Focus", weight: 0.94 };
  }
  return { mood: "Calm", weight: 0.08 };
}

function shareOf(mood) {
  if (mood === "all") return 100;
  const row = RANGES[state.range].mix.find((item) => item[0] === mood);
  return row ? row[1] : 0;
}

function activeRange() {
  return RANGES[state.range];
}

function matches(track) {
  if (state.mood !== "all" && track.mood !== state.mood) return false;
  if (!state.query) return true;
  const blob = `${track.title} ${track.artist} ${track.genre} ${track.mood}`.toLowerCase();
  return blob.includes(state.query);
}

function visibleTracks() {
  return TRACKS.filter(matches).sort((a, b) => playsOf(b) - playsOf(a));
}

function playsOf(track) {
  return Math.max(1, Math.round(track.played * PLAY_SCALE[state.range]));
}

function scaleTo(weights, total) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0 || total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => Math.floor((w / sum) * total));
  let leftover = total - raw.reduce((a, b) => a + b, 0);
  const order = raw
    .map((value, index) => ({ index, frac: (weights[index] / sum) * total - value }))
    .sort((a, b) => b.frac - a.frac);
  let step = 0;
  while (leftover > 0 && order.length) {
    raw[order[step % order.length].index] += 1;
    leftover -= 1;
    step += 1;
  }
  return raw;
}

function dayBaseWeight(date) {
  return { 0: 1.05, 1: 0.78, 2: 0.66, 3: 0.9, 4: 1.02, 5: 1.38, 6: 1.66 }[date.getDay()];
}

function moodWeightShare(date, mood) {
  const index = dayIndex(date);
  let all = 0;
  let part = 0;
  for (let hour = 0; hour < 24; hour += 1) {
    const item = cell(index, hour);
    all += item.weight;
    if (item.mood === mood) part += item.weight;
  }
  return all ? part / all : 0;
}

function dominantMood(date) {
  const index = dayIndex(date);
  const scores = {};
  for (let hour = 0; hour < 24; hour += 1) {
    const item = cell(index, hour);
    scores[item.mood] = (scores[item.mood] || 0) + item.weight;
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

function hourWeights() {
  const weights = Array(24).fill(0);
  const moods = Array(24).fill("Calm");
  for (let day = 0; day < 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      const item = cell(day, hour);
      if (state.mood !== "all" && item.mood !== state.mood) continue;
      weights[hour] += item.weight;
    }
  }
  for (let hour = 0; hour < 24; hour += 1) {
    moods[hour] = state.mood === "all" ? hourMood(hour) : state.mood;
  }
  return { weights, moods };
}

function hourMood(hour) {
  const scores = {};
  for (let day = 0; day < 7; day += 1) {
    const item = cell(day, hour);
    scores[item.mood] = (scores[item.mood] || 0) + item.weight;
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

function formatHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function peakSpan(weights) {
  const max = Math.max(...weights);
  if (max <= 0) return "None";
  const hot = new Set(weights.map((w, i) => (w >= max * 0.9 ? i : -1)).filter((i) => i >= 0));
  const peakIndex = weights.findIndex((w) => max - w < 0.001);
  let start = peakIndex;
  let end = peakIndex;
  while (hot.has(start - 1)) start -= 1;
  while (hot.has(end + 1)) end += 1;
  if (start === end) return formatHour(start);
  return `${formatHour(start)}–${formatHour(end)}`;
}

function shortDate(date) {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

function minuteSeries() {
  const range = activeRange();
  const share = shareOf(state.mood);
  const target = Math.round(range.hours * 60 * (share / 100));
  if (state.range === "90d") {
    const endDay = END.getDay();
    const mondayShift = endDay === 0 ? 6 : endDay - 1;
    const monday = addDays(END, -mondayShift);
    const points = [];
    for (let week = 0; week < 13; week += 1) {
      const start = addDays(monday, -7 * (12 - week));
      points.push({
        label: shortDate(start),
        axis: shortDate(start),
        showLabel: false,
        weight: 0.8 + week * 0.025 + (week % 4) * 0.04,
        color: state.mood === "all" ? "#d5def8" : MOODS[state.mood],
        tipLabel: `Week of ${shortDate(start)}`,
      });
    }
    const values = scaleTo(points.map((p) => p.weight), target);
    return points.map((point, index) => ({
      ...point,
      value: values[index],
      tip: `${point.tipLabel} · ${values[index]} min`,
    }));
  }

  const count = state.range === "7d" ? 7 : 30;
  const dates = [];
  for (let ago = count - 1; ago >= 0; ago -= 1) dates.push(addDays(END, -ago));
  const weights = dates.map((date) => {
    const portion = state.mood === "all" ? 1 : moodWeightShare(date, state.mood);
    return dayBaseWeight(date) * portion;
  });
  const values = scaleTo(weights, target);
  return dates.map((date, index) => {
    const mood = state.mood === "all" ? dominantMood(date) : state.mood;
    return {
      label: DAYS[date.getDay()],
      axis: shortDate(date),
      showLabel: count === 7,
      value: values[index],
      color: values[index] === 0 ? "#2c3a5c" : MOODS[mood],
      tip: `${DAYS[date.getDay()]} ${shortDate(date)} · ${values[index]} min · ${mood}`,
    };
  });
}

function clear(node) {
  node.replaceChildren();
}

function pill(text, mood) {
  const el = document.createElement("span");
  el.className = "pill";
  el.textContent = text;
  el.style.background = MOODS[mood] || MOODS.Mixed;
  el.style.color = INK;
  return el;
}

function renderBars(container, points, compact) {
  container.classList.toggle("compact", Boolean(compact));
  container.style.gap = points.length > 14 ? "3px" : "8px";
  clear(container);
  const max = Math.max(...points.map((p) => p.value), 1);
  const chartHeight = compact ? 112 : 128;
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), points[0]);
  container.setAttribute("aria-label", peak ? `Tallest bar: ${peak.tip}` : "Listening chart");
  points.forEach((point) => {
    const col = document.createElement("div");
    col.className = "col";
    col.title = point.tip;
    const grow = document.createElement("div");
    grow.className = "grow";
    const bar = document.createElement("span");
    const px = point.value <= 0 ? 0 : Math.max(4, Math.round((point.value / max) * chartHeight));
    bar.style.height = `${px}px`;
    bar.style.background = point.color;
    grow.append(bar);
    const label = document.createElement("em");
    label.textContent = point.showLabel ? point.label : "";
    col.append(grow, label);
    container.append(col);
  });
}

function render() {
  const selected = TRACKS.find((t) => t.title === state.selected);
  if (selected && !matches(selected)) state.selected = null;
  paintChrome();
  renderHero();
  renderStats();
  renderMinuteChart();
  renderDonut();
  renderHeat();
  renderSessions();
  renderBehaviour();
  renderMoods();
  renderInsights();
  renderPlayer();
}

function paintChrome() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.setAttribute("aria-current", btn.dataset.nav === state.view ? "page" : "false");
  });
  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.range === state.range));
  });
  document.querySelectorAll(".chip[data-mood]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.mood === state.mood));
  });
  document.querySelectorAll(".view").forEach((view) => {
    view.hidden = view.id !== `view-${state.view}`;
  });
  const names = { overview: "Overview", behaviour: "Behaviour", moods: "Mood map", insights: "Insights", mining: "Data mining" };
  document.title = `${names[state.view]} · Listening behaviour and mood`;

  const note = document.getElementById("filter-note");
  const moodLabel = state.mood === "all" ? "all moods" : `${state.mood} only`;
  let text = `${activeRange().label} · ${moodLabel}`;
  const found = TRACKS.filter(matches).length;
  if (state.query) text += ` · “${state.query}” matches ${found} track${found === 1 ? "" : "s"}`;
  note.textContent = text;

  const jump = document.getElementById("jump-tracks");
  const showJump = Boolean(state.query) && (state.view === "overview" || state.view === "insights");
  jump.hidden = !showJump;
  jump.textContent = found ? `Show ${found} matching track${found === 1 ? "" : "s"}` : "No matching tracks";
}

function renderHero() {
  const range = activeRange();
  const name = state.mood === "all" ? range.mix[0][0] : state.mood;
  const word = document.getElementById("hero-mood");
  word.textContent = name;
  word.style.color = MOODS[name];
  word.style.fontSize = name.length > 8 ? "clamp(2.5rem, 4.4vw, 3.8rem)" : "clamp(3.2rem, 6vw, 5.4rem)";
  document.getElementById("hero-kicker").textContent = state.mood === "all" ? "Dominant mood" : "Filtered mood";
  document.getElementById("hero-read").textContent = READ[state.mood];
}

function renderStats() {
  const range = activeRange();
  const grid = document.getElementById("stats");
  clear(grid);
  let cards;
  if (state.mood === "all") {
    const minutes = Math.round(range.hours * 60);
    const avg = Math.round(minutes / range.sessions);
    cards = [
      ["Hours listened", range.hours.toFixed(1)],
      ["Tracks started", String(range.tracks)],
      ["Sessions", String(range.sessions)],
      ["Skip rate", `${range.skip}%`],
    ];
    void avg;
  } else {
    const share = shareOf(state.mood);
    const meta = MOOD_META[state.mood];
    cards = [
      ["Hours in mood", (range.hours * share / 100).toFixed(1)],
      ["Share of time", `${share}%`],
      ["Skip rate", `${meta.skip}%`],
      ["Typical session", `${meta.session} min`],
    ];
  }
  cards.forEach(([label, value]) => {
    const card = document.createElement("article");
    card.className = "stat panel";
    const span = document.createElement("span");
    span.textContent = label;
    const strong = document.createElement("b");
    strong.textContent = value;
    card.append(span, strong);
    grid.append(card);
  });
}

function renderMinuteChart() {
  const points = minuteSeries();
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), points[0]);
  document.getElementById("bars-title").textContent = state.range === "90d" ? "Minutes by week" : "Minutes by day";
  const scale = document.getElementById("bars-scale");
  clear(scale);
  if (points.length > 10) {
    scale.hidden = false;
    [points[0], points[Math.floor(points.length / 2)], points[points.length - 1]].forEach((point) => {
      const span = document.createElement("span");
      span.textContent = point.axis || point.label;
      scale.append(span);
    });
  } else {
    scale.hidden = true;
  }
  const colourNote = state.range === "90d" ? "Weekly totals." : "Colour is the day’s main mood.";
  document.getElementById("bars-caption").textContent = peak ? `${colourNote} Tallest: ${peak.tip}.` : colourNote;
  renderBars(document.getElementById("bars"), points, false);
}

function renderDonut() {
  const mix = activeRange().mix;
  const donut = document.getElementById("donut");
  const label = document.getElementById("donut-label");
  const pct = document.getElementById("donut-pct");
  if (state.mood === "all") {
    let cursor = 0;
    const stops = mix.map(([mood, value]) => {
      const start = cursor;
      cursor += value;
      return `${MOODS[mood]} ${start}% ${cursor}%`;
    });
    donut.style.background = `conic-gradient(${stops.join(", ")})`;
    label.textContent = mix[0][0];
    pct.textContent = `${mix[0][1]}%`;
  } else {
    const share = shareOf(state.mood);
    donut.style.background = `conic-gradient(${MOODS[state.mood]} 0 ${share}%, rgba(246,241,231,0.12) ${share}% 100%)`;
    label.textContent = state.mood;
    pct.textContent = `${share}%`;
  }
  label.style.color = MOODS[label.textContent] || "inherit";
  label.style.fontSize = label.textContent.length > 8 ? "0.92rem" : "1.15rem";

  const legend = document.getElementById("legend");
  clear(legend);
  mix.forEach(([mood, value]) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const on = state.mood === mood;
    btn.setAttribute("aria-pressed", String(on));
    if (state.mood !== "all" && !on) btn.classList.add("is-dim");
    const swatch = document.createElement("i");
    swatch.style.background = MOODS[mood];
    const name = document.createElement("span");
    name.textContent = mood;
    const num = document.createElement("b");
    num.textContent = `${value}%`;
    btn.append(swatch, name, num);
    btn.addEventListener("click", () => setMood(state.mood === mood ? "all" : mood));
    li.append(btn);
    legend.append(li);
  });
}

function renderHeat() {
  const heat = document.getElementById("heat");
  clear(heat);
  const hours = document.createElement("div");
  hours.className = "heat-row hours";
  const spacer = document.createElement("span");
  hours.append(spacer);
  for (let hour = 0; hour < 24; hour += 1) {
    const tick = document.createElement("span");
    tick.textContent = hour % 3 === 0 ? String(hour) : "";
    hours.append(tick);
  }
  heat.append(hours);

  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  names.forEach((name, index) => {
    const row = document.createElement("div");
    row.className = "heat-row";
    const label = document.createElement("span");
    label.textContent = name;
    row.append(label);
    for (let hour = 0; hour < 24; hour += 1) {
      const item = cell(index, hour);
      const cellEl = document.createElement("i");
      cellEl.className = "cell";
      const active = state.mood === "all" || state.mood === item.mood;
      cellEl.style.background = MOODS[item.mood];
      cellEl.style.opacity = active ? String(0.14 + item.weight * 0.86) : "0.08";
      const message = `${name} ${formatHour(hour)} · ${item.mood}`;
      cellEl.title = message;
      cellEl.addEventListener("pointerenter", () => {
        document.getElementById("heat-status").textContent = message;
      });
      row.append(cellEl);
    }
    heat.append(row);
  });
  heat.setAttribute("aria-label", "Typical week. Weekday nights are Focus, Friday and Saturday nights are Energetic, and Sunday evening is Melancholy.");
}

function renderSessions() {
  document.getElementById("session-caption").textContent = state.mood === "all"
    ? "Most recent first. Weekday focus still leads the totals because those nights are long."
    : `Sessions labelled ${state.mood}.`;
  const box = document.getElementById("sessions");
  clear(box);
  const list = SESSIONS.filter((session) => state.mood === "all" || session.mood === state.mood).slice(0, 4);
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "No recent session in this mood.";
    box.append(p);
    return;
  }
  list.forEach((session) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "session";
    const when = document.createElement("div");
    when.className = "when";
    when.textContent = session.when;
    const title = document.createElement("h4");
    title.textContent = session.title;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `${session.mins} min · ${session.finish}% finished`;
    const bar = document.createElement("div");
    bar.className = "slim";
    const fill = document.createElement("i");
    fill.style.width = `${session.finish}%`;
    fill.style.background = MOODS[session.mood];
    bar.append(fill);
    btn.append(when, pill(session.mood, session.mood), title, meta, bar);
    btn.addEventListener("click", () => setMood(session.mood));
    box.append(btn);
  });
}

function renderBehaviour() {
  const { weights, moods } = hourWeights();
  document.getElementById("peak-hour").textContent = peakSpan(weights);
  document.getElementById("peak-note").textContent = state.mood === "all"
    ? "Typical week, all moods"
    : `Typical week, ${state.mood} only`;
  const meta = state.mood === "all" ? null : MOOD_META[state.mood];
  const range = activeRange();
  const avg = meta ? meta.session : Math.round((range.hours * 60) / range.sessions);
  document.getElementById("typical-session").textContent = `${avg} min`;
  document.getElementById("session-note").textContent = state.mood === "all" ? "Across every mood" : `Inside ${state.mood}`;
  const finish = meta ? meta.finish : range.finish;
  const skip = meta ? meta.skip : range.skip;
  document.getElementById("finish-rate").textContent = `${finish}%`;
  document.getElementById("skip-rate").textContent = `${skip}%`;
  document.getElementById("finish-bar").style.width = `${finish}%`;
  document.getElementById("skip-bar").style.width = `${skip}%`;

  const points = weights.map((value, hour) => ({
    label: String(hour),
    showLabel: hour % 3 === 0,
    value,
    color: value === 0 ? "#2c3a5c" : MOODS[moods[hour]],
    tip: `${formatHour(hour)} · ${moods[hour]}`,
  }));
  renderBars(document.getElementById("hour-bars"), points, true);

  renderMeterList(document.getElementById("devices"), DEVICES[state.mood] || DEVICES.all, () => (state.mood === "all" ? MOODS.Focus : MOODS[state.mood]));

  const tracks = visibleTracks();
  const genreMap = new Map();
  tracks.forEach((track) => {
    const current = genreMap.get(track.genre) || { plays: 0, mood: track.mood };
    current.plays += playsOf(track);
    genreMap.set(track.genre, current);
  });
  const genres = [...genreMap.entries()].sort((a, b) => b[1].plays - a[1].plays);
  const genreList = document.getElementById("genres");
  if (!genres.length) {
    clear(genreList);
    const li = document.createElement("li");
    li.textContent = "No genres match this filter.";
    genreList.append(li);
  } else {
    const max = genres[0][1].plays;
    renderMeterList(
      genreList,
      genres.map(([name, info]) => [name, Math.round((info.plays / max) * 100), info.plays]),
      (row) => MOODS[genres.find((item) => item[0] === row[0])[1].mood],
    );
  }
  document.getElementById("genre-caption").textContent = state.query ? "Plays matching the search" : "Plays in this window";
  renderTrackList(document.getElementById("behaviour-tracks"), document.getElementById("behaviour-count"), tracks);
}

function renderMeterList(list, rows, colorFor) {
  clear(list);
  rows.forEach((row) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = row[0];
    const g = document.createElement("span");
    g.className = "g";
    const fill = document.createElement("i");
    fill.style.width = `${row[1]}%`;
    fill.style.background = colorFor(row);
    g.append(fill);
    const value = document.createElement("b");
    value.textContent = row.length > 2 ? String(row[2]) : `${row[1]}%`;
    li.append(name, g, value);
    list.append(li);
  });
}

function renderTrackList(container, countNode, tracks) {
  clear(container);
  countNode.textContent = `${tracks.length} track${tracks.length === 1 ? "" : "s"}`;
  if (!tracks.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "No tracks match this filter.";
    container.append(p);
    return;
  }
  tracks.forEach((track) => container.append(trackButton(track)));
}

function trackButton(track) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `track${state.selected === track.title ? " is-on" : ""}`;
  const swatch = document.createElement("i");
  swatch.style.background = MOODS[track.mood];
  const main = document.createElement("span");
  main.className = "t-main";
  const title = document.createElement("strong");
  title.textContent = track.title;
  const sub = document.createElement("em");
  sub.textContent = `${track.artist} · ${track.genre}`;
  main.append(title, sub);
  const feat = document.createElement("span");
  feat.className = "t-feat";
  feat.textContent = `E ${track.energy.toFixed(2)} · V ${track.valence.toFixed(2)}`;
  const plays = document.createElement("span");
  plays.className = "t-plays";
  plays.textContent = `${playsOf(track)} plays`;
  btn.append(swatch, main, pill(track.mood, track.mood), feat, plays);
  btn.addEventListener("click", () => {
    state.selected = track.title;
    state.player = track.title;
    if (state.view === "overview" || state.view === "insights") location.hash = "moods";
    render();
  });
  return btn;
}

function renderMoods() {
  const tracks = visibleTracks();
  const selected = TRACKS.find((t) => t.title === state.selected);
  const mode = selected || null;
  document.getElementById("detail-kicker").textContent = mode ? "Selected track" : "Tracks in view";
  document.getElementById("detail-title").textContent = mode ? mode.title : "Averages";
  document.getElementById("detail-sub").textContent = mode
    ? `${mode.artist} · ${mode.genre}`
    : `${tracks.length} sample track${tracks.length === 1 ? "" : "s"}`;

  const source = mode ? [mode] : tracks;
  const metrics = [
    ["Energy", average(source, "energy")],
    ["Valence", average(source, "valence")],
    ["Danceability", average(source, "dance")],
    ["Acousticness", average(source, "acoustic")],
  ];
  const meters = document.getElementById("meters");
  clear(meters);
  const tone = mode ? MOODS[mode.mood] : MOODS.Focus;
  metrics.forEach(([name, value]) => {
    const wrap = document.createElement("div");
    const top = document.createElement("div");
    top.className = "fm-top";
    const label = document.createElement("span");
    label.textContent = name;
    const num = document.createElement("b");
    num.textContent = value.toFixed(2);
    top.append(label, num);
    const bar = document.createElement("div");
    bar.className = "fm";
    const fill = document.createElement("i");
    fill.style.width = `${Math.round(value * 100)}%`;
    fill.style.background = tone;
    bar.append(fill);
    wrap.append(top, bar);
    meters.append(wrap);
  });

  const tempo = average(source, "tempo");
  document.getElementById("tempo-read").textContent = source.length
    ? `${Math.round(tempo)} BPM. Tempo is context only and does not set the mood label.`
    : "No tracks in this filter.";

  const note = document.getElementById("detail-note");
  if (!source.length) note.textContent = "Clear the search or pick another mood to bring tracks back.";
  else if (mode) {
    const ruleIndex = RULES.findIndex((rule) => rule.mood === mode.mood);
    const rule = RULES[ruleIndex];
    note.textContent = rule
      ? `Matched rule ${ruleIndex + 1}, ${mode.mood}. ${rule.text}`
      : `${mode.title} did not match a rule, so the label is Mixed.`;
  } else {
    note.textContent = "Select a dot or a row to check one track against the rules.";
  }

  const scatter = document.getElementById("scatter");
  scatter.querySelectorAll(".dot").forEach((dot) => dot.remove());
  tracks.forEach((track) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `dot${state.selected === track.title ? " is-on" : ""}`;
    dot.style.left = `${track.valence * 100}%`;
    dot.style.bottom = `${track.energy * 100}%`;
    dot.title = `${track.title} · ${track.mood}`;
    dot.setAttribute("aria-label", `${track.title}, ${track.mood}, valence ${track.valence.toFixed(2)}, energy ${track.energy.toFixed(2)}`);
    const mark = document.createElement("i");
    mark.style.background = MOODS[track.mood];
    dot.append(mark);
    dot.addEventListener("click", () => {
      state.selected = track.title;
      state.player = track.title;
      render();
    });
    scatter.append(dot);
  });

  const rules = document.getElementById("rules");
  if (!rules.childElementCount) {
    RULES.forEach((rule) => {
      const li = document.createElement("li");
      const text = document.createElement("p");
      text.textContent = rule.text;
      li.append(pill(rule.mood, rule.mood), text);
      rules.append(li);
    });
  }

  const shifts = document.getElementById("transitions");
  clear(shifts);
  const list = TRANSITIONS.filter((item) => state.mood === "all" || item.from === state.mood || item.to === state.mood);
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "No mood change in this filter.";
    shifts.append(p);
  } else {
    list.forEach((item) => {
      const article = document.createElement("article");
      article.className = "shift";
      const when = document.createElement("div");
      when.className = "when";
      when.textContent = item.when;
      const flow = document.createElement("div");
      flow.className = "flow";
      const arrow = document.createElement("span");
      arrow.textContent = "→";
      flow.append(pill(item.from, item.from), arrow, pill(item.to, item.to));
      const note = document.createElement("p");
      note.textContent = item.note;
      article.append(when, flow, note);
      shifts.append(article);
    });
  }

  renderTrackList(document.getElementById("mood-tracks"), document.getElementById("mood-count"), tracks);
}

function average(list, key) {
  if (!list.length) return 0;
  return list.reduce((sum, track) => sum + track[key], 0) / list.length;
}

function renderInsights() {
  const range = activeRange();
  const callout = document.getElementById("ins-callout");
  if (state.mood === "all") {
    const top = range.mix[0];
    callout.textContent = `In this ${range.label}, listening totals ${range.hours.toFixed(1)} hours. ${top[0]} accounts for ${top[1]}% of minutes. The written findings stay with the full pattern.`;
  } else {
    const share = shareOf(state.mood);
    const hours = (range.hours * share / 100).toFixed(1);
    callout.textContent = `${state.mood} is ${share}% of the ${range.label} (${hours} hours). Skip rate inside this mood is ${MOOD_META[state.mood].skip}%. The written findings stay with the full pattern.`;
  }

  const body = document.getElementById("mood-table-body");
  clear(body);
  Object.keys(MOOD_META).forEach((mood) => {
    const meta = MOOD_META[mood];
    const tr = document.createElement("tr");
    if (state.mood === mood) tr.classList.add("is-on");
    const head = document.createElement("th");
    head.scope = "row";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = mood;
    btn.addEventListener("click", () => setMood(state.mood === mood ? "all" : mood));
    head.append(btn);
    [meta.when, meta.device, `${meta.session} min`, `${meta.skip}%`].forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.append(td);
    });
    tr.prepend(head);
    body.append(tr);
  });
}

function renderPlayer() {
  const track = TRACKS.find((t) => t.title === state.player) || TRACKS[0];
  document.getElementById("p-title").textContent = track.title;
  document.getElementById("p-sub").textContent = `${track.artist} · ${track.genre}`;
  const mood = document.getElementById("p-mood");
  mood.textContent = track.mood;
  mood.style.background = MOODS[track.mood];
  mood.style.color = INK;
  const play = document.getElementById("play");
  play.textContent = state.playing ? "Pause" : "Play";
  play.setAttribute("aria-pressed", String(state.playing));
  document.querySelector(".player").classList.toggle("is-playing", state.playing);
}

function setMood(mood) {
  state.mood = mood;
  render();
}

function bind() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      location.hash = btn.dataset.nav;
    });
  });
  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.range = btn.dataset.range;
      render();
    });
  });
  document.querySelectorAll(".chip[data-mood]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.mood;
      state.mood = state.mood === next && next !== "all" ? "all" : next;
      render();
    });
  });
  document.getElementById("search").addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    render();
  });
  document.getElementById("jump-tracks").addEventListener("click", () => {
    if (TRACKS.some(matches)) location.hash = "behaviour";
  });
  document.getElementById("play").addEventListener("click", () => {
    state.playing = !state.playing;
    renderPlayer();
  });
  window.addEventListener("hashchange", () => {
    const next = location.hash.replace("#", "");
    state.view = VIEWS.includes(next) ? next : "overview";
    render();
    window.scrollTo(0, 0);
  });
}

function signedInUser() {
  return sessionStorage.getItem(AUTH_KEY);
}

function enterApp(username) {
  sessionStorage.setItem(AUTH_KEY, username);
  document.getElementById("who-name").textContent = username;
  document.body.classList.add("signed-in");
  const hash = location.hash.replace("#", "");
  if (!VIEWS.includes(hash)) history.replaceState(null, "", "#overview");
  state.view = VIEWS.includes(hash) ? hash : "overview";
  render();
}

function bindLogin() {
  const form = document.getElementById("login-form");
  const error = document.getElementById("login-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const ok = username.toLowerCase() === DEMO_USER && password === DEMO_PASS;
    if (!ok) {
      error.hidden = false;
      error.textContent = "That username or password does not match the demo account.";
      return;
    }
    error.hidden = true;
    enterApp(username);
  });
  document.getElementById("sign-out").addEventListener("click", () => {
    sessionStorage.removeItem(AUTH_KEY);
    state.playing = false;
    document.body.classList.remove("signed-in");
    document.getElementById("password").value = "";
    error.hidden = true;
    renderPlayer();
  });
}

function init() {
  bind();
  bindLogin();
  const existing = signedInUser();
  if (existing) enterApp(existing);
}

init();

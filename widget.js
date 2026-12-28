// John's 6-day plan (Plan A = current, Plan B = new, Plan C = Option C swaps). Mon–Sat, Sunday off. Opens on today, and any day of the week can be looked at.
// Slot n of a day trains the same muscles in all three plans, so a swap takes that slot from the next plan.
const M = Modifier, P = ColorProvider;
const K = { top: "#2D1356", bottom: "#12081F", ground: P("#1E0D3A", "#12081F"), ink: P("#FFF2FB", "#FFF2FB"), soft: P("#CDB8EC", "#C3AEE2"), muted: P("#B39CD6", "#A892CC"), box: P("#3B1F68", "#331A5C"), line: P("#7B5CB0", "#6E50A2"), accent: P("#FF3EA5", "#FF3EA5"), onAccent: P("#1A0B2E", "#1A0B2E"), track: P("#4A2A80", "#422574"), cyan: P("#36E4F4", "#36E4F4"), wire: P("#2C7C99", "#2A7590") };
const SUNSET = ["#FF3EA5", "#FF9E3D"]; // the plate: a synthwave sunset
const BROWSE = 5 * 60000; // after this long on another day the widget goes back to today by itself

const WORK = { 1: ["Push", "Chest · triceps", "Push"], 2: ["Lower A", "Heavy squat", "Leg A"], 3: ["Pull", "Back · biceps", "Pull"], 4: ["Upper", "Heavy upper", "Upper"], 5: ["Arms", "Delts · arms", "Arms"], 6: ["Lower B", "Deadlift day", "Leg B"], 0: ["Rest day", "Back Monday", "Rest"] };
// What each exercise trains, in the order of all three plans
const MUSCLE = {
  1: ["Upper chest", "Chest", "Side delts", "Chest", "Triceps", "Triceps"],
  2: ["Quads", "Quads", "Quads", "Glutes", "Hamstrings", "Calves", "Abs"],
  3: ["Lats", "Mid back", "Lats", "Rear delts", "Biceps", "Forearms"],
  4: ["Chest", "Mid back", "Shoulders", "Lats", "Triceps", "Side delts", "Traps"],
  5: ["Shoulders", "Side delts", "Rear delts", "Biceps", "Triceps", "Biceps", "Triceps"],
  6: ["Back", "Glutes", "Quads", "Hamstrings", "Calves", "Chest", "Abs"],
};
const PLAN = {
  A: {
    1: [["Incline DB press", "5 × 8–12", "2 min"], ["Machine or flat DB press", "4 × 10–12", "2 min"], ["Cable lateral raise", "5 × 12–20", "75–90 s"], ["Cable fly", "3 × 12–15", "75–90 s"], ["Overhead cable extension", "4 × 10–15", "75–90 s"], ["Triceps pushdown", "3 × 12–15", "75–90 s"]],
    2: [["Back squat or hex bar", "4 × 5–6", "3–4 min"], ["Bulgarian split squat", "3 × 8–10", "2 min"], ["Leg press", "3 × 10–12", "2–3 min"], ["45-degree back extension", "3 × 10–15", "90 s"], ["Lying leg curl", "3 × 10–12", "90 s"], ["Standing calf raise", "4 × 8–12", "90 s"], ["Hanging leg raise", "3 × 10–15", "90 s"]],
    3: [["Pulldown (volume)", "4 × 8–12", "2 min"], ["Single-arm cable row", "4 × 10–12", "2 min"], ["Straight-arm pulldown", "3 × 12–15", "75–90 s"], ["Face pull", "3 × 15–20", "75–90 s"], ["Incline DB curl", "4 × 10–12", "75–90 s"], ["Hammer curl", "3 × 10–12", "75–90 s"]],
    4: [["Bench press", "5 × 5–6", "3–4 min"], ["T-bar or seal row", "4 × 6–8", "2–3 min"], ["Seated DB overhead press", "3 × 6–8", "2–3 min"], ["Weighted pull-ups", "3 × 6–8", "2–3 min"], ["Close-grip bench", "3 × 8–10", "2 min"], ["Machine lateral raise", "3 × 12–15", "90 s"], ["Hex bar shrug (optional)", "3 × 8–12", "90 s"]],
    5: [["Machine shoulder press", "3 × 10–12", "2 min"], ["DB lateral raise", "6 × 12–20", "75–90 s"], ["Rear-delt fly", "3 × 15–20", "75–90 s"], ["EZ-bar curl", "4 × 8–12", "75–90 s"], ["Skull crusher", "4 × 8–12", "75–90 s"], ["Preacher curl", "3 × 10–12", "75–90 s"], ["Dips", "3 × 8–12", "90 s"]],
    6: [["Deadlift or hex bar", "3 × 4–6", "3–4 min"], ["Barbell hip thrust", "3 × 8–12", "2–3 min"], ["Leg extension", "4 × 12–15", "90 s"], ["Seated leg curl", "3 × 12–15", "90 s"], ["Seated calf raise", "4 × 12–15", "90 s"], ["Pec deck", "3 × 12–15", "90 s"], ["Ab wheel rollout", "3 × 8–15", "90 s"]],
  },
  B: {
    1: [["Incline Smith press", "5 × 6–10", "2 min"], ["Plate-loaded chest press", "4 × 8–12", "2 min"], ["Cable Y-raise", "5 × 12–20", "75–90 s"], ["Low-to-high cable fly", "3 × 12–15", "75–90 s"], ["Seated DB overhead extension", "4 × 10–15", "75–90 s"], ["Cable triceps kickback", "3 × 12–15", "75–90 s"]],
    2: [["Safety-bar squat", "4 × 5–8", "3–4 min"], ["DB walking lunge", "3 × 8–12", "2 min"], ["Hack squat", "3 × 8–12", "2–3 min"], ["Cable pull-through", "3 × 12–15", "90 s"], ["Single-leg lying leg curl", "3 × 10–12", "90 s"], ["Leg-press calf raise", "4 × 10–15", "90 s"], ["Cable crunch", "3 × 10–15", "90 s"]],
    3: [["Neutral close-grip pulldown", "4 × 8–12", "2 min"], ["Single-arm DB row", "4 × 8–12", "2 min"], ["Machine pullover", "3 × 12–15", "75–90 s"], ["Cable reverse fly", "3 × 15–20", "75–90 s"], ["Bayesian cable curl", "4 × 10–12", "75–90 s"], ["Reverse-grip EZ curl", "3 × 10–12", "75–90 s"]],
    4: [["Paused bench press", "5 × 4–6", "3–4 min"], ["Chest-down DB row", "4 × 6–10", "2–3 min"], ["Standing overhead press", "3 × 5–8", "2–3 min"], ["Weighted chin-ups", "3 × 6–8", "2–3 min"], ["DB crush press", "3 × 8–12", "2 min"], ["Lean-away DB lateral raise", "3 × 12–15", "90 s"], ["DB shrug (optional)", "3 × 10–15", "90 s"]],
    5: [["Arnold press", "3 × 8–12", "2 min"], ["Wide-grip upright row", "6 × 12–15", "75–90 s"], ["Supported rear-delt raise", "3 × 15–20", "75–90 s"], ["Barbell curl", "4 × 8–12", "75–90 s"], ["Incline DB triceps extension", "4 × 10–12", "75–90 s"], ["Spider curl", "3 × 10–12", "75–90 s"], ["Machine dip (seated)", "3 × 10–12", "90 s"]],
    6: [["Sumo deadlift", "3 × 4–6", "3–4 min"], ["Glute-bridge machine", "3 × 8–12", "2–3 min"], ["Single-leg leg extension", "3 × 12–15", "90 s"], ["Glute-ham or Nordic curl", "3 × 6–10", "2 min"], ["Smith seated calf raise", "4 × 12–15", "90 s"], ["DB fly", "3 × 10–15", "90 s"], ["Weighted decline sit-up", "3 × 10–15", "90 s"]],
  },
  C: {
    1: [["Low-incline barbell press", "5 × 6–10", "2 min"], ["Smith machine flat press", "4 × 8–12", "2 min"], ["Seated DB lateral raise", "5 × 12–20", "75–90 s"], ["Incline DB fly", "3 × 12–15", "75–90 s"], ["EZ-bar overhead extension", "4 × 10–15", "75–90 s"], ["Reverse-grip pushdown", "3 × 12–15", "75–90 s"]],
    2: [["Front squat", "4 × 5–8", "3–4 min"], ["DB reverse lunge", "3 × 8–12", "2 min"], ["Pendulum or belt squat", "3 × 8–12", "2–3 min"], ["Light DB Romanian deadlift", "3 × 10–12", "90 s"], ["Swiss-ball leg curl", "3 × 10–15", "90 s"], ["Smith standing calf raise", "4 × 8–12", "90 s"], ["Captain's chair knee raise", "3 × 10–15", "90 s"]],
    3: [["Iso-lateral pulldown", "4 × 8–12", "2 min"], ["Seated cable row", "4 × 10–12", "2 min"], ["DB pullover", "3 × 12–15", "75–90 s"], ["Prone incline Y-raise", "3 × 15–20", "75–90 s"], ["Seated DB curl", "4 × 10–12", "75–90 s"], ["Rope hammer curl", "3 × 10–12", "75–90 s"]],
    4: [["Heavy DB bench press", "5 × 6–8", "3–4 min"], ["Chest-pad machine row", "4 × 6–8", "2–3 min"], ["Landmine press", "3 × 8–10", "2–3 min"], ["Weighted neutral pull-ups", "3 × 6–8", "2–3 min"], ["JM press", "3 × 8–10", "2 min"], ["Behind-back cable raise", "3 × 12–15", "90 s"], ["Smith shrug (optional)", "3 × 8–12", "90 s"]],
    5: [["Smith shoulder press", "3 × 10–12", "2 min"], ["Lying incline lateral raise", "6 × 12–20", "75–90 s"], ["Single-arm rear-delt fly", "3 × 15–20", "75–90 s"], ["Straight-bar cable curl", "4 × 8–12", "75–90 s"], ["Cable skull crusher", "4 × 8–12", "75–90 s"], ["Concentration curl", "3 × 10–12", "75–90 s"], ["Close-grip push-up", "3 × 10–15", "90 s"]],
    6: [["Deficit deadlift", "3 × 4–6", "3–4 min"], ["Single-leg hip thrust", "3 × 10–12", "2 min"], ["Reverse Nordic", "3 × 8–12", "90 s"], ["Single-leg seated curl", "3 × 10–12", "90 s"], ["Single-leg seated calf raise", "4 × 12–15", "90 s"], ["High-to-low crossover", "3 × 12–15", "90 s"], ["Body-saw plank", "3 × 8–15", "90 s"]],
  },
};
const ORDER = ["A", "B", "C"];
// What each built-in exercise trains, and the one that takes its place in the next plan
const TRAINS = new Map(), ALT = new Map();
for (const [i, p] of ORDER.entries()) for (const wd in PLAN[p]) PLAN[p][wd].forEach((ex, n) => { TRAINS.set(ex[0], MUSCLE[wd][n]); ALT.set(ex[0], PLAN[ORDER[(i + 1) % 3]][wd][n]); });

// YOUR OWN PLANS, saved by id: { name, days: { weekday: { t: title, l: [[exercise, sets x reps, rest]] } } }
const DAYNAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MON = [1, 2, 3, 4, 5, 6, 0], MOST_PLANS = 6, MOST = 20;
const ownPlan = (s, id = s.plan) => (Object.hasOwn(s.custom ?? {}, id) ? s.custom[id] : null);
const planIds = s => [...ORDER, ...Object.keys(s.custom ?? {})];
const planOf = s => (planIds(s).includes(s.plan) ? s.plan : "A");
const planName = (s, id) => ownPlan(s, id)?.name ?? "Plan " + id;
const listAt = (s, id, wd) => { const own = ownPlan(s, id); return own ? own.days[wd]?.l ?? [] : (PLAN[id][wd] ?? []).map((_, i) => PLAN[ORDER[(ORDER.indexOf(id) + (s.swaps?.[id + wd + "-" + i] ?? 0)) % 3]][wd][i]); };
const nextDay = (s, id, wd) => { for (let i = 1; i <= 7; i++) if (listAt(s, id, (wd + i) % 7).length) return (wd + i) % 7; return -1; };
const shortName = t => { const word = t.length > 6 ? t.split(" ")[0] : t; return word.length > 6 ? word.slice(0, 5) : word; };
// The title of a day, what it is about, and its short name
const workOf = (s, id, wd) => {
  const own = ownPlan(s, id);
  if (!own) return WORK[wd];
  const n = listAt(s, id, wd).length, t = own.days[wd]?.t || "Workout", next = nextDay(s, id, wd), known = Object.values(WORK).find(w => w[0] === t);
  return !n ? ["Rest day", next < 0 ? "No lifts yet" : "Back " + DAYNAMES[next], "Rest"] : known ?? [t, n + (n > 1 ? " exercises" : " exercise"), t === "Workout" ? "Lift" : shortName(t)];
};
const bytes = s => unescape(encodeURIComponent(JSON.stringify(s))).length;
const noRoom = s => Object.keys(s.custom ?? {}).length >= MOST_PLANS || bytes(s) > 50000;
const freeName = (s, base) => { const used = Object.values(s.custom ?? {}).map(p => p.name.toLowerCase()); let name = base; for (let i = 2; used.includes(name.toLowerCase()); i++) name = base + " " + i; return name; };
const savePlan = (ctx, name, days) => {
  const s = ctx.state;
  if (noRoom(s)) return false;
  const id = "p" + (Math.max(0, ...Object.keys(s.custom ?? {}).map(k => +k.slice(1))) + 1);
  s.custom = { ...s.custom, [id]: { name: freeName(s, name), days } };
  s.plan = id;
  return true;
};
// The choices behind plus and minus, in order of size
const REPS = ["3–5", "4–6", "5", "5–8", "6–8", "6–10", "8", "8–10", "8–12", "10", "10–12", "10–15", "12", "12–15", "12–20", "15–20", "20", "30 s", "45 s", "60 s"], RESTS = ["30 s", "45 s", "60 s", "75–90 s", "90 s", "2 min", "2–3 min", "3 min", "3–4 min", "5 min"];
const sizeOf = text => { const n = text.match(/\d+/g).map(Number); return (n[0] + n.at(-1)) / 2 * (text.includes("min") ? 60 : 1) + (n.at(-1) - n[0]) / 100; };
const repSize = text => sizeOf(text) + (/[a-z]/.test(text) ? 1000 : 0);
const along = (all, now, by, size) => (by > 0 ? all.find(x => size(x) > size(now)) : all.findLast(x => size(x) < size(now))) ?? null;
const stepped = (ex, part, by) => {
  const [sets, reps] = ex[1].split(" × ");
  if (part === "sets") { const n = +sets + by; return n >= 1 && n <= 12 ? [ex[0], n + " × " + reps, ex[2]] : null; }
  const to = part === "reps" ? along(REPS, reps, by, repSize) : along(RESTS, ex[2], by, sizeOf);
  return !to ? null : part === "reps" ? [ex[0], sets + " × " + to, ex[2]] : [ex[0], ex[1], to];
};
// "Hip thrust", or all at once: "Hip thrust 4 x 8-12 90 s"
const readExercise = text => {
  const range = t => t.replace(/\s*[-–]\s*/, "–"), unit = u => (/^m/i.test(u) ? " min" : " s"), m = /(?:^|[\s,(])(\d{1,2})\s*[x×]\s*(\d{1,3}(?:\s*[-–]\s*\d{1,3})?)(?:\s*(s|secs?|min)\b)?/i.exec(text);
  const after = m ? /(\d{1,3}(?:\s*[-–]\s*\d{1,3})?)\s*(s|secs?|seconds?|m|mins?|minutes?)\b/i.exec(text.slice(m.index + m[0].length)) : null;
  const sets = m ? Math.min(12, Math.max(1, +m[1])) : 3;
  return [cleanName(m ? text.slice(0, m.index) : text, 40), sets + " × " + (m ? range(m[2]) + (m[3] ? unit(m[3]) : "") : "10–12"), after ? range(after[1]) + unit(after[2]) : "90 s"];
};
const cleanName = (text, most) => { const name = text.replace(/\s+/g, " ").replace(/^[\s,;:·-]+|[\s,;:·(-]+$/g, ""); if (!/\p{L}/u.test(name) || name.length > most) throw new Error("needs a name of " + most + " letters at most"); return name; };
// Sets, and minutes at about 40 s a set plus the rest, to the nearest 5
const setsOf = list => list.reduce((n, ex) => n + parseInt(ex[1], 10), 0);
const restOf = text => { const n = text.match(/\d+/g).map(Number); return n.reduce((a, b) => a + b, 0) / n.length * (text.includes("min") ? 60 : 1); };
const minutesOf = list => Math.round(list.reduce((s, ex) => s + parseInt(ex[1], 10) * (40 + restOf(ex[2])), 0) / 300) * 5;

// WEIGHTS in lb, for each lift by name: [day, weight, 1 if a tick logged it], the oldest first
const STEP = 5, OPEN = 10 * 60000, KEEP = 24;
const logOf = (ctx, name) => (Object.hasOwn(ctx.state.weights ?? {}, name) ? ctx.state.weights[name] : []);
const weightOf = (ctx, name) => logOf(ctx, name).at(-1)?.[1] ?? null;
const pounds = w => (w === null ? "+ lb" : w === 0 ? "BW" : String(w));
const setWeight = (ctx, name, w, auto) => {
  if (bytes(ctx.state) > 60000) { if (auto) return; throw new Error("full"); }
  const today = dayOf(ctx.now, ctx.timeZone), older = logOf(ctx, name).filter(e => e[0] !== today);
  ctx.state.weights = { ...ctx.state.weights, [name]: [...older, auto ? [today, w, 1] : [today, w]].slice(-KEEP) };
};
const keepEditing = ctx => { ctx.state.editUntil = ctx.now + OPEN; if (view(ctx).shift) ctx.state.until = ctx.now + OPEN; };
const editDay = (ctx, wd, fn, title) => {
  const s = ctx.state, id = planOf(s), own = ownPlan(s, id), day = own?.days[wd] ?? { t: "", l: [] };
  if (own) s.custom = { ...s.custom, [id]: { ...own, days: { ...own.days, [wd]: { t: title ?? day.t, l: fn(day.l) } } } };
};
const typeEdit = (ctx, a, text) => {
  const s = ctx.state, id = planOf(s), own = ownPlan(s, id), l = own ? listAt(s, id, a.wd) : [], taken = (name, but) => l.some((ex, i) => i !== but && ex[0].toLowerCase() === name.toLowerCase());
  if (!own || bytes(s) > 60000) throw new Error("full");
  if (a.to === "plan") { s.custom = { ...s.custom, [id]: { ...own, name: cleanName(text, 24) } }; return; }
  if (a.to === "title") { editDay(ctx, a.wd, x => x, cleanName(text, 16)); return; }
  if (a.to === "add") {
    const ex = readExercise(text);
    if (l.length >= MOST) throw new Error("full");
    if (taken(ex[0])) return; // the day has it already
    editDay(ctx, a.wd, x => [...x, ex]);
    return;
  }
  // a new name takes the weight log and this week's ticks along
  const was = l[a.i]?.[0], name = cleanName(text, 40);
  if (!was || taken(name, a.i)) throw new Error("already there");
  editDay(ctx, a.wd, x => x.map((ex, i) => (i === a.i ? [name, ex[1], ex[2]] : ex)));
  const log = logOf(ctx, was), used = TRAINS.has(was) || Object.values(s.custom).some(p => Object.values(p.days).some(d => d.l.some(ex => ex[0] === was)));
  if (name !== was && log.length && !logOf(ctx, name).length) { const all = { ...s.weights, [name]: log }; if (!used) delete all[was]; s.weights = all; }
  s.done = Object.fromEntries(Object.entries(s.done ?? {}).map(([d, names]) => [d, partsOf(+d).weekday === a.wd ? names.map(n => (n === was ? name : n)) : names]));
};
const keepOpen = ctx => { ctx.state.liftUntil = ctx.now + OPEN; if (view(ctx).shift) ctx.state.until = ctx.now + OPEN; };

// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, m = M) => say(text, 15, FontWeight.Normal, K.soft, m);
const heroSize = (value, room, most = 34) => [48, 34, 28, 20, 17, 15].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 13;
const pair = (K, title, meta, size = 15, m = M, lines = 1) => Column(m, { verticalArrangement: Arrangement.spacedBy(size > 13 ? 6 : 4) }, say(title, size, FontWeight.SemiBold, K.ink, M, { maxLines: lines }), typeof meta === "string" ? say(meta, size, FontWeight.Normal, K.soft) : meta);
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const quiet = (K, text, onClick, size = 15, m = M, high = 32) => OutlinedButton(m.height(high), { onClick, shape: CircleShape, border: BorderStroke(1.5, K.cyan), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.cyan }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, size, FontWeight.SemiBold));
// neon buttons: the main one lit like the sunset, the others a cyan wire ring on the night
const neon = (icon, says, onClick, primary, m = M, d = 40) => {
  let b = m.size(d).clip(CircleShape).background(primary ? Brush.verticalGradient(SUNSET) : K.box);
  if (!primary) b = b.border(1.5, K.cyan, CircleShape);
  return Box(b.clickable(onClick).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, Icon(icon, M.size(20), { bold: true, tint: primary ? K.onAccent : K.cyan }));
};
// the backdrop: a faint wire floor running to the horizon, 1 path at 10%, under everything
const FLOOR = (() => { let p = ""; for (let x = -100; x <= 200; x += 12.5) p += "M" + (50 + (x - 50) * 0.12) + " 64L" + x + " 100"; for (let t = 0; t <= 1.001; t += 1 / 7) { const y = 64 + 36 * Math.pow(t, 1.8); p += "M0 " + y.toFixed(2) + "L100 " + y.toFixed(2); } return p; })();
const backdrop = () => Canvas(M.matchParentSize(), { viewport: [100, 100], contentScale: ContentScale.FillBounds }, d => d.drawPath({ path: Path(FLOOR), color: Color("#36E4F4"), alpha: 0.1, style: Stroke({ width: 1 }) }));
const plate = (K, word, value, date, m = M, size = 34, pad = 7) => Column(m.background(Brush.verticalGradient(SUNSET), RoundedCornerShape(16)).padding({ horizontal: 14, vertical: pad }), say(word, 15, FontWeight.SemiBold, K.onAccent), say(value, size, FontWeight.Bold, K.onAccent), say(date, 15, FontWeight.SemiBold, K.onAccent, M, { fontFeatureSettings: "tnum" }));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });
const GLYPHS = { weight: "M4.6 5.6L7 5.6L7 14.4L4.6 14.4ZM13 5.6L15.4 5.6L15.4 14.4L13 14.4ZM7 10L13 10M2.4 8L2.4 12M17.6 8L17.6 12" };
const glyph = (name, s, color, filled = false, modifier = M) => Canvas(modifier.size(s), { viewport: [20, 20] }, d => { const path = Path(GLYPHS[name]); if (filled) d.drawPath({ path, color }); d.drawPath({ path, color, ...line(s / 13) }); });
// the grid: a neon floor to the horizon, 1 line for each exercise, lit pink as it is ticked off
const grid = (count, total, h, says, bleed = 0) => Canvas((bleed ? M.requiredWidth(bleed) : M.fillMaxWidth()).height(h).clip(RectangleShape).semantics({ contentDescription: says }), { viewport: [100, 40], contentScale: ContentScale.FillBounds }, d => {
  const dim = Color("#7B5CB0"), pink = Color("#FF3EA5"), cyan = Color("#36E4F4");
  for (let x = -60; x <= 160; x += 20) d.drawLine({ color: dim, start: Offset(50 + (x - 50) * 0.18, 3), end: Offset(x, 40), strokeWidth: 1 });
  for (let i = 0; i < total; i++) {
    const y = 3 + 37 * Math.pow((total - i) / total, 1.7), on = i < count;
    if (on) d.drawLine({ color: pink, alpha: 0.35, start: Offset(0, y), end: Offset(100, y), strokeWidth: 5 });
    d.drawLine({ color: on ? pink : dim, start: Offset(0, y), end: Offset(100, y), strokeWidth: on ? 2 : 1 });
  }
  d.drawLine({ color: cyan, alpha: 0.35, start: Offset(0, 3), end: Offset(100, 3), strokeWidth: 5 });
  d.drawLine({ color: cyan, start: Offset(0, 3), end: Offset(100, 3), strokeWidth: 2 });
});
const laneOld = (K, share, head, says) => Box(M.fillMaxWidth().height(36).semantics({ contentDescription: says }), { contentAlignment: Alignment.CenterStart }, Box(M.fillMaxWidth().height(12).background(K.track, CircleShape)), Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically }, Box(M.weight(Math.max(0.001, share || 0)).height(12).background(K.accent, RoundedCornerShape({ topStart: 6, bottomStart: 6 }))), Box(M.size(36).background(K.accent, CircleShape), { contentAlignment: Alignment.Center }, head), Spacer(M.weight(Math.max(0.001, 1 - (share || 0))))));

// DATES
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
// The calendar day on the phone's own clock: its time zone, else the phone's local time
const dayOf = (ms, zone) => {
  const p = {};
  try { for (const { type, value } of formatOf("en-US", { timeZone: zone || undefined, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms))) p[type] = +value; } catch (e) {}
  if (!(p.year > 0)) { const d = new Date(ms); return dayAt(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => ({ weekday: new Date(day * DAY).getUTCDay() });
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
// Day/month in numbers, as asked: 28/12
const dayMonth = day => { const d = new Date(day * DAY); return d.getUTCDate() + "/" + (d.getUTCMonth() + 1); };
const weekOf = (day, firstWeekday = 0) => { const first = day - (partsOf(day).weekday - firstWeekday + 7) % 7; return Array.from({ length: 7 }, (_, i) => first + i); };
// The next midnights in the person's own time zone
const midnights = (now, zone, n = 4) => {
  const out = [];
  for (let from = now; out.length < n;) {
    const d = dayOf(from, zone);
    let lo = from, hi = from + 26 * 3600000;
    while (hi - lo > 1000) { const mid = Math.floor((lo + hi) / 2); if (dayOf(mid, zone) > d) hi = mid; else lo = mid; }
    out.push({ at: hi + 1000, state: {} });
    from = hi + 1000;
  }
  return out;
};

// WHAT IS SHOWN
const slotKey = (plan, wd, i) => plan + wd + "-" + i;
const view = ctx => {
  const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), shift = s.shiftDay === today && ctx.now < (s.until ?? 0) ? s.shift : 0, day = today + shift, wd = partsOf(day).weekday;
  const plan = planOf(s), own = ownPlan(s, plan), ids = planIds(s), done = s.done?.[day] ?? [];
  const list = listAt(s, plan, wd);
  // every name a slot can show, so a swap never moves the rows
  const names = own ? list.flatMap(ex => [ex[0], ...(ALT.has(ex[0]) ? [ALT.get(ex[0])[0], ALT.get(ALT.get(ex[0])[0])[0]] : [])]) : ORDER.flatMap(p => (PLAN[p][wd] ?? []).map(ex => ex[0]));
  return { today, shift, day, wd, plan, own, tag: planName(s, plan), mark: own ? "" : " · " + plan, other: ids[(ids.indexOf(plan) + 1) % ids.length], work: workOf(s, plan, wd), list, names, done };
};
const show = (ctx, day) => { const today = dayOf(ctx.now, ctx.timeZone); ctx.state.shift = day - today; ctx.state.shiftDay = today; ctx.state.until = ctx.now + BROWSE; };
const step = (ctx, by) => { const v = view(ctx), week = weekOf(v.today, 1); show(ctx, week[(week.indexOf(v.day) + by + 7) % 7]); };
const when = (v, locale, long) => (v.shift === 0 ? "Today" : sayDay(v.day, locale, { weekday: long ? "long" : "short" }));
const wrap = (text, sz, w) => { const cpl = Math.max(1, Math.floor(w * 0.94 / (sz * 0.56))); let n = 1, cur = 0; for (const word of text.split(" ")) { const len = word.length; if (len > cpl) return 9; if (cur === 0) cur = len; else if (cur + 1 + len <= cpl) cur += 1 + len; else { n++; cur = len; } } return n; };
const linesFor = (names, sz, w) => Math.max(1, ...names.map(n => wrap(n, sz, w)));
const pitchOf = (lines, sz) => Math.ceil((lines + 1) * sz * 1.3 + (sz > 13 ? 6 : 4) + 8);
const hero = (name, hs) => say(name.toUpperCase(), hs, FontWeight.Black, K.ink, M, { fontFamily: FontFamily.Condensed });

const pick = (cands, w, sz = 15) => cands.find(t => t.length * 0.56 * sz <= w * 0.94) ?? cands[cands.length - 1];

const EDITS = ["editOpen", "editAt", "editBack", "editDone", "loadPlan", "copyPlan", "twinPlan", "blankPlan", "dropPlan", "setPart", "moveItem", "dropItem"];
widget = {
  initialState: { plan: "A", shift: 0, shiftDay: null, until: 0, done: {}, swaps: {}, weights: {}, lift: null, liftUntil: 0, custom: {}, edit: null, editUntil: 0 },
  refreshMinutes: 720,
  // each reload drops a day that was looked at, so the widget opens on today
  load(ctx) { if (!(ctx.now < (ctx.state.until ?? 0))) { ctx.state.shift = 0; ctx.state.shiftDay = null; ctx.state.until = 0; } },
  actions: {
    next(ctx) { step(ctx, 1); },
    prev(ctx) { step(ctx, -1); },
    today(ctx) { ctx.state.shift = 0; ctx.state.shiftDay = null; ctx.state.until = 0; },
    go(ctx, a) { if (weekOf(dayOf(ctx.now, ctx.timeZone), 1).includes(a?.day)) show(ctx, a.day); },
    togglePlan(ctx) { ctx.state.plan = view(ctx).other; if (view(ctx).shift) ctx.state.until = ctx.now + BROWSE; },
    // lights stay with their date, for the week that can be looked at
    tick(ctx, a) {
      const from = weekOf(dayOf(ctx.now, ctx.timeZone), 1)[0], kept = Object.fromEntries(Object.entries(ctx.state.done ?? {}).filter(([d]) => +d >= from));
      const others = (kept[a.day] ?? []).filter(n => n !== a.name);
      kept[a.day] = a.value ? [...others, a.name] : others;
      ctx.state.done = kept;
      // a set done today is logged at the last weight, and taken back with the tick
      const today = dayOf(ctx.now, ctx.timeZone), log = logOf(ctx, a.name), last = log.at(-1);
      if (a.day === today && last) {
        if (a.value && last[0] !== today) setWeight(ctx, a.name, last[1], true);
        else if (!a.value && last[0] === today && last[2]) ctx.state.weights = { ...ctx.state.weights, [a.name]: log.slice(0, -1) };
      }
      if (view(ctx).shift) ctx.state.until = ctx.now + BROWSE;
    },
    swapExercise(ctx, a) {
      const s = ctx.state.swaps ?? {}, i = +a.slot.split("-")[1], v = view(ctx), was = v.list[i]?.[0];
      // in a plan of your own the swap changes that plan, and skips what the day has already
      if (v.own) { let to = ALT.get(was); if (to && v.list.some(ex => ex[0] === to[0])) to = ALT.get(to[0]); if (to && !v.list.some(ex => ex[0] === to[0])) editDay(ctx, v.wd, l => l.map((ex, n) => (n === i ? to : ex))); }
      else ctx.state.swaps = { ...s, [a.slot]: ((s[a.slot] ?? 0) + 1) % 3 };
      if (view(ctx).shift) ctx.state.until = ctx.now + BROWSE;
      if (ctx.state.lift === was) { ctx.state.lift = view(ctx).list[i]?.[0] ?? null; keepOpen(ctx); }
    },
    openLift(ctx, a) { ctx.state.lift = a.name; keepOpen(ctx); },
    // the next exercise of the workout, and after the last one the first
    nextLift(ctx) { const list = view(ctx).list, i = list.findIndex(ex => ex[0] === ctx.state.lift); if (list.length) { ctx.state.lift = list[(i + 1) % list.length][0]; keepOpen(ctx); } },
    closeLift(ctx) { ctx.state.lift = null; ctx.state.liftUntil = 0; },
    addWeight(ctx, a) { setWeight(ctx, a.name, Math.max(0, (weightOf(ctx, a.name) ?? 0) + a.by)); keepOpen(ctx); },
    // THE EDITOR: opens on the day that is shown, or on the plans while a built-in one is loaded
    editOpen(ctx) { const v = view(ctx); ctx.state.edit = v.own ? { at: "day", wd: v.wd } : { at: "plans" }; keepEditing(ctx); },
    editAt(ctx, a) { ctx.state.edit = { at: a.at, wd: a.wd, i: a.i }; keepEditing(ctx); },
    editBack(ctx, a) { widget.actions.editAt(ctx, a); },
    editDone(ctx) { ctx.state.edit = null; ctx.state.editUntil = 0; },
    loadPlan(ctx, a) { if (planIds(ctx.state).includes(a.id)) ctx.state.plan = a.id; keepEditing(ctx); },
    // saves the week as it is now, swaps too, as a plan of your own
    twinPlan(ctx) { widget.actions.copyPlan(ctx); },
    copyPlan(ctx) {
      const s = ctx.state, id = planOf(s), own = ownPlan(s, id);
      if (savePlan(ctx, own ? own.name.replace(/ \d+$/, "") : "My plan", Object.fromEntries(MON.map(wd => [wd, { t: own ? own.days[wd]?.t ?? "" : PLAN[id][wd] ? WORK[wd][0] : "", l: listAt(s, id, wd).map(ex => [...ex]) }])))) s.edit = { at: "days" };
      keepEditing(ctx);
    },
    blankPlan(ctx) { if (savePlan(ctx, "New plan", {})) ctx.state.edit = { at: "days" }; keepEditing(ctx); },
    // the first tap asks, the second deletes. Weights stay
    dropPlan(ctx) {
      const s = ctx.state;
      if (!ownPlan(s)) return;
      if (s.edit?.sure !== s.plan) s.edit = { at: "days", sure: s.plan };
      else { const { [s.plan]: gone, ...rest } = s.custom; s.custom = rest; s.plan = "A"; s.edit = { at: "plans" }; }
      keepEditing(ctx);
    },
    setPart(ctx, a) { editDay(ctx, a.wd, l => l.map((ex, i) => (i === a.i ? stepped(ex, a.part, a.by) ?? ex : ex))); keepEditing(ctx); },
    moveItem(ctx, a) {
      const to = a.i + a.by;
      editDay(ctx, a.wd, l => { if (!l[a.i] || !l[to]) return l; const out = [...l]; [out[a.i], out[to]] = [out[to], out[a.i]]; ctx.state.edit = { at: "item", wd: a.wd, i: to }; return out; });
      keepEditing(ctx);
    },
    dropItem(ctx, a) { editDay(ctx, a.wd, l => l.filter((_, i) => i !== a.i)); ctx.state.edit = { at: "day", wd: a.wd }; keepEditing(ctx); },
    // All that is typed. A weight: "185", "72.5 lb", or "bw" for bodyweight. In the editor: an exercise or a name
    typeWeight(ctx, a) {
      if (a.to) { typeEdit(ctx, a, String(a.text ?? "")); keepEditing(ctx); return; }
      const text = String(a.text ?? "").trim(), n = /^(bw|bodyweight)$/i.test(text) ? 0 : /^\d+([.,]\d+)?\s*(lbs?\.?|pounds?)?$/i.test(text) ? Math.round(parseFloat(text.replace(",", ".")) * 10) / 10 : NaN;
      if (!(n >= 0 && n <= 2000)) throw new Error("not a weight in lb");
      setWeight(ctx, a.name ?? ctx.state.lift, n);
      keepOpen(ctx);
    },
  },
  // the editor needs the room of the large widget
  leftOut: { small: ["togglePlan", "today", "go", "swapExercise", ...EDITS], wide: ["today", "go", ...EDITS], tall: ["today", "go", ...EDITS] },
  timeline(ctx) {
    const until = ctx.state.until ?? 0, lift = ctx.state.liftUntil ?? 0;
    return [...(until > ctx.now ? [{ at: until + 1000, state: {} }] : []), ...(ctx.state.lift && lift > ctx.now ? [{ at: lift + 1000, state: {} }] : []), ...(ctx.state.edit && ctx.state.editUntil > ctx.now ? [{ at: ctx.state.editUntil + 1000, state: {} }] : []), ...midnights(ctx.now, ctx.timeZone)].sort((a, b) => a.at - b.at);
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), v = view(ctx), size = ctx.size, loc = ctx.locale;
    const rest = v.list.length === 0, name = v.work[0], titles = MON.map(wd => workOf(ctx.state, v.plan, wd)[0].toUpperCase());
    const steadyHero = (room, most) => Math.min(...titles.map(n => heroSize(n, room, most)));
    const nextBtn = (d = 40) => neon("caretRight", "Next day", action("next"), true, M, d);
    const prevBtn = (d = 40) => neon("caretLeft", "Previous day", action("prev"), false, M, d);
    const swapBtn = (d = 40) => neon("arrowsClockwise", "Switch to " + planName(ctx.state, v.other), action("togglePlan"), false, M, d);
    const nextUp = () => { const wd = nextDay(ctx.state, v.plan, v.wd); return wd < 0 ? "" : workOf(ctx.state, v.plan, wd)[0]; }, nextSays = nextUp() ? nextUp() + " next" : "No lifts yet";
    const total = v.list.length, count = v.list.filter(ex => v.done.includes(ex[0])).length;
    // the grid runs the full width; its count is read out by TalkBack only
    const laneRow = bleed => grid(count, total, bleed ? 48 : 40, count + " of " + total + " exercises done", bleed);
    // rows: textW is the room for the whole row. A tap on a row lights its dot, the button at its end swaps the exercise
    const list = (m, room, sz, num, textW) => {
      const cols = textW >= 480 ? 2 : 1, colW = cols > 1 ? (textW - 16) / 2 : textW, canLog = colW >= 120, canSwap = size !== "small" && colW >= 280;
      const nameW = colW - (num ? 34 : 0) - (canLog ? 48 : 0) - (canSwap ? 36 : 0), slim = num && canSwap && nameW >= 180 * Math.min(ctx.fontScale, 1.3), muscles = slim && nameW >= 205 * Math.min(ctx.fontScale, 1.3); // slim: Condensed, every name on 1 line
      const face = slim ? { fontFamily: FontFamily.Condensed } : {}, lines = slim ? 1 : Math.min(3, linesFor(v.names, sz, nameW)), pitch = pitchOf(lines, sz);
      const k = Math.min(Math.ceil(v.list.length / cols), fits(room, pitch, ctx)), metaW = nameW - (num ? 0 : 20);
      const tight = room < pitch * Math.min(ctx.fontScale, 1.2); // the smallest cell: names alone, struck through when done
      const meta = ex => (slim || (ex[1] + " · " + ex[2]).length * 0.6 * sz <= metaW * 0.94 ? ex[1] + " · " + ex[2] : ex[1]);
      const dot = (on, d, inner) => on ? Box(M.size(d).background(K.accent, CircleShape), { contentAlignment: Alignment.Center }, Icon("check", M.size(Math.max(10, d - 10)), { bold: true, tint: K.onAccent, contentDescription: "Done" }))
        : Box(M.size(d).border(2, K.cyan, CircleShape), { contentAlignment: Alignment.Center }, inner);
      const pill = name => {
        const w = weightOf(ctx, name), shape = RoundedCornerShape(10);
        return Box(M.size(44, 34).background(size === "wide" ? K.ground : K.box, shape).border(1, w === null ? K.wire : K.cyan, shape).semantics({ contentDescription: (w === null ? "Add weight, " : w === 0 ? "Bodyweight, " : w + " pounds, ") + name }).clickable(action("openLift", { name })), { contentAlignment: Alignment.Center },
          say(pounds(w), 13, FontWeight.Bold, w === null ? K.soft : K.cyan, M, { fontFeatureSettings: "tnum" }));
      };
      const row = (i, ex) => Column(M.fillMaxWidth().fillParentMaxHeight(1 / k), rowBody(i, ex), i < v.list.length - 1 ? HorizontalDivider({ thickness: 1, color: K.track }) : null);
      const rowBody = (i, ex) => {
        const on = v.done.includes(ex[0]), info = say(meta(ex), sz, FontWeight.Normal, K.soft, M.weight(1), face);
        return Row(M.fillMaxWidth().weight(1), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(4) },
          Row(M.weight(1).fillMaxHeight().toggleable(on, action("tick", { day: v.day, name: ex[0] }), { role: Role.Checkbox }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
            num ? dot(on, 26, say(i + 1, 13, FontWeight.Bold, K.soft)) : null,
            Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(sz > 13 ? 6 : 4) },
              say(ex[0], sz, FontWeight.SemiBold, on ? K.soft : K.ink, M, { maxLines: lines, ...face, ...(tight && on ? { textDecoration: TextDecoration.LineThrough } : {}) }),
              tight ? null : Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) },
                num ? null : dot(on, 14, null), info, muscles && TRAINS.has(ex[0]) ? say(TRAINS.get(ex[0]), sz, FontWeight.Normal, K.accent, M, face) : null))),
          canLog ? pill(ex[0]) : null,
          canSwap && v.own && !ALT.has(ex[0]) ? Spacer(M.width(32)) : canSwap ? IconButton(M.size(32), { onClick: action("swapExercise", { slot: slotKey(v.plan, v.wd, i) }) }, Icon("shuffle", M.size(20), { tint: K.soft, contentDescription: "Swap " + ex[0] })) : null);
      };
      const rows = itemsIndexed(v.list, { key: i => v.plan + v.wd + i }, row);
      return cols > 1 ? LazyVerticalGrid(m, { columns: GridCells.Fixed(2), horizontalArrangement: Arrangement.spacedBy(16) }, rows) : LazyColumn(m, rows);
    };
    const restBox = (m, sz) => well(K, m, { verticalArrangement: Arrangement.Center }, say("Rest and recover", sz, FontWeight.SemiBold, K.ink, M, { maxLines: 2 }), Spacer(M.height(4)), say(nextSays, sz, FontWeight.Normal, K.soft, M, { maxLines: 2 }));
    const root = body => Surface({ color: Brush.verticalGradient([K.top, K.bottom]), contentColor: K.ink }, Box(M.fillMaxSize(), backdrop(), body));

    // THE EDITOR: the plans, the week of one, a day, an exercise
    const ed = size === "large" && ctx.state.edit && ctx.now < (ctx.state.editUntil ?? 0) ? ctx.state.edit : null;
    if (ed) {
      const s = ctx.state, inner = W - 2 * E, wd = ed.wd, l = v.own && wd !== undefined ? listAt(s, v.plan, wd) : [], at = !v.own ? "plans" : ed.at === "item" && !l[ed.i] ? "day" : ed.at, sz = inner >= 280 ? 15 : 13, full = noRoom(s);
      const mid = { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) };
      const bar = (title, back) => Row(M.fillMaxWidth(), mid, back ? neon("caretLeft", "Back", action("editBack", back), false, M, 32) : null, (wrap(title, 17, inner - 80) > 1 ? say(title, 13, FontWeight.Bold, K.ink, M.weight(1), { maxLines: 2 }) : say(title, 17, FontWeight.Bold, K.ink, M.weight(1))), neon("x", "Close the editor", action("editDone"), false, M, 32));
      const btn = (text, act, main, on = true) => { const m = M.weight(1).height(40).clip(CircleShape).background(main && on ? Brush.verticalGradient(SUNSET) : K.box); return Box((main && on ? m : m.border(1.5, on ? K.cyan : K.line, CircleShape)).clickable(act, { enabled: on }), { contentAlignment: Alignment.Center }, say(text, sz, FontWeight.Bold, main && on ? K.onAccent : on ? K.cyan : K.muted)); };
      const small = (icon, says, act, on = true) => Box(M.size(40).clip(CircleShape).background(K.box).border(1.5, on ? K.cyan : K.line, CircleShape).clickable(act, { enabled: on }).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, Icon(icon, M.size(20), { bold: true, tint: on ? K.cyan : K.muted }));
      const rows = (all, key, cell) => { const k = Math.min(Math.max(all.length, 5), fits(H - 2 * E - 32 - 12 - 52, 54, ctx)); return LazyColumn(M.weight(1), itemsIndexed(all, { key }, (i, x) => Column(M.fillMaxWidth().fillParentMaxHeight(1 / k), cell(i, x), i < all.length - 1 ? HorizontalDivider({ thickness: 1, color: K.track }) : null))); };
      const open = (act, ...kids) => Row(M.fillMaxWidth().weight(1).clickable(act), mid, ...kids), caret = () => Icon("caretRight", M.size(20), { tint: K.soft });
      const screen = (top, body, ...foot) => root(Column(M.fillMaxSize().padding(E), top, Spacer(M.height(12)), body, Row(M.fillMaxWidth().padding({ top: 12 }), mid, ...foot)));
      if (at === "plans") return screen(bar("Plans"), rows(planIds(s), (i, id) => "plan" + id, (i, id) => { const on = id === v.plan, n = MON.filter(x => listAt(s, id, x).length).length;
        return Row(M.fillMaxWidth().weight(1).selectable(on, action("loadPlan", { id })), mid,
          Box(on ? M.size(26).background(K.accent, CircleShape) : M.size(26).border(2, K.cyan, CircleShape), { contentAlignment: Alignment.Center }, on ? Icon("check", M.size(16), { bold: true, tint: K.onAccent, contentDescription: "Loaded" }) : null),
          pair(K, planName(s, id), (PLAN[id] ? "Built in · " : "") + n + (n === 1 ? " workout" : " workouts"), 15, M.weight(1))); }),
        v.own ? btn("Edit workouts", action("editAt", { at: "days" }), true) : btn(full ? "Full" : "Copy to edit", action("copyPlan"), true, !full), btn("New plan", action("blankPlan"), false, !full));
      if (at === "days") return screen(bar(v.tag, { at: "plans" }), rows(MON, (i, x) => "day" + x, (i, x) => { const n = listAt(s, v.plan, x).length;
        return open(action("editAt", { at: "day", wd: x }), say(DAYNAMES[x].slice(0, 3), 15, FontWeight.SemiBold, K.accent, M.width(40)), pair(K, workOf(s, v.plan, x)[0], n ? n + (n === 1 ? " exercise" : " exercises") : "No exercises", 15, M.weight(1)), caret()); }),
        btn("Rename", action("typeWeight", { to: "plan" })), btn("Copy", action("twinPlan"), false, !full), btn(ed.sure === v.plan ? "Sure?" : "Delete", action("dropPlan")));
      if (at === "day") return screen(bar(l.length ? pick([DAYNAMES[wd] + " · " + workOf(s, v.plan, wd)[0], DAYNAMES[wd].slice(0, 3) + " · " + workOf(s, v.plan, wd)[0], DAYNAMES[wd]], inner - 80, 17) : DAYNAMES[wd], { at: "days" }),
        l.length ? rows(l, (i, ex) => "ex" + ex[0], (i, ex) => open(action("editAt", { at: "item", wd, i }), pair(K, ex[0], ex[1] + " · " + ex[2], 15, M.weight(1)), caret()))
          : Column(M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, glyph("weight", 72, K.wire), Spacer(M.height(8)), say("Rest day", 17, FontWeight.SemiBold, K.ink)),
        btn("Add exercise", action("typeWeight", { to: "add", wd }), true, l.length < MOST), btn("Name day", action("typeWeight", { to: "title", wd }), false, l.length > 0));
      const i = ed.i, ex = l[i], [sets, reps] = ex[1].split(" × ");
      const dial = (word, part, value) => { const b = (by, icon) => { const on = !!stepped(ex, part, by); return small(icon, (by > 0 ? "More " : "Less ") + word.toLowerCase(), action("setPart", { wd, i, part, by }), on); };
        return Row(M.fillMaxWidth(), mid, say(word, 15, FontWeight.Normal, K.soft, M.weight(1)), b(-1, "minus"), say(value, 15, FontWeight.Bold, K.ink, M.width(66), { textAlign: TextAlign.Center }), b(1, "add")); };
      return screen(bar(ex[0], { at: "day", wd }), Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(H >= 420 ? 16 : 4) }, dial("Sets", "sets", sets), dial("Reps", "reps", reps), dial("Rest", "rest", ex[2]), H >= 480 ? Box(M.weight(1).fillMaxWidth(), { contentAlignment: Alignment.Center }, glyph("weight", 72, K.wire)) : null),
        btn("Rename", action("typeWeight", { to: "item", wd, i })), small("arrowUp", "Move up", action("moveItem", { wd, i, by: -1 }), i > 0), small("arrowDown", "Move down", action("moveItem", { wd, i, by: 1 }), i < l.length - 1), small("trash", "Remove " + ex[0], action("dropItem", { wd, i })));
    }

    // ONE LIFT: its weight, what it was before, and the ways to change it
    const at = ctx.state.lift && ctx.now < (ctx.state.liftUntil ?? 0) && H >= 160 && W - 2 * E >= 120 ? v.list.findIndex(ex => ex[0] === ctx.state.lift) : -1;
    if (at >= 0) {
      const ex = v.list[at], lift = ex[0], log = logOf(ctx, lift), w = weightOf(ctx, lift), inner = W - 2 * E, roomy = H >= 360, d = inner >= 200 ? 40 : 32, last = log.at(-2);
      const ring = (text, says, by, on) => Box(M.size(d).clip(CircleShape).background(K.box).border(1.5, on ? K.cyan : K.line, CircleShape).clickable(action("addWeight", { name: lift, by }), { enabled: on }).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, say(text, 13, FontWeight.Bold, on ? K.cyan : K.muted));
      const type = Box(M.weight(1).height(d).clip(CircleShape).background(Brush.verticalGradient(SUNSET)).clickable(action("typeWeight", { name: lift })), { contentAlignment: Alignment.Center }, say(inner >= 200 ? "Type weight" : "Type", 15, FontWeight.Bold, K.onAccent));
      const wideTop = inner >= (roomy ? 280 : 200), nextInTop = roomy || inner >= 280, valueW = nextInTop ? inner : inner - 40, nameW = wideTop ? inner - (nextInTop ? 120 : 80) : roomy ? inner : inner - 40, nameSz = nameW >= 200 || (roomy && wideTop) ? 17 : 13;
      const title = m => say(lift, nameSz, FontWeight.SemiBold, K.ink, m, { maxLines: 3, fontFamily: FontFamily.Condensed });
      const backBtn = neon("x", "Back to the workout", action("closeLift"), false, M, 32), onward = neon("caretRight", "Next exercise, " + v.list[(at + 1) % v.list.length][0], action("nextLift"), false, M, 32), swap = v.own && !ALT.has(lift) ? Spacer(M.size(32)) : neon("shuffle", "Swap " + lift, action("swapExercise", { slot: slotKey(v.plan, v.wd, at) }), false, M, 32);
      const top = roomy && !wideTop ? Column(Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8) }, backBtn, Spacer(M.weight(1)), swap, onward), Spacer(M.height(12)), title(M))
        : Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top, horizontalArrangement: Arrangement.spacedBy(8) }, backBtn, title(M.weight(1).padding({ top: wrap(lift, nameSz * 0.88, nameW) > 1 ? 0 : 5 })), wideTop ? swap : null, nextInTop ? onward : null);
      const big = [48, 34, 28].find(z => z <= (roomy ? 48 : wideTop && H >= 190 ? 34 : 28) && String(w).length * 0.6 * z + 26 <= valueW * 0.94) ?? 20;
      const value = w === null ? say(valueW >= 124 ? "No weight yet" : "No weight", valueW >= 200 ? 28 : valueW >= 90 ? 20 : 15, FontWeight.Bold, K.ink) : w === 0 ? say("Bodyweight", valueW >= 200 ? 28 : valueW >= 124 ? 20 : 13, FontWeight.Bold, K.ink)
        : Row({ verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(6) }, say(w, big, FontWeight.Black, K.ink, M, { fontFeatureSettings: "tnum" }), say("lb", 15, FontWeight.SemiBold, K.soft, M.padding({ bottom: big / 8 })));
      const plot = (m, n) => Chart(m, { type: "line", data: log.slice(-n).map(e => e[1]), color: K.accent, lineWidth: 3, smooth: false, xAxis: false, yAxis: false, mark: { at: -1, dot: 8 } });
      const before = last ? pick(["Before: " + pounds(last[1]) + (last[1] ? " lb" : "") + " on " + dayMonth(last[0]), "Was " + pounds(last[1]) + ", " + dayMonth(last[0])], inner) : pick([ex[1] + " · rest " + ex[2], ex[1]], inner);
      const controls = Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, ring("−" + STEP, STEP + " pounds less", -STEP, w > 0), type, ring("+" + STEP, STEP + " pounds more", STEP, true));
      if (!roomy) return root(Column(M.fillMaxSize().padding(E), top, Spacer(M.weight(1)),
        Row(M.fillMaxWidth().heightIn({ min: inner >= 200 && H >= 190 ? 42 : 34 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(nextInTop ? 16 : 4) }, value, inner >= 280 && log.length > 1 ? plot(M.weight(1).height(40), 8) : null, nextInTop ? null : [Spacer(M.weight(1)), onward]),
        H >= 190 ? label(K, before) : null, Spacer(nextInTop ? M.weight(1) : M.height(H >= 190 ? 8 : 2)), controls));
      const chartH = H >= 560 ? 110 : 64, chart = log.length > 1, plan = ex[1] + " · rest " + ex[2], facts = pick([...(TRAINS.has(lift) ? [TRAINS.get(lift) + " · " + plan] : []), plan, ex[1]], inner);
      const past = log.slice().reverse(), room = H - 2 * E - (wideTop ? 40 : 84) - 16 - 58 - 24 - 16 - (chart ? chartH + 16 : 0) - 16 - d, k = Math.max(1, Math.floor(room / (34 * Math.min(ctx.fontScale, 1.3))));
      return root(Column(M.fillMaxSize().padding(E), top, Spacer(M.height(16)), value, Spacer(M.height(4)), label(K, facts), Spacer(M.height(16)),
        chart ? [plot(M.fillMaxWidth().height(chartH), KEEP), Spacer(M.height(16))] : null,
        past.length ? LazyColumn(M.weight(1), itemsIndexed(past, { key: (i, e) => "w" + e[0] }, (i, e) => { const from = past[i + 1]?.[1], up = from === undefined ? 0 : Math.round((e[1] - from) * 10) / 10;
          return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
            say(e[0] === v.today ? "Today" : (inner >= 240 ? sayDay(e[0], loc, { weekday: "short" }) + " " : "") + dayMonth(e[0]), 15, FontWeight.Normal, K.soft, M.weight(1)),
            inner >= 200 ? say(up ? (up > 0 ? "+" : "−") + Math.abs(up) : "", 15, FontWeight.Normal, up > 0 ? K.cyan : K.soft, M.width(56), { textAlign: TextAlign.End }) : null,
            say(pounds(e[1]) + (e[1] ? " lb" : ""), 15, FontWeight.SemiBold, K.ink, inner >= 200 ? M.width(80) : M, { textAlign: TextAlign.End, fontFeatureSettings: "tnum" })); }))
          : Box(M.weight(1).fillMaxWidth(), { contentAlignment: Alignment.Center }, glyph("weight", 72, K.wire)),
        Spacer(M.height(16)), controls));
    }

    if (size === "small") {
      const inner = W - 2 * E, hs = steadyHero(inner, 28), heroH = Math.round(hs * 1.2);
      return root(Column(M.fillMaxSize().padding(E),
        hero(name, hs), Spacer(M.height(6)),
        rest ? say(nextSays, 13, FontWeight.Normal, K.soft, M.weight(1), { maxLines: 2 }) : list(M.weight(1), H - 2 * E - heroH - 12 - 32, 13, false, inner),
        Row(M.fillMaxWidth().padding({ top: 6 }), { verticalAlignment: Alignment.CenterVertically }, prevBtn(32),
          Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally }, say(inner >= 124 ? when(v, loc, false) : sayDay(v.day, loc, { weekday: "short" }), 13, FontWeight.SemiBold, K.ink), inner >= 124 ? say(dayMonth(v.day), 13, FontWeight.Normal, K.soft) : null), nextBtn(32))));
    }
    if (H < 160) {
      const d = W < 340 ? 32 : 40, hs = steadyHero(W - 2 * E - 3 * d - 24, 34);
      return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
        Column(M.weight(1), label(K, pick([when(v, loc, false) + " " + dayMonth(v.day) + " · " + v.tag, when(v, loc, false) + " · " + v.tag, when(v, loc, false) + v.mark], W - 2 * E - 3 * d - 24)), hero(name, hs)), swapBtn(d), prevBtn(d), nextBtn(d)));
    }
    if (size === "wide") {
      const boxed = m => m.background(K.box, RoundedCornerShape(16)).border(1, K.wire, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 4 });
      if (W < 320) {
        const headW = W - 2 * E - 120, hs = steadyHero(headW, 28), heroH = Math.round(hs * 1.2), lb = pick([when(v, loc, false) + " " + dayMonth(v.day) + " · " + v.tag, when(v, loc, false) + " · " + v.tag, when(v, loc, false) + v.mark], headW);
        return root(Column(M.fillMaxSize().padding({ horizontal: E, top: E, bottom: 16 }),
          Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), label(K, lb), hero(name, hs)), swapBtn(32), prevBtn(32), nextBtn(32)),
          Spacer(M.height(8)), rest ? restBox(M.weight(1).fillMaxWidth(), 15) : list(boxed(M.weight(1).fillMaxWidth()), H - E - 16 - 18 - heroH - 8 - 8, 13, false, W - 2 * E - 28)));
      }
      const headW = Math.max(136 + 2 * E, Math.min(Math.round(W * 0.42), 260)), hs = steadyHero(headW - 2 * E, 48), boxW = W - headW - 16, sz = boxW - 28 < 220 ? 13 : 15, showLane = !rest && H >= 230;
      const lb = pick([when(v, loc, true) + " " + dayMonth(v.day) + " · " + v.tag, when(v, loc, true) + " · " + v.tag, when(v, loc, false) + " · " + v.tag, v.tag], headW - 2 * E);
      return root(Row(M.fillMaxSize(),
        Column(M.fillMaxHeight().width(headW).padding(E), label(K, lb), Spacer(M.height(4)), hero(name, hs), H >= 200 ? [Spacer(M.height(4)), label(K, v.work[1])] : null,
          Spacer(M.weight(1)), showLane ? [laneRow(0), Spacer(M.height(12))] : null, Row({ horizontalArrangement: Arrangement.spacedBy(8) }, swapBtn(), prevBtn(), nextBtn())),
        rest ? restBox(M.weight(1).fillMaxHeight().padding({ end: 16, vertical: 16 }), 15)
          : list(boxed(M.weight(1).fillMaxHeight().padding({ end: 16, vertical: 16 })), H - 40, sz, false, boxW - 28)));
    }
    const large = size === "large", inner = W - 2 * E, plateW = 104, headTextW = inner - (large ? plateW + 8 : 0), compact = large && H < 480, hs = steadyHero(headTextW, H >= 480 ? 48 : 34), heroH = Math.round(hs * 1.2), showLane = !rest && (large || H >= 480), laneInHead = false;
    const lbText = large ? pick(compact ? [v.tag + " · " + v.work[1], v.tag] : [v.tag], headTextW) : pick([when(v, loc, false) + " " + dayMonth(v.day) + " · " + v.tag, when(v, loc, false) + " · " + v.tag, when(v, loc, false) + v.mark], headTextW), lb = label(K, lbText), lbH = 18;
    const subTwo = v.work[1].length * 0.56 * 15 > headTextW * 0.94, sub = say(v.work[1], 15, FontWeight.Normal, K.soft, M, { maxLines: subTwo ? 2 : 1 });
    const head = large
      ? Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), lb, Spacer(M.height(4)), hero(name, hs), Spacer(M.height(4)), laneInHead ? laneRow(headTextW >= 170) : compact ? null : sub),
        plate(K, v.shift === 0 ? "Today" : "Preview", sayDay(v.day, loc, { weekday: "short" }), dayMonth(v.day), M.width(plateW), 28, hs >= 48 && !compact ? 14 : 7))
      : Column(lb, Spacer(M.height(4)), hero(name, hs), Spacer(M.height(4)), sub);
    // the exercises come first: the week and the numbers show only where every exercise still fits without scrolling
    const headH = Math.max(lbH + 4 + heroH + 4 + (laneInHead ? 36 : compact ? 0 : subTwo ? 40 : 18), large ? 84 : 0), laneH = showLane && !laneInHead ? 60 : 0;
    const baseRoom = H - 2 * E - headH - 12 - 48 - laneH, need = rest ? 0 : v.list.length * pitchOf(1, W < 320 ? 13 : 15) * Math.min(ctx.fontScale, 1.2);
    // The week: each day opens on a tap, today keeps a ring while another day is shown
    const showStats = large && H >= 560, showStrip = large && H >= 480 && (rest || baseRoom - (showStats ? 64 : 0) - 60 >= need), week = weekOf(v.today, 1);
    const strip = showStrip ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(4) }, week.map(d => {
      const wd = partsOf(d).weekday, on = d === v.day, now = d === v.today, shape = RoundedCornerShape(12);
      let m = M.weight(1).height(48).background(on ? K.accent : K.box, shape);
      if (now && !on) m = m.border(2, K.accent, shape); else if (!on) m = m.border(1, K.wire, shape);
      m = m.semantics({ contentDescription: sayDay(d, loc, { weekday: "long" }) + ", " + workOf(ctx.state, v.plan, wd)[0] + (now ? ", today" : "") + (on ? ", shown" : "") });
      if (W >= 288) m = m.clickable(action("go", { day: d }));
      return Column(m, { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally },
        say(sayDay(d, loc, { weekday: W >= 320 ? "short" : "narrow" }), 13, FontWeight.Normal, on ? K.onAccent : K.soft), W >= 320 ? say(workOf(ctx.state, v.plan, wd)[2], 13, FontWeight.SemiBold, on ? K.onAccent : K.ink) : null);
    })) : null;
    // The day in numbers, on a phone-high widget
    const lit = v.list.filter(ex => v.done.includes(ex[0])).length;
    const stat = (value, word) => Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.Center }, say(value, 15, FontWeight.Bold, K.ink), say(word, 13, FontWeight.Normal, K.soft));
    const stats = showStats ? Row(M.fillMaxWidth().height(52).background(K.box, RoundedCornerShape(16)).border(1, K.wire, RoundedCornerShape(16)), { verticalAlignment: Alignment.CenterVertically },
      rest ? [stat(MON.filter(wd => listAt(ctx.state, v.plan, wd).length).length, "workouts a week"), nextUp() ? stat(nextUp(), "next") : null] : [lit ? stat(lit + " of " + v.list.length, "done") : stat(v.list.length, "exercises"), stat(setsOf(v.list), "sets"), stat("~" + minutesOf(v.list), "minutes")]) : null;
    const stripH = showStrip ? 60 : 0, statsH = showStats ? 64 : 0;
    const d = inner >= 136 ? 40 : 32, fd = inner >= 244 ? 40 : 32, back = v.shift === 0 ? M.alpha(0) : M;
    const foot = large
      ? Row(M.fillMaxWidth().padding({ top: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
        W >= 360 * Math.min(ctx.fontScale, 1.3) && planIds(ctx.state).length === 3 ? quiet(K, "Plan " + v.other, action("togglePlan")) : swapBtn(fd), neon("edit", "Edit workouts", action("editOpen"), false, M, fd), Spacer(M.weight(1)),
        W >= 330 * Math.min(ctx.fontScale, 1.3) ? quiet(K, "Today", action("today"), 15, back) : neon("calendar", "Back to today", action("today"), false, back, fd), prevBtn(fd), nextBtn(fd))
      : Row(M.fillMaxWidth().padding({ top: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.SpaceBetween }, swapBtn(d), prevBtn(d), nextBtn(d));
    const room = baseRoom - stripH - statsH, sz = W < 320 ? 13 : 15;
    // On a rest day: the six workouts of the week
    const weekList = () => {
      const days = week.filter(x => listAt(ctx.state, v.plan, partsOf(x).weekday).length), k = Math.min(6, fits(room, pitchOf(1, sz), ctx));
      return LazyColumn(M.weight(1), items(days, { key: x => "d" + x }, x => { const w = workOf(ctx.state, v.plan, partsOf(x).weekday);
        return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).clickable(action("go", { day: x })), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(10) },
          say(sayDay(x, loc, { weekday: "short" }), sz, FontWeight.SemiBold, K.accent, M.width(48)), pair(K, w[0], w[1], sz, M.weight(1)), Icon("caretRight", M.size(20), { tint: K.soft })); }));
    };
    return root(Column(M.fillMaxSize().padding(E), head, Spacer(M.height(12)), showLane && !laneInHead ? [Box(M.fillMaxWidth(), { contentAlignment: Alignment.Center }, laneRow(W)), Spacer(M.height(12))] : null, strip, showStrip ? Spacer(M.height(12)) : null, stats, showStats ? Spacer(M.height(12)) : null,
      rest ? (large && nextUp() ? weekList() : restBox(M.weight(1).fillMaxWidth(), 15)) : list(M.weight(1), room, sz, W >= 200, inner), foot));
  },
  lockScreen: {
    circular: ctx => { const v = view({ ...ctx, state: { ...ctx.state, shiftDay: null } }); return Box(M.fillMaxSize().padding(8).semantics({ contentDescription: "Today's workout, " + v.work[0] }), { contentAlignment: Alignment.Center },
      Column({ horizontalAlignment: Alignment.CenterHorizontally }, Icon("calendar", M.size(14)), Text(v.work[2], { fontSize: ctx.width < 64 ? 12 : 15, fontWeight: 700, lineHeight: 18, maxLines: 1, letterSpacing: 0 }))); },
    rectangular: ctx => { const v = view({ ...ctx, state: { ...ctx.state, shiftDay: null } }); return Row(M.fillMaxSize().padding({ start: 18, end: 10 }), { verticalAlignment: Alignment.CenterVertically },
      Column(M.weight(1).padding({ vertical: 8 }), Text("Today's workout", { fontSize: 12, maxLines: 1 }), Text(v.work[0], { fontSize: ctx.width < 150 ? 14 : 18, fontWeight: 700, maxLines: 1, overflow: TextOverflow.Ellipsis }))); },
  },
};

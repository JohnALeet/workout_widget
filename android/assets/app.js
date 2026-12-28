"use strict";
const { WORK, MUSCLE, PLAN } = window.DATA, ORDER = ["A", "B", "C"], KEEP = 200, DAYMS = 86400000;
// On the phone the native side keeps the data. In a browser (for testing) localStorage does.
const disk = window.Phone || { load: () => localStorage.getItem("s") || "", save: t => localStorage.setItem("s", t), share: () => {} };
const EMPTY = { plan: "A", swaps: {}, done: {}, weights: {}, added: {}, hidden: {}, profiles: {}, active: "" };
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], BUILTIN = "6-day plan", MOST = 30;
const isObj = o => o && typeof o === "object" && !Array.isArray(o);
const triple = e => Array.isArray(e) && e.length === 3 && e.every(t => typeof t === "string") && e[0].trim() !== "";
// a profile is a whole week: { name, days: { 0..6: { t: title, l: [[name, sets × reps, rest]] } } }
const cleanProfile = o => {
  if (!isObj(o) || !isObj(o.days)) return null;
  const out = { name: (typeof o.name === "string" && o.name.trim().slice(0, 30)) || "My plan", days: {} };
  for (let d = 0; d < 7; d++) {
    const from = isObj(o.days[d]) ? o.days[d] : {}, seen = new Set();
    out.days[d] = { t: typeof from.t === "string" ? from.t.trim().slice(0, 20) : "", l: (Array.isArray(from.l) ? from.l : []).filter(triple).map(e => [e[0].trim().slice(0, 40), e[1].slice(0, 16), e[2].slice(0, 12)]).filter(e => !seen.has(e[0].toLowerCase()) && seen.add(e[0].toLowerCase())).slice(0, MOST) };
  }
  return out;
};
// keeps only what has the right shape, so a damaged backup can't break the app
const clean = o => {
  const s = JSON.parse(JSON.stringify(EMPTY));
  if (!isObj(o)) return s;
  if (PLAN[o.plan]) s.plan = o.plan;
  if (isObj(o.swaps)) for (const k in o.swaps) if ([1, 2].includes(o.swaps[k])) s.swaps[k] = o.swaps[k];
  if (isObj(o.done)) for (const d in o.done) if (Array.isArray(o.done[d])) s.done[d] = o.done[d].filter(n => typeof n === "string");
  if (isObj(o.weights)) for (const n in o.weights) if (Array.isArray(o.weights[n])) { const l = o.weights[n].filter(e => Array.isArray(e) && Number.isFinite(e[0]) && Number.isFinite(e[1]) && e[1] >= 0).sort((a, b) => a[0] - b[0]); if (l.length) s.weights[n] = l; }
  if (isObj(o.added)) for (const d in o.added) if (WORK[d] && Array.isArray(o.added[d])) s.added[d] = o.added[d].filter(e => Array.isArray(e) && e.length === 3 && e.every(t => typeof t === "string"));
  if (isObj(o.hidden)) for (const k in o.hidden) if (o.hidden[k]) s.hidden[k] = 1;
  if (isObj(o.profiles)) for (const k of Object.keys(o.profiles).filter(k => /^p\d{1,6}$/.test(k)).slice(0, MOST)) { const q = cleanProfile(o.profiles[k]); if (q) s.profiles[k] = q; }
  if (typeof o.active === "string" && Object.prototype.hasOwnProperty.call(s.profiles, o.active)) s.active = o.active;
  return s;
};
const read = () => { try { return clean(JSON.parse(disk.load() || "{}")); } catch (e) { return clean({}); } };
let S = read(), shown = null, lift = null;
const save = () => disk.save(JSON.stringify(S));

const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAYMS; };
const wdOf = day => new Date(day * DAYMS).getUTCDay();
const week = () => { const t = today(), first = t - (wdOf(t) + 6) % 7; return [0, 1, 2, 3, 4, 5, 6].map(i => first + i); };
const say = (day, weekday) => new Date(day * DAYMS).toLocaleDateString("en-US", { weekday, timeZone: "UTC" });
const dm = day => { const d = new Date(day * DAYMS); return d.getUTCDate() + "/" + (d.getUTCMonth() + 1); };
const day = () => (shown !== null && week().includes(shown) ? shown : today());
const slotOf = (wd, i) => S.plan + wd + "-" + i;
// the loaded profile, or null for the built-in plan
const own = () => (S.active ? S.profiles[S.active] : null);
const planName = () => (own() ? own().name : "Plan " + S.plan);
// a day's title, the line under it and its short name
const workOf = wd => {
  const q = own();
  if (!q) return wd === 0 && listOf(0).length ? ["Sunday", "Your own workout", "Sun"] : WORK[wd];
  const d = q.days[wd], t = d.t || DAYS[wd], n = d.l.length;
  return n ? [t, n + (n === 1 ? " exercise" : " exercises"), d.t || "Lift"] : ["Rest day", "Nothing planned", "Rest"];
};
// the day's exercises: the plan's own with swaps, less the removed, then the added
const listOf = wd => {
  if (own()) return own().days[wd].l.map((e, i) => ({ n: e[0], s: e[1], r: e[2], m: "", pos: i }));
  const base = (PLAN[S.plan][wd] || []).map((_, i) => { const slot = slotOf(wd, i), e = PLAN[ORDER[(ORDER.indexOf(S.plan) + (S.swaps[slot] || 0)) % 3]][wd][i]; return { n: e[0], s: e[1], r: e[2], m: MUSCLE[wd][i], slot }; }).filter(e => !S.hidden[e.slot]);
  return base.concat((S.added[wd] || []).map((e, i) => ({ n: e[0], s: e[1], r: e[2], m: "", add: i })));
};
const setsOf = l => l.reduce((n, e) => n + (parseInt(e.s, 10) || 0), 0);
const restOf = t => { const n = (t.match(/\d+(\.\d+)?/g) || ["0"]).map(Number); return n.reduce((a, b) => a + b, 0) / n.length * (/min/.test(t) ? 60 : 1); };
const minutesOf = l => Math.round(l.reduce((s, e) => s + (parseInt(e.s, 10) || 0) * (40 + restOf(e.r)), 0) / 300) * 5;
const logOf = n => (Object.prototype.hasOwnProperty.call(S.weights, n) ? S.weights[n] : []);
const weightOf = n => { const l = logOf(n); return l.length ? l[l.length - 1][1] : null; };
const lb = w => (w === null ? "+ lb" : w === 0 ? "BW" : String(w));
const setWeight = (n, w, auto) => { const t = today(); S.weights[n] = logOf(n).filter(e => e[0] !== t).concat([auto ? [t, w, 1] : [t, w]]).slice(-KEEP); };
const tick = (d, n) => {
  const l = S.done[d] || [], on = !l.includes(n), t = today(), log = logOf(n), last = log[log.length - 1];
  S.done[d] = on ? l.concat([n]) : l.filter(x => x !== n);
  for (const k in S.done) if (+k < t - 31) delete S.done[k];
  // a tick today logs the last weight again, and taking it back takes that away
  if (d === t && last) { if (on && last[0] !== t) setWeight(n, last[1], true); else if (!on && last[0] === t && last[2]) { log.pop(); if (!log.length) delete S.weights[n]; } }
  save();
};
// "185", "72.5 lb", or "bw" for bodyweight
const parseWeight = t => { t = t.trim(); if (/^(bw|bodyweight)$/i.test(t)) return 0; if (!/^\d+([.,]\d+)?\s*(lbs?\.?|pounds?)?$/i.test(t)) return null; const n = Math.round(parseFloat(t.replace(",", ".")) * 10) / 10; return n <= 2000 ? n : null; };

// DRAWING. Text goes in as text, never as HTML
const h = (tag, props, ...kids) => {
  const svg = ["svg", "path", "line", "circle", "polyline"].includes(tag), el = svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  for (const k in props || {}) { const v = props[k]; if (v === null || v === undefined || v === false) continue; if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else if (k === "value") el.value = v; else el.setAttribute(k, v === true ? "" : v); }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
};
const ICONS = { left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", x: "M6 6l12 12M18 6L6 18", swap: "M4 8h13l-3-3M20 16H7l3 3" };
const ring = (icon, label, onclick, more) => h("button", { class: "ring" + (more && more.main ? " main" : ""), "aria-label": label, disabled: more && more.off, onclick }, ICONS[icon] ? h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: ICONS[icon] })) : icon);
const grid = (count, total) => {
  const els = [], line = (x1, y1, x2, y2, c, w, o) => els.push(h("line", { x1, y1, x2, y2, stroke: c, "stroke-width": w, "stroke-opacity": o || 1, "vector-effect": "non-scaling-stroke" }));
  for (let x = -60; x <= 160; x += 20) line(50 + (x - 50) * 0.18, 3, x, 40, "#7B5CB0", 1);
  for (let i = 0; i < total; i++) { const y = 3 + 37 * Math.pow((total - i) / total, 1.7), on = i < count; if (on) line(0, y, 100, y, "#FF3EA5", 5, 0.35); line(0, y, 100, y, on ? "#FF3EA5" : "#7B5CB0", on ? 2 : 1); }
  line(0, 3, 100, 3, "#36E4F4", 5, 0.35); line(0, 3, 100, 3, "#36E4F4", 2);
  return h("svg", { class: "grid", viewBox: "0 0 100 40", preserveAspectRatio: "none", role: "img", "aria-label": count + " of " + total + " exercises done" }, els);
};
let toastTimer;
const toast = t => { const el = document.getElementById("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 2200); };

const render = () => {
  const d = day(), t = today(), wd = wdOf(d), list = listOf(wd), done = S.done[d] || [], lit = list.filter(e => done.includes(e.n)).length, rest = !list.length;
  const go = to => { shown = to; render(); window.scrollTo(0, 0); }, w = week(), move = by => go(w[(w.indexOf(d) + by + 7) % 7]);
  const gone = own() ? [] : Object.keys(S.hidden).filter(k => k.startsWith(S.plan + wd + "-"));
  const title = workOf(wd), after = [1, 2, 3, 4, 5, 6, 7].map(i => (wd + i) % 7).find(x => listOf(x).length), perWeek = DAYS.filter((_, x) => listOf(x).length).length;
  document.getElementById("app").replaceChildren(h("main", {},
    h("div", { class: "head" }, h("div", {}, h("div", { class: "soft" }, planName()), h("h1", { style: title[0].length > 9 ? "font-size:" + Math.max(22, Math.round(400 / title[0].length)) + "px" : null }, title[0]), h("div", { class: "soft" }, title[1])),
      h("button", { class: "plate", "aria-label": d === t ? "Today, " + say(d, "long") + " " + dm(d) : "Back to today", onclick: () => go(t) }, d === t ? "Today" : "Preview", h("b", {}, say(d, "short")), dm(d))),
    grid(lit, Math.max(1, list.length)),
    h("div", { class: "week" }, w.map(x => h("button", { class: (x === d ? "on" : "") + (x === t ? " now" : ""), "aria-label": say(x, "long") + ", " + workOf(wdOf(x))[0], "aria-pressed": String(x === d), onclick: () => go(x) }, say(x, "short"), h("b", {}, workOf(wdOf(x))[2])))),
    rest ? h("div", { class: "stats" }, h("div", {}, h("b", {}, perWeek), perWeek === 1 ? "workout a week" : "workouts a week"), h("div", {}, h("b", {}, "Rest"), "and recover"), h("div", {}, h("b", {}, after === undefined ? "None" : workOf(after)[0]), "next"))
      : h("div", { class: "stats" }, h("div", {}, h("b", {}, lit ? lit + " of " + list.length : list.length), lit ? "done" : "exercises"), h("div", {}, h("b", {}, setsOf(list)), "sets"), h("div", {}, h("b", {}, "~" + minutesOf(list)), "minutes")),
    list.map((e, i) => { const on = done.includes(e.n), wt = weightOf(e.n); return h("div", { class: "row" + (on ? " done" : "") },
      h("button", { class: "tick", role: "checkbox", "aria-checked": String(on), onclick: () => { tick(d, e.n); render(); } }, h("span", { class: "dot", "aria-hidden": "true" }, on ? "✓" : i + 1), h("span", {}, h("span", { class: "name" }, e.n), h("span", { class: "meta" }, e.s + " · " + e.r, e.m ? " · " : null, e.m ? h("i", {}, e.m) : null))),
      h("button", { class: "pill" + (wt === null ? "" : " set"), "aria-label": (wt === null ? "Add weight, " : "Weight " + lb(wt) + ", ") + e.n, onclick: () => openLift(e.n) }, lb(wt))); }),
    h("div", { class: "two" }, h("button", { class: "add", onclick: () => openForm(wd, null, close) }, "+ Add exercise"), h("button", { class: "add", onclick: openHub }, "Edit workouts")),
    gone.length ? h("button", { class: "text", onclick: () => { gone.forEach(k => delete S.hidden[k]); save(); render(); } }, "Bring back " + gone.length + " removed") : null,
    h("button", { class: "text", onclick: () => openBackup(null) }, "Back up or restore"),
    h("div", { class: "foot" }, h("div", {}, own() ? h("button", { class: "chip", "aria-label": "Profile: " + own().name + ". Change", onclick: openHub }, own().name) : h("div", { class: "seg", role: "group", "aria-label": "Plan" }, ORDER.map(p => h("button", { class: p === S.plan ? "on" : "", "aria-label": "Plan " + p, "aria-pressed": String(p === S.plan), onclick: () => { S.plan = p; save(); render(); } }, p === S.plan ? "Plan " + p : p))),
      ring("left", "Previous day", () => move(-1)), ring("right", "Next day", () => move(1), { main: true })))));
};

const layer = () => document.getElementById("layer");
let up = null;
const close = () => { lift = null; up = null; layer().replaceChildren(); document.body.style.overflow = ""; render(); };
const sheet = (...kids) => { lift = null; up = null; document.body.style.overflow = "hidden"; layer().replaceChildren(h("div", { class: "sheet", role: "dialog", "aria-modal": "true" }, h("div", {}, kids))); };
const bar = (title, ...kids) => h("div", { class: "bar" }, ring("x", "Back to the workout", close), h("h2", {}, title), kids);

const chart = log => {
  const v = log.slice(-24).map(e => e[1]), lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1, pts = v.map((y, i) => [4 + i * 92 / (v.length - 1), 34 - (y - lo) / span * 28]);
  return h("svg", { viewBox: "0 0 100 40", preserveAspectRatio: "none", style: "width:100%;height:110px;display:block", role: "img", "aria-label": "Weight from " + v[0] + " to " + v[v.length - 1] + " pounds" },
    h("polyline", { points: pts.map(p => p.join()).join(" "), fill: "none", stroke: "#FF3EA5", "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }),
    h("line", { x1: pts[pts.length - 1][0], y1: pts[pts.length - 1][1], x2: pts[pts.length - 1][0], y2: pts[pts.length - 1][1], stroke: "#36E4F4", "stroke-width": 11, "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }));
};
const openLift = name => {
  const wd = wdOf(day()), list = listOf(wd), i = list.findIndex(e => e.n === name);
  if (i < 0) return close();
  const e = list[i], log = logOf(name), w = weightOf(name), past = log.slice().reverse(), err = h("div", { class: "err", role: "alert" });
  const input = h("input", { inputmode: "decimal", placeholder: "Weight in lb", "aria-label": "Weight in pounds", autocomplete: "off", maxlength: 12, onkeydown: ev => { if (ev.key === "Enter") put(); } });
  const put = () => { const n = parseWeight(input.value); if (n === null) { err.textContent = "Type a number up to 2000."; return; } setWeight(name, n); save(); openLift(name); toast("Saved for today"); };
  const by = x => { setWeight(name, Math.max(0, Math.round(((w || 0) + x) * 10) / 10)); save(); openLift(name); };
  sheet(bar(e.n, e.slot ? ring("swap", "Swap for another exercise", () => { S.swaps[e.slot] = ((S.swaps[e.slot] || 0) + 1) % 3; if (!S.swaps[e.slot]) delete S.swaps[e.slot]; save(); openLift(listOf(wd)[i].n); }) : null, list.length > 1 ? ring("right", "Next exercise", () => openLift(list[(i + 1) % list.length].n)) : null),
    h("div", { class: "big" + (w ? "" : " none") }, w === null ? "No weight yet" : w === 0 ? "Bodyweight" : [String(w), h("small", {}, "lb")]),
    h("div", { class: "soft" }, [e.m, e.s, "rest " + e.r].filter(Boolean).join(" · ")),
    h("div", { class: "pair" }, input, h("button", { class: "go", onclick: put }, "Save")), err,
    h("div", { class: "pair" }, h("button", { class: "line", disabled: !w, style: w ? null : "opacity:.35", onclick: () => by(-5) }, "−5 lb"), h("button", { class: "line", onclick: () => by(5) }, "+5 lb"), h("button", { class: "line", onclick: () => { setWeight(name, 0); save(); openLift(name); } }, "Body")),
    log.length > 1 ? chart(log) : null,
    h("div", {}, past.map((p, j) => { const from = past[j + 1], up = from ? Math.round((p[1] - from[1]) * 10) / 10 : 0; return h("div", { class: "log" }, h("span", {}, p[0] === today() ? "Today" : say(p[0], "short") + " " + dm(p[0])), up ? h("span", { class: up > 0 ? "up" : "soft" }, (up > 0 ? "+" : "−") + Math.abs(up)) : null, h("b", {}, p[1] ? p[1] + " lb" : "BW"),
      h("button", { class: "x", "aria-label": "Delete this entry", onclick: () => { S.weights[name] = log.filter(q => q !== p); if (!S.weights[name].length) delete S.weights[name]; save(); openLift(name); } }, "✕")); })),
    h("div", { class: "push" }, h("button", { class: "text", style: "margin:0 auto", onclick: () => { if (own()) own().days[wd].l.splice(i, 1); else if (e.slot) S.hidden[e.slot] = 1; else { S.added[wd].splice(e.add, 1); if (!S.added[wd].length) delete S.added[wd]; } save(); close(); toast("Removed. Its weights are kept."); } }, "Remove from " + say(day(), "long"))));
  lift = name;
};
// adds an exercise to a weekday, or changes one of a profile's own
const openForm = (wd, pos, done) => {
  const old = pos === null ? null : own().days[wd].l[pos], bits = old ? old[1].split(" × ") : [];
  const err = h("div", { class: "err", role: "alert" }), name = h("input", { maxlength: 40, placeholder: "Cable crunch", autocomplete: "off", value: old ? old[0] : "" }), sets = h("input", { inputmode: "numeric", maxlength: 2, value: old ? String(parseInt(bits[0], 10) || 3) : "3" }), reps = h("input", { maxlength: 9, value: old ? bits[1] || "" : "10–12" }), rest = h("input", { maxlength: 9, value: old ? old[2] : "90 s" });
  const move = h("input", { type: "checkbox" }), log = old ? logOf(old[0]) : [];
  const put = () => {
    const n = name.value.trim().replace(/\s+/g, " "), k = parseInt(sets.value, 10), x = reps.value.trim(), z = rest.value.trim(), all = listOf(wd);
    if (!n) { err.textContent = "Give it a name."; return; }
    if (!(k >= 1 && k <= 20)) { err.textContent = "Sets: a number from 1 to 20."; return; }
    if (!x || !z) { err.textContent = "Fill in reps and rest."; return; }
    if (all.some((e, i) => i !== pos && e.n.toLowerCase() === n.toLowerCase())) { err.textContent = "That's already on this day."; return; }
    if (!old && all.length >= MOST) { err.textContent = "A day holds up to " + MOST + " exercises."; return; }
    const e = [n, k + " × " + x.replace(/-/g, "–"), /^\d+$/.test(z) ? z + " s" : z];
    if (old) {
      own().days[wd].l[pos] = e;
      if (n !== old[0]) {
        for (const d in S.done) if (wdOf(+d) === wd) S.done[d] = S.done[d].map(q => (q === old[0] ? n : q));
        if (move.checked && log.length) { S.weights[n] = log; delete S.weights[old[0]]; }
      }
    } else if (own()) own().days[wd].l.push(e); else (S.added[wd] = S.added[wd] || []).push(e);
    save(); done(); toast(old ? "Saved" : "Added to every " + DAYS[wd]);
  };
  const keep = h("label", { class: "check", style: "display:none" }, move, "Move its weight log to the new name");
  name.addEventListener("input", () => { const n = name.value.trim(); keep.style.display = log.length && n && n !== old[0] && !logOf(n).length ? "" : "none"; if (keep.style.display) move.checked = false; });
  sheet(bar(old ? "Edit exercise" : "Add to " + DAYS[wd]), h("label", {}, "Exercise", name), h("div", { class: "three" }, h("label", {}, "Sets", sets), h("label", {}, "Reps", reps), h("label", {}, "Rest", rest)), keep, err, h("button", { class: "go wide", onclick: put }, old ? "Save" : "Add exercise"),
    own() ? null : h("div", { class: "soft" }, "It shows on this day in all three plans."));
  up = done;
  if (!old) name.focus();
};
// asks for a name, for a profile
const openName = (title, value, button, put, back) => {
  const err = h("div", { class: "err", role: "alert" }), name = h("input", { maxlength: 30, value, autocomplete: "off" });
  const go = () => { const n = name.value.trim().replace(/\s+/g, " "); if (!n) { err.textContent = "Give it a name."; return; } put(n); };
  sheet(bar(title), h("label", {}, "Profile name", name), err, h("button", { class: "go wide", onclick: go }, button));
  up = back; name.focus(); name.select();
};
const freeId = () => { let i = 1; while (S.profiles["p" + i]) i++; return "p" + i; };
const freeName = n => { const used = Object.values(S.profiles).map(q => q.name); let out = n.slice(0, 30), i = 2; while (used.includes(out)) out = n.slice(0, 26) + " " + i++; return out; };
const full = () => { if (Object.keys(S.profiles).length < MOST) return false; toast("Up to " + MOST + " profiles. Delete one first."); return true; };
// what is on show now, swaps and own exercises too, as a profile
const snapshot = name => { const days = {}; for (let d = 0; d < 7; d++) { const l = listOf(d); days[d] = { t: own() ? own().days[d].t : l.length && d ? WORK[d][0] : "", l: l.map(e => [e.n, e.s, e.r]) }; } return cleanProfile({ name, days }); };
const keepProfile = q => { const id = freeId(); S.profiles[id] = q; S.active = id; save(); return id; };
const saveAs = then => { if (!full()) openName("Save as a profile", freeName(own() ? own().name : "My plan"), "Save profile", n => { keepProfile(snapshot(freeName(n))); then(); toast("Saved and loaded"); }, then); };

// EDIT WORKOUTS: the profiles, then the days of the one that is loaded
const openHub = () => {
  const q = own(), use = id => { S.active = id; save(); openHub(); toast((id ? S.profiles[id].name : BUILTIN) + " loaded"); };
  const pick = (id, name, note) => h("button", { class: "opt" + (S.active === id ? " on" : ""), role: "radio", "aria-checked": String(S.active === id), onclick: () => use(id) }, h("span", { class: "dot", "aria-hidden": "true" }, S.active === id ? "✓" : ""), h("span", {}, h("span", { class: "name" }, name), h("span", { class: "meta" }, note)));
  const count = days => { const n = Object.values(days).filter(d => d.l.length).length; return n + (n === 1 ? " workout" : " workouts") + " a week"; };
  let armed = false;
  sheet(bar("Edit workouts"),
    h("h3", {}, "Profiles"),
    h("div", { role: "radiogroup", "aria-label": "Profiles" }, pick("", BUILTIN, "Built in, with plans A, B and C"), Object.keys(S.profiles).map(id => pick(id, S.profiles[id].name, count(S.profiles[id].days)))),
    q ? h("div", { class: "acts" }, h("button", { class: "line", onclick: () => openName("Rename profile", q.name, "Save", n => { own().name = n; save(); openHub(); }, openHub) }, "Rename"),
      h("button", { class: "line", onclick: () => disk.share(JSON.stringify({ app: "todays-workout", profile: own() })) }, "Share"),
      h("button", { class: "line", onclick: ev => { if (!armed) { armed = true; ev.target.textContent = "Tap to delete"; return; } delete S.profiles[S.active]; S.active = ""; save(); openHub(); toast("Deleted. Weights are kept."); } }, "Delete")) : null,
    h("div", { class: "acts" }, h("button", { class: "line", onclick: () => saveAs(openHub) }, "Save as new"),
      h("button", { class: "line", onclick: () => { if (!full()) openName("New profile", freeName("My plan"), "Create", n => { keepProfile(cleanProfile({ name: freeName(n), days: {} })); openHub(); }, openHub); } }, "New blank"),
      h("button", { class: "line", onclick: () => openBackup(openHub) }, "Import")),
    h("h3", {}, "Days in " + (q ? q.name : BUILTIN)),
    h("div", {}, [1, 2, 3, 4, 5, 6, 0].map(d => { const n = listOf(d).length; return h("button", { class: "opt", onclick: () => openDay(d) }, h("span", { class: "wd" }, DAYS[d].slice(0, 3)), h("span", {}, h("span", { class: "name" }, workOf(d)[0]), h("span", { class: "meta" }, n ? n + (n === 1 ? " exercise" : " exercises") : "No exercises")), h("span", { class: "go2", "aria-hidden": "true" }, "›")); })));
  up = close;
};
const openDay = wd => {
  const q = own(), again = () => openDay(wd), list = listOf(wd), change = f => { f(own().days[wd].l); save(); again(); };
  const drop = e => { if (own()) own().days[wd].l.splice(e.pos, 1); else if (e.slot) S.hidden[e.slot] = 1; else { S.added[wd].splice(e.add, 1); if (!S.added[wd].length) delete S.added[wd]; } save(); again(); toast(e.n + " removed"); };
  const gone = q ? [] : Object.keys(S.hidden).filter(k => k.startsWith(S.plan + wd + "-"));
  const title = q ? h("input", { maxlength: 20, value: q.days[wd].t, placeholder: DAYS[wd], autocomplete: "off", oninput: ev => { own().days[wd].t = ev.target.value.trim(); save(); } }) : null;
  sheet(bar(DAYS[wd]),
    q ? h("label", {}, "Workout name", title) : h("div", { class: "soft" }, "Plan " + S.plan + " is built in. You can add and remove exercises here. To rename, reorder or change them, save it as a profile first."),
    list.length ? h("div", {}, list.map((e, i) => h("div", { class: "row" }, h(q ? "button" : "div", { class: "tick", "aria-label": q ? "Edit " + e.n : null, onclick: q ? () => openForm(wd, i, again) : null }, h("span", {}, h("span", { class: "name" }, e.n), h("span", { class: "meta" }, e.s + " · " + e.r))),
      q ? [h("button", { class: "x", "aria-label": "Move up " + e.n, disabled: i === 0, onclick: () => change(l => l.splice(i - 1, 0, l.splice(i, 1)[0])) }, "↑"), h("button", { class: "x", "aria-label": "Move down " + e.n, disabled: i === list.length - 1, onclick: () => change(l => l.splice(i + 1, 0, l.splice(i, 1)[0])) }, "↓")] : null,
      h("button", { class: "x", "aria-label": "Remove " + e.n, onclick: () => drop(e) }, "✕")))) : h("div", { class: "soft" }, "No exercises, so this is a rest day."),
    h("button", { class: "add", style: "margin:0", onclick: () => openForm(wd, null, again) }, "+ Add exercise"),
    gone.length ? h("button", { class: "text", style: "margin:0 auto", onclick: () => { gone.forEach(k => delete S.hidden[k]); save(); again(); } }, "Bring back " + gone.length + " removed") : null,
    q ? null : h("button", { class: "line", style: "flex:none", onclick: () => saveAs(again) }, "Save as a profile to edit everything"),
    h("div", { class: "push" }, h("button", { class: "line", onclick: openHub }, "All days"), h("button", { class: "go", style: "flex:1", onclick: () => { const t = week().find(x => wdOf(x) === wd); shown = t; close(); } }, "Done")));
  up = openHub;
};
const openBackup = back => {
  const box = h("textarea", { placeholder: "Paste a backup or a shared profile here", "aria-label": "Backup text" }), err = h("div", { class: "err", role: "alert" });
  let armed = false;
  const put = ev => { let o; try { o = JSON.parse(box.value); } catch (e) {} if (isObj(o) && o.app === "todays-workout" && cleanProfile(o.profile)) { if (full()) return; const q = cleanProfile(o.profile); q.name = freeName(q.name); keepProfile(q); openHub(); toast(q.name + " added and loaded"); return; } if (!isObj(o) || o.app !== "todays-workout" || !isObj(o.data)) { err.textContent = "That isn't a backup or a profile from this app."; return; } if (!armed) { armed = true; ev.target.textContent = "Tap again to replace everything"; return; } S = clean(o.data); save(); close(); toast("Restored"); };
  sheet(bar(back ? "Import" : "Back up or restore"), back ? null : [h("div", { class: "soft" }, "Your weights, profiles and changes are saved on this phone. Send yourself a copy now and then, in case you lose it."),
    h("button", { class: "go wide", onclick: () => disk.share(JSON.stringify({ app: "todays-workout", data: S })) }, "Send a backup")], h("div", { class: "soft" }, back ? "Paste the whole text of a profile that someone shared with you." : "To restore, paste the whole backup text here."), box, err, h("button", { class: "line", style: "flex:none", onclick: put }, back ? "Import" : "Restore"));
  up = back || close;
};
// called by the phone
window.back = () => { if (layer().firstChild) { (up || close)(); return true; } if (day() !== today()) { shown = null; render(); return true; } return false; };
window.resume = () => { S = read(); if (!layer().firstChild) render(); else if (lift) { render(); openLift(lift); } };
window.openFrom = (d, name, edit) => { S = read(); shown = d; close(); if (edit) openDay(wdOf(d)); else if (name) openLift(name); };
render();

"use strict";
const { WORK, MUSCLE, PLAN } = window.DATA, ORDER = ["A", "B", "C"], KEEP = 200, DAYMS = 86400000;
// On the phone the native side keeps the data. In a browser (for testing) localStorage does.
const disk = window.Phone || { load: () => localStorage.getItem("s") || "", save: t => localStorage.setItem("s", t), share: () => {} };
const EMPTY = { plan: "A", swaps: {}, done: {}, weights: {}, added: {}, hidden: {} };
const isObj = o => o && typeof o === "object" && !Array.isArray(o);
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
// the day's exercises: the plan's own with swaps, less the removed, then the added
const listOf = wd => {
  const own = (PLAN[S.plan][wd] || []).map((_, i) => { const slot = slotOf(wd, i), e = PLAN[ORDER[(ORDER.indexOf(S.plan) + (S.swaps[slot] || 0)) % 3]][wd][i]; return { n: e[0], s: e[1], r: e[2], m: MUSCLE[wd][i], slot }; }).filter(e => !S.hidden[e.slot]);
  return own.concat((S.added[wd] || []).map((e, i) => ({ n: e[0], s: e[1], r: e[2], m: "", add: i })));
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
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c);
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
  const gone = Object.keys(S.hidden).filter(k => k.startsWith(S.plan + wd + "-"));
  const title = wd === 0 && !rest ? ["Sunday", "Your own workout"] : WORK[wd];
  document.getElementById("app").replaceChildren(h("main", {},
    h("div", { class: "head" }, h("div", {}, h("div", { class: "soft" }, "Plan " + S.plan), h("h1", {}, title[0]), h("div", { class: "soft" }, title[1])),
      h("button", { class: "plate", "aria-label": d === t ? "Today, " + say(d, "long") + " " + dm(d) : "Back to today", onclick: () => go(t) }, d === t ? "Today" : "Preview", h("b", {}, say(d, "short")), dm(d))),
    grid(lit, Math.max(1, list.length)),
    h("div", { class: "week" }, w.map(x => h("button", { class: (x === d ? "on" : "") + (x === t ? " now" : ""), "aria-label": say(x, "long") + ", " + WORK[wdOf(x)][0], "aria-pressed": String(x === d), onclick: () => go(x) }, say(x, "short"), h("b", {}, WORK[wdOf(x)][2])))),
    rest ? h("div", { class: "stats" }, h("div", {}, h("b", {}, "6"), "workouts a week"), h("div", {}, h("b", {}, "Rest"), "and recover"), h("div", {}, h("b", {}, WORK[(wd + 1) % 7][0]), "next"))
      : h("div", { class: "stats" }, h("div", {}, h("b", {}, lit ? lit + " of " + list.length : list.length), lit ? "done" : "exercises"), h("div", {}, h("b", {}, setsOf(list)), "sets"), h("div", {}, h("b", {}, "~" + minutesOf(list)), "minutes")),
    list.map((e, i) => { const on = done.includes(e.n), wt = weightOf(e.n); return h("div", { class: "row" + (on ? " done" : "") },
      h("button", { class: "tick", role: "checkbox", "aria-checked": String(on), onclick: () => { tick(d, e.n); render(); } }, h("span", { class: "dot", "aria-hidden": "true" }, on ? "✓" : i + 1), h("span", {}, h("span", { class: "name" }, e.n), h("span", { class: "meta" }, e.s + " · " + e.r, e.m ? " · " : null, e.m ? h("i", {}, e.m) : null))),
      h("button", { class: "pill" + (wt === null ? "" : " set"), "aria-label": (wt === null ? "Add weight, " : "Weight " + lb(wt) + ", ") + e.n, onclick: () => openLift(e.n) }, lb(wt))); }),
    h("button", { class: "add", onclick: openAdd }, "+ Add exercise"),
    gone.length ? h("button", { class: "text", onclick: () => { gone.forEach(k => delete S.hidden[k]); save(); render(); } }, "Bring back " + gone.length + " removed") : null,
    h("button", { class: "text", onclick: openBackup }, "Back up or restore"),
    h("div", { class: "foot" }, h("div", {}, h("div", { class: "seg", role: "group", "aria-label": "Plan" }, ORDER.map(p => h("button", { class: p === S.plan ? "on" : "", "aria-label": "Plan " + p, "aria-pressed": String(p === S.plan), onclick: () => { S.plan = p; save(); render(); } }, p === S.plan ? "Plan " + p : p))),
      ring("left", "Previous day", () => move(-1)), ring("right", "Next day", () => move(1), { main: true })))));
};

const layer = () => document.getElementById("layer");
const close = () => { lift = null; layer().replaceChildren(); document.body.style.overflow = ""; render(); };
const sheet = (...kids) => { document.body.style.overflow = "hidden"; layer().replaceChildren(h("div", { class: "sheet", role: "dialog", "aria-modal": "true" }, h("div", {}, kids))); };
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
  lift = name;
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
    h("div", { class: "push" }, h("button", { class: "text", style: "margin:0 auto", onclick: () => { if (e.slot) S.hidden[e.slot] = 1; else { S.added[wd].splice(e.add, 1); if (!S.added[wd].length) delete S.added[wd]; } save(); close(); toast("Removed. Its weights are kept."); } }, "Remove from " + say(day(), "long"))));
};
const openAdd = () => {
  const wd = wdOf(day()), err = h("div", { class: "err", role: "alert" }), name = h("input", { maxlength: 40, placeholder: "Cable crunch", autocomplete: "off" }), sets = h("input", { inputmode: "numeric", maxlength: 2, value: "3" }), reps = h("input", { maxlength: 9, value: "10–12" }), rest = h("input", { maxlength: 9, value: "90 s" });
  const put = () => {
    const n = name.value.trim().replace(/\s+/g, " "), k = parseInt(sets.value, 10), r = reps.value.trim(), z = rest.value.trim();
    if (!n) { err.textContent = "Give it a name."; return; }
    if (!(k >= 1 && k <= 20)) { err.textContent = "Sets: a number from 1 to 20."; return; }
    if (!r || !z) { err.textContent = "Fill in reps and rest."; return; }
    if (listOf(wd).some(e => e.n.toLowerCase() === n.toLowerCase())) { err.textContent = "That's already on this day."; return; }
    (S.added[wd] = S.added[wd] || []).push([n, k + " × " + r.replace(/-/g, "–"), /^\d+$/.test(z) ? z + " s" : z]); save(); close(); toast("Added to every " + say(day(), "long"));
  };
  sheet(bar("Add to " + say(day(), "long")), h("label", {}, "Exercise", name), h("div", { class: "three" }, h("label", {}, "Sets", sets), h("label", {}, "Reps", reps), h("label", {}, "Rest", rest)), err, h("button", { class: "go wide", onclick: put }, "Add exercise"), h("div", { class: "soft" }, "It shows on this day in all three plans."));
  name.focus();
};
const openBackup = () => {
  const box = h("textarea", { placeholder: "Paste a backup here", "aria-label": "Backup text" }), err = h("div", { class: "err", role: "alert" });
  let armed = false;
  const put = ev => { let o; try { o = JSON.parse(box.value); } catch (e) {} if (!isObj(o) || o.app !== "todays-workout" || !isObj(o.data)) { err.textContent = "That isn't a backup from this app."; return; } if (!armed) { armed = true; ev.target.textContent = "Tap again to replace everything"; return; } S = clean(o.data); save(); close(); toast("Restored"); };
  sheet(bar("Back up or restore"), h("div", { class: "soft" }, "Your weights and changes are saved on this phone. Send yourself a copy now and then, in case you lose it."),
    h("button", { class: "go wide", onclick: () => disk.share(JSON.stringify({ app: "todays-workout", data: S })) }, "Send a backup"), h("div", { class: "soft", style: "margin-top:16px" }, "To restore, paste the whole backup text here."), box, err, h("button", { class: "line", style: "flex:none", onclick: put }, "Restore"));
};
// called by the phone
window.back = () => { if (layer().firstChild) { close(); return true; } if (day() !== today()) { shown = null; render(); return true; } return false; };
window.resume = () => { S = read(); if (!layer().firstChild) render(); else if (lift) { render(); openLift(lift); } };
window.openFrom = (d, name) => { S = read(); shown = d; close(); if (name) openLift(name); };
render();

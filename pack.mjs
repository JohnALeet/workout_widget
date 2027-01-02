// Packs widget.src.js into widget.js, which has to stay under 64 KB. Run: npm install, then npm run pack
import fs from "fs"; import { minify } from "terser"; import assert from "assert";
let s = fs.readFileSync(new URL("widget.src.js", import.meta.url), "utf8");
const i = s.indexOf("const PLAN = {"), j = s.indexOf("const ORDER"), PLAN = new Function(s.slice(i, j) + "return PLAN")();
const line = (p) => Object.keys(p).map(d => p[d].map(e => e.join("|").replace(/ × /, "x").replace(/–/g, "-")).join(";")).join("\n    ");
const packed = "// Each plan: Monday to Saturday, one line a day, an exercise as name|sets x reps|rest\nconst PLAN = Object.fromEntries(Object.entries({\n" + Object.keys(PLAN).map(k => "  " + k + ": `" + line(PLAN[k]) + "`,").join("\n") + "\n}).map(([p, text]) => [p, Object.fromEntries(text.split(\"\\n\").map((day, n) => [n + 1, day.trim().split(\";\").map(ex => { const [name, sets, rest] = ex.split(\"|\"); return [name, sets.replace(\"x\", \" × \").replaceAll(\"-\", \"–\"), rest.replaceAll(\"-\", \"–\")]; })]))]));\n";
assert.deepStrictEqual(JSON.parse(JSON.stringify(new Function(packed + "return PLAN")())), PLAN);
s = s.slice(0, i) + packed + s.slice(j);
s = s.replace(/^const laneOld = .*\n/m, "");
const note = "/* Packed to fit 64 KB: top-level names are kept, local names are short. PLAN: one line a day, name|sets x reps|rest. FORMS: a start (A) and a finish (B) pose for each movement, from joints, in a 100 x 100 frame with the floor at 92. FORM_FOR: the first pattern that fits an exercise's name picks its form. formArt draws it behind an open lift. */\n";
const out = await minify(s, { compress: { passes: 2 }, mangle: true, format: { ascii_only: false, max_line_len: 300 } });
fs.writeFileSync(new URL("widget.js", import.meta.url), note + out.code + "\n");
console.log(Buffer.byteLength(note + out.code));

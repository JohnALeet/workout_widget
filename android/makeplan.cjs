// takes the plans out of the Claude widget's source, so nothing is typed twice
const fs = require("fs"), s = fs.readFileSync(require("path").join(__dirname, "../widget.src.js"), "utf8");
const cut = name => { const i = s.indexOf("const " + name + " = {"), j = s.indexOf("\n};", i), k = s.indexOf("};\n", i); const end = name === "WORK" ? k + 1 : j + 2; return eval("(" + s.slice(s.indexOf("{", i), end) + ")"); };
const plan = { WORK: cut("WORK"), MUSCLE: cut("MUSCLE"), PLAN: cut("PLAN") };
fs.writeFileSync("assets/plan.json", JSON.stringify(plan));
fs.writeFileSync("assets/plan.js", "window.DATA=" + JSON.stringify(plan) + ";\n");
for (const p in plan.PLAN) console.log(p, Object.entries(plan.PLAN[p]).map(([d, l]) => d + ":" + l.length + "/" + plan.MUSCLE[d].length).join(" "));

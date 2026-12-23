// Dumps everything the crew says and does as JSON, for the writing sheet (tools/sheet.py turns it into a workbook).
import fs from "fs"; global.window = {}; const V = f => (0, eval)(fs.readFileSync(f, "utf8"));
["crew-lines.js", "leads-lines.js", "bond-lines.js", "social-data.js"].forEach(V); const K = window.VAMPCREW;
const src = fs.readFileSync("vampy.js", "utf8"), g = n => { const i = src.indexOf(n + " = ["); let d = 0, j = src.indexOf("[", i); for (let k = j; ; k++) { if (src[k] === "[") d++; if (src[k] === "]" && !--d) return src.slice(j, k + 1); } };
const rota = fs.readFileSync("crew.js", "utf8").match(/var ROTA = (\{[\s\S]*?\});/)[1]; K.TREES = K.TREES.filter(t => !K.TREES2.includes(t)); K.SIDE = K.SIDE.filter(q => !K.SIDE2.includes(q) && !K.MAIN.includes(q)); const out = { K, ROTA: eval("(" + rota + ")"), Q: window.VAMPSHOP.QUESTS };
try { out.TOUR = eval(g("TOUR")).map(t => ({ say: t.say, day: t.day })); } catch (e) { out.TOUR = []; console.error("tour", e.message); }
process.stdout.write(JSON.stringify(out));

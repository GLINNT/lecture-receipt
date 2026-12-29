"use strict";
const $ = id => document.getElementById(id), KEY = "lecture-receipt-skipped", MOST = 8;
function course(name = "", skipped = "") {
  const n = $("courses").children.length + 1, d = document.createElement("div");
  const box = (text, o) => { const l = document.createElement("label"), i = document.createElement("input"); Object.assign(i, o); l.append(text, i); d.append(l); return i; };
  d.className = "two";
  const first = box(`Course ${n}`, { maxLength: 16, placeholder: n === 1 ? "MATH 1013" : "", autocomplete: "off", value: name });
  box("Skipped", { type: "number", inputMode: "numeric", min: 0, max: 200, placeholder: "0", value: skipped }).setAttribute("aria-label", `Classes skipped in course ${n}`);
  $("courses").append(d); $("add").hidden = n >= MOST;
  return first;
}
const read = () => [...$("courses").children].map(d => { const [n, s] = d.querySelectorAll("input"); return { name: n.value.trim(), skipped: s.value }; });
$("add").onclick = () => course().focus();
$("setup").onsubmit = e => {
  e.preventDefault();
  const list = read().map((c, i) => ({ name: c.name || (c.skipped ? `COURSE ${i + 1}` : ""), skipped: Math.round(+c.skipped || 0) })).filter(c => c.name);
  if (!list.length) { $("say").textContent = "Fill in at least one course."; return; }
  $("say").textContent = "";
  const fee = +$("fee").value, classes = Math.round(+$("classes").value), b = skipBill(fee, classes, list), end = skipVerdict(b.part);
  try { localStorage.setItem(KEY, JSON.stringify({ fee, classes, list: read() })); } catch { /* private mode */ }
  const rows = b.rows.map(r => ({ line: r.line, cents: r.cents, note: `SKIPPED ${r.skipped} OF ${classes}` }));
  printReceipt({ title: "SKIPPED", when: new Date().toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" }), rows, total: b.total, verdict: end, seed: b.total });
  $("paper").alt = `Receipt for skipped classes: ${b.rows.map((r, i) => `${list[i].name}, ${r.skipped} of ${classes}, ${money(r.cents / 100)}`).join("; ")}. Total ${money(b.total / 100)}. ${end.toLowerCase()}`;
  $("setup").hidden = true; $("done").hidden = false; scrollTo(0, 0);
};
$("again").onclick = () => { $("done").hidden = true; $("setup").hidden = false; scrollTo(0, 0); };

let old; try { old = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
if (old?.list?.length) { $("fee").value = old.fee; $("classes").value = old.classes; for (const c of old.list) course(c.name, c.skipped); }
else for (let i = 0; i < 3; i++) course();

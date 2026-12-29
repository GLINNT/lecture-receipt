"use strict";
const $ = id => document.getElementById(id), KEY = "lecture-receipt";
let run = null, ticking;
const show = id => { for (const s of ["setup", "live", "after", "done"]) $(s).hidden = s !== id; scrollTo(0, 0); };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(run)); } catch { /* private mode */ } };

// Times are saved as clock times, so a locked phone or a reload doesn't lose any.
function minutes(now = Date.now()) {
  return clock(run.c, run.mins, run.state, (now - run.since) / 60000).mins;
}
function tick() {
  const m = minutes(), rate = perMinute(run.c);
  $("spent").textContent = money(rate * Object.values(m).reduce((a, b) => a + b, 0));
  if (clock(run.c, run.mins, run.state, (Date.now() - run.since) / 60000).over) $("line").textContent = "Class time is up, so the clock stopped. Print your receipt.";
  for (const b of $("states").children) {
    b.setAttribute("aria-pressed", b.dataset.s === run.state);
    b.lastChild.textContent = money(rate * (m[b.dataset.s] || 0));
  }
}
function live() {
  $("line").textContent = `${run.c.name} costs you ${money(perMinute(run.c))} a minute. What's happening right now?`;
  $("states").replaceChildren(...STATES.map(s => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.s = s.id;
    b.append(s.button, document.createElement("span"));
    b.onclick = () => { run.mins = minutes(); run.state = s.id; run.since = Date.now(); keep(); tick(); };
    return b;
  }));
  show("live"); tick(); clearInterval(ticking); ticking = setInterval(tick, 250);
}
function after() {
  const say = () => {
    const sum = [...$("mins").querySelectorAll("input")].reduce((a, i) => a + (+i.value || 0), 0), d = run.c.len - sum;
    $("left").textContent = d > 0 ? `${d} of ${run.c.len} minutes left to explain.` : d ? `That's ${-d} minutes longer than the class.` : `All ${run.c.len} minutes explained.`;
  };
  $("mins").replaceChildren(...STATES.map(s => {
    const l = document.createElement("label"), i = document.createElement("input");
    Object.assign(i, { type: "number", inputMode: "numeric", min: 0, max: 600, placeholder: "0", oninput: say });
    i.dataset.s = s.id; l.append(`${s.button} (minutes)`, i);
    return l;
  }));
  show("after"); say();
}

function paint() {
  const b = bill(run.c, run.mins), end = verdict(b);
  const rows = b.rows.map(r => ({ line: r.line, cents: r.cents, note: `${r.mins < 1 ? "<1" : Math.round(r.mins)} MIN` }));
  printReceipt({ title: run.c.name, when: new Date(run.at).toLocaleString("en-CA", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }), rows, total: b.total, verdict: end, seed: run.at });
  $("paper").alt = `Receipt for ${run.c.name}: ${b.rows.map(r => `${r.line.toLowerCase()} ${money(r.cents / 100)}`).join(", ")}. Total ${money(b.total / 100)}. ${end.toLowerCase()}.`;
  clearInterval(ticking); show("done");
}

$("setup").onsubmit = e => {
  e.preventDefault();
  const v = id => +$(id).value, now = Date.now();
  run = { c: { name: $("name").value.trim() || "CLASS", fee: v("fee"), len: v("len"), per: v("per"), weeks: v("weeks") }, mins: {}, at: now, state: null, since: now };
  if (e.submitter?.value === "after") return after();
  run.state = "learn"; keep(); live();
};
$("end").onclick = () => { run.mins = minutes(); run.state = null; run.done = true; keep(); paint(); };
$("after").onsubmit = e => {
  e.preventDefault();
  for (const i of $("mins").querySelectorAll("input")) run.mins[i.dataset.s] = +i.value || 0;
  if (!Object.values(run.mins).some(Boolean)) { $("left").textContent = "Fill in at least one."; return; }
  run.done = true; keep(); paint();
};
$("back").onclick = () => { run = null; show("setup"); };
$("again").onclick = () => { const c = run.c; run = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } $("name").value = c.name; $("fee").value = c.fee; show("setup"); };

try { run = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
if (run?.done) paint(); else if (run?.state) live(); else run = null;

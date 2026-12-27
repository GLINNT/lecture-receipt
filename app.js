"use strict";
const $ = id => document.getElementById(id), KEY = "lecture-receipt";
let run = null, ticking, picture;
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
  const b = bill(run.c, run.mins), W = 1080, L = 90, R = W - 90, c = document.createElement("canvas"), g = c.getContext("2d");
  const H = 1130 + b.rows.length * 118, mono = (px, w = 400) => { g.font = `${w} ${px}px "Courier New", Courier, "Liberation Mono", monospace`; };
  c.width = W; c.height = H; g.fillStyle = "#fffef9";
  g.beginPath(); g.moveTo(0, 24);
  for (let x = 0; x < W; x += 40) { g.lineTo(x + 20, 0); g.lineTo(x + 40, 24); }
  g.lineTo(W, H - 24);
  for (let x = W; x > 0; x -= 40) { g.lineTo(x - 20, H); g.lineTo(x - 40, H - 24); }
  g.fill(); g.fillStyle = "#16130a";
  const mid = (t, y) => { g.textAlign = "center"; g.fillText(t, W / 2, y, R - L); };
  const row = (a, z, y) => { g.textAlign = "right"; g.fillText(z, R, y); const w = g.measureText(z).width; g.textAlign = "left"; g.fillText(a, L, y, R - L - w - 30); };
  const rule = y => { mono(40); g.textAlign = "center"; g.fillText("-".repeat(37), W / 2, y); };
  mono(92, 700); mid(run.c.name.toUpperCase(), 160);
  mono(38); mid(new Date(run.at).toLocaleString("en-CA", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).toUpperCase(), 226);
  rule(296);
  let y = 372;
  for (const r of b.rows) {
    mono(46, 700); row(r.line, money(r.cents / 100), y);
    mono(36); g.textAlign = "left"; g.fillText(`${r.mins < 1 ? "<1" : Math.round(r.mins)} MIN`, L, y + 46);
    y += 118;
  }
  rule(y - 12); mono(84, 700); row("TOTAL", money(b.total / 100), y + 84);
  mono(36); row("PAID IN", "TUITION", y + 148); rule(y + 214);
  mono(48, 700); mid(verdict(b), y + 296);
  let x = L + 60, n = [...run.c.name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, run.at % 99991);
  while (x < R - 60) { n = (n * 1103515245 + 12345) >>> 0; const w = 4 + (n >>> 16) % 4 * 4; g.fillRect(x, y + 356, Math.min(w, R - 60 - x), 170); x += w + 5 + (n >>> 20) % 3 * 5; }
  mono(36); mid("glinnt.github.io/lecture-receipt", y + 594);
  $("paper").alt = `Receipt for ${run.c.name}: ${b.rows.map(r => `${r.line.toLowerCase()} ${money(r.cents / 100)}`).join(", ")}. Total ${money(b.total / 100)}. ${verdict(b).toLowerCase()}.`;
  c.toBlob(blob => { picture = new File([blob], "lecture-receipt.png", { type: "image/png" }); $("paper").src = URL.createObjectURL(blob);
    $("share").hidden = !navigator.canShare?.({ files: [picture] }); }, "image/png");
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
$("share").onclick = () => navigator.share({ files: [picture] }).catch(() => {});
$("save").onclick = () => { const a = document.createElement("a"); a.href = $("paper").src; a.download = "lecture-receipt.png"; a.click(); };
$("again").onclick = () => { const c = run.c; run = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } $("name").value = c.name; $("fee").value = c.fee; show("setup"); };

try { run = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
if (run?.done) paint(); else if (run?.state) live(); else run = null;

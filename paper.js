// Draws the receipt as a picture, and handles Share and Save. Both pages use it.
"use strict";
let picture;
function printReceipt({ title, when, rows, total, verdict, seed }) {
  const $ = id => document.getElementById(id), W = 1080, L = 90, R = W - 90, c = document.createElement("canvas"), g = c.getContext("2d");
  const H = 1130 + rows.length * 118, mono = (px, w = 400) => { g.font = `${w} ${px}px "Courier New", Courier, "Liberation Mono", monospace`; };
  c.width = W; c.height = H; g.fillStyle = "#fffef9";
  g.beginPath(); g.moveTo(0, 24);
  for (let x = 0; x < W; x += 40) { g.lineTo(x + 20, 0); g.lineTo(x + 40, 24); }
  g.lineTo(W, H - 24);
  for (let x = W; x > 0; x -= 40) { g.lineTo(x - 20, H); g.lineTo(x - 40, H - 24); }
  g.fill(); g.fillStyle = "#16130a";
  const mid = (t, y) => { g.textAlign = "center"; g.fillText(t, W / 2, y, R - L); };
  const row = (a, z, y) => { g.textAlign = "right"; g.fillText(z, R, y); const w = g.measureText(z).width; g.textAlign = "left"; g.fillText(a, L, y, R - L - w - 30); };
  const rule = y => { mono(40); g.textAlign = "center"; g.fillText("-".repeat(37), W / 2, y); };
  mono(92, 700); mid(title.toUpperCase(), 160);
  mono(38); mid(when.toUpperCase(), 226);
  rule(296);
  let y = 372;
  for (const r of rows) {
    mono(46, 700); row(r.line, money(r.cents / 100), y);
    mono(36); g.textAlign = "left"; g.fillText(r.note, L, y + 46);
    y += 118;
  }
  rule(y - 12); mono(84, 700); row("TOTAL", money(total / 100), y + 84);
  mono(36); row("PAID IN", "TUITION", y + 148); rule(y + 214);
  mono(48, 700); mid(verdict, y + 296);
  let x = L + 60, n = [...title].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, seed % 99991);
  while (x < R - 60) { n = (n * 1103515245 + 12345) >>> 0; const w = 4 + (n >>> 16) % 4 * 4; g.fillRect(x, y + 356, Math.min(w, R - 60 - x), 170); x += w + 5 + (n >>> 20) % 3 * 5; }
  mono(36); mid("glinnt.github.io/lecture-receipt", y + 594);
  c.toBlob(blob => { picture = new File([blob], "lecture-receipt.png", { type: "image/png" }); $("paper").src = URL.createObjectURL(blob);
    $("share").hidden = !navigator.canShare?.({ files: [picture] }); }, "image/png");
  $("share").onclick = () => navigator.share({ files: [picture] }).catch(() => {});
  $("save").onclick = () => { const a = document.createElement("a"); a.href = $("paper").src; a.download = "lecture-receipt.png"; a.click(); };
}

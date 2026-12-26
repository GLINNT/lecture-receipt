// The sums and the wording. No page parts, so it can be tested on its own.
"use strict";
const STATES = [
  { id: "learn", button: "Learning", line: "ACTUAL LEARNING" },
  { id: "tangent", button: "Prof is off topic", line: "PROF'S LIFE STORY" },
  { id: "phone", button: "On my phone", line: "SCROLLING" },
  { id: "gone", button: "Zoned out", line: "STARING AT WALL" },
];
const perMinute = c => c.fee / (c.len * c.per * c.weeks);
const money = n => "$" + n.toFixed(2);

// Work in whole cents, and give any leftover cent to the biggest line, so the receipt always adds up.
function bill(c, mins) {
  const total = Math.round(perMinute(c) * STATES.reduce((a, s) => a + (mins[s.id] || 0), 0) * 100);
  const rows = STATES.map(s => ({ ...s, mins: mins[s.id] || 0, cents: Math.round(perMinute(c) * (mins[s.id] || 0) * 100) }));
  const big = rows.reduce((a, b) => (b.mins > a.mins ? b : a));
  big.cents += total - rows.reduce((a, r) => a + r.cents, 0);
  return { rows: rows.filter(r => r.mins > 0), total };
}

function verdict(b) {
  const all = b.rows.reduce((a, r) => a + r.mins, 0), part = id => (b.rows.find(r => r.id === id)?.mins ?? 0) / (all || 1);
  if (part("learn") >= 0.9) return "SUSPICIOUSLY GOOD STUDENT";
  if (part("tangent") >= 0.3) return "NO REFUNDS ON TANGENTS";
  if (part("phone") >= 0.3) return "YOUR WIFI IS NOT THIS EXPENSIVE";
  if (part("gone") >= 0.3) return "THE WALL SAYS THANKS";
  return part("learn") >= 0.5 ? "FAIR VALUE, ALLEGEDLY" : "COULD HAVE BEEN AN EMAIL";
}
if (typeof module !== "undefined") module.exports = { STATES, perMinute, money, bill, verdict };

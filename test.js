const { test } = require("node:test"), assert = require("node:assert"), { bill, clock, perMinute, verdict } = require("./receipt.js");
const c = { fee: 960, len: 80, per: 2, weeks: 12 };
test("price per minute", () => assert.equal(perMinute(c), 0.5));
test("lines always add up to the total", () => {
  for (let i = 1; i < 3000; i++) {
    const m = { learn: i * 0.37 % 60, tangent: i * 1.13 % 30, phone: i * 2.9 % 20, gone: i % 7 };
    const b = bill({ ...c, fee: 100 + i * 7.31 }, m);
    assert.equal(b.rows.reduce((a, r) => a + r.cents, 0), b.total);
    assert(b.rows.every(r => r.cents >= 0));
  }
});
test("empty lines stay off", () => assert.deepEqual(bill(c, { phone: 80 }).rows.map(r => [r.id, r.cents]), [["phone", 4000]]));
test("verdicts", () => { assert.match(verdict(bill(c, { learn: 80 })), /SUSPICIOUS/); assert.match(verdict(bill(c, { learn: 40, tangent: 40 })), /TANGENTS/); });
test("the clock stops when class does", () => {
  assert.deepEqual(clock(c, { learn: 30 }, "phone", 20), { mins: { learn: 30, phone: 20 }, over: false });
  assert.deepEqual(clock(c, { learn: 30 }, "phone", 1440), { mins: { learn: 30, phone: 50 }, over: true });
  assert.deepEqual(clock(c, { learn: 80 }, "gone", 5), { mins: { learn: 80, gone: 0 }, over: true });
  assert.deepEqual(clock(c, { learn: 30 }, null, 99), { mins: { learn: 30 }, over: false });
  assert.deepEqual(clock(c, {}, "learn", -5), { mins: { learn: 0 }, over: false });
});

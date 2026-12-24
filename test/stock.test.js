import test from "node:test";
import assert from "node:assert/strict";
import { fresh, left, add, validate, money, csv } from "../src/model.js";
const move = (d, qty, kind = "sale") =>
  add(d, "moves", {
    code: "FD-001",
    kind,
    qty,
    date: "2026-01-01",
    price: kind === "sale" ? money("12,55") : 0,
  });
test("sales, additions and losses", () => {
  const d = fresh(true),
    l = d.lots[0];
  assert.equal(left(d, l), 300);
  assert.equal(left(move(move(move(d, 2), 10, "in"), 1, "loss"), l), 307);
  assert.equal(left(d, l), 300);
});
test("empty company", () => assert.equal(fresh().lots.length, 0));
test("reject overselling, fractions and negatives", () => {
  for (const n of [301, 0, -5, 1.5]) assert.throws(() => move(fresh(true), n));
});
test("unique batch codes", () => {
  const d = fresh(true);
  assert.throws(() => add(d, "lots", { ...d.lots[0], code: "fd-001" }));
});
test("integer money", () => {
  assert.equal(money("10,10"), 1010);
  assert.equal(money("9.5"), 950);
  assert.throws(() => money("0.005"));
});
test("restore validates references and totals", () => {
  const d = fresh(true);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(d))), d);
  d.areas = [];
  assert.throws(() => validate(d));
});
test("stock sheet and spreadsheet safety", () => {
  assert.ok(csv(fresh(true)).includes("150;300"));
  assert.throws(() => add(fresh(), "plants", "=A1"));
});

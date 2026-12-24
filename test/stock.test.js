import test from "node:test";
import assert from "node:assert/strict";
import { prepareStock as run } from "../src/index.js";
test("Excel paste, Turkish names and 12-field round trip", () => {
  const r = run("TÜR\tAdet\tBoy\tAşama\nİğde\t8\t1,5 m\tGelişim", "iğde");
  assert.equal(r.valid, 1);
  assert.equal(r.rows[0].line, "İğde;;150 cm;;;8;adet;GELISIM;;;;");
  assert.equal(run(r.csv).csv, r.csv);
});
test("unsafe cells and decimal quantities never reach output", () => {
  const r = run(
    'species,miktar,aciklama\nA,2,"a;b"\nB,2,=1\nC,1.2,test\nD,2,ok',
  );
  assert.equal(r.valid, 1);
  assert.ok(!r.csv.includes("=1"));
});
test("catch missing, unknown and colliding fields", () => {
  for (const h of ["tür", "tür;adet;fiyat", "tür;adet;miktar"])
    assert.throws(() => run(h + "\nA;5"), /HEADER/);
});
test("library, measurements and stages", () => {
  const r = run("Tür;adet;çap;aşama\nB;2;4-1 cm;?", "A");
  assert.deepEqual(r.rows[0].issues, ["NAME", "cap", "STAGE"]);
  assert.equal(r.csv, "");
});
test("identical lots retained and flagged", () => {
  const r = run("Tür;adet\nA;1\nA;1");
  assert.equal(r.valid, 2);
  assert.ok(r.rows[1].repeated);
});
test("bounds and width", () => {
  assert.throws(
    () => run("species;quantity\n" + "A;1\n".repeat(1001)),
    /LIMIT/,
  );
  assert.equal(run("species;quantity\nA;1;2").valid, 0);
});

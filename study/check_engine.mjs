import fs from "node:fs";
import assert from "node:assert/strict";
import { select, predict } from "../website/engine.js";
const data = JSON.parse(
  fs.readFileSync(new URL("../website/data.json", import.meta.url)),
);
let states = 0,
  values = 0;
for (const r of data.results) {
  for (const removal of [
    "none",
    ...r.deletions.filter((d) => d.parameters).map((d) => String(d.removed)),
  ]) {
    const s = select(data, r.family, r.method, removal);
    states++;
    assert.equal(s.values.length, s.observations.length);
    for (const v of s.values) {
      values++;
      assert.equal(v.prediction, predict(s.fit.parameters, v.members));
      assert.equal(v.absolute_error, Math.abs(v.prediction - v.observed));
      assert.equal(
        v.use,
        v.members > 5
          ? "Held out"
          : v.members === Number(removal)
            ? "Removed"
            : "Fitting",
      );
    }
    if (removal === "none")
      for (const h of r.heldout) {
        const actual = s.values.find((v) => v.members === h.members);
        assert.ok(Math.abs(actual.prediction - h.prediction) < 1e-12);
      }
  }
}
assert.throws(() => select(data, "missing", "power"));
console.log(
  `PASS: ${states} review states, ${values} source-bound predictions`,
);

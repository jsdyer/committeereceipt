import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filterCases, elapsed, statuses, kind, hearingKey, directoryRows, findMeetings, evidence } from "../web/model.mjs";
const { cases } = JSON.parse(
  readFileSync(new URL("../web/receipts.json", import.meta.url)),
);
test("A reply interval uses question and reply dates; unknown dates stay unknown", () => {
  assert.equal(elapsed("2020-03-12", "2020-05-22"), 71);
  assert.equal(elapsed("2020-05-29", "2020-06-05"), 7);
  assert.equal(elapsed("2020-05-08", null), null);
});
test("Search combines speaker, topic, written outcome and hearing", () => {
  assert.equal(
    filterCases(cases, "McCauley tugboat", "figure", "43-1/5")[0].id,
    "tugboat-legal-costs",
  );
  assert.equal(filterCases(cases, "household", "unavailable", "43-1/15").length, 1);
  assert.equal(filterCases(cases, "cerb", "unlocated", "43-1/11").length, 1);
  assert.equal(filterCases(cases, "tugboat", "unavailable", "").length, 0);
});
test("Every exchange identifies its evidence and review date", () => {
  const matched = cases.filter((c) => kind(c) === "written");
  assert.equal(matched.length, 13);
  for (const c of cases) {
    assert.ok(statuses[c.status]);
    assert.match(c.reviewed, /^2026-/);
    if (kind(c) === "spoken") {
      assert.equal(c.reply, null);
      assert.equal(c.document, null);
      assert.ok(c.respondent);
      assert.match(c.spoken, /#Int-\d+$/);
      assert.equal(c.spoken.split("#")[0], c.transcript.split("#")[0]);
      assert.notEqual(c.spoken, c.transcript);
    }
    assert.match(c.transcript, /#Int-\d+$/);
  }
  for (const c of matched) assert.ok(c.document.endsWith("#page=" + c.page));
});

test("Meeting numbers repeat across sessions and answer sources remain distinct", () => {
  assert.equal(new Set(cases.map(hearingKey)).size, 22);
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  assert.equal(filterCases(cases, "", "", "45-1/10")[0].id, "postal-parcels");
  assert.equal(filterCases(cases, "", "", "43-1/10")[0].hearing, "2020-05-08");
  assert.equal(filterCases(cases, "Bernier", "", "", "2026", "spoken").length, 2);
  assert.equal(filterCases(cases, "", "", "", "2026", "written").length, 0);
  assert.equal(filterCases(cases, "", "", "", "", "spoken").length, 46);
});

test("the wider directory counts meetings once and links reviewed interventions",()=>{
  const directory=JSON.parse(readFileSync(new URL("../web/meetings.json",import.meta.url)));
  const rows=directoryRows(directory,cases);
  assert.equal(new Set(rows.map(evidence)).size,rows.length);
  assert.equal(rows.flatMap(r=>r.answers).length,cases.length);
  assert.equal(findMeetings(rows,"","","",true).matches.length,22);
  const old=findMeetings(rows,"shaw","2021","INDU",true);
  assert.ok(old.matches.some(r=>r.answers.some(c=>c.id==="rogers-5g")));
  const postal=findMeetings(rows,"CANADA   post","","OGGO",false);
  assert.ok(postal.matches.length>0);
  assert.equal(findMeetings(rows,"Canada Post","","",false).matches.length,7);
  assert.equal(findMeetings(rows,"Canada Post","","",false,true).matches.length,42);
  assert.equal(postal.counts.get("OGGO"),postal.matches.length);
  assert.ok(postal.matches.every(r=>r.code==="OGGO"));
});

// Medicine look-up, profile answers and the new health questions. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { MEDICINES, groupsFor, medicineById, searchMedicines } from "../src/data/medicines.js";
import { MED_PURPOSES, RISK_QUESTIONS, deriveMeds, riskAdvice, scoreRisk, visibleRiskQuestions } from "../src/data/risk.js";
import { ageBand, ageFrom, profileAnswers } from "../src/data/person.js";
import { CARE_TOPICS, careContext } from "../src/data/care.js";
import { REFS } from "../src/data/references.js";

const options = (qid) => RISK_QUESTIONS.filter((q) => q.id === qid && q.options).flatMap((q) => q.options.map((o) => o.v));

test("every medicine maps to a real group (or none) and real purposes", () => {
  const purposes = MED_PURPOSES.map((p) => p.v);
  for (const m of MEDICINES) {
    if (m.c && m.c !== "rep") { const [q, v] = m.c.split("."); assert.ok(options(q).includes(v), `${m.g} → ${m.c}`); }
    assert.ok(m.p.length && m.p.every((p) => purposes.includes(p)), `${m.g} purposes ${m.p}`);
  }
  for (const p of MED_PURPOSES) if (p.g) assert.ok(options("medTypes").includes(p.g), `${p.v} → ${p.g}`);
});

test("three tiers: known, sometimes reported, not known", () => {
  const tier = (n) => searchMedicines(n)[0].m.c;
  for (const n of ["Panadol", "Lipitor", "metformin", "Betmiga"]) assert.equal(tier(n), null, n);
  for (const n of ["Nurofen", "Somac", "amlodipine", "Avapro"]) assert.equal(tier(n), "rep", n);
  for (const n of ["Coversyl", "diltiazem", "Vesicare"]) assert.ok(tier(n)?.startsWith("medTypes."), n);
});

test("sometimes-reported medicines add 1 point each, up to 3", () => {
  const id = (n) => searchMedicines(n)[0].m.id;
  const list = ["Nurofen", "Somac", "amlodipine", "Avapro"].map((n) => ({ id: id(n) }));
  const r = scoreRisk({ medFor: ["pain", "bp", "stomach"], medList: list });
  const f = r.factors.find((x) => x.q === "medRep");
  assert.equal(f.pts, 3);
  assert.ok(!r.factors.some((x) => x.q === "medTypes")); // named medicines replace the guesses
});

test("purposes alone give their usual group, and the count is asked", () => {
  const a = { medFor: ["bladder", "diabetes"] };
  assert.ok(visibleRiskQuestions(a).some((q) => q.id === "meds"));
  const d = deriveMeds(a, medicineById);
  assert.deepEqual(d.medTypes, ["bladder"]);
  const r = scoreRisk({ ...a, meds: "3" });
  assert.ok(r.factors.some((f) => f.v === "bladder") && r.factors.some((f) => f.q === "meds" && f.pts === 7));
});

test("named medicines replace the guess and set the count", () => {
  const id = (n) => searchMedicines(n)[0].m.id;
  const a = { medFor: ["pain", "bladder", "bp"], medList: [{ id: id("Nurofen") }, { id: id("Betmiga") }, { id: id("amlodipine") }] };
  assert.ok(!visibleRiskQuestions(a).some((q) => q.id === "meds"));
  const d = deriveMeds(a, medicineById);
  assert.deepEqual(d.medTypes, []);          // none of these is on Wolff's list
  assert.equal(d.medRep, "2");               // ibuprofen and amlodipine are sometimes reported
  assert.equal(d.meds, "3");                 // 3 medicines
  const b = { medFor: ["bladder", "mood"], medList: [{ id: id("Vesicare") }] };
  assert.deepEqual(deriveMeds(b, medicineById).medTypes.sort(), ["antidep", "bladder"]); // mood has no name → usual group
});

test("no regular medicines scores nothing for medicines", () => {
  const r = scoreRisk({ medFor: [] });
  assert.ok(!r.factors.some((f) => f.q === "meds" || f.q === "medTypes"));
});

test("brand and generic names are both found, best match first", () => {
  assert.equal(searchMedicines("ozempic")[0].m.g, "semaglutide");
  assert.equal(searchMedicines("ozempic")[0].brand, "Ozempic");
  assert.equal(searchMedicines("Sertra")[0].m.g, "sertraline");
  assert.equal(searchMedicines("lyrica")[0].m.c, "medTypes.seizure");
  assert.equal(searchMedicines("keytruda")[0].m.c, "cancer.immuno");
  assert.deepEqual(searchMedicines("x"), []);
});

test("looked-up medicines give their groups; unknown names give none", () => {
  const oz = searchMedicines("ozempic")[0].m, zol = searchMedicines("zoloft")[0].m;
  assert.deepEqual(groupsFor([{ id: oz.id }, { id: zol.id }, { name: "Mystery tablet" }]).sort(), ["medTypes.antidep", "medTypes.glp1"]);
});

test("age and gender from Me replace those questions", () => {
  const now = new Date("2026-11-18T00:00:00");
  assert.equal(ageFrom("1958-11-19", now), 67);
  assert.equal(ageBand(67), "65");
  assert.deepEqual(profileAnswers({ dob: "1958-11-19", gender: "woman" }, now), { age: "65", sex: "f" });
  assert.deepEqual(profileAnswers({ gender: "nonbinary" }, now), { sex: "nb" });
  assert.deepEqual(profileAnswers({ gender: "none" }, now), { sex: "x" });
  assert.deepEqual(profileAnswers({}, now), {});
});

test("pregnancy and menopause show only where they can apply; vomiting brings acid advice", () => {
  for (const sex of ["f", "m", "x"]) assert.ok(!visibleRiskQuestions({ sex }).some((q) => q.id === "pregnant"));
  const conds = (a) => visibleRiskQuestions(a).find((q) => q.id === "conditions").options.map((o) => o.v);
  const purposes = (a) => visibleRiskQuestions(a).find((q) => q.id === "medFor").options.map((o) => o.v);
  assert.ok(!conds({ sex: "m" }).some((v) => ["pregnant", "pregnantSick", "menopause"].includes(v)));
  assert.ok(!purposes({ sex: "m" }).includes("menopause") && purposes({ sex: "m" }).includes("prostate"));
  assert.ok(!purposes({ sex: "f" }).includes("prostate") && purposes({ sex: "f" }).includes("menopause"));
  for (const sex of ["f", "nb", "diff", "x", undefined]) assert.ok(conds({ sex }).includes("pregnant") && conds({ sex }).includes("menopause"));
  assert.ok(!conds({ sex: "f", age: "65" }).includes("pregnant") && conds({ sex: "f", age: "65" }).includes("menopause"));
  // A pregnancy saved before gender was changed to man no longer counts.
  assert.ok(!scoreRisk({ sex: "m", conditions: ["pregnant"] }).factors.some((f) => f.v === "pregnant"));
  const a = { sex: "f", conditions: ["pregnantSick"] };
  const r = scoreRisk(a);
  assert.ok(r.factors.some((f) => f.v === "pregnantSick" && f.acid));
  const ids = riskAdvice(r, a).map((x) => x.id);
  assert.ok(ids.includes("pregnant") && ids.includes("acid"));
  assert.ok(CARE_TOPICS.find((t) => t.id === "pregnancy").forYou(careContext({ factors: r.factors })));
  // Older saved answers still count.
  assert.ok(scoreRisk({ pregnant: "sick" }).factors.some((f) => f.v === "pregnantSick"));
});

test("GLP-1 and immunotherapy bring their own advice and Advice topics", () => {
  const a = { medTypes: ["glp1"], cancer: ["immuno"] };
  const r = scoreRisk(a);
  const ids = riskAdvice(r, a).map((x) => x.id);
  assert.ok(ids.includes("glp1") && ids.includes("immuno") && ids.includes("acid"));
  const ctx = careContext({ factors: r.factors });
  assert.ok(CARE_TOPICS.find((t) => t.id === "acid").forYou(ctx));
});

test("all advice references exist", () => {
  const a = { sex: "f", medTypes: ["glp1"], cancer: ["immuno"], conditions: ["reflux", "diabetes", "pregnantSick"] };
  for (const x of riskAdvice(scoreRisk(a), a)) for (const ref of x.refs || []) assert.ok(REFS[ref], `${x.id} → ${ref}`);
  for (const t of CARE_TOPICS) for (const ref of t.refs || []) assert.ok(REFS[ref], `${t.id} → ${ref}`);
});

test("medicines: count in full, kinds with diminishing weight, capped below a near-certain cause", async () => {
  const { MED_CAP } = await import("../src/data/risk.js");
  const r = scoreRisk({ meds: "10", medTypes: ["bladder", "tca", "antipsych", "opioid"] });
  const med = r.factors.filter((f) => f.q === "meds" || f.q === "medTypes");
  assert.equal(med.reduce((s, f) => s + f.pts, 0), MED_CAP);
  assert.ok(MED_CAP < 35);
  assert.equal(r.band.id, "high");
  const one = scoreRisk({ meds: "1", medTypes: ["bladder"] });
  assert.equal(one.score, 13); // a single drying medicine counts in full
  const two = scoreRisk({ meds: "1", medTypes: ["bladder", "tca"] });
  assert.equal(two.score, 17); // the second at half
});

test("a condition counts at half only when its medicine is named", () => {
  const ser = MEDICINES.find((m) => m.g === "sertraline");
  const named = scoreRisk({ conditions: ["mood"], medFor: ["mood"], medList: [{ id: ser.id, name: "sertraline" }] });
  assert.equal(named.factors.find((f) => f.q === "conditions").pts, 2);
  const unnamed = scoreRisk({ conditions: ["mood"], medFor: ["mood"] });
  assert.equal(unnamed.factors.find((f) => f.q === "conditions").pts, 4);
});

test("cannabis counts once, prescribed or not", () => {
  const r = scoreRisk({ medTypes: ["cannabis"], habits: ["cannabis"] });
  assert.equal(r.factors.filter((f) => f.v === "cannabis").length, 1);
});

test("age and gender come first, then conditions, and the medicine screen leads with them", () => {
  const ids = visibleRiskQuestions({}).map((q) => q.id);
  assert.deepEqual(ids.slice(0, 3), ["age", "sex", "conditions"]);
  assert.ok(ids.indexOf("medFor") < ids.indexOf("cancer"));
  const mf = visibleRiskQuestions({ conditions: ["parkinsons", "heart"] }).find((q) => q.id === "medFor");
  assert.deepEqual(mf.options.slice(0, 2).map((o) => o.v), ["parkinsons", "bp"]);
  const sex = RISK_QUESTIONS.find((q) => q.id === "sex");
  assert.deepEqual(sex.options.map((o) => o.label), ["Woman or female", "Man or male", "Non-binary", "I use a different term", "Prefer not to answer"]);
});

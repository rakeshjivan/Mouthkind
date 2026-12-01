// The clinician view's options and findings, for every persona.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PERSONAS, NOW } from "./personas.js";
import { withContext } from "./audit.js";
import { WATER_OPTIONS, buildModel, buildOptions, buildPlan } from "../src/data/engine.js";
import { AHPRA, dryFactors, findingsText } from "../src/clin/findings.js";
import { setupState } from "../src/data/setup.js";
import { CARE_TOPICS } from "../src/data/care.js";

for (const p of PERSONAS) {
  test(`clinician options: ${p.name}`, () => {
    const entries = withContext(p);
    const m = buildModel({ profile: p.profile, entries, now: NOW });
    const plan = buildPlan(m);
    const opts = buildOptions(m);
    // Everything the safe plan suggests is offered and pre-ticked; contraindicated options are offered unticked.
    for (const it of plan.filter((x) => !WATER_OPTIONS.includes(x.id))) assert.ok(opts.find((o) => o.id === it.id && o.ticked), it.id);
    // One "Keep hydrated" option for everyone, except on dialysis, where the fluid-limit item replaces it.
    const water = opts.filter((o) => WATER_OPTIONS.includes(o.id));
    if (m.has("conditions", "dialysis")) { assert.equal(water.length, 0); assert.ok(opts.some((o) => o.id === "kidneyFluid")); }
    else { assert.equal(water.length, 1); assert.equal(water[0].item.title, "Keep hydrated"); assert.ok(water[0].ticked); }
    for (const o of opts.filter((x) => x.contra)) { assert.equal(o.ticked, false); assert.ok(o.warn.length, o.id); }
    // The clinician build has no tooth decay check: decay entries are left out before the engine.
    const clinEntries = entries.filter((e) => e.kind !== "decay");
    const cm = buildModel({ profile: p.profile, entries: clinEntries, now: NOW });
    const copts = buildOptions(cm);
    assert.ok(!copts.some((o) => o.ticked && /tooth decay risk is/i.test((o.item.because || []).join(" "))), "no option rests on a decay band");
    if (!cm.noTeeth && !cm.rtHN) { const hf = copts.find((o) => o.id === "hf"); assert.ok(hf && !hf.ticked, "high fluoride offered, not suggested"); }
    const txt = findingsText(p.profile, clinEntries);
    assert.match(txt, /DRY MOUTH RISK CHECK/);
    assert.match(txt, /does not replace clinical judgement/);
    assert.doesNotMatch(txt, /TOOTH DECAY/);
    // What the patient sends: answers only, no score, band or points.
    const mine = findingsText(p.profile, clinEntries, null, { patient: true });
    assert.doesNotMatch(mine, /\/100|\bpts\b|risk check|\b(low|moderate|high|very high) risk\b|clinical judgement/i);
    const risk = clinEntries.find((e) => e.kind === "risk");
    if (risk) {
      assert.match(mine, /WHAT CAN AFFECT MY DRY MOUTH/);
      const x = dryFactors(risk.answers);
      for (const g of x.groups) for (const r of g.rows) { assert.equal(r.pts, undefined); assert.ok(r.label); }
    }
  });
}

test("milk allergy: Tooth Mousse is offered only as a contraindicated, unticked option", () => {
  const p = PERSONAS.find((x) => [].concat(x.profile.fu?.allergy?.v || []).includes("milk"));
  if (!p) return;
  const m = buildModel({ profile: p.profile, entries: withContext(p), now: NOW });
  for (const o of buildOptions(m).filter((x) => x.ticked)) assert.ok(!(o.item.products || []).some((id) => ["gc-tm", "gc-tmp"].includes(id)), o.id);
});

test("AHPRA format: three letters and ten digits", () => {
  assert.ok(AHPRA.test("DEN0001234567"));
  for (const bad of ["DEN12345", "de0001234567", "DEN00012345678", "0001234567DEN"]) assert.ok(!AHPRA.test(bad), bad);
});


test("clinician setup: no tooth decay check, and a teeth and gums step after the assessment", () => {
  const st = setupState({ entries: [], profile: {}, openQs: 0, skip: ["decay"] });
  assert.ok(!st.steps.some((x) => x.id === "decay"));
  assert.deepEqual(st.steps.map((x) => x.id), ["risk", "sip", "teeth", "team", "questions"]);
});

test("teeth and gums: a record with no score, a book-in line, and the dentures answer carried over", async () => {
  const { teethRecord, teethQuestions, denturesFrom } = await import("../src/data/teeth.js");
  const { OPTION_INFO } = await import("../src/data/optionInfo.js");
  assert.equal(teethQuestions({ dTeeth: "dentures" }).length, 4, "denture wearers skip the brushing questions");
  const r = teethRecord({ dTeeth: "natural", dPain: ["sensitive"], dGums: "yes", dBrush: "once", dFluoride: "yes", dBetween: "never", dSugar: "often", dAcid: "rare", dVisit: "year" });
  assert.ok(r.book && r.rows.every((x) => x.info), "every answer has its explanation");
  assert.ok(!teethRecord({ dTeeth: "natural", dPain: [], dGums: "no", dVisit: "year" }).book);
  assert.equal(denturesFrom({ dTeeth: "both" }), "partial");
  // Every risk option a person can tick has a "?" explanation.
  const { RISK_QUESTIONS } = await import("../src/data/risk.js");
  for (const q of RISK_QUESTIONS.filter((x) => ["conditions", "medFor", "medTypes", "cancer", "breathing", "habits", "alcohol", "caffeine"].includes(x.id)))
    for (const o of q.options) assert.ok(OPTION_INFO[q.id]?.[o.v], `no explanation for ${q.id}.${o.v}`);
});

test("dry mouth factors are listed in question order, the same for everyone, with no points", () => {
  const a = dryFactors({ habits: ["smoke"], conditions: ["sjogren"], medTypes: ["bladder"], meds: "3" });
  const labels = a.groups.flatMap((g) => g.rows.map((r) => r.label));
  assert.ok(labels.includes("Sjögren's syndrome") && labels.includes("Smoking"));
  assert.deepEqual(a.groups.map((g) => g.id), a.groups.map((g) => g.id).sort((x, y) => ["meds", "treat", "health", "sleep", "habits", "about"].indexOf(x) - ["meds", "treat", "health", "sleep", "habits", "about"].indexOf(y)));
  assert.ok(dryFactors({}).none);
});

test("general information on teeth and dry mouth products is there for everyone, with no brand names", () => {
  for (const id of ["saliva", "teeth", "products"]) {
    const t = CARE_TOPICS.find((x) => x.id === id);
    assert.ok(t && t.general && t.refs.length >= 3, id);
    assert.ok(!t.products, id);
    assert.doesNotMatch(t.steps.join(" "), /GC|Tooth Mousse|NeutraFluor|OraNurse|Biot[eè]ne/);
  }
});

test("\"Not sure\" answers score nothing, are listed for the professional and don't break the medicine count", async () => {
  const { scoreRisk, unsureOf, fullAnswers } = await import("../src/data/risk.js");
  const a = { conditions: ["unsure"], medFor: ["unsure"], meds: "unsure", breathing: ["unsure"], age: "65", sex: "f" };
  assert.deepEqual(unsureOf(a), ["Health conditions", "Medicines", "Sleep and breathing"]);
  assert.equal(fullAnswers(a).meds, "unsure");
  assert.ok(!scoreRisk(a).factors.some((f) => f.v === "unsure"));
  const x = dryFactors(a);
  assert.ok(x.unsure.length === 3 && !x.groups.flatMap((g) => g.rows).some((r) => r.v === "unsure"));
  assert.match(findingsText({}, [{ kind: "risk", ts: 1, answers: a }]), /Not sure/);
});

test("professional's view: options named by the intervention, reasons in the third person", async () => {
  const { clinTitle, clinWhy } = await import("../src/clin/Clinician.jsx").catch(() => ({}));
  if (!clinTitle) return; // JSX isn't importable under plain node; covered by the click-through
  assert.equal(clinTitle("Ask your dentist about fluoride varnish or a fluoride gel"), "Fluoride varnish or a fluoride gel");
  assert.equal(clinTitle("Ask your dentist for a saliva test"), "Saliva test");
  assert.equal(clinWhy("You're allergic to milk protein, so Tooth Mousse™ is left out."), "Patient is allergic to milk protein, so Tooth Mousse™ is left out.");
});

test("every cancer treatment in the welcome questions has a ? note", async () => {
  const { TREATMENTS } = await import("../src/data/journey.js");
  const { infoFor } = await import("../src/data/optionInfo.js");
  for (const t of TREATMENTS) assert.ok(infoFor("tx", t.v), t.v);
});

test("carer wording names the person they care for", async () => {
  const { about, theirs, forCarer } = await import("../src/lib/voice.js");
  assert.equal(about("Do you have any of these?", "Margaret"), "Does Margaret have any of these?");
  assert.equal(about("How old are you?", "Margaret"), "How old is Margaret?");
  assert.equal(about("Do your gums bleed when you brush?", "Margaret"), "Do Margaret's gums bleed when they brush?");
  assert.equal(about("How often do you brush your teeth?", "Margaret"), "How often does Margaret brush their teeth?");
  assert.equal(about("When did you last see a dentist?", "Margaret"), "When did Margaret last see a dentist?");
  assert.equal(theirs("I smoke"), "They smoke");
  assert.equal(theirs("No, I wear full dentures"), "No, they wear full dentures");
  assert.equal(theirs("My medicines are drying my mouth"), "Their medicines are drying their mouth");
  assert.equal(about("Do you have any of these?", null), "Do you have any of these?");
  const q = forCarer({ text: "Do any of these apply to you?", options: [{ v: "a", label: "I snore, or have sleep apnoea" }] }, "Margaret");
  assert.equal(q.text, "Do any of these apply to Margaret?");
  assert.equal(q.options[0].label, "They snore, or have sleep apnoea");
});

test("dry mouth basics are the same for everyone and become ticks only when chosen", async () => {
  const { BASICS, basicsRoutine } = await import("../src/data/basics.js");
  assert.ok(BASICS.length >= 8 && BASICS.every((b) => b.text && b.why && b.refs.length));
  // Nothing in the basics depends on a person: no functions, no "for you".
  assert.ok(BASICS.every((b) => Object.values(b).every((v) => typeof v !== "function")));
  assert.ok(!JSON.stringify(BASICS).match(/for you|radiotherap|cancer|chemo|—/i));
  assert.deepEqual(basicsRoutine([]), []);
  const r = basicsRoutine(["gel", "water"]);
  assert.deepEqual(r.map((x) => x.id), ["day.basic-water", "day.basic-gel", "night.basic-gel"]);
});

test("problem reports point to the TGA, and patient screens carry no maker's name", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("../src/screens/report.jsx", import.meta.url), "utf8");
  assert.match(src, /tga\.gov\.au\/safety\/report-problem/);
  for (const f of ["../src/clin/AppClin.jsx", "../src/screens/me.jsx", "../src/lite/AppLite.jsx"])
    assert.ok(!/Jivan|Rakesh/.test(fs.readFileSync(new URL(f, import.meta.url), "utf8")), f);
  const shop = fs.readFileSync(new URL("../src/screens/shop.jsx", import.meta.url), "utf8");
  assert.match(shop, /ASK YOUR PHARMACIST ABOUT THIS PRODUCT/);
});

test("Back closes the newest open sheet first, then falls back", async () => {
  const listeners = {};
  globalThis.window = { addEventListener: (k, f) => { listeners[k] = f; } };
  globalThis.history = { pushState() {} };
  const { openBack, setBackFallback } = await import("../src/lib/back.js");
  const closed = [];
  let removeB;
  const removeA = openBack(() => { closed.push("a"); removeA(); });
  removeB = openBack(() => { closed.push("b"); removeB(); });
  let fell = 0; setBackFallback(() => { fell++; return true; });
  listeners.popstate(); assert.deepEqual(closed, ["b"]);
  listeners.popstate(); assert.deepEqual(closed, ["b", "a"]);
  listeners.popstate(); assert.equal(fell, 1, "no sheet open: the fallback (back to Today) runs");
});

// Carer wording. Questions are written to the person ("Do you have any of these?").
// When a carer fills them in, they read about the person they care for, by name:
// "Does Margaret have any of these?", and answers like "I smoke" become "They smoke".

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Question subjects: "do you" → "does Margaret". Order matters (longer first).
const SUBJECT = [
  [/^What you eat and drink$/, (n) => `What ${n} eats and drinks`],
  [/\bHow old are you\b/, (n) => `How old is ${n}`],
  [/\bDo you\b/, (n) => `Does ${n}`], [/\bdo you\b/, (n) => `does ${n}`],
  [/\bDoes your\b/, (n) => `Does ${n}'s`], [/\bdoes your\b/, (n) => `does ${n}'s`],
  [/\bDo your\b/, (n) => `Do ${n}'s`], [/\bdo your\b/, (n) => `do ${n}'s`],
  [/\bAre you\b/, (n) => `Is ${n}`], [/\bare you\b/, (n) => `is ${n}`],
  [/\bHave you\b/, (n) => `Has ${n}`], [/\bhave you\b/, (n) => `has ${n}`],
  [/\bDid you\b/, (n) => `Did ${n}`], [/\bdid you\b/, (n) => `did ${n}`],
  [/\bapply to you\b/, (n) => `apply to ${n}`],
  [/\bdescribes your\b/, (n) => `describes ${n}'s`],
  [/\bWhen is your\b/, (n) => `When is ${n}'s`],
  [/\bWhen did you\b/, (n) => `When did ${n}`],
  [/\bHow often do you\b/, (n) => `How often does ${n}`],
  [/\bHow many (.+?) do you\b/, (n, m) => `How many ${m} does ${n}`],
  [/\bHow much (.+?) do you\b/, (n, m) => `How much ${m} does ${n}`],
];

// After the subject: the rest of "you" becomes "they".
const REST = [
  [/\byou're\b/g, "they're"], [/\bYou're\b/g, "They're"],
  [/\byou've\b/g, "they've"], [/\bYou've\b/g, "They've"],
  [/\byourself\b/g, "themselves"],
  [/\byour\b/g, "their"], [/\bYour\b/g, "Their"],
  [/\byou\b/g, "they"], [/\bYou\b/g, "They"],
];

/** A question, hint or sentence written to "you", reworded about `name` (or left as it is). */
export function about(text, name) {
  if (!text || !name) return text;
  let s = text, done = false;
  for (const [re, to] of SUBJECT) {
    const m = s.match(re);
    if (m) { s = s.replace(re, to(name, m[1])); done = true; break; }
  }
  // No question subject: the first "your" names them ("Your teeth" → "Margaret's teeth").
  if (!done) s = s.replace(/\b(Y|y)our\b/, (_, y) => (y === "Y" ? `${name}'s` : `${name}'s`));
  for (const [re, to] of REST) s = s.replace(re, to);
  return s;
}

/** An answer written as the person ("I smoke", "No, I wear full dentures"), reworded as "they". */
// Answers where "they" would read wrongly from a carer.
const CARER_SAYS = { "I don't remember, or never": "Not sure, or never" };
export function theirs(label) {
  if (!label) return label;
  if (CARER_SAYS[label]) return CARER_SAYS[label];
  const s = label
    .replace(/(^|, |or )I'm\b/g, (_, pre) => `${pre}${pre ? "they're" : "They're"}`)
    .replace(/(^|, |or )I\b/g, (_, pre) => `${pre}${pre ? "they" : "They"}`)
    .replace(/\bmy\b/g, "their").replace(/\bMy\b/g, "Their").replace(/\bme\b/g, "them");
  return cap(s);
}

/** A question for a carer: text, hint, none-label and each option reworded. */
export function forCarer(q, name) {
  if (!q || !name) return q;
  const opt = (o) => ({ ...o, label: theirs(o.label), hint: o.hint === "You said you have this" ? `You said ${name} has this` : o.hint && about(o.hint, name) });
  return { ...q, text: about(q.text, name), hint: q.hint && about(q.hint, name), none: q.none && theirs(q.none), options: q.options && q.options.map(opt) };
}


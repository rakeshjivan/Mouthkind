// Dry mouth basics: general self-care that every published guideline gives for a dry mouth.
// The same for every person: nothing here changes with their answers, its order is fixed,
// and nothing is marked "for you". Personal advice comes only from a plan a health
// professional signs. The person chooses what to try; the app doesn't choose for them.
// Colours follow Learn's: peach teeth and check-ups, blue water, green easing dryness,
// amber food, lilac night and habits.
// Product mentions name a type of product and open the Shop, which shows all brands.

export const BASICS = [
  { id: "brush", tone: "peach", when: "Morning and night", text: "Brush with a fluoride toothpaste. Spit, don't rinse.",
    why: "A dry mouth washes away less acid, so teeth decay faster. Fluoride left on the teeth keeps protecting them.",
    routine: [["morning", "Brush with fluoride toothpaste. Spit, don't rinse"], ["night", "Brush with fluoride toothpaste. Spit, don't rinse"]],
    shop: "paste", refs: ["villa2015", "walsh2019"] },
  { id: "between", tone: "peach", when: "Once a day", text: "Clean between your teeth.",
    why: "Floss or small brushes reach where a toothbrush can't, where decay and gum problems often start.",
    routine: [["night", "Clean between your teeth"]], refs: ["featherstone2021"] },
  { id: "water", tone: "blue", when: "Through the day", text: "Sip water often. Carry a bottle with you.",
    why: "Small sips keep the mouth moist. If your doctor has limited how much you drink, keep within that limit.",
    routine: [["day", "Sip water often"]], refs: ["villa2015"] },
  { id: "gum", tone: "green", when: "Through the day", text: "Chew sugar-free gum, or suck sugar-free or xylitol mints.",
    why: "Chewing and sucking get saliva flowing, if your glands still make some.",
    routine: [["day", "Sugar-free gum or mints"]], refs: ["villa2015"] },
  { id: "snacks", tone: "amber", when: "Through the day", text: "Keep sweet and acidic food and drinks to mealtimes.",
    why: "Each sweet or acidic snack or drink starts an acid attack on the teeth, and a dry mouth is slower to recover.",
    routine: [["day", "Sweet and acidic things at mealtimes only"]], refs: ["moynihan2014"] },
  { id: "gel", tone: "green", when: "Before meals and bed", text: "Use a saliva gel or spray.",
    why: "Gels and sprays coat and moisten the mouth for longer than water. Many people use them before eating and at bedtime.",
    routine: [["day", "Saliva gel or spray before meals"], ["night", "Saliva gel or spray at bedtime"]],
    shop: "gel", refs: ["villa2015"] },
  { id: "creme", tone: "peach", when: "After brushing", text: "Protect your teeth with a calcium and phosphate tooth creme.",
    why: "These cremes are smeared on after brushing to help protect teeth from acid. A pharmacist or dentist can also suggest a higher-fluoride toothpaste.",
    routine: [["night", "Tooth creme after brushing"]], shop: "creme", refs: ["featherstone2021"] },
  { id: "night", tone: "lilac", when: "At night", text: "Keep water by the bed, and try a humidifier in the bedroom.",
    why: "Many people's mouths are driest at night and on waking.",
    routine: [["night", "Water by the bed"]], refs: ["villa2015"] },
  { id: "lips", tone: "lilac", when: "At night", text: "Use a lip balm.",
    why: "Dry lips often come with a dry mouth and can crack.",
    routine: [["night", "Lip balm"]], refs: ["villa2015"] },
  { id: "rinse", tone: "lilac", when: "Every day", text: "If you use a mouthwash, choose an alcohol-free one.",
    why: "Alcohol in mouthwash can dry and sting the mouth.", refs: ["villa2015"] },
  { id: "dentist", tone: "peach", when: "Every 6 to 12 months", text: "See a dentist, and tell them your mouth is dry.",
    why: "A dentist can find early decay, check your mouth and tell you what suits you.", refs: ["niceRecall"] },
];

/** The routine for the basics a person chose to try: [{ id, slot, text }]. */
export function basicsRoutine(trying = []) {
  const out = [];
  for (const b of BASICS) {
    if (!trying.includes(b.id)) continue;
    for (const [slot, text] of b.routine || []) out.push({ id: `${slot}.basic-${b.id}`, slot, text });
  }
  return out;
}

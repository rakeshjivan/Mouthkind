// ─── What to expect: the mouth during and after each cancer treatment ──────
// General information, the same for everyone having that treatment. The person chose
// their treatments; nothing here is worked out from their dates, answers or results.
// No product names (cancer is a restricted representation in consumer advertising):
// products are described by type only, and none of this links to the Shop.
//
// Main sources:
// - Chemotherapy timing (first signs 3 to 4 days after a dose, worst days 7 to 14, healing in
//   the week after) and saline rinsing every 4 to 6 hours: NCI PDQ, health professional version.
// - Prevention measures (cryotherapy for bolus 5-FU and high-dose melphalan, photobiomodulation,
//   benzydamine for head and neck radiotherapy, no chlorhexidine for it): MASCC/ISOO 2020 (Elad).
// - Dental care before head and neck radiotherapy, extractions at least 2 weeks before,
//   lifelong osteoradionecrosis risk: ISOO-MASCC-ASCO 2024 (Peterson).
// - Head and neck radiotherapy self-care, rinse recipe, soreness from about the end of week 2,
//   jaw exercises from day 1: Oral Health Alliance 2025; Canberra Health Services.
// - Red flags: Cancer Council Australia 2025.

const t = (text, ...refs) => ({ t: text, refs });

const FEVER = t("A temperature of 38°C or more is an emergency during chemotherapy. Call your treatment team or go to the emergency department straight away.", "healthdirectFN", "ccaMouth2025");
const URGENT = t("Go to the emergency department or call your team straight away for pain you can't control, being unable to eat or drink, bleeding that won't stop, being unable to open your mouth, facial swelling or trouble breathing.", "ccaMouth2025");
const DENTIST_FIRST = t("See your dentist for a full check-up before treatment starts, as early as you can. Problems such as decay, infection or a broken tooth are easiest to fix before treatment.", "ccaMouth2025", "hong2018");

export const EXPECT = {
  rt_hn: {
    title: "Radiotherapy to the head or neck",
    intro: "Radiotherapy to the head or neck can affect the saliva glands, the lining of the mouth and throat, taste, the jaw muscles and the teeth. How much depends on where the treatment is aimed and the dose. Your radiation oncology team can tell you what to expect for your treatment.",
    phases: [
      { when: "Before treatment starts", items: [
        t("See your dentist for a full check-up as soon as your radiotherapy is planned. Teeth that can't be saved are taken out at least 2 weeks before radiotherapy, so the gum heals first.", "peterson2024"),
        t("Ask your dentist about a high-fluoride toothpaste or fluoride trays to use every day. Protecting your teeth now matters for the rest of your life.", "agarwal2022", "peterson2024"),
        t("Your team may show you jaw-opening exercises to start on the first day of treatment.", "ohaRT"),
        t("Check how many fingers fit between your front teeth (the jaw opening check), so any change later is easy to spot.", "nciPdqHp"),
      ] },
      { when: "During treatment", items: [
        t("Taste and saliva often start to change in the first week or two.", "lalla2008"),
        t("Soreness of the mouth and throat (mucositis) usually starts around the end of the second week and builds as the dose adds up. It's often worst in the last weeks of treatment. This is expected, not a sign that something is wrong.", "ohaRT", "lalla2008"),
        t("Rinse 3 to 4 times a day after meals, and more often when sore, with a bland rinse: 1 teaspoon of bicarbonate of soda (and 1 teaspoon of salt if you like) in 1 litre of water. Make it fresh each day.", "ohaRT", "canberraHN"),
        t("Brush gently after meals and at bedtime with a soft brush and a mild fluoride toothpaste. Keep cleaning even when it's sore: a clean mouth heals better.", "hong2019", "ccaMouth2025"),
        t("Your team may suggest an anti-inflammatory mouthwash or low-level laser treatment (photobiomodulation) to reduce soreness. Ask what your centre offers.", "elad2020"),
        t("Avoid alcohol and alcohol-based mouthwashes, smoking and vaping, and spicy, acidic, crunchy or very hot food.", "ccaMouth2025"),
        t("Ask for pain relief early and take it before meals. If eating or swallowing gets hard, a dietitian and speech pathologist can help.", "ccaMouth2025"),
        t("If you wear dentures, leave them out when your mouth is sore.", "ohaRT"),
      ] },
      { when: "After treatment ends", items: [
        t("Soreness is often at its worst for a week or so after the last treatment, then settles over the following weeks.", "ohaRT", "lalla2008"),
        t("Taste usually comes back over weeks to months.", "ohaRT"),
        t("Dryness may improve slowly over the first year or two, especially when treatment spared the saliva glands, but it often doesn't fully return.", "jensen2010", "mercadante2021"),
        t("Keep using a high-fluoride toothpaste or fluoride trays every day, for life. Teeth in a dry mouth can decay quickly, often near the gums.", "agarwal2022", "nciPdqHp"),
        t("Keep up any jaw exercises you were given and check your opening each month. Tell your team if it's getting harder to open: exercises help most when started early.", "shao2020"),
        t("See your dentist regularly, often every 3 to 6 months at first.", "peterson2024"),
      ] },
    ],
    watch: [
      t("Tell every dentist you've had radiotherapy to the head or neck before any treatment, especially a tooth being taken out. The jaw bone in the treated area heals slowly (osteoradionecrosis), and this risk is lifelong.", "peterson2024"),
      URGENT,
    ],
  },
  chemo: {
    title: "Chemotherapy",
    intro: "Chemotherapy affects cells that divide quickly, including the lining of the mouth. Not every chemotherapy causes mouth problems, and some cause more than others. Your team can tell you how likely they are with your treatment.",
    phases: [
      { when: "Before treatment starts", items: [DENTIST_FIRST] },
      { when: "With each cycle", items: [
        t("If soreness happens, the first signs usually appear 3 to 4 days after a dose.", "nciPdqHp"),
        t("Sores are usually worst between days 7 and 14, then heal in the week after.", "nciPdqHp"),
        t("Rinse every 4 to 6 hours while you're awake with a bland rinse, such as salt water or bicarbonate of soda in water.", "nciPdqHp", "ohaRT"),
        t("Brush gently twice a day with a soft brush and a mild fluoride toothpaste. If your gums bleed or your mouth is too sore to brush, rinse instead and tell your team.", "hong2019", "ccaMouth2025"),
        t("For some chemotherapy, such as 5-FU given as a quick injection, sucking ice chips for 30 minutes during the treatment reduces mouth sores. Ask your team if it suits your treatment.", "elad2020"),
        t("White patches that wipe off, or a burning or sore mouth, can be thrush. Tell your team: it's common and treatable.", "lalla2010"),
        t("Taste changes are common and usually recover after treatment ends.", "ccaMouth2025"),
      ] },
    ],
    watch: [FEVER, URGENT],
  },
  transplant: {
    title: "Bone marrow or stem cell transplant",
    intro: "The high-dose treatment before a transplant often causes more mouth soreness than other cancer treatments, so your transplant team will watch your mouth closely.",
    phases: [
      { when: "Before the transplant", items: [
        t("See a dentist as early as possible, so any dental treatment is finished and healed before you're admitted.", "nciPdqHp", "elad2015"),
      ] },
      { when: "In the weeks around the transplant", items: [
        t("Soreness usually starts a few days after the high-dose treatment and is worst in the second week, easing as your blood counts recover.", "nciPdqHp"),
        t("Your team may use treatments to reduce soreness, such as ice chips with some high-dose chemotherapy, low-level laser treatment, or a medicine given by drip.", "elad2020"),
        t("Keep cleaning your mouth gently with a soft brush and rinses, as your team advises. Ask for pain relief early.", "elad2015"),
      ] },
      { when: "In the months and years after", items: [
        t("Months after a transplant from a donor, the immune system can affect the mouth (chronic graft-versus-host disease): white lacy lines, red or sore areas, ulcers, dryness, or stinging with mint toothpaste or spicy food. Tell your transplant team: it can be treated.", "nciPdqHp", "elad2015"),
        t("Keep having regular dental and mouth checks for years, because changes can appear long after the transplant.", "elad2015"),
      ] },
    ],
    watch: [FEVER, URGENT],
  },
  immuno: {
    title: "Immunotherapy",
    intro: "Immunotherapy works by switching on the immune system. Sometimes the immune system also affects healthy parts of the body, including the mouth.",
    phases: [
      { when: "Any time during or after treatment", items: [
        t("A dry mouth, sometimes with dry eyes, can start at any point, even months into treatment or after it ends.", "bitoun2024", "villa2024"),
        t("Other mouth changes include white lacy patches, sore red areas, ulcers or changes in taste.", "villa2024"),
        t("Tell your team as soon as you notice a change rather than waiting for your next appointment. These side effects are treatable, and treatment works best early.", "villa2024"),
        t("Brush twice a day with fluoride toothpaste. A dry mouth raises the risk of tooth decay.", "mercadante2021"),
      ] },
    ],
    watch: [URGENT],
  },
  rai: {
    title: "Radioactive iodine",
    intro: "Radioactive iodine is taken up by the saliva glands as well as the thyroid, so it can affect saliva.",
    phases: [
      { when: "In the days and weeks after", items: [
        t("The saliva glands in front of the ears and under the jaw can become sore or swollen, and saliva can reduce.", "sunavala2022"),
        t("Follow your team's advice about drinking fluids and about sour sweets, as the timing they recommend can differ between centres."),
      ] },
      { when: "In the months after", items: [
        t("For some people dryness lasts, or appears months later. Do your dry mouth assessment again in a few months so you can see any change.", "sunavala2022"),
        t("Brush twice a day with fluoride toothpaste, and see your dentist regularly.", "mercadante2021"),
      ] },
    ],
    watch: [],
  },
  bone: {
    title: "Bone-strengthening medicines",
    intro: "Medicines such as denosumab and zoledronic acid protect the bones. Rarely, the jaw bone can fail to heal after a tooth is taken out (osteonecrosis of the jaw). The risk is higher with the doses used in cancer care than with those used for osteoporosis.",
    phases: [
      { when: "Before you start", items: [
        t("See your dentist for a full check-up before your first dose if you can, so teeth that need to come out are taken out and healed first.", "yarom2019"),
      ] },
      { when: "While you have them, and for years after", items: [
        t("Tell every dentist you have them before any extraction, implant or gum surgery. Show them your dental alert card.", "yarom2019"),
        t("Keep your teeth and gums healthy so extractions aren't needed: fluoride toothpaste twice a day and regular check-ups.", "yarom2019"),
        t("Don't stop these medicines without talking to your doctor.", "ruggiero2022"),
      ] },
    ],
    watch: [t("Tell your dentist or team within days about bone showing in the mouth, jaw pain or swelling, a loose tooth, or a numb lip or chin.", "yarom2019")],
  },
  surgery: {
    title: "Surgery to the mouth, jaw or throat",
    intro: "Recovery depends on the operation. Your surgical team will tell you what to expect for yours.",
    phases: [
      { when: "In the days and weeks after", items: [
        t("Pain and swelling usually last several days. Numbness of the lip, tongue or cheek is possible.", "ccnswHNSurgery"),
        t("Eating usually moves from liquids to puréed food, then soft food. A feeding tube may be used for a while so the area can heal.", "ccnswHNSurgery"),
        t("A speech pathologist will help with speech and swallowing.", "ccnswHNSurgery"),
        t("Keep your mouth clean as your surgical team advises: usually gentle rinses at first, then gentle brushing around the healing area."),
      ] },
      { when: "If radiotherapy follows", items: [
        t("See your dentist before radiotherapy starts, so any teeth that need treatment are dealt with first.", "peterson2024"),
      ] },
    ],
    watch: [URGENT],
  },
  rt_other: {
    title: "Radiotherapy to another part of the body",
    intro: "Radiotherapy away from the head and neck doesn't usually affect the mouth directly, because the saliva glands aren't in the treated area.",
    phases: [
      { when: "During and after", items: [
        t("Radiotherapy to the chest can make swallowing sore for a while. Tell your team if it hurts to swallow.", "ccaMouth2025"),
        t("If you're also having chemotherapy, or you're tired and eating less, keep brushing twice a day with fluoride toothpaste and sip water often.", "ccaMouth2025"),
      ] },
    ],
    watch: [],
  },
  other: {
    title: "Other cancer treatments",
    intro: "Some targeted therapies and hormone treatments can cause mouth sores or a dry mouth. Your team can tell you whether yours does.",
    phases: [
      { when: "During treatment", items: [
        DENTIST_FIRST,
        t("Brush gently twice a day with a soft brush and fluoride toothpaste, and rinse several times a day.", "ccaMouth2025"),
        t("Tell your treatment team about any mouth pain, sores or changes. For some targeted therapies, a steroid mouthwash from your team can prevent sores.", "ccaMouth2025", "rugo2017"),
      ] },
    ],
    watch: [URGENT],
  },
};

// Order shown, by how much each treatment usually affects the mouth.
const ORDER = ["rt_hn", "transplant", "chemo", "immuno", "rai", "bone", "surgery", "rt_other", "other"];

/** The general "What to expect" sections for the treatments the person chose. */
export function expectFor(treatments = []) {
  const has = new Set(treatments);
  const ids = ORDER.filter((id) => has.has(id) && !(id === "rt_other" && has.has("rt_hn")));
  return (ids.length ? ids : ["other"]).map((id) => ({ id, ...EXPECT[id] }));
}

/** Short name for the Today card: "chemotherapy", "chemotherapy and radiotherapy". */
export const expectLabel = (sections) => {
  const short = { rt_hn: "radiotherapy", rt_other: "radiotherapy", chemo: "chemotherapy", transplant: "your transplant", immuno: "immunotherapy", rai: "radioactive iodine", bone: "bone-strengthening medicines", surgery: "surgery", other: "your treatment" };
  const names = [...new Set(sections.map((s) => short[s.id]))];
  return names.length <= 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
};

// Mouth sores (mucositis): what it is and what helps. General information for anyone having a
// treatment that can cause it. Shown in What to expect, never beside products.
export const MUCOSITIS = {
  title: "Mouth sores (mucositis)",
  what: [
    t("Mucositis is soreness and breakdown of the lining of the mouth and throat caused by chemotherapy or radiotherapy. It usually starts as redness or a burning feeling and can become ulcers that make eating, drinking and talking painful.", "lalla2008", "nciPdqHp"),
    t("It's most common with radiotherapy to the head or neck and with the high-dose treatment before a transplant, and happens with some chemotherapy. It heals once the treatment that caused it finishes.", "lalla2008", "elad2020"),
  ],
  help: [
    t("Keep your mouth clean: brush gently after meals and at bedtime with a soft brush and a mild fluoride toothpaste. Keep flossing gently if you usually do, unless your team says not to.", "hong2019", "ccaMouth2025"),
    t("Rinse often, after meals and every few hours while awake, with a bland rinse: 1 teaspoon of bicarbonate of soda (and 1 teaspoon of salt if you like) in 1 litre of water, made fresh each day.", "ohaRT", "nciPdqHp"),
    t("Avoid alcohol-based mouthwashes, alcohol and smoking or vaping.", "ccaMouth2025"),
    t("Ask for pain relief early, and take it before meals. Your team can also prescribe numbing or anti-inflammatory mouthwashes, or stronger pain relief if needed.", "elad2020", "ohaRT"),
    t("Choose soft, moist food that's cool or lukewarm: soup, yoghurt, custard, scrambled eggs, mashed vegetables. Avoid spicy, salty, acidic, crunchy or very hot food. A straw can help with drinks.", "ccaMouth2025"),
    t("If eating is hard, ask to see a dietitian. Nutritional drinks can help you keep your strength up.", "ccaMouth2025"),
    t("Keep your lips moist with a lip balm. Take dentures out when your mouth is sore, and clean them every day.", "ccaMouth2025", "ohaRT"),
    t("Ask your team what they offer to prevent sores with your treatment, such as ice chips during some chemotherapy, low-level laser treatment, or an anti-inflammatory mouthwash during head and neck radiotherapy.", "elad2020"),
    t("Record how sore your mouth is in your mouth diary, so your team can see how you're going."),
  ],
  tell: t("Tell your team the same day if you can't eat or drink, the pain isn't controlled, you see white patches, or your mouth bleeds. A temperature of 38°C or more during chemotherapy is an emergency.", "ccaMouth2025", "healthdirectFN"),
};
const MUCO_TX = ["rt_hn", "chemo", "transplant", "other"];
export const showMucositis = (treatments = []) => treatments.some((x) => MUCO_TX.includes(x));

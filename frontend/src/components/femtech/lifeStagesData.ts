export const LIFE_STAGES_LANGUAGE_CODES = ["en", "te", "hi"] as const;
export type LifeStagesLanguage = (typeof LIFE_STAGES_LANGUAGE_CODES)[number];

export const LIFE_STAGE_ORDER = [
  "childhood",
  "puberty",
  "young-adulthood",
  "reproductive-years",
  "pregnancy",
  "postpartum",
  "menopause",
] as const;

export type LifeStageId = (typeof LIFE_STAGE_ORDER)[number];

export interface LifeStageSection {
  title: string;
  points: [string, string, string];
}

export interface PregnancyTrimester {
  title: string;
  weeks: string;
  development: string;
  body: string;
}

export interface FemtechLifeStage {
  id: LifeStageId;
  number: string;
  title: string;
  chapter: string;
  introduction: string;
  image: string;
  imageAlt: string;
  sections: {
    whatHappens: LifeStageSection;
    bodyChanges: LifeStageSection;
    wellbeing: LifeStageSection;
    healthAwareness: LifeStageSection;
    helpfulGuidance: LifeStageSection;
    professionalCare: LifeStageSection;
  };
  pregnancyTimeline?: [PregnancyTrimester, PregnancyTrimester, PregnancyTrimester];
  references: { label: string; href: string }[];
}

export interface LifeStagesLocale {
  languageName: string;
  languageLabel: string;
  title: string;
  subtitle: string;
  journeyEyebrow: string;
  journeyTitle: string;
  journeyDescription: string;
  choiceNote: string;
  stageNumber: string;
  exploreMore: string;
  openStage: string;
  viewJourney: string;
  backToJourney: string;
  backToOverview: string;
  previousStage: string;
  nextStage: string;
  possibleNext: string;
  introduction: string;
  pregnancyTimeline: string;
  trimesterDescription: string;
  sources: string;
  openReference: string;
  educationNote: string;
  noStageFound: string;
  sections: {
    whatHappens: string;
    bodyChanges: string;
    wellbeing: string;
    healthAwareness: string;
    helpfulGuidance: string;
    professionalCare: string;
  };
  stages: Record<LifeStageId, FemtechLifeStage>;
}

const referenceLinks = {
  childSafety: {
    en: { label: "NSPCC · PANTS body-safety guidance", href: "https://www.nspcc.org.uk/keeping-children-safe/support-for-parents/pants-underwear-rule/" },
    te: { label: "NSPCC · శరీర భద్రత మార్గదర్శకం", href: "https://www.nspcc.org.uk/keeping-children-safe/support-for-parents/pants-underwear-rule/" },
    hi: { label: "NSPCC · शरीर की सुरक्षा संबंधी मार्गदर्शन", href: "https://www.nspcc.org.uk/keeping-children-safe/support-for-parents/pants-underwear-rule/" },
  },
  puberty: {
    en: { label: "NHS · Starting your periods", href: "https://www.nhs.uk/conditions/periods/starting-periods/" },
    te: { label: "NHS · మొదటి నెలసరి", href: "https://www.nhs.uk/conditions/periods/starting-periods/" },
    hi: { label: "NHS · पहली माहवारी", href: "https://www.nhs.uk/conditions/periods/starting-periods/" },
  },
  menstrualCycle: {
    en: { label: "Office on Women's Health · Menstrual cycle", href: "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle" },
    te: { label: "Office on Women's Health · నెలసరి చక్రం", href: "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle" },
    hi: { label: "Office on Women's Health · मासिक धर्म चक्र", href: "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle" },
  },
  pregnancy: {
    en: { label: "NHS · Pregnancy week by week", href: "https://www.nhs.uk/pregnancy/week-by-week/" },
    te: { label: "NHS · గర్భధారణలో శిశువు ఎదుగుదల", href: "https://www.nhs.uk/pregnancy/week-by-week/" },
    hi: { label: "NHS · गर्भावस्था में शिशु का विकास", href: "https://www.nhs.uk/pregnancy/week-by-week/" },
  },
  prenatalCare: {
    en: { label: "NHS · Your antenatal appointments", href: "https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-appointments/" },
    te: { label: "NHS · గర్భధారణ సంరక్షణ అపాయింట్‌మెంట్లు", href: "https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-appointments/" },
    hi: { label: "NHS · गर्भावस्था देखभाल की मुलाक़ातें", href: "https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-appointments/" },
  },
  postpartum: {
    en: { label: "NHS · Your body after the birth", href: "https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/your-body/" },
    te: { label: "NHS · ప్రసవం తర్వాత శరీరంలో మార్పులు", href: "https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/your-body/" },
    hi: { label: "NHS · प्रसव के बाद शरीर में बदलाव", href: "https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/your-body/" },
  },
  menopause: {
    en: { label: "NHS · Menopause and perimenopause", href: "https://www.nhs.uk/conditions/menopause-and-perimenopause/" },
    te: { label: "NHS · పెరిమెనోపాజ్ మరియు మెనోపాజ్", href: "https://www.nhs.uk/conditions/menopause-and-perimenopause/" },
    hi: { label: "NHS · पेरिमेनोपॉज़ और मेनोपॉज़", href: "https://www.nhs.uk/conditions/menopause-and-perimenopause/" },
  },
} as const;

const sharedVisuals: Record<
  LifeStageId,
  { number: string; image: string }
> = {
  childhood: {
    number: "01",
    image: "/femtech/life-stages-illustrated/stage-childhood.svg",
  },
  puberty: {
    number: "02",
    image: "/femtech/life-stages-illustrated/stage-adolescence.jpg",
  },
  "young-adulthood": {
    number: "03",
    image: "/femtech/life-stages-illustrated/stage-adulthood.jpg",
  },
  "reproductive-years": {
    number: "04",
    image: "/femtech/life-stages-illustrated/stage-adulthood.jpg",
  },
  pregnancy: {
    number: "05",
    image: "/femtech/life-stages-illustrated/stage-pregnancy-v2.jpg",
  },
  postpartum: {
    number: "06",
    image: "/femtech/life-stages-illustrated/stage-postpartum-v2.jpg",
  },
  menopause: {
    number: "07",
    image: "/femtech/life-stages-illustrated/stage-menopause.jpg",
  },
};

const localizedImageAlts: Record<
  keyof typeof referenceLinks.childSafety,
  Record<LifeStageId, string>
> = {
  en: {
    childhood: "Smiling young girl resting her cheek on her hand outdoors",
    puberty: "Teenage student in a school uniform and backpack smiling outdoors",
    "young-adulthood": "Young woman smiling in a garden",
    "reproductive-years": "Adult woman wearing a white coat and stethoscope",
    pregnancy: "Expectant mother in pink gently holding her baby bump outdoors",
    postpartum: "Mother smiling at her baby in her arms",
    menopause: "Mature woman with silver hair smiling outdoors",
  },
  te: {
    childhood: "బయట చెంపపై చేయి పెట్టుకుని చిరునవ్వుతో ఉన్న చిన్నారి",
    puberty: "పాఠశాల దుస్తులు, బ్యాగ్‌తో బయట చిరునవ్వుతో ఉన్న టీనేజ్ విద్యార్థిని",
    "young-adulthood": "తోటలో చిరునవ్వుతో ఉన్న యువతి",
    "reproductive-years": "తెల్ల కోటు, స్టెతస్కోప్ ధరించిన వయోజన మహిళ",
    pregnancy: "గులాబీ దుస్తుల్లో బేబీ బంప్‌ను మృదువుగా పట్టుకున్న గర్భిణి",
    postpartum: "తన చేతుల్లోని బిడ్డను చూసి చిరునవ్వుతో ఉన్న తల్లి",
    menopause: "వెండి రంగు జుట్టుతో బయట చిరునవ్వుతో ఉన్న పరిపక్వ మహిళ",
  },
  hi: {
    childhood: "बाहर गाल पर हाथ रखकर मुस्कुराती छोटी लड़की",
    puberty: "स्कूल यूनिफॉर्म और बैग में बाहर मुस्कुराती किशोरी",
    "young-adulthood": "बगीचे में मुस्कुराती युवा महिला",
    "reproductive-years": "सफेद कोट और स्टेथोस्कोप पहनी वयस्क महिला",
    pregnancy: "गुलाबी कपड़ों में अपने बेबी बंप को सहलाती गर्भवती महिला",
    postpartum: "अपनी गोद में बच्चे को देखकर मुस्कुराती माँ",
    menopause: "चांदी जैसे बालों वाली परिपक्व महिला बाहर मुस्कुराती हुई",
  },
};

function stage(
  language: keyof typeof referenceLinks.childSafety,
  id: LifeStageId,
  content: Omit<FemtechLifeStage, "id" | "number" | "image" | "imageAlt">
): FemtechLifeStage {
  return {
    id,
    ...sharedVisuals[id],
    imageAlt: localizedImageAlts[language][id],
    ...content,
  };
}

export const LIFE_STAGES_LOCALES: Record<LifeStagesLanguage, LifeStagesLocale> = {
  en: {
    languageName: "English",
    languageLabel: "Learn in your language",
    title: "Every Stage of Her Life. Every Change. Every Story.",
    subtitle:
      "Explore how the body grows, changes and evolves through different stages of life. Understand what happens, what to expect and how to care for yourself.",
    journeyEyebrow: "A life in chapters",
    journeyTitle: "Explore the journey, your way",
    journeyDescription:
      "Move through seven illustrated chapters, or open any one on its own.",
    choiceNote:
      "These are possible life experiences, not required steps. Pregnancy and motherhood are not part of everyone's story.",
    stageNumber: "Stage",
    exploreMore: "Explore More",
    openStage: "Open stage guide",
    viewJourney: "View the full journey",
    backToJourney: "Back to the journey",
    backToOverview: "Life Stages overview",
    previousStage: "Previous stage",
    nextStage: "Next stage",
    possibleNext: "Another chapter to explore",
    introduction: "Introduction",
    pregnancyTimeline: "A general pregnancy timeline",
    trimesterDescription:
      "Development varies from pregnancy to pregnancy. This overview is educational and does not predict an individual baby's development.",
    sources: "Trusted learning sources",
    openReference: "Open reference",
    educationNote:
      "FemTech provides general education, not personal medical advice, diagnosis, or a measure of hormone levels.",
    noStageFound: "This life-stage guide could not be found.",
    sections: {
      whatHappens: "What happens during this stage?",
      bodyChanges: "Common physical changes",
      wellbeing: "Emotional wellbeing",
      healthAwareness: "Health awareness",
      helpfulGuidance: "Helpful guidance",
      professionalCare: "When to seek professional care",
    },
    stages: {
      childhood: stage("en", "childhood", {
        title: "Childhood: Growing Up",
        chapter: "Early foundations",
        introduction:
          "A safe, supportive start can help children feel at home in their bodies. Learning simple, correct body language and boundaries can make later questions easier to ask.",
        sections: {
          whatHappens: { title: "Growing and learning", points: ["Children grow at different rates; there is no single timetable for development.", "Knowing the names and basic functions of body parts builds everyday body awareness.", "Puberty can be introduced as a normal future change, without pressure to grow up quickly."] },
          bodyChanges: { title: "Early changes", points: ["Height, weight, coordination, and body shape change gradually through childhood.", "Some children notice early developmental changes before others; timing varies.", "A trusted adult or clinician can help answer questions about changes that feel unexpected."] },
          wellbeing: { title: "Confidence and feelings", points: ["Calm, age-appropriate conversations can reduce confusion and shame.", "Children can be taught that private body parts belong to them and deserve respect.", "Adults can listen without judgement and reassure children that questions are welcome."] },
          healthAwareness: { title: "Boundaries and safety", points: ["Teach a child that they may say no to unwanted touch, even with someone they know.", "Identify trusted adults and explain how to ask for help if a boundary is crossed.", "Use clear, age-appropriate language about privacy, consent, and safe or unsafe situations."] },
          helpfulGuidance: { title: "Preparing for puberty", points: ["Answer questions with simple, honest information suited to the child's age.", "Explain that puberty happens over time and at different ages for different people.", "Keep period products and practical information available before they are needed."] },
          professionalCare: { title: "When to ask for support", points: ["Ask a pediatric healthcare professional about development that seems unusually early or delayed.", "Seek help if a child describes unsafe touch, feels frightened, or needs protection.", "A school health professional can help start a supportive conversation when a child has questions."] },
        },
        references: [referenceLinks.childSafety.en],
      }),
      puberty: stage("en", "puberty", {
        title: "Puberty & First Period",
        chapter: "A new body rhythm",
        introduction:
          "Puberty is a gradual transition shaped by hormones. A first period is one part of it—not a test, a milestone everyone reaches at the same age, or something to be ashamed of.",
        sections: {
          whatHappens: { title: "What puberty can bring", points: ["The brain and body begin sending hormonal signals that support development.", "Menstruation starts when the uterine lining sheds; the first periods may be irregular.", "Puberty and the first period arrive at different times for different people."] },
          bodyChanges: { title: "Changes you may notice", points: ["Breast development, body hair, growth spurts, and skin changes can happen in varying order.", "Vaginal discharge may appear before the first period as part of normal development.", "Cramps, flow, and period length differ; early cycles can take time to settle."] },
          wellbeing: { title: "Feelings and support", points: ["Mood and energy can shift, but every feeling should not automatically be blamed on hormones.", "Privacy, reassurance, and a trusted adult can make new experiences feel less overwhelming.", "Periods are a normal body function and do not limit a person's worth or ability."] },
          healthAwareness: { title: "Menstrual care basics", points: ["Pads, period underwear, or other suitable products can be changed regularly and comfortably.", "Wash the external genital area gently; avoid putting scented products inside the vagina.", "Record dates only if useful; early cycle timing is often variable."] },
          helpfulGuidance: { title: "Getting ready", points: ["Keep a period product and spare underwear in a small pouch if that feels helpful.", "Ask a trusted adult, school nurse, or clinician questions without embarrassment.", "A warm compress and rest may ease mild cramps; persistent pain deserves attention."] },
          professionalCare: { title: "When to ask for care", points: ["Ask a clinician about severe pain, very heavy bleeding, or symptoms that disrupt daily life.", "Seek guidance if periods have not started by age 15 or within about three years after breast development begins.", "Talk to a healthcare professional about any concern that feels important to you."] },
        },
        references: [referenceLinks.puberty.en],
      }),
      "young-adulthood": stage("en", "young-adulthood", {
        title: "Adolescence & Young Adulthood",
        chapter: "Learning your patterns",
        introduction:
          "The teen years and early adulthood can bring changing routines, relationships, and cycle patterns. There is no one way to experience this stage or to define wellbeing.",
        sections: {
          whatHappens: { title: "Cycles and hormones", points: ["A menstrual cycle is counted from the first day of one period to the first day of the next.", "Estrogen, progesterone, FSH, and LH change in coordinated patterns, but they cannot be read from symptoms alone.", "Cycle length can vary, particularly in the years after periods first begin."] },
          bodyChanges: { title: "Common experiences", points: ["Bleeding, cramps, breast tenderness, skin changes, or energy shifts may vary across cycles.", "Stress, illness, sleep, intense exercise, and some medicines can affect timing.", "A symptom or cycle pattern by itself does not identify a hormone level or condition."] },
          wellbeing: { title: "Emotional wellbeing", points: ["Mood, stress, sleep, relationships, and physical health can influence one another.", "Gentle movement, rest, nourishing meals, and supportive relationships can help overall wellbeing.", "If distress is persistent, it deserves care rather than blame or dismissal as 'just hormones.'"] },
          healthAwareness: { title: "Notice without judging", points: ["A simple record of dates and symptoms may help you explain changes to a clinician.", "Calendar predictions cannot confirm ovulation, fertility, or hormone levels.", "Severe period pain or bleeding that affects school, work, or daily life merits discussion."] },
          helpfulGuidance: { title: "Everyday menstrual care", points: ["Choose period products that feel comfortable and follow their use and change instructions.", "There is no need to match your cycle to another person's or to a fixed 28-day pattern.", "For contraception, sexual health, or fertility questions, seek individualized professional guidance."] },
          professionalCare: { title: "When to ask for care", points: ["Seek help for persistent cycle changes, very heavy bleeding, severe pain, or bleeding between periods.", "Talk with a clinician if emotional or physical symptoms interfere with daily life.", "Get urgent medical help for sudden severe symptoms or any immediate safety concern."] },
        },
        references: [referenceLinks.menstrualCycle.en],
      }),
      "reproductive-years": stage("en", "reproductive-years", {
        title: "Reproductive Years",
        chapter: "Health on your terms",
        introduction:
          "The reproductive years are not a single life plan. Menstrual health, relationships, contraception, fertility, and personal choices differ, and pregnancy is not a requirement.",
        sections: {
          whatHappens: { title: "Cycle and hormones", points: ["The menstrual cycle involves communication between the brain, ovaries, and uterus.", "Cycle phases overlap in a changing pattern; length and flow naturally vary.", "Hormone levels cannot be determined from an app, a calendar, or how someone feels."] },
          bodyChanges: { title: "Common cycle changes", points: ["Flow, cramps, discharge, skin, and energy may change over time.", "Stress, illness, medicines, and major life changes may influence cycle timing.", "Fertility changes with age and individual health; a general guide cannot estimate a person's chance of pregnancy."] },
          wellbeing: { title: "Cycle-related wellbeing", points: ["Symptoms can affect work, relationships, sleep, or daily plans and deserve to be taken seriously.", "Rest, supportive routines, and compassionate self-care may help, but they do not replace needed care.", "People may choose many different paths around relationships, fertility, or parenting."] },
          healthAwareness: { title: "Know what is personal", points: ["Cycle tracking can help describe patterns but cannot diagnose a condition or confirm ovulation.", "Contraception options and reproductive goals are individual decisions.", "Persistent or sudden changes deserve context from a qualified healthcare professional."] },
          helpfulGuidance: { title: "Useful next steps", points: ["Write down questions and the changes you have noticed before a health appointment.", "Ask about screening, contraception, fertility, or symptoms that matter to you.", "Use reliable health sources and be cautious of products promising to balance hormones."] },
          professionalCare: { title: "When to ask for care", points: ["Seek care for very heavy bleeding, severe pain, bleeding after sex, or ongoing cycle changes.", "Get prompt advice for symptoms that are new, worsening, or interrupt daily life.", "A qualified clinician can discuss personal fertility and reproductive health questions."] },
        },
        references: [referenceLinks.menstrualCycle.en],
      }),
      pregnancy: stage("en", "pregnancy", {
        title: "Pregnancy & Childbirth",
        chapter: "Care through change",
        introduction:
          "Pregnancy can bring major changes, questions, and many different feelings. This guide offers general learning only; antenatal care and individual advice come from a qualified maternity professional.",
        sections: {
          whatHappens: { title: "Pregnancy and birth", points: ["Pregnancy is commonly described in three trimesters, each with broad developmental themes.", "Fetal development and the pregnant person's experience vary; a timeline cannot predict an individual pregnancy.", "Birth preparation may include learning about choices, support people, and where to get care."] },
          bodyChanges: { title: "Common body changes", points: ["Nausea, tiredness, breast changes, appetite shifts, and changing energy can occur.", "Later pregnancy may bring changes in movement, sleep, digestion, and comfort.", "Not everyone experiences the same symptoms, and symptom patterns do not confirm wellbeing."] },
          wellbeing: { title: "Emotional wellbeing", points: ["Excitement, worry, uncertainty, or mixed feelings can all happen.", "Supportive relationships and conversations with maternity professionals can help.", "Ongoing distress or feeling unsafe deserves timely, compassionate support."] },
          healthAwareness: { title: "Prenatal care matters", points: ["Antenatal visits offer check-ins, screening discussions, and time for questions.", "Medication, supplements, and health conditions should be discussed with a clinician.", "Educational content cannot monitor fetal growth or replace urgent or routine maternity care."] },
          helpfulGuidance: { title: "Preparing with support", points: ["Ask your maternity team what to expect at visits and how to contact them between appointments.", "Discuss birth preferences while staying open to changing needs and clinical advice.", "Choose trusted, evidence-based sources rather than comparing one pregnancy with another."] },
          professionalCare: { title: "When to contact maternity care", points: ["Follow your care team's instructions for urgent symptoms and after-hours support.", "Seek prompt advice for bleeding, severe pain, fluid leakage, severe headache, or reduced fetal movement when movement is usually felt.", "Call local emergency services for a life-threatening emergency."] },
        },
        pregnancyTimeline: [
          { title: "First trimester", weeks: "Weeks 1–12", development: "Early development begins and major structures start forming. The timing and details differ; clinical assessment is individual.", body: "Hormonal changes may bring fatigue, nausea, breast tenderness, or no noticeable symptoms." },
          { title: "Second trimester", weeks: "Weeks 13–27", development: "Growth and development continue. Some people begin to feel movement during this broad period; timing varies.", body: "Energy, appetite, movement, and body shape can change in different ways." },
          { title: "Third trimester", weeks: "Week 28 to birth", development: "The fetus continues to grow and mature. The timing and position of birth cannot be predicted by this overview.", body: "Sleep, movement, and physical comfort may shift as the body prepares for birth." },
        ],
        references: [referenceLinks.pregnancy.en, referenceLinks.prenatalCare.en],
      }),
      postpartum: stage("en", "postpartum", {
        title: "Postpartum & Motherhood",
        chapter: "Recovery and new rhythms",
        introduction:
          "The time after birth can include healing, feeding decisions, newborn care, and changing emotions. Recovery is individual, and there is no single right way to become a parent or to feel.",
        sections: {
          whatHappens: { title: "Recovery after birth", points: ["The body heals after pregnancy and birth, and recovery can take time.", "Bleeding, soreness, pelvic changes, and shifts in sleep or energy may occur.", "Feeding a baby can involve breastfeeding, formula, or a combination; support should respect the parent's choice."] },
          bodyChanges: { title: "Physical changes", points: ["Post-birth bleeding and uterine recovery change over time.", "Breast or chest changes, pelvic-floor symptoms, and incision healing may need follow-up.", "The body does not need to return to a particular shape or timeline."] },
          wellbeing: { title: "Emotional wellbeing", points: ["Joy, exhaustion, worry, sadness, or mixed emotions may be part of adjustment.", "Practical help, rest, and non-judgmental support can matter.", "Persistent low mood, anxiety, intrusive thoughts, or feeling unable to cope deserve timely support."] },
          healthAwareness: { title: "Care for parent and baby", points: ["Postnatal visits are a chance to discuss recovery, feeding, contraception, and questions.", "A newborn's care needs are individual; ask a pediatric or maternity professional for guidance.", "If breastfeeding is painful or difficult, a lactation professional or clinician may help."] },
          helpfulGuidance: { title: "Support that fits", points: ["Accept practical help with meals, rest, or household tasks when available.", "Keep contact information for your maternity team and the baby's healthcare provider.", "There is no shame in choosing or changing a feeding approach that works for your family."] },
          professionalCare: { title: "When to seek care", points: ["Contact a clinician for fever, worsening pain, very heavy bleeding, wound concerns, or other worrying changes.", "Seek prompt mental-health support if distress persists or makes daily care difficult.", "If you or someone else is in immediate danger, contact local emergency services or crisis support now."] },
        },
        references: [referenceLinks.postpartum.en],
      }),
      menopause: stage("en", "menopause", {
        title: "Perimenopause & Menopause",
        chapter: "A changing season",
        introduction:
          "Perimenopause is the transition before menopause. Experiences are varied, and menopause is a normal life stage—not a personal failing or a condition that can be measured by this guide.",
        sections: {
          whatHappens: { title: "Understanding the transition", points: ["Hormone patterns change during perimenopause, and periods may become less predictable.", "Menopause is generally reached after 12 months without a menstrual period when no other cause explains it.", "The age, duration, and experience of the transition differ from person to person."] },
          bodyChanges: { title: "Common physical changes", points: ["Some people notice hot flushes, night sweats, sleep changes, or vaginal and urinary symptoms.", "Changes in periods, energy, or sexual comfort may occur, but not everyone has the same symptoms.", "Other health conditions can cause similar symptoms, so self-diagnosis is not reliable."] },
          wellbeing: { title: "Sleep and emotional wellbeing", points: ["Sleep disruption, stress, and mood changes can affect day-to-day wellbeing.", "Support, movement, and routines may help overall health, while treatment choices are personal.", "Symptoms that affect daily life are valid reasons to ask for help."] },
          healthAwareness: { title: "Healthy ageing", points: ["Regular preventive care remains important through and after the transition.", "A clinician can discuss bone, heart, sexual, and mental health in the context of personal history.", "Bleeding after menopause should be assessed by a healthcare professional."] },
          helpfulGuidance: { title: "Finding support", points: ["Track changes only if it helps you explain concerns or preferences.", "Ask about the benefits and risks of available symptom-support options.", "Reliable care should be respectful of your goals, identity, and health history."] },
          professionalCare: { title: "When to seek care", points: ["Talk with a clinician when symptoms disturb sleep, work, relationships, or daily life.", "Seek assessment for bleeding after menopause or any symptom that is new or concerning.", "A healthcare professional can help distinguish menopause symptoms from other causes."] },
        },
        references: [referenceLinks.menopause.en],
      }),
    },
  },
  te: {
    languageName: "తెలుగు",
    languageLabel: "మీ భాషలో నేర్చుకోండి",
    title: "ఆమె జీవితంలోని ప్రతి దశ. ప్రతి మార్పు. ప్రతి కథ.",
    subtitle:
      "జీవితంలోని వేర్వేరు దశల్లో శరీరం ఎలా పెరుగుతుందో, మారుతుందో తెలుసుకోండి. ఏమి జరుగుతుంది, ఏమి ఎదురుకావచ్చు, మీ ఆరోగ్యాన్ని ఎలా చూసుకోవాలో తెలుసుకోండి.",
    journeyEyebrow: "జీవితం — ఒక్కో అధ్యాయం",
    journeyTitle: "మీకు నచ్చిన విధంగా ఈ ప్రయాణాన్ని అన్వేషించండి",
    journeyDescription:
      "చిత్రాలతో రూపొందించిన ఏడు అధ్యాయాలను చూడండి లేదా మీకు కావలసిన దశను నేరుగా తెరవండి.",
    choiceNote:
      "ఇవి జీవితంలో ఎదురయ్యే అవకాశాలు మాత్రమే; తప్పనిసరి దశలు కావు. ప్రతి ఒక్కరి జీవితంలో గర్భధారణ లేదా మాతృత్వం ఉండాల్సిన అవసరం లేదు.",
    stageNumber: "దశ",
    exploreMore: "మరింత తెలుసుకోండి",
    openStage: "దశ మార్గదర్శిని తెరవండి",
    viewJourney: "పూర్తి ప్రయాణాన్ని చూడండి",
    backToJourney: "జీవిత ప్రయాణానికి తిరిగి వెళ్లండి",
    backToOverview: "జీవిత దశల పరిచయం",
    previousStage: "మునుపటి దశ",
    nextStage: "తదుపరి దశ",
    possibleNext: "మీరు చూడగల మరో అధ్యాయం",
    introduction: "పరిచయం",
    pregnancyTimeline: "గర్భధారణలో సాధారణ కాలక్రమం",
    trimesterDescription:
      "ప్రతి గర్భధారణలో ఎదుగుదల వేర్వేరుగా ఉంటుంది. ఈ సమాచారం విద్యాపరమైనది మాత్రమే; వ్యక్తిగత శిశువు ఎదుగుదలను అంచనా వేయదు.",
    sources: "నమ్మదగిన సమాచార వనరులు",
    openReference: "వనరును తెరవండి",
    educationNote:
      "FemTech సాధారణ విద్యా సమాచారాన్ని మాత్రమే అందిస్తుంది; ఇది వ్యక్తిగత వైద్య సలహా, నిర్ధారణ లేదా హార్మోన్ స్థాయిల కొలత కాదు.",
    noStageFound: "ఈ జీవిత దశ మార్గదర్శిని కనబడలేదు.",
    sections: {
      whatHappens: "ఈ దశలో ఏమి జరుగుతుంది?",
      bodyChanges: "సాధారణ శారీరక మార్పులు",
      wellbeing: "భావోద్వేగ ఆరోగ్యం",
      healthAwareness: "ఆరోగ్య అవగాహన",
      helpfulGuidance: "ఉపయోగకరమైన సూచనలు",
      professionalCare: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి",
    },
    stages: {
      childhood: stage("te", "childhood", {
        title: "బాల్యం: ఎదుగుదల",
        chapter: "ప్రారంభ పునాది",
        introduction:
          "భద్రత, ఆదరణ ఉన్న వాతావరణం పిల్లలకు తమ శరీరంపై అవగాహన పెంచుతుంది. శరీర భాగాల పేర్లు, వ్యక్తిగత హద్దుల గురించి సరళంగా మాట్లాడటం భవిష్యత్తులో సందేహాలు అడగడానికి సహాయపడుతుంది.",
        sections: {
          whatHappens: { title: "ఎదుగుదల మరియు నేర్చుకోవడం", points: ["పిల్లలు వేర్వేరు వేగాల్లో ఎదుగుతారు; అభివృద్ధికి ఒకే కాలపట్టిక ఉండదు.", "శరీర భాగాల పేర్లు, ప్రాథమిక పనులు తెలుసుకోవడం శరీర అవగాహనను పెంచుతుంది.", "యుక్తవయస్సు మార్పులు సహజమని ముందుగానే, ఒత్తిడి లేకుండా పరిచయం చేయవచ్చు."] },
          bodyChanges: { title: "ప్రారంభ మార్పులు", points: ["బాల్యంలో ఎత్తు, బరువు, కదలికల సమన్వయం, శరీర ఆకారం క్రమంగా మారుతాయి.", "కొంతమందిలో అభివృద్ధి మార్పులు ముందుగా కనిపించవచ్చు; సమయం వ్యక్తిని బట్టి మారుతుంది.", "ఏదైనా మార్పు ఊహించనిదిగా అనిపిస్తే విశ్వసనీయ పెద్దవారు లేదా వైద్యులు సహాయం చేయగలరు."] },
          wellbeing: { title: "ఆత్మవిశ్వాసం మరియు భావాలు", points: ["వయస్సుకు తగిన ప్రశాంత సంభాషణలు గందరగోళం, సిగ్గు తగ్గించగలవు.", "వ్యక్తిగత శరీర భాగాలు తమవేనని, వాటిని గౌరవించాలని పిల్లలకు చెప్పవచ్చు.", "పెద్దవారు తీర్పు లేకుండా విని, ప్రశ్నలు అడగడం మంచిదని భరోసా ఇవ్వాలి."] },
          healthAwareness: { title: "హద్దులు మరియు భద్రత", points: ["పరిచయం ఉన్న వ్యక్తి అయినా ఇష్టం లేని స్పర్శకు 'వద్దు' అని చెప్పవచ్చని నేర్పండి.", "విశ్వసనీయ పెద్దవారిని గుర్తించి, హద్దు దాటితే సహాయం ఎలా అడగాలో చెప్పండి.", "గోప్యత, సమ్మతి, సురక్షితమైన లేదా అసురక్షిత పరిస్థితుల గురించి స్పష్టంగా వివరించండి."] },
          helpfulGuidance: { title: "యుక్తవయస్సుకు సిద్ధం కావడం", points: ["పిల్లల వయస్సుకు తగిన సులభమైన, నిజాయితీగల సమాధానాలు ఇవ్వండి.", "యుక్తవయస్సు క్రమంగా వస్తుందని, వేర్వేరు వయస్సుల్లో మొదలవుతుందని వివరించండి.", "అవసరం రాకముందే నెలసరి ఉత్పత్తులు, ప్రాయోగిక సమాచారం అందుబాటులో ఉంచండి."] },
          professionalCare: { title: "సహాయం ఎప్పుడు అడగాలి", points: ["అభివృద్ధి చాలా ముందుగా లేదా ఆలస్యంగా కనిపిస్తే పిల్లల వైద్యునితో మాట్లాడండి.", "పిల్లవాడు అసురక్షిత స్పర్శ గురించి చెబితే లేదా భయపడితే వెంటనే సహాయం పొందండి.", "పాఠశాల ఆరోగ్య సిబ్బంది పిల్లల సందేహాలపై ఆదరణతో మాట్లాడేందుకు తోడ్పడగలరు."] },
        },
        references: [referenceLinks.childSafety.te],
      }),
      puberty: stage("te", "puberty", {
        title: "యుక్తవయస్సు మరియు మొదటి నెలసరి",
        chapter: "శరీరంలో కొత్త లయ",
        introduction:
          "హార్మోన్ల ప్రభావంతో యుక్తవయస్సు క్రమంగా ప్రారంభమవుతుంది. మొదటి నెలసరి ఈ మార్పుల్లో ఒకటి మాత్రమే; ప్రతి ఒక్కరికీ ఒకే వయస్సులో వచ్చే పరీక్ష కాదు, సిగ్గుపడాల్సిన విషయమూ కాదు.",
        sections: {
          whatHappens: { title: "యుక్తవయస్సులో ఏమి జరుగుతుంది", points: ["మెదడు, శరీరం అభివృద్ధికి తోడ్పడే హార్మోన్ సంకేతాలను పంపడం మొదలుపెడతాయి.", "గర్భాశయ లోపలి పొర విడిపోయి బయటకు రావడమే నెలసరి; మొదటి చక్రాలు క్రమం తప్పవచ్చు.", "యుక్తవయస్సు, మొదటి నెలసరి వచ్చే సమయం ఒక్కొక్కరికి ఒక్కోలా ఉంటుంది."] },
          bodyChanges: { title: "కనిపించగల మార్పులు", points: ["రొమ్ముల ఎదుగుదల, శరీర రోమాలు, వేగంగా ఎత్తు పెరగడం, చర్మ మార్పులు వేర్వేరు క్రమాల్లో రావచ్చు.", "మొదటి నెలసరికి ముందు యోని స్రావం కనిపించడం సాధారణ అభివృద్ధిలో భాగం కావచ్చు.", "నొప్పి, రక్తస్రావం, నెలసరి వ్యవధి వేర్వేరుగా ఉంటాయి; మొదటి చక్రాలకు స్థిరపడటానికి సమయం పట్టవచ్చు."] },
          wellbeing: { title: "భావాలు మరియు తోడ్పాటు", points: ["మనోభావాలు, శక్తి మారవచ్చు; ప్రతి భావనను హార్మోన్లకే ఆపాదించకూడదు.", "గోప్యత, భరోసా, విశ్వసనీయ పెద్దవారి సహాయం కొత్త అనుభవాలను సులభం చేస్తాయి.", "నెలసరి సహజ శరీర ప్రక్రియ; ఇది వ్యక్తి విలువను లేదా సామర్థ్యాన్ని తగ్గించదు."] },
          healthAwareness: { title: "నెలసరి సంరక్షణ ప్రాథమికాలు", points: ["ప్యాడ్లు, పీరియడ్ అండర్‌వేర్ లేదా అనువైన ఉత్పత్తులను సౌకర్యంగా, సూచించిన విధంగా మార్చండి.", "బాహ్య జననాంగ ప్రాంతాన్ని మృదువుగా కడగండి; సువాసన ఉత్పత్తులను యోని లోపల వాడకండి.", "ఉపయోగకరమైతే తేదీలను గుర్తుంచుకోండి; ప్రారంభ నెలసరి చక్రాల్లో మార్పులు సాధారణం."] },
          helpfulGuidance: { title: "సిద్ధంగా ఉండటానికి", points: ["ఉపయోగకరమైతే చిన్న సంచిలో నెలసరి ఉత్పత్తి, అదనపు లోదుస్తులు ఉంచుకోండి.", "విశ్వసనీయ పెద్దవారు, పాఠశాల నర్స్ లేదా వైద్యునితో సంకోచం లేకుండా మాట్లాడండి.", "వెచ్చని కట్టు, విశ్రాంతి స్వల్ప నొప్పిని తగ్గించవచ్చు; దీర్ఘకాల నొప్పిని పట్టించుకోవాలి."] },
          professionalCare: { title: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి", points: ["తీవ్రమైన నొప్పి, అధిక రక్తస్రావం లేదా రోజువారీ పనులను ఆపే లక్షణాలపై వైద్యునితో మాట్లాడండి.", "15 ఏళ్లకు నెలసరి రాకపోయినా లేదా రొమ్ముల ఎదుగుదల మొదలైన సుమారు మూడు సంవత్సరాల్లో రాకపోయినా సలహా తీసుకోండి.", "మీకు ముఖ్యంగా అనిపించే ఏ సందేహమైనా ఆరోగ్య నిపుణుడితో చర్చించండి."] },
        },
        references: [referenceLinks.puberty.te],
      }),
      "young-adulthood": stage("te", "young-adulthood", {
        title: "కౌమారం మరియు యువ వయస్సు",
        chapter: "మీ శరీర లయను తెలుసుకోవడం",
        introduction:
          "యుక్తవయస్సు, యువ వయస్సులో దినచర్యలు, సంబంధాలు, నెలసరి చక్రాలు మారవచ్చు. ఈ దశను అనుభవించడానికి లేదా ఆరోగ్యంగా ఉండటానికి ఒకే విధానం లేదు.",
        sections: {
          whatHappens: { title: "నెలసరి చక్రం మరియు హార్మోన్లు", points: ["ఒక నెలసరి మొదటి రోజు నుంచి తదుపరి నెలసరి మొదటి రోజు వరకు చక్రాన్ని లెక్కిస్తారు.", "ఈస్ట్రోజెన్, ప్రొజెస్టెరాన్, FSH, LH సమన్వయంతో మారుతాయి; లక్షణాల ఆధారంగా వాటి స్థాయిలు తెలియవు.", "నెలసరి మొదలైన తొలి సంవత్సరాల్లో చక్ర వ్యవధి మారుతూ ఉండవచ్చు."] },
          bodyChanges: { title: "సాధారణ అనుభవాలు", points: ["రక్తస్రావం, కడుపు నొప్పి, రొమ్ముల సున్నితత్వం, చర్మం లేదా శక్తిలో మార్పులు చక్రానికొకలా ఉండవచ్చు.", "ఒత్తిడి, అనారోగ్యం, నిద్ర, తీవ్రమైన వ్యాయామం, కొన్ని మందులు చక్ర సమయాన్ని ప్రభావితం చేయవచ్చు.", "ఒక లక్షణం లేదా చక్ర నమూనా మాత్రమే హార్మోన్ స్థాయిని లేదా వ్యాధిని నిర్ధారించదు."] },
          wellbeing: { title: "భావోద్వేగ ఆరోగ్యం", points: ["మనోభావాలు, ఒత్తిడి, నిద్ర, సంబంధాలు, శారీరక ఆరోగ్యం ఒకదానిపై మరొకటి ప్రభావం చూపుతాయి.", "సున్నితమైన వ్యాయామం, విశ్రాంతి, పోషకాహారం, తోడ్పాటు ఆరోగ్యానికి సహాయపడవచ్చు.", "దీర్ఘకాల బాధ ఉంటే దాన్ని 'హార్మోన్లే' అని తేలికగా తీసుకోకుండా సహాయం పొందండి."] },
          healthAwareness: { title: "తీర్పు లేకుండా గమనించండి", points: ["తేదీలు, లక్షణాలను సులభంగా నమోదు చేయడం వైద్యునికి వివరించడంలో ఉపయోగపడవచ్చు.", "క్యాలెండర్ అంచనాలు అండోత్సర్గం, గర్భధారణ సామర్థ్యం లేదా హార్మోన్ స్థాయిని నిర్ధారించవు.", "తీవ్రమైన నెలసరి నొప్పి లేదా చదువు, పని, రోజువారీ జీవితాన్ని ప్రభావితం చేసే రక్తస్రావంపై మాట్లాడండి."] },
          helpfulGuidance: { title: "రోజువారీ నెలసరి సంరక్షణ", points: ["మీకు సౌకర్యంగా ఉండే ఉత్పత్తిని ఎంచుకుని, దాని వాడుక సూచనలు పాటించండి.", "మీ చక్రాన్ని ఇతరులతో లేదా 28 రోజుల స్థిర నమూనాతో పోల్చాల్సిన అవసరం లేదు.", "గర్భనిరోధకం, లైంగిక ఆరోగ్యం, సంతానోత్పత్తి ప్రశ్నలకు వ్యక్తిగత వైద్య సలహా తీసుకోండి."] },
          professionalCare: { title: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి", points: ["దీర్ఘకాల చక్ర మార్పులు, అధిక రక్తస్రావం, తీవ్రమైన నొప్పి లేదా నెలసరి మధ్య రక్తస్రావంపై సలహా పొందండి.", "శారీరక లేదా భావోద్వేగ లక్షణాలు దైనందిన జీవితాన్ని ప్రభావితం చేస్తే వైద్యునితో మాట్లాడండి.", "అకస్మాత్తుగా తీవ్రమైన లక్షణాలు వస్తే లేదా భద్రతకు ముప్పు ఉంటే అత్యవసర సహాయం పొందండి."] },
        },
        references: [referenceLinks.menstrualCycle.te],
      }),
      "reproductive-years": stage("te", "reproductive-years", {
        title: "సంతానోత్పత్తి వయస్సు",
        chapter: "మీ ఇష్టానుసారం ఆరోగ్యం",
        introduction:
          "సంతానోత్పత్తి వయస్సు అందరికీ ఒకే జీవన ప్రణాళిక కాదు. నెలసరి ఆరోగ్యం, సంబంధాలు, గర్భనిరోధకం, సంతానోత్పత్తి, వ్యక్తిగత ఎంపికలు వేర్వేరుగా ఉంటాయి; గర్భధారణ తప్పనిసరి కాదు.",
        sections: {
          whatHappens: { title: "చక్రం మరియు హార్మోన్లు", points: ["నెలసరి చక్రంలో మెదడు, అండాశయాలు, గర్భాశయం పరస్పరం సంకేతాలు మార్పిడి చేసుకుంటాయి.", "చక్ర దశలు మారుతూ ఉంటాయి; వ్యవధి, రక్తస్రావం సహజంగా మారవచ్చు.", "యాప్, క్యాలెండర్ లేదా అనుభూతుల ద్వారా హార్మోన్ స్థాయిలు తెలియవు."] },
          bodyChanges: { title: "సాధారణ శారీరక మార్పులు", points: ["రక్తస్రావం, నొప్పి, స్రావం, చర్మం, శక్తిలో మార్పులు కాలానుగుణంగా ఉండవచ్చు.", "ఒత్తిడి, అనారోగ్యం, మందులు, పెద్ద జీవన మార్పులు చక్ర సమయాన్ని ప్రభావితం చేయవచ్చు.", "వయస్సు, వ్యక్తిగత ఆరోగ్యాన్ని బట్టి సంతానోత్పత్తి మారుతుంది; ఈ మార్గదర్శిని గర్భధారణ అవకాశాన్ని లెక్కించదు."] },
          wellbeing: { title: "చక్రంతో ముడిపడిన ఆరోగ్యం", points: ["లక్షణాలు పని, సంబంధాలు, నిద్ర లేదా రోజువారీ ప్రణాళికలను ప్రభావితం చేస్తే వాటిని పట్టించుకోవాలి.", "విశ్రాంతి, తోడ్పాటు అలవాట్లు సహాయపడవచ్చు; అవసరమైన వైద్య సంరక్షణకు బదులు కావు.", "సంబంధాలు, సంతానోత్పత్తి, పిల్లల పెంపకంపై ప్రతి ఒక్కరికీ వేర్వేరు ఎంపికలు ఉంటాయి."] },
          healthAwareness: { title: "వ్యక్తిగత ఆరోగ్య అవగాహన", points: ["చక్ర నమోదు మార్పులను వివరించడంలో సహాయపడుతుంది; వ్యాధిని నిర్ధారించదు, అండోత్సర్గాన్ని నిర్ధారించదు.", "గర్భనిరోధక పద్ధతులు, సంతానోత్పత్తి లక్ష్యాలు వ్యక్తిగత నిర్ణయాలు.", "కొత్తగా లేదా అకస్మాత్తుగా వచ్చిన మార్పులపై వైద్య నిపుణుడి సలహా తీసుకోండి."] },
          helpfulGuidance: { title: "ఉపయోగకరమైన తదుపరి అడుగులు", points: ["వైద్య అపాయింట్‌మెంట్‌కు ముందు ప్రశ్నలు, గమనించిన మార్పులు రాసుకోవచ్చు.", "పరీక్షలు, గర్భనిరోధకం, సంతానోత్పత్తి లేదా లక్షణాలపై మీకు అవసరమైన ప్రశ్నలు అడగండి.", "నమ్మదగిన ఆరోగ్య వనరులను ఉపయోగించండి; హార్మోన్లను 'సమతుల్యం' చేస్తామని చెప్పే ఉత్పత్తుల పట్ల జాగ్రత్త."] },
          professionalCare: { title: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి", points: ["అధిక రక్తస్రావం, తీవ్రమైన నొప్పి, సంభోగం తర్వాత రక్తస్రావం లేదా నిరంతర చక్ర మార్పులకు వైద్య సలహా పొందండి.", "కొత్తగా, ఎక్కువవుతున్న లేదా రోజువారీ జీవితాన్ని ఆపే లక్షణాలకు త్వరగా సలహా తీసుకోండి.", "వ్యక్తిగత సంతానోత్పత్తి, పునరుత్పత్తి ఆరోగ్య ప్రశ్నలను అర్హతగల వైద్యునితో చర్చించండి."] },
        },
        references: [referenceLinks.menstrualCycle.te],
      }),
      pregnancy: stage("te", "pregnancy", {
        title: "గర్భధారణ మరియు ప్రసవం",
        chapter: "మార్పుల మధ్య సంరక్షణ",
        introduction:
          "గర్భధారణలో శరీర మార్పులు, ప్రశ్నలు, విభిన్న భావాలు రావచ్చు. ఈ మార్గదర్శిని సాధారణ విద్య కోసం మాత్రమే; వ్యక్తిగత సలహా, గర్భధారణ సంరక్షణ అర్హతగల వైద్య బృందం అందించాలి.",
        sections: {
          whatHappens: { title: "గర్భధారణ మరియు ప్రసవం", points: ["గర్భధారణను సాధారణంగా మూడు త్రైమాసికాలుగా వివరిస్తారు; ప్రతి దశకు విస్తృత అభివృద్ధి లక్షణాలు ఉంటాయి.", "శిశువు అభివృద్ధి, గర్భిణి అనుభవం వేర్వేరుగా ఉంటాయి; ఈ కాలక్రమం వ్యక్తిగత గర్భధారణను అంచనా వేయదు.", "ప్రసవానికి సిద్ధమవుతూ ఎంపికలు, తోడ్పాటు వ్యక్తులు, వైద్య సహాయం ఎక్కడ లభిస్తాయో తెలుసుకోవచ్చు."] },
          bodyChanges: { title: "సాధారణ శారీరక మార్పులు", points: ["వికారం, అలసట, రొమ్ముల మార్పులు, ఆకలి, శక్తిలో మార్పులు రావచ్చు.", "తర్వాతి నెలల్లో కదలిక, నిద్ర, జీర్ణక్రియ, సౌకర్యం మారవచ్చు.", "అందరికీ ఒకే లక్షణాలు రావు; లక్షణాల నమూనా ఒక్కటే శిశువు ఆరోగ్యాన్ని తెలియజేయదు."] },
          wellbeing: { title: "భావోద్వేగ ఆరోగ్యం", points: ["ఆనందం, ఆందోళన, సందేహం లేదా కలగలిపిన భావాలు రావచ్చు.", "తోడ్పాటు సంబంధాలు, ప్రసూతి వైద్యులతో సంభాషణ సహాయపడవచ్చు.", "నిరంతర బాధ లేదా అసురక్షిత భావన ఉంటే ఆలస్యం చేయకుండా సహాయం పొందండి."] },
          healthAwareness: { title: "గర్భధారణ సంరక్షణ ముఖ్యం", points: ["పరీక్షలు, స్క్రీనింగ్, ప్రశ్నల కోసం గర్భధారణ అపాయింట్‌మెంట్లు ఉపయోగపడతాయి.", "మందులు, సప్లిమెంట్లు, ఆరోగ్య పరిస్థితులపై వైద్యునితో చర్చించండి.", "విద్యా సమాచారం శిశువు ఎదుగుదలను పర్యవేక్షించదు; వైద్య సంరక్షణకు బదులు కాదు."] },
          helpfulGuidance: { title: "తోడ్పాటుతో సిద్ధం కావడం", points: ["అపాయింట్‌మెంట్లలో ఏమి జరుగుతుందో, మధ్యలో ఎలా సంప్రదించాలో వైద్య బృందాన్ని అడగండి.", "ప్రసవ అభిరుచులను చర్చించండి; వైద్య సలహా, అవసరాలు మారవచ్చని గుర్తుంచుకోండి.", "ఒక్కో గర్భధారణను మరొకదానితో పోల్చకుండా నమ్మదగిన వనరులను ఉపయోగించండి."] },
          professionalCare: { title: "ప్రసూతి వైద్య బృందాన్ని ఎప్పుడు సంప్రదించాలి", points: ["అత్యవసర లక్షణాలు, రాత్రి వేళ సహాయం గురించి మీ వైద్య బృందం సూచనలు పాటించండి.", "రక్తస్రావం, తీవ్రమైన నొప్పి, నీరు కారడం, తీవ్రమైన తలనొప్పి లేదా సాధారణంగా కదలికలు తెలిసే దశలో అవి తగ్గితే వెంటనే సలహా తీసుకోండి.", "ప్రాణాపాయ అత్యవసర పరిస్థితిలో స్థానిక అత్యవసర సేవలకు కాల్ చేయండి."] },
        },
        pregnancyTimeline: [
          { title: "మొదటి త్రైమాసికం", weeks: "1–12 వారాలు", development: "ప్రారంభ అభివృద్ధి మొదలై ముఖ్యమైన శరీర నిర్మాణాలు ఏర్పడతాయి. సమయం, వివరాలు మారుతాయి; వ్యక్తిగత వైద్య అంచనా అవసరం.", body: "హార్మోన్ మార్పులతో అలసట, వికారం, రొమ్ముల సున్నితత్వం రావచ్చు లేదా స్పష్టమైన లక్షణాలు లేకపోవచ్చు." },
          { title: "రెండవ త్రైమాసికం", weeks: "13–27 వారాలు", development: "ఎదుగుదల, అభివృద్ధి కొనసాగుతాయి. కొందరికి ఈ విస్తృత కాలంలో శిశువు కదలికలు మొదటిసారి అనిపించవచ్చు; సమయం మారుతుంది.", body: "శక్తి, ఆకలి, కదలిక, శరీర ఆకారం ఒక్కొక్కరిలో ఒక్కోలా మారవచ్చు." },
          { title: "మూడవ త్రైమాసికం", weeks: "28వ వారం నుంచి ప్రసవం వరకు", development: "శిశువు ఎదుగుదల, పరిపక్వత కొనసాగుతాయి. ఈ సమాచారం ప్రసవ సమయాన్ని లేదా స్థితిని అంచనా వేయదు.", body: "శరీరం ప్రసవానికి సిద్ధమవుతుండగా నిద్ర, కదలిక, శారీరక సౌకర్యం మారవచ్చు." },
        ],
        references: [referenceLinks.pregnancy.te, referenceLinks.prenatalCare.te],
      }),
      postpartum: stage("te", "postpartum", {
        title: "ప్రసవానంతర దశ మరియు మాతృత్వం",
        chapter: "కోలుకోవడం, కొత్త లయలు",
        introduction:
          "ప్రసవం తర్వాత కోలుకోవడం, శిశువుకు పాలు ఇవ్వడం, సంరక్షణ, భావోద్వేగ మార్పులు ఉండవచ్చు. కోలుకునే తీరు వ్యక్తిగతం; తల్లిదండ్రిగా మారడానికి లేదా అనుభూతి చెందడానికి ఒకే సరైన మార్గం లేదు.",
        sections: {
          whatHappens: { title: "ప్రసవం తర్వాత కోలుకోవడం", points: ["గర్భధారణ, ప్రసవం తర్వాత శరీరం కోలుకోవడానికి సమయం పడుతుంది.", "రక్తస్రావం, నొప్పి, కటి ప్రాంత మార్పులు, నిద్ర లేదా శక్తిలో మార్పులు రావచ్చు.", "తల్లిపాలు, ఫార్ములా లేదా రెండింటి ఎంపిక కుటుంబానికి అనుగుణంగా ఉండవచ్చు; సహాయం ఎంపికను గౌరవించాలి."] },
          bodyChanges: { title: "శారీరక మార్పులు", points: ["ప్రసవానంతర రక్తస్రావం, గర్భాశయం కోలుకోవడం క్రమంగా మారుతాయి.", "రొమ్ము మార్పులు, కటి కండరాల లక్షణాలు, కుట్లు మానడం వైద్య పర్యవేక్షణ కోరవచ్చు.", "శరీరం ఒక నిర్దిష్ట ఆకారం లేదా గడువుకు తిరిగి రావాల్సిన అవసరం లేదు."] },
          wellbeing: { title: "భావోద్వేగ ఆరోగ్యం", points: ["ఆనందం, అలసట, ఆందోళన, బాధ లేదా కలగలిపిన భావాలు రావచ్చు.", "ప్రాయోగిక సహాయం, విశ్రాంతి, తీర్పులేని తోడ్పాటు ముఖ్యం.", "దీర్ఘకాల నిరాశ, ఆందోళన, భయపెట్టే ఆలోచనలు లేదా భరించలేనట్టుగా అనిపిస్తే త్వరగా సహాయం పొందండి."] },
          healthAwareness: { title: "తల్లిదండ్రి, శిశువు సంరక్షణ", points: ["ప్రసవానంతర పరీక్షల్లో కోలుకోవడం, పాలివ్వడం, గర్భనిరోధకం, సందేహాలపై మాట్లాడండి.", "నవజాత శిశువు సంరక్షణ అవసరాలు వేర్వేరు; పిల్లల వైద్యుడు లేదా ప్రసూతి నిపుణుడిని అడగండి.", "తల్లిపాలు ఇవ్వడం నొప్పిగా లేదా కష్టంగా ఉంటే పాలివ్వడంలో సహాయ నిపుణుడు లేదా వైద్యుడు తోడ్పడవచ్చు."] },
          helpfulGuidance: { title: "మీకు సరిపోయే తోడ్పాటు", points: ["సాధ్యమైతే భోజనం, విశ్రాంతి, ఇంటి పనుల్లో సహాయం స్వీకరించండి.", "ప్రసూతి వైద్య బృందం, శిశువు వైద్యుని సంప్రదింపు వివరాలు దగ్గర ఉంచుకోండి.", "మీ కుటుంబానికి సరిపోయే పాలివ్వు విధానాన్ని ఎంచుకోవడం లేదా మార్చడం తప్పు కాదు."] },
          professionalCare: { title: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి", points: ["జ్వరం, పెరుగుతున్న నొప్పి, అధిక రక్తస్రావం, గాయం సమస్యలు లేదా ఆందోళన కలిగించే మార్పులపై వైద్యునితో మాట్లాడండి.", "భావోద్వేగ బాధ కొనసాగితే లేదా రోజువారీ సంరక్షణ కష్టమైతే త్వరగా మానసిక ఆరోగ్య సహాయం పొందండి.", "మీకు లేదా మరొకరికి తక్షణ ప్రమాదం ఉంటే స్థానిక అత్యవసర సేవలు లేదా సంక్షోభ సహాయాన్ని సంప్రదించండి."] },
        },
        references: [referenceLinks.postpartum.te],
      }),
      menopause: stage("te", "menopause", {
        title: "పెరిమెనోపాజ్ మరియు మెనోపాజ్",
        chapter: "మారుతున్న కొత్త కాలం",
        introduction:
          "మెనోపాజ్‌కు ముందు జరిగే మార్పుల దశను పెరిమెనోపాజ్ అంటారు. అనుభవాలు వేర్వేరుగా ఉంటాయి; మెనోపాజ్ సహజ జీవిత దశ, ఈ మార్గదర్శిని హార్మోన్ స్థాయిని కొలవదు.",
        sections: {
          whatHappens: { title: "మార్పును అర్థం చేసుకోవడం", points: ["పెరిమెనోపాజ్ సమయంలో హార్మోన్ నమూనాలు మారి నెలసరి క్రమం తప్పవచ్చు.", "ఇతర కారణం లేకుండా వరుసగా 12 నెలలు నెలసరి రాకపోతే సాధారణంగా మెనోపాజ్‌గా గుర్తిస్తారు.", "ఈ మార్పు మొదలయ్యే వయస్సు, వ్యవధి, అనుభవం ఒక్కొక్కరికి వేర్వేరుగా ఉంటాయి."] },
          bodyChanges: { title: "సాధారణ శారీరక మార్పులు", points: ["వేడి అలలు, రాత్రి చెమటలు, నిద్ర మార్పులు లేదా యోని, మూత్ర సంబంధిత లక్షణాలు రావచ్చు.", "నెలసరి, శక్తి, లైంగిక సౌకర్యం మారవచ్చు; అందరికీ ఒకే లక్షణాలు ఉండవు.", "ఇతర ఆరోగ్య సమస్యల లక్షణాలు ఇలాగే ఉండవచ్చు; స్వయంగా నిర్ధారించుకోవడం నమ్మదగినది కాదు."] },
          wellbeing: { title: "నిద్ర మరియు భావోద్వేగ ఆరోగ్యం", points: ["నిద్రలో అంతరాయం, ఒత్తిడి, మనోభావ మార్పులు రోజువారీ ఆరోగ్యాన్ని ప్రభావితం చేయవచ్చు.", "తోడ్పాటు, కదలిక, అలవాట్లు సాధారణ ఆరోగ్యానికి సహాయపడవచ్చు; చికిత్స ఎంపికలు వ్యక్తిగతం.", "రోజువారీ జీవితాన్ని ప్రభావితం చేసే లక్షణాలపై సహాయం అడగడం సముచితం."] },
          healthAwareness: { title: "ఆరోగ్యకరమైన వృద్ధాప్యం", points: ["ఈ మార్పుల సమయంలో, తర్వాత కూడా నివారణ ఆరోగ్య పరీక్షలు ముఖ్యం.", "వ్యక్తిగత ఆరోగ్య చరిత్రను బట్టి ఎముకలు, గుండె, లైంగిక, మానసిక ఆరోగ్యంపై వైద్యునితో చర్చించండి.", "మెనోపాజ్ తర్వాత రక్తస్రావం ఉంటే వైద్యునితో తప్పనిసరిగా మాట్లాడండి."] },
          helpfulGuidance: { title: "తోడ్పాటు వెతకడం", points: ["మార్పులను నమోదు చేయడం మీకు సలహా అడగడంలో ఉపయోగపడితేనే చేయండి.", "లక్షణాల సహాయ ఎంపికల ప్రయోజనాలు, ప్రమాదాల గురించి అడగండి.", "మీ లక్ష్యాలు, గుర్తింపు, ఆరోగ్య చరిత్రను గౌరవించే సంరక్షణను ఎంచుకోండి."] },
          professionalCare: { title: "వైద్య సహాయం ఎప్పుడు తీసుకోవాలి", points: ["లక్షణాలు నిద్ర, పని, సంబంధాలు లేదా రోజువారీ జీవితాన్ని ప్రభావితం చేస్తే వైద్యునితో మాట్లాడండి.", "మెనోపాజ్ తర్వాత రక్తస్రావం లేదా కొత్తగా ఆందోళన కలిగించే లక్షణాలకు పరీక్ష చేయించుకోండి.", "మెనోపాజ్ లక్షణాలా, వేరే కారణమా అని వైద్య నిపుణుడు అంచనా వేయగలరు."] },
        },
        references: [referenceLinks.menopause.te],
      }),
    },
  },
  hi: {
    languageName: "हिन्दी",
    languageLabel: "अपनी भाषा में सीखें",
    title: "उसके जीवन का हर पड़ाव। हर बदलाव। हर कहानी।",
    subtitle:
      "जानें कि जीवन के अलग-अलग पड़ावों में शरीर कैसे बढ़ता और बदलता है। समझें कि क्या होता है, क्या अनुभव हो सकता है और अपना ध्यान कैसे रखें।",
    journeyEyebrow: "जीवन के अलग-अलग अध्याय",
    journeyTitle: "अपनी तरह से इस सफ़र को जानें",
    journeyDescription:
      "चित्रों के साथ सात अध्याय देखें या अपनी पसंद का कोई भी पड़ाव सीधे खोलें।",
    choiceNote:
      "ये जीवन के संभावित अनुभव हैं, ज़रूरी पड़ाव नहीं। हर किसी के जीवन में गर्भावस्था या मातृत्व होना आवश्यक नहीं है।",
    stageNumber: "पड़ाव",
    exploreMore: "और जानें",
    openStage: "पड़ाव की जानकारी खोलें",
    viewJourney: "पूरा सफ़र देखें",
    backToJourney: "जीवन के सफ़र पर लौटें",
    backToOverview: "जीवन के पड़ाव",
    previousStage: "पिछला पड़ाव",
    nextStage: "अगला पड़ाव",
    possibleNext: "जानने के लिए एक और अध्याय",
    introduction: "परिचय",
    pregnancyTimeline: "गर्भावस्था की सामान्य समयरेखा",
    trimesterDescription:
      "हर गर्भावस्था में विकास अलग होता है। यह जानकारी केवल शिक्षा के लिए है और किसी बच्चे के व्यक्तिगत विकास का अनुमान नहीं लगाती।",
    sources: "विश्वसनीय जानकारी के स्रोत",
    openReference: "स्रोत खोलें",
    educationNote:
      "FemTech सामान्य जानकारी देता है; यह व्यक्तिगत चिकित्सा सलाह, निदान या हार्मोन स्तरों का माप नहीं है।",
    noStageFound: "जीवन-पड़ाव की यह जानकारी नहीं मिली।",
    sections: {
      whatHappens: "इस पड़ाव में क्या होता है?",
      bodyChanges: "शरीर में आम बदलाव",
      wellbeing: "भावनात्मक स्वास्थ्य",
      healthAwareness: "स्वास्थ्य जागरूकता",
      helpfulGuidance: "काम की जानकारी",
      professionalCare: "चिकित्सकीय मदद कब लें",
    },
    stages: {
      childhood: stage("hi", "childhood", {
        title: "बचपन: बढ़ते कदम",
        chapter: "शुरुआती आधार",
        introduction:
          "सुरक्षित और सहयोगी माहौल बच्चों को अपने शरीर को समझने में मदद करता है। शरीर के सही नाम और निजी सीमाओं के बारे में सरल बातचीत आगे सवाल पूछना आसान बना सकती है।",
        sections: {
          whatHappens: { title: "बढ़ना और सीखना", points: ["हर बच्चा अपनी गति से बढ़ता है; विकास की कोई एक तय समय-सारणी नहीं होती।", "शरीर के अंगों के नाम और उनके बुनियादी काम जानना शरीर के प्रति जागरूकता बढ़ाता है।", "यौवन को भविष्य में होने वाला सामान्य बदलाव बताएं, जल्दी बड़ा होने का दबाव न बनाएं।"] },
          bodyChanges: { title: "शुरुआती बदलाव", points: ["बचपन में लंबाई, वज़न, तालमेल और शरीर का आकार धीरे-धीरे बदलते हैं।", "कुछ बच्चों में विकास के शुरुआती बदलाव दूसरों से पहले दिख सकते हैं; समय अलग-अलग होता है।", "कोई बदलाव अनपेक्षित लगे तो भरोसेमंद बड़े या चिकित्सक से बात करें।"] },
          wellbeing: { title: "आत्मविश्वास और भावनाएँ", points: ["उम्र के अनुसार शांत बातचीत भ्रम और शर्म कम कर सकती है।", "बच्चों को बताएं कि उनके निजी अंग उनके अपने हैं और सम्मान के योग्य हैं।", "बड़े लोग बिना आलोचना सुने और भरोसा दिलाएँ कि सवाल पूछना ठीक है।"] },
          healthAwareness: { title: "सीमाएँ और सुरक्षा", points: ["बच्चे को सिखाएँ कि परिचित व्यक्ति के अनचाहे स्पर्श के लिए भी वह 'नहीं' कह सकता है।", "भरोसेमंद बड़ों की पहचान कराएँ और सीमा टूटने पर मदद माँगना समझाएँ।", "निजता, सहमति और सुरक्षित या असुरक्षित स्थितियों पर साफ़, उम्र-उपयुक्त बात करें।"] },
          helpfulGuidance: { title: "यौवन के लिए तैयारी", points: ["बच्चे की उम्र के अनुसार सरल और सच्चे जवाब दें।", "समझाएँ कि यौवन धीरे-धीरे आता है और अलग-अलग उम्र में शुरू हो सकता है।", "ज़रूरत पड़ने से पहले मासिक धर्म के उत्पाद और व्यावहारिक जानकारी उपलब्ध रखें।"] },
          professionalCare: { title: "सहायता कब लें", points: ["विकास बहुत जल्दी या देर से लगता हो तो बाल-चिकित्सक से पूछें।", "बच्चा असुरक्षित स्पर्श बताए या डरा हुआ हो तो तुरंत मदद लें।", "स्कूल का स्वास्थ्यकर्मी बच्चे के सवालों पर सहयोगी बातचीत शुरू कर सकता है।"] },
        },
        references: [referenceLinks.childSafety.hi],
      }),
      puberty: stage("hi", "puberty", {
        title: "यौवन और पहली माहवारी",
        chapter: "शरीर की नई लय",
        introduction:
          "हार्मोन के असर से यौवन धीरे-धीरे आता है। पहली माहवारी इसका एक हिस्सा है—यह कोई परीक्षा नहीं, सबके लिए एक ही उम्र का पड़ाव नहीं, और शर्म की बात नहीं है।",
        sections: {
          whatHappens: { title: "यौवन में क्या हो सकता है", points: ["मस्तिष्क और शरीर विकास में मदद करने वाले हार्मोन संकेत भेजना शुरू करते हैं।", "गर्भाशय की अंदरूनी परत निकलने को माहवारी कहते हैं; शुरुआती चक्र अनियमित हो सकते हैं।", "यौवन और पहली माहवारी का समय हर व्यक्ति के लिए अलग होता है।"] },
          bodyChanges: { title: "दिखने वाले बदलाव", points: ["स्तनों का विकास, शरीर के बाल, लंबाई बढ़ना और त्वचा में बदलाव अलग-अलग क्रम में हो सकते हैं।", "पहली माहवारी से पहले योनि स्राव दिखना सामान्य विकास का हिस्सा हो सकता है।", "ऐंठन, रक्तस्राव और माहवारी की अवधि अलग-अलग होती है; शुरुआती चक्र नियमित होने में समय ले सकते हैं।"] },
          wellbeing: { title: "भावनाएँ और सहारा", points: ["मूड और ऊर्जा बदल सकते हैं, लेकिन हर भावना को केवल हार्मोन से न जोड़ें।", "निजता, भरोसा और किसी विश्वसनीय बड़े का साथ नए अनुभवों को आसान कर सकता है।", "माहवारी शरीर की सामान्य प्रक्रिया है; इससे व्यक्ति की योग्यता या सम्मान कम नहीं होता।"] },
          healthAwareness: { title: "माहवारी की देखभाल", points: ["पैड, पीरियड अंडरवियर या दूसरे उपयुक्त उत्पाद आराम से और निर्देशों के अनुसार बदलें।", "बाहरी जननांग को धीरे से धोएँ; योनि के अंदर सुगंधित उत्पाद न लगाएँ।", "काम का लगे तो तारीखें लिखें; शुरुआती चक्रों का बदलना आम है।"] },
          helpfulGuidance: { title: "तैयार रहने के तरीके", points: ["काम का लगे तो एक छोटे पाउच में माहवारी का उत्पाद और अतिरिक्त अंडरवियर रखें।", "भरोसेमंद बड़े, स्कूल नर्स या चिकित्सक से बिना झिझक सवाल पूछें।", "गर्म सिकाई और आराम हल्की ऐंठन में मदद कर सकते हैं; लगातार दर्द पर ध्यान दें।"] },
          professionalCare: { title: "चिकित्सकीय मदद कब लें", points: ["बहुत तेज़ दर्द, बहुत अधिक रक्तस्राव या रोज़मर्रा के काम रोकने वाले लक्षणों पर डॉक्टर से बात करें।", "15 साल तक माहवारी शुरू न हो या स्तन विकास शुरू होने के लगभग तीन साल बाद भी न आए तो सलाह लें।", "जो भी चिंता आपके लिए महत्वपूर्ण हो, स्वास्थ्यकर्मी से पूछें।"] },
        },
        references: [referenceLinks.puberty.hi],
      }),
      "young-adulthood": stage("hi", "young-adulthood", {
        title: "किशोरावस्था और युवा उम्र",
        chapter: "अपने पैटर्न को समझना",
        introduction:
          "किशोरावस्था और शुरुआती वयस्क उम्र में दिनचर्या, रिश्ते और मासिक चक्र बदल सकते हैं। इस पड़ाव को जीने या स्वस्थ रहने का कोई एक तरीका नहीं है।",
        sections: {
          whatHappens: { title: "मासिक चक्र और हार्मोन", points: ["एक माहवारी के पहले दिन से अगली माहवारी के पहले दिन तक चक्र गिना जाता है।", "एस्ट्रोजन, प्रोजेस्टेरोन, FSH और LH आपस में जुड़े पैटर्न में बदलते हैं; केवल लक्षणों से उनका स्तर नहीं पता चलता।", "माहवारी शुरू होने के शुरुआती वर्षों में चक्र की अवधि बदल सकती है।"] },
          bodyChanges: { title: "आम अनुभव", points: ["रक्तस्राव, ऐंठन, स्तनों में संवेदनशीलता, त्वचा या ऊर्जा में बदलाव चक्र-दर-चक्र अलग हो सकते हैं।", "तनाव, बीमारी, नींद, बहुत अधिक व्यायाम और कुछ दवाएँ समय को प्रभावित कर सकती हैं।", "कोई एक लक्षण या चक्र पैटर्न हार्मोन स्तर या बीमारी की पहचान नहीं करता।"] },
          wellbeing: { title: "भावनात्मक स्वास्थ्य", points: ["मूड, तनाव, नींद, रिश्ते और शारीरिक स्वास्थ्य एक-दूसरे को प्रभावित कर सकते हैं।", "हल्की गतिविधि, आराम, पौष्टिक भोजन और सहायक रिश्ते समग्र स्वास्थ्य में मदद कर सकते हैं।", "लगातार परेशानी हो तो उसे 'सिर्फ हार्मोन' कहकर न टालें; मदद लें।"] },
          healthAwareness: { title: "बिना आलोचना के ध्यान दें", points: ["तारीखें और लक्षण लिखना डॉक्टर को बदलाव समझाने में मदद कर सकता है।", "कैलेंडर का अनुमान ओव्यूलेशन, प्रजनन क्षमता या हार्मोन स्तर की पुष्टि नहीं करता।", "तेज़ माहवारी दर्द या पढ़ाई, काम और रोज़मर्रा पर असर डालने वाले रक्तस्राव पर बात करें।"] },
          helpfulGuidance: { title: "रोज़मर्रा की देखभाल", points: ["आरामदायक उत्पाद चुनें और इस्तेमाल के निर्देशों का पालन करें।", "अपने चक्र की तुलना किसी और से या 28 दिन के तय पैटर्न से करना ज़रूरी नहीं।", "गर्भनिरोध, यौन स्वास्थ्य या प्रजनन क्षमता के लिए व्यक्तिगत चिकित्सकीय सलाह लें।"] },
          professionalCare: { title: "चिकित्सकीय मदद कब लें", points: ["लंबे समय तक चक्र में बदलाव, बहुत अधिक रक्तस्राव, तेज़ दर्द या माहवारी के बीच रक्तस्राव पर सलाह लें।", "शारीरिक या भावनात्मक लक्षण रोज़मर्रा को प्रभावित करें तो चिकित्सक से बात करें।", "अचानक गंभीर लक्षण हों या सुरक्षा का खतरा हो तो तुरंत मदद लें।"] },
        },
        references: [referenceLinks.menstrualCycle.hi],
      }),
      "reproductive-years": stage("hi", "reproductive-years", {
        title: "प्रजनन के वर्ष",
        chapter: "अपनी शर्तों पर स्वास्थ्य",
        introduction:
          "प्रजनन के वर्ष सबके लिए एक जैसी जीवन-योजना नहीं होते। माहवारी, रिश्ते, गर्भनिरोध, प्रजनन क्षमता और निजी चुनाव अलग-अलग होते हैं; गर्भावस्था ज़रूरी नहीं है।",
        sections: {
          whatHappens: { title: "चक्र और हार्मोन", points: ["मासिक चक्र में मस्तिष्क, अंडाशय और गर्भाशय के बीच संकेतों का आदान-प्रदान होता है।", "चक्र के चरण बदलते रहते हैं; अवधि और रक्तस्राव स्वाभाविक रूप से अलग हो सकते हैं।", "ऐप, कैलेंडर या महसूस होने वाले लक्षणों से हार्मोन स्तर नहीं मापा जा सकता।"] },
          bodyChanges: { title: "आम शारीरिक बदलाव", points: ["रक्तस्राव, ऐंठन, स्राव, त्वचा और ऊर्जा में समय के साथ बदलाव हो सकता है।", "तनाव, बीमारी, दवाएँ और जीवन के बड़े बदलाव चक्र के समय को प्रभावित कर सकते हैं।", "उम्र और स्वास्थ्य के साथ प्रजनन क्षमता बदलती है; यह जानकारी गर्भधारण की व्यक्तिगत संभावना नहीं बताती।"] },
          wellbeing: { title: "चक्र से जुड़ा स्वास्थ्य", points: ["लक्षण काम, रिश्ते, नींद या रोज़ की योजनाओं को प्रभावित करें तो उन्हें गंभीरता से लें।", "आराम और सहायक आदतें मदद कर सकती हैं, पर ज़रूरी इलाज का विकल्प नहीं हैं।", "रिश्तों, प्रजनन या माता-पिता बनने को लेकर हर व्यक्ति के चुनाव अलग हैं।"] },
          healthAwareness: { title: "निजी स्वास्थ्य को समझें", points: ["चक्र दर्ज करने से पैटर्न समझाने में मदद मिल सकती है, पर निदान या ओव्यूलेशन की पुष्टि नहीं होती।", "गर्भनिरोध के विकल्प और प्रजनन लक्ष्य निजी निर्णय हैं।", "लगातार या अचानक बदलावों के लिए योग्य स्वास्थ्यकर्मी से सलाह लें।"] },
          helpfulGuidance: { title: "काम के अगले कदम", points: ["अपॉइंटमेंट से पहले सवाल और बदलाव लिख लें।", "जाँच, गर्भनिरोध, प्रजनन क्षमता या लक्षणों के बारे में अपनी ज़रूरत के सवाल पूछें।", "विश्वसनीय स्रोत चुनें और हार्मोन 'संतुलित' करने के दावों वाले उत्पादों से सावधान रहें।"] },
          professionalCare: { title: "चिकित्सकीय मदद कब लें", points: ["बहुत अधिक रक्तस्राव, तेज़ दर्द, यौन संबंध के बाद रक्तस्राव या लगातार चक्र बदलाव पर सलाह लें।", "नए, बढ़ते या रोज़मर्रा रोकने वाले लक्षणों पर जल्दी बात करें।", "निजी प्रजनन स्वास्थ्य के सवाल योग्य चिकित्सक से पूछें।"] },
        },
        references: [referenceLinks.menstrualCycle.hi],
      }),
      pregnancy: stage("hi", "pregnancy", {
        title: "गर्भावस्था और प्रसव",
        chapter: "बदलाव के साथ देखभाल",
        introduction:
          "गर्भावस्था में शरीर में बदलाव, सवाल और कई तरह की भावनाएँ हो सकती हैं। यह जानकारी सामान्य शिक्षा के लिए है; व्यक्तिगत सलाह और गर्भावस्था की देखभाल योग्य मातृत्व स्वास्थ्यकर्मी से लें।",
        sections: {
          whatHappens: { title: "गर्भावस्था और प्रसव", points: ["गर्भावस्था को आम तौर पर तीन तिमाहियों में समझाया जाता है; हर हिस्से में विकास के व्यापक चरण होते हैं।", "शिशु का विकास और गर्भवती व्यक्ति का अनुभव अलग हो सकता है; समयरेखा किसी एक गर्भावस्था का अनुमान नहीं लगाती।", "प्रसव की तैयारी में विकल्प, सहायक लोगों और देखभाल कहाँ मिलेगी—यह जानना शामिल हो सकता है।"] },
          bodyChanges: { title: "आम शारीरिक बदलाव", points: ["मतली, थकान, स्तनों में बदलाव, भूख और ऊर्जा में परिवर्तन हो सकते हैं।", "बाद के महीनों में हलचल, नींद, पाचन और आराम बदल सकते हैं।", "हर व्यक्ति को एक जैसे लक्षण नहीं होते; लक्षणों से ही शिशु का स्वास्थ्य पता नहीं चलता।"] },
          wellbeing: { title: "भावनात्मक स्वास्थ्य", points: ["खुशी, चिंता, अनिश्चितता या मिली-जुली भावनाएँ हो सकती हैं।", "सहायक रिश्ते और मातृत्व स्वास्थ्यकर्मी से बातचीत मदद कर सकती है।", "लगातार परेशानी या असुरक्षित महसूस हो तो समय पर सहायता लें।"] },
          healthAwareness: { title: "प्रसव-पूर्व देखभाल ज़रूरी है", points: ["जाँच, स्क्रीनिंग और सवालों के लिए प्रसव-पूर्व मुलाक़ातें उपयोगी होती हैं।", "दवाओं, सप्लीमेंट और स्वास्थ्य स्थितियों पर चिकित्सक से बात करें।", "शैक्षिक जानकारी शिशु की वृद्धि पर नज़र नहीं रखती और चिकित्सा देखभाल का विकल्प नहीं है।"] },
          helpfulGuidance: { title: "सहारे के साथ तैयारी", points: ["मातृत्व टीम से पूछें कि मुलाक़ातों में क्या होगा और बीच में उनसे कैसे संपर्क करें।", "प्रसव की पसंद पर बात करें, साथ ही बदलती ज़रूरतों और चिकित्सकीय सलाह के लिए तैयार रहें।", "एक गर्भावस्था की दूसरे से तुलना करने के बजाय विश्वसनीय जानकारी लें।"] },
          professionalCare: { title: "मातृत्व टीम से कब संपर्क करें", points: ["आपात लक्षणों और घंटों के बाद सहायता के लिए अपनी टीम के निर्देश मानें।", "रक्तस्राव, तेज़ दर्द, पानी आना, बहुत तेज़ सिरदर्द या आम तौर पर हलचल महसूस होने के समय उसमें कमी पर तुरंत सलाह लें।", "जानलेवा आपात स्थिति में स्थानीय आपात सेवाओं को कॉल करें।"] },
        },
        pregnancyTimeline: [
          { title: "पहली तिमाही", weeks: "सप्ताह 1–12", development: "शुरुआती विकास शुरू होता है और शरीर की मुख्य संरचनाएँ बनने लगती हैं। समय और विवरण अलग होते हैं; व्यक्तिगत आकलन चिकित्सक करते हैं।", body: "हार्मोन बदलाव से थकान, मतली, स्तनों में संवेदनशीलता हो सकती है या कोई स्पष्ट लक्षण न भी हो।" },
          { title: "दूसरी तिमाही", weeks: "सप्ताह 13–27", development: "विकास जारी रहता है। कुछ लोगों को इस व्यापक अवधि में पहली बार हलचल महसूस हो सकती है; समय अलग-अलग होता है।", body: "ऊर्जा, भूख, हलचल और शरीर का आकार अलग-अलग तरह से बदल सकता है।" },
          { title: "तीसरी तिमाही", weeks: "सप्ताह 28 से प्रसव तक", development: "शिशु का बढ़ना और परिपक्व होना जारी रहता है। यह जानकारी प्रसव का समय या स्थिति नहीं बताती।", body: "शरीर प्रसव की तैयारी करता है, इसलिए नींद, हलचल और आराम में बदलाव हो सकता है।" },
        ],
        references: [referenceLinks.pregnancy.hi, referenceLinks.prenatalCare.hi],
      }),
      postpartum: stage("hi", "postpartum", {
        title: "प्रसव के बाद और मातृत्व",
        chapter: "स्वास्थ्य-लाभ और नई लय",
        introduction:
          "प्रसव के बाद शरीर का ठीक होना, दूध पिलाने के चुनाव, नवजात की देखभाल और भावनाओं में बदलाव हो सकते हैं। स्वास्थ्य-लाभ हर व्यक्ति में अलग होता है; माता-पिता बनने या महसूस करने का एक ही सही तरीका नहीं है।",
        sections: {
          whatHappens: { title: "प्रसव के बाद स्वास्थ्य-लाभ", points: ["गर्भावस्था और प्रसव के बाद शरीर को ठीक होने में समय लगता है।", "रक्तस्राव, दर्द, पेल्विक बदलाव और नींद या ऊर्जा में परिवर्तन हो सकते हैं।", "शिशु को स्तनपान, फ़ॉर्मूला या दोनों देना परिवार की ज़रूरत के अनुसार हो सकता है; सहयोग चुनाव का सम्मान करे।"] },
          bodyChanges: { title: "शारीरिक बदलाव", points: ["प्रसव के बाद रक्तस्राव और गर्भाशय का ठीक होना समय के साथ बदलता है।", "स्तनों में बदलाव, पेल्विक फ़्लोर के लक्षण और चीरे का भरना देखभाल माँग सकते हैं।", "शरीर को किसी तय आकार या समय में लौटना ज़रूरी नहीं है।"] },
          wellbeing: { title: "भावनात्मक स्वास्थ्य", points: ["खुशी, थकान, चिंता, उदासी या मिली-जुली भावनाएँ हो सकती हैं।", "व्यावहारिक मदद, आराम और बिना आलोचना का सहारा महत्वपूर्ण है।", "लगातार उदासी, चिंता, डराने वाले विचार या संभाल न पाने का एहसास हो तो जल्द सहायता लें।"] },
          healthAwareness: { title: "माता-पिता और शिशु की देखभाल", points: ["प्रसव के बाद की मुलाक़ात में स्वास्थ्य-लाभ, दूध पिलाने, गर्भनिरोध और सवालों पर बात करें।", "नवजात की ज़रूरतें अलग हो सकती हैं; बाल-चिकित्सक या मातृत्व स्वास्थ्यकर्मी से पूछें।", "स्तनपान दर्दनाक या कठिन हो तो स्तनपान विशेषज्ञ या चिकित्सक मदद कर सकते हैं।"] },
          helpfulGuidance: { title: "आपके अनुकूल सहारा", points: ["संभव हो तो भोजन, आराम और घर के कामों में मदद स्वीकारें।", "मातृत्व टीम और शिशु के चिकित्सक की संपर्क जानकारी पास रखें।", "परिवार के लिए सही दूध पिलाने का तरीका चुनना या बदलना गलत नहीं है।"] },
          professionalCare: { title: "चिकित्सकीय मदद कब लें", points: ["बुखार, बढ़ता दर्द, बहुत अधिक रक्तस्राव, घाव की चिंता या दूसरे परेशान करने वाले बदलावों पर डॉक्टर से संपर्क करें।", "भावनात्मक परेशानी जारी रहे या रोज़मर्रा की देखभाल कठिन हो तो जल्द मानसिक स्वास्थ्य सहायता लें।", "आप या कोई और तत्काल खतरे में हो तो स्थानीय आपात सेवा या संकट सहायता से संपर्क करें।"] },
        },
        references: [referenceLinks.postpartum.hi],
      }),
      menopause: stage("hi", "menopause", {
        title: "पेरिमेनोपॉज़ और मेनोपॉज़",
        chapter: "बदलता हुआ नया दौर",
        introduction:
          "मेनोपॉज़ से पहले का बदलाव पेरिमेनोपॉज़ कहलाता है। अनुभव अलग-अलग होते हैं; मेनोपॉज़ जीवन का सामान्य पड़ाव है—यह व्यक्तिगत कमी नहीं, और इस जानकारी से हार्मोन स्तर नहीं मापा जा सकता।",
        sections: {
          whatHappens: { title: "बदलाव को समझना", points: ["पेरिमेनोपॉज़ में हार्मोन के पैटर्न बदलते हैं और माहवारी अनियमित हो सकती है।", "जब किसी दूसरे कारण के बिना 12 महीने तक माहवारी न आए, तब आम तौर पर मेनोपॉज़ माना जाता है।", "यह बदलाव किस उम्र में शुरू होगा, कितने समय रहेगा और कैसा लगेगा—यह हर व्यक्ति में अलग है।"] },
          bodyChanges: { title: "आम शारीरिक बदलाव", points: ["कुछ लोगों को गर्मी के दौरे, रात में पसीना, नींद में बदलाव या योनि और मूत्र संबंधी लक्षण होते हैं।", "माहवारी, ऊर्जा या यौन आराम बदल सकता है; सबको एक जैसे लक्षण नहीं होते।", "दूसरी स्वास्थ्य स्थितियों के लक्षण समान हो सकते हैं; स्वयं निदान भरोसेमंद नहीं है।"] },
          wellbeing: { title: "नींद और भावनात्मक स्वास्थ्य", points: ["नींद में बाधा, तनाव और मूड में बदलाव रोज़मर्रा के स्वास्थ्य को प्रभावित कर सकते हैं।", "सहारा, गतिविधि और दिनचर्या समग्र स्वास्थ्य में मदद कर सकते हैं; इलाज के चुनाव व्यक्तिगत हैं।", "दैनिक जीवन प्रभावित हो तो सहायता माँगना उचित है।"] },
          healthAwareness: { title: "स्वस्थ उम्र बढ़ना", points: ["इस बदलाव के दौरान और बाद में नियमित बचाव-जाँच महत्वपूर्ण है।", "अपने स्वास्थ्य इतिहास के अनुसार हड्डियों, हृदय, यौन और मानसिक स्वास्थ्य पर चिकित्सक से बात करें।", "मेनोपॉज़ के बाद रक्तस्राव हो तो स्वास्थ्यकर्मी से जाँच कराएँ।"] },
          helpfulGuidance: { title: "सहारा ढूँढ़ना", points: ["बदलाव लिखें तभी जब इससे चिंता या पसंद समझाने में मदद मिलती हो।", "लक्षणों के सहायक विकल्पों के लाभ और जोखिम पूछें।", "ऐसी देखभाल चुनें जो आपके लक्ष्यों, पहचान और स्वास्थ्य इतिहास का सम्मान करे।"] },
          professionalCare: { title: "चिकित्सकीय मदद कब लें", points: ["लक्षण नींद, काम, रिश्तों या रोज़मर्रा को प्रभावित करें तो चिकित्सक से बात करें।", "मेनोपॉज़ के बाद रक्तस्राव या नए चिंताजनक लक्षणों की जाँच कराएँ।", "स्वास्थ्यकर्मी मेनोपॉज़ के लक्षणों और दूसरे संभावित कारणों में अंतर समझने में मदद कर सकते हैं।"] },
        },
        references: [referenceLinks.menopause.hi],
      }),
    },
  },
};

export function isLifeStageId(value: string): value is LifeStageId {
  return (LIFE_STAGE_ORDER as readonly string[]).includes(value);
}

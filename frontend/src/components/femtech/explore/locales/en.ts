import type { ExploreLocaleContent } from "../exploreContentTypes";

export const EN_CONTENT: ExploreLocaleContent = {
  nav: {
    backToCyclher: "Back to FemTech",
    calendarLink: "Cycle Calendar",
    journalLink: "Symptom Journal",
    insightsLink: "Monthly Insights",
  },
  hero: {
    eyebrow: "WELLHER / FEMTECH EXPLORE",
    titleStart: "FemTech",
    titleHighlight: "Explore",
    subtitle:
      "Discover how menstrual cycles and hormones move together—through interactive stories, clear visuals, and your preferred language.",
    educationalBadge: "Educational Guide · Non-Diagnostic",
    languageLabel: "Learn in Your Language",
    languageSavedHint: "Language preference is saved locally on this device.",
  },
  learningSpace: {
    eyebrow: "Your Learning Space",
    title: "Pick up where you left off",
    subtitle:
      "Topics you explore and cards you save stay privately linked to your WellHer account.",
    continueLabel: "Continue Learning",
    continueCta: "Jump to topic",
    continueEmpty:
      "Open a cycle phase or hormone card to begin your personal learning trail.",
    recentLabel: "Recently Explored",
    recentEmpty: "No topics opened yet.",
    clearRecent: "Clear history",
    savedLabel: "Saved Educational Cards",
    savedEmpty:
      "Save any card that feels helpful so you can revisit it anytime.",
    removeSaved: "Remove",
    saveButton: "Save card",
    savedButton: "Saved",
    syncLoading: "Syncing your private learning space...",
    syncError: "Could not sync saved topics right now. Try refreshing.",
    topicKindLabels: {
      phase: "Cycle Phase",
      hormone: "Hormone",
      myth: "Myth vs Fact",
      fact: "Did You Know",
    },
  },
  cycleSection: {
    eyebrow: "A · Explore Your Cycle",
    title: "Four chapters of one rhythm",
    subtitle:
      "Select any phase card to see what happens inside the body, how hormones shift, and gentle everyday support.",
    waveCaption:
      "Illustrative cycle rhythm — timing and phase length vary naturally from person to person.",
    whatHappensHeading: "What happens",
    hormoneShiftHeading: "General hormonal changes",
    experiencesHeading: "Common experiences",
    gentleCareHeading: "Everyday wellness ideas",
    activeTag: "Exploring",
    selectPrompt: "Tap to explore",
  },
  phases: [
    {
      id: "phase:menstrual",
      orderLabel: "Phase 01",
      name: "Menstrual Phase",
      windowLabel: "Days 1–5 (varies widely)",
      hookLine: "The quiet reset that marks Day 1 of a new cycle.",
      whatHappens:
        "When pregnancy does not occur, the uterus gently sheds the soft inner lining it prepared in the previous cycle, seen as menstrual bleeding.",
      hormoneShift:
        "Estrogen and progesterone start at their lowest points, signaling the lining to release. Late in this phase, FSH begins nudging new follicles.",
      experiences: [
        "Light to heavier menstrual flow",
        "Lower belly cramps or lower back ache",
        "Extra tiredness or wanting slower rest",
      ],
      gentleCare: [
        "Rest when energy feels lower and keep warm",
        "Sip water or warm caffeine-free herbal teas",
        "Choose gentle stretching and iron-rich meals",
      ],
      educationalNote:
        "Day 1 of steady menstrual bleeding is counted as Day 1 of a new cycle.",
    },
    {
      id: "phase:follicular",
      orderLabel: "Phase 02",
      name: "Follicular Phase",
      windowLabel: "Day 1 through mid-cycle",
      hookLine: "Quiet growth as the body prepares and rebuilds.",
      whatHappens:
        "Overlapping with your period at first and continuing afterward, tiny fluid sacs called follicles mature in the ovaries while the uterine lining thickens again.",
      hormoneShift:
        "FSH signals follicles to grow. As they mature, rising estrogen helps rebuild and nourish the uterine lining.",
      experiences: [
        "Steadier energy returning after bleeding ends",
        "Clearer focus or lighter mood for many people",
        "Gradual rise in clearer cervical moisture",
      ],
      gentleCare: [
        "Eat balanced meals with protein and fiber",
        "Enjoy brisk walks or energizing movement",
        "Keep a steady sleep rhythm",
      ],
      educationalNote:
        "The length of the follicular phase is the main reason total cycle length differs across people.",
    },
    {
      id: "phase:ovulation",
      orderLabel: "Phase 03",
      name: "Ovulation",
      windowLabel: "Around mid-cycle (varies)",
      hookLine: "A brief hormonal crest releases a mature egg.",
      whatHappens:
        "When one follicle finishes maturing, the ovary releases an egg into the fallopian tube. Exact ovulation timing shifts naturally from person to person.",
      hormoneShift:
        "Peak estrogen triggers a short, sharp surge of LH along with a small lift in FSH, prompting egg release.",
      experiences: [
        "Brief, mild one-sided lower belly sensation for some",
        "Clear, stretchy cervical fluid around mid-cycle",
        "Many people feel no obvious physical sign at all",
      ],
      gentleCare: [
        "Stay well-hydrated through busy days",
        "Remember calendar apps alone cannot prove ovulation",
        "Move in ways that feel comfortable",
      ],
      educationalNote:
        "Ovulation does not always happen on Day 14—only clinical tests can confirm when it occurs.",
    },
    {
      id: "phase:luteal",
      orderLabel: "Phase 04",
      name: "Luteal Phase",
      windowLabel: "After ovulation to next period",
      hookLine: "Warm cushioning and winding down before the next cycle.",
      whatHappens:
        "After releasing the egg, the empty follicle forms the corpus luteum to cushion the uterine lining. Without pregnancy, hormone levels fall and a new cycle starts.",
      hormoneShift:
        "Progesterone rises as the dominant calming hormone alongside a moderate estrogen lift, then both decline right before bleeding begins.",
      experiences: [
        "Breast tenderness, fullness, or mild bloating",
        "Mood sensitivity, headaches, or pre-period fatigue",
        "Skin breakouts or stronger appetite cues",
      ],
      gentleCare: [
        "Pair complex carbs with protein for steady energy",
        "Favor calming yoga, walks, and earlier rest",
        "Track patterns gently in your journal without judgment",
      ],
      educationalNote:
        "Pre-period changes reflect shifting progesterone and estrogen—not a personal flaw.",
    },
  ],
  hormoneSection: {
    eyebrow: "B · Meet Your Hormones",
    title: "Four chemical messengers in conversation",
    subtitle:
      "Your brain and ovaries stay in constant dialogue. Tap any messenger card to save or follow its role.",
    originLabel: "Made in",
    rhythmLabel: "Rhythm arc",
  },
  hormones: [
    {
      id: "hormone:estrogen",
      name: "Estrogen",
      symbol: "E2",
      roleTag: "The Builder",
      origin: "Primarily the ovaries",
      storyHeadline: "Rebuilds the lining and lifts mid-cycle momentum.",
      visualStory:
        "Like morning sunlight gathering strength, estrogen rises steadily after your period to thicken the uterine lining and peaks right before ovulation.",
      rhythmNote: "Low at period start -> tall mid-cycle peak -> gentle second wave",
    },
    {
      id: "hormone:progesterone",
      name: "Progesterone",
      symbol: "P4",
      roleTag: "The Cushion",
      origin: "Corpus luteum (ovaries)",
      storyHeadline: "Steadies and protects the uterine lining after ovulation.",
      visualStory:
        "Like a warm blanket laid down in the second half of the cycle, progesterone rises after ovulation and gently steps back if no pregnancy begins.",
      rhythmNote: "Quiet first half -> smooth dome in luteal phase -> drops before period",
    },
    {
      id: "hormone:fsh",
      name: "Follicle-Stimulating Hormone",
      symbol: "FSH",
      roleTag: "The Wake-Up Signal",
      origin: "Pituitary gland (brain)",
      storyHeadline: "Nudges ovarian follicles to start growing each cycle.",
      visualStory:
        "Acting like an early-morning coach from the brain, FSH encourages tiny ovarian follicles to awaken and mature at the start of a cycle.",
      rhythmNote: "Gentle rise early cycle -> small mid-cycle lift",
    },
    {
      id: "hormone:lh",
      name: "Luteinizing Hormone",
      symbol: "LH",
      roleTag: "The Spark",
      origin: "Pituitary gland (brain)",
      storyHeadline: "Delivers the brief surge that triggers ovulation.",
      visualStory:
        "Calm for most of the month, LH rises in one crisp mid-cycle spark once estrogen peaks, signaling the ovary to release an egg.",
      rhythmNote: "Steady baseline -> single sharp mid-cycle peak",
    },
  ],
  mythSection: {
    eyebrow: "C · Myth vs Fact",
    title: "Separating common myths from clear health facts",
    subtitle:
      "Tap any card to flip from a widely heard myth to an evidence-based explanation.",
    mythBadge: "Common Myth",
    factBadge: "Verified Fact",
    revealButton: "Reveal fact",
    hideButton: "View myth",
  },
  myths: [
    {
      id: "myth:irregular-cycles",
      topicTag: "Cycle Timing",
      myth: "If a period arrives early or late once, it always means a hormone disorder.",
      fact: "Occasional timing shifts are very common. Travel, exams, poor sleep, illness, or sudden routine changes can temporarily move ovulation and your period.",
      whyItMatters:
        "Only persistent irregularities or long gaps warrant a calm check-in with a clinician.",
    },
    {
      id: "myth:day-14-ovulation",
      topicTag: "Ovulation",
      myth: "Every healthy cycle lasts 28 days and always ovulates on Day 14.",
      fact: "Healthy adult cycles commonly range from 21 to 35 days, and ovulation day varies naturally between people and across different months.",
      whyItMatters:
        "Calendar averages describe general patterns—never a guarantee for an individual day.",
    },
    {
      id: "myth:severe-pain-normal",
      topicTag: "Period Comfort",
      myth: "Painful cramps that keep you from school or work are just normal and must be endured.",
      fact: "Mild cramping can happen, but intense or worsening pain that disrupts daily life is not something you have to ignore and deserves medical attention.",
      whyItMatters:
        "Recording pain intensity in a journal helps healthcare providers support you faster.",
    },
    {
      id: "myth:static-hormones",
      topicTag: "Hormonal Balance",
      myth: "Balanced hormones stay at the exact same level every single day.",
      fact: "Healthy menstrual health relies on estrogen, progesterone, FSH, and LH naturally rising and falling in rhythm throughout the cycle.",
      whyItMatters:
        "Feeling different in week one versus week three can reflect normal cyclical changes.",
    },
    {
      id: "myth:period-pregnancy",
      topicTag: "Fertility Facts",
      myth: "Pregnancy is impossible during menstrual bleeding.",
      fact: "Although uncommon, pregnancy can occur if ovulation happens early in a shorter cycle, because sperm can survive inside the body for up to 5 days.",
      whyItMatters:
        "Clear education helps people make informed choices with reliable guidance.",
    },
    {
      id: "myth:app-measures-hormones",
      topicTag: "Tracking Tools",
      myth: "Period tracking apps can measure your personal hormone levels from symptoms.",
      fact: "Tracking tools organize the dates and experiences you enter. Only clinical blood tests or medical evaluations can measure hormone levels.",
      whyItMatters:
        "Use FemTech to record personal patterns, not as a substitute for clinical lab testing.",
    },
  ],
  didYouKnowSection: {
    eyebrow: "D · Did You Know?",
    title: "Small facts that make cycle health clearer",
    subtitle:
      "Read one quick fact at a time, save favorites, and tap Explore More whenever you are curious.",
    exploreMoreButton: "Explore More",
    factCounterLabel: "Fact",
  },
  facts: [
    {
      id: "fact:day-one-count",
      category: "Cycle Counting",
      headline: "The follicular phase begins while your period is still here.",
      detail:
        "Because Day 1 of menstrual bleeding is Day 1 of the entire cycle, your ovaries quietly start preparing follicles for the next cycle at the same time.",
    },
    {
      id: "fact:brain-ovary-signals",
      category: "Body Teamwork",
      headline: "Your brain guides every menstrual cycle from behind the scenes.",
      detail:
        "The pituitary gland at the base of the brain releases FSH and LH messengers that coordinate directly with the ovaries every single month.",
    },
    {
      id: "fact:progesterone-temp",
      category: "Luteal Shift",
      headline: "Progesterone subtly warms the body after ovulation.",
      detail:
        "After ovulation, rising progesterone gently elevates resting body temperature by a fraction of a degree until the next period begins.",
    },
    {
      id: "fact:typical-volume",
      category: "Period Flow",
      headline: "Total menstrual fluid is often smaller than it looks.",
      detail:
        "Many people lose about 20–90 milliliters of blood over an entire period, though the amount varies from person to person.",
    },
    {
      id: "fact:stress-rhythm",
      category: "Everyday Life",
      headline: "Sleep, travel, and major stress can pause cycle timing.",
      detail:
        "When the body experiences intense stress or rapid routine changes, brain signaling can temporarily delay ovulation, making a period arrive later.",
    },
    {
      id: "fact:notes-help-care",
      category: "Prepared Visits",
      headline: "Simple logs make doctor visits calmer and clearer.",
      detail:
        "Bringing a few months of recorded start dates and symptom severity helps clinicians understand your pattern without relying on memory.",
    },
  ],
  careSection: {
    eyebrow: "E · Balance & Care",
    title: "What balance means & when to seek care",
    balanceTitle: "What hormonal balance really looks like",
    balanceSummary:
      "Balance is smooth communication between your brain and ovaries—not a flat line. Rest, nourishment, and stress support help this natural rhythm stay steady.",
    balancePoints: [
      "Natural variation between cycles and individuals is expected.",
      "Lifestyle shifts, medications, and life stages can influence timing.",
      "Persistent or sudden changes are best evaluated by a qualified clinician.",
    ],
    seekCareTitle: "When to speak with a healthcare professional",
    seekCareSubtitle:
      "Consider scheduling a medical visit if you experience any of these signs:",
    seekCarePoints: [
      "Periods stop for 3 or more months when pregnancy is not expected.",
      "Bleeding soaks a pad or tampon every 1–2 hours, or lasts beyond 7–8 days.",
      "Severe cramps or pelvic pain regularly disrupt daily activities.",
      "Sudden new irregularity, bleeding between periods, or overwhelming symptoms.",
    ],
    journalCta: "Open Symptom Journal",
    calendarCta: "Open Cycle Calendar",
  },
  disclaimer: {
    title: "Educational Responsibility Notice",
    body: "FemTech Explore provides general health education grounded in reproductive health guidance. It does not measure your hormone levels, predict ovulation or fertility, or diagnose conditions such as PCOS, endometriosis, or thyroid disorders. Always consult a qualified healthcare professional for personal medical advice.",
    notePrivacy:
      "Your personal Symptom Journal notes remain private and are never translated automatically.",
  },
  references: {
    title: "Sources & further reading",
    description:
      "This guide is general education informed by established public-health and clinical resources.",
    womensHealth: "U.S. Office on Women's Health · Menstrual Cycle",
    nhs: "NHS · Periods",
    clevelandClinic: "Cleveland Clinic · Menstrual Cycle",
  },
};

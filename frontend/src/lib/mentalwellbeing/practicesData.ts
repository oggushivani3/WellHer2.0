import type {
  AcupressurePointDefinition,
  MeditationSessionDefinition,
  YogaAsanaDefinition,
} from "@/types/mentalWellbeing";

export const YOGA_ASANAS: readonly YogaAsanaDefinition[] = [
  {
    key: "sukhasana",
    name: "Sukhasana",
    sanskritName: "Easy Seated Pose",
    shortDescription: "Settle your breath and soften tension in a comfortable seat.",
    durationMinutes: 5,
    difficulty: "beginner",
    focusTags: ["relaxation", "sleep"],
    purpose: "Supports quiet grounding and upright ease before breathing or meditation.",
    imagePath: "/mentalwellbeing/yoga-sukhasana.jpg",
    steps: [
      "Sit comfortably on a mat with your legs loosely crossed in front of you.",
      "Elevate your hips slightly on a folded blanket if your lower back rounds.",
      "Rest your hands softly on your thighs or knees, palms up or down.",
      "Lengthen the crown of your head upward while letting your shoulders drop.",
      "Close your eyes or soften your gaze and breathe steadily through your nose.",
    ],
    breathingGuidance:
      "Inhale smoothly for 4 counts, allowing your ribcage to expand; exhale gently for 4 to 6 counts.",
    safetyPrecautions: [
      "Stop immediately if you feel sharp pain in your knees, hips, or ankles.",
      "Support knees with cushions or blocks if they sit high above the hips.",
    ],
    beginnerModifications: [
      "Sit on a firm folded blanket or cushion for hip comfort.",
      "Switch which shin is in front halfway through the session.",
    ],
  },
  {
    key: "balasana",
    name: "Balasana",
    sanskritName: "Child's Pose",
    shortDescription: "A restful forward fold to slow down and unwind gently.",
    durationMinutes: 6,
    difficulty: "beginner",
    focusTags: ["relaxation", "gentle-stretching", "sleep"],
    purpose: "Encourages gentle relaxation along the back, shoulders, and hips.",
    imagePath: "/mentalwellbeing/yoga-balasana.jpg",
    steps: [
      "Start kneeling on your mat with big toes touching and knees comfortably wide.",
      "Exhale slowly and lower your hips back toward your heels.",
      "Walk your hands forward and rest your forehead lightly on the mat or a block.",
      "Relax your jaw, neck, and forearms into the support beneath you.",
      "Stay comfortably still while breathing slowly into the back of your ribs.",
    ],
    breathingGuidance:
      "Take slow, natural belly breaths—let each exhale soften your hips closer to your heels.",
    safetyPrecautions: [
      "Avoid deep knee compression if you have recent knee discomfort or injury.",
      "Place a pillow or rolled blanket between thighs and calves for extra support.",
    ],
    beginnerModifications: [
      "Stack your fists or place a bolster under your forehead and chest.",
      "Keep knees wider if you want extra breathing room through the torso.",
    ],
  },
  {
    key: "cat-cow",
    name: "Marjaryasana-Bitilasana",
    sanskritName: "Cat-Cow Flow",
    shortDescription: "Gentle rhythmic spinal movement to release everyday stiffness.",
    durationMinutes: 8,
    difficulty: "beginner",
    focusTags: ["gentle-stretching", "flexibility"],
    purpose: "Pairs slow breath with gentle spinal mobility across neck, shoulders, and back.",
    imagePath: "/mentalwellbeing/yoga-cat-cow.jpg",
    steps: [
      "Come onto hands and knees with wrists under shoulders and knees under hips.",
      "Inhale to gently lower your belly, lift your chest, and look softly forward (Cow).",
      "Exhale to press lightly through your palms, round your spine, and tuck your chin (Cat).",
      "Move slowly at your own breath pace for 8 to 12 smooth rounds.",
      "Return to a neutral tabletop position and notice how your spine feels.",
    ],
    breathingGuidance:
      "Inhale through Cow pose; exhale smoothly as you round into Cat pose.",
    safetyPrecautions: [
      "Avoid straining your neck backward—keep the gaze soft and comfortable.",
      "Place a folded towel beneath knees or wrists if they feel sensitive.",
    ],
    beginnerModifications: [
      "Practice seated on a chair with hands on your knees for a wrist-free option.",
      "Keep the range of motion small and gentle if your back feels tight.",
    ],
  },
  {
    key: "tadasana",
    name: "Tadasana",
    sanskritName: "Mountain Pose",
    shortDescription: "Mindful standing posture that invites steadiness and balance.",
    durationMinutes: 4,
    difficulty: "beginner",
    focusTags: ["relaxation", "gentle-stretching"],
    purpose: "Builds quiet body awareness, upright posture, and a steady reset between tasks.",
    imagePath: "/mentalwellbeing/yoga-tadasana.jpg",
    steps: [
      "Stand with feet hip-width apart and distribute your weight evenly across both feet.",
      "Soften your knees slightly so they are unlocked and comfortable.",
      "Lengthen gently through your spine and let your shoulders release away from your ears.",
      "Allow arms to rest calmly at your sides with palms facing slightly forward.",
      "Pause for 8 to 10 quiet breaths, noticing contact between your feet and the floor.",
    ],
    breathingGuidance:
      "Breathe evenly and steadily—feel your feet ground downward on each exhale.",
    safetyPrecautions: [
      "If you ever feel lightheaded while standing still, bend knees slightly or sit down.",
    ],
    beginnerModifications: [
      "Stand lightly with your back near a wall for extra postural feedback.",
      "Practice seated upright in a chair with both feet flat on the floor.",
    ],
  },
  {
    key: "viparita-karani",
    name: "Viparita Karani",
    sanskritName: "Legs-Up-the-Wall",
    shortDescription: "A calming restorative pose to unwind tired legs and rest quietly.",
    durationMinutes: 10,
    difficulty: "beginner",
    focusTags: ["relaxation", "sleep"],
    purpose: "Popular evening wind-down posture supporting quiet rest and stillness.",
    imagePath: "/mentalwellbeing/yoga-viparita-karani.jpg",
    steps: [
      "Sit sideways next to a clear wall with one hip close to the baseboard.",
      "Gently roll onto your back while swinging both legs upward along the wall.",
      "Rest your arms out comfortably at your sides, palms turned upward.",
      "Keep your knees softly relaxed rather than locked straight.",
      "Close your eyes and stay calm for 5 to 10 minutes, then roll gently to one side to exit.",
    ],
    breathingGuidance:
      "Breathe slowly and quietly with slightly longer exhales to encourage evening calm.",
    safetyPrecautions: [
      "Avoid inversions if advised against them by a clinician (such as certain eye or blood pressure concerns).",
      "Exit slowly to avoid dizziness—rest on your side for a few breaths before sitting up.",
    ],
    beginnerModifications: [
      "Scoot your hips a few inches away from the wall to ease hamstring stretch.",
      "Place calves on a chair or sofa seat instead of straight up the wall.",
    ],
  },
  {
    key: "setu-bandhasana",
    name: "Setu Bandhasana",
    sanskritName: "Gentle Bridge Pose",
    shortDescription: "Softly open the chest and shoulders with grounded leg support.",
    durationMinutes: 8,
    difficulty: "intermediate",
    focusTags: ["gentle-stretching", "flexibility"],
    purpose: "Encourages gentle front-body opening paired with steady lower-body awareness.",
    imagePath: "/mentalwellbeing/yoga-setu-bandhasana.jpg",
    steps: [
      "Lie on your back with knees bent, feet hip-width apart and flat on the mat.",
      "Rest arms alongside your body with palms facing down.",
      "Exhale and press gently through your feet to lift your hips comfortably.",
      "Keep your neck centered and gaze softly toward the ceiling—do not turn your head.",
      "Hold for 3 to 5 easy breaths, then slowly lower your spine down one section at a time.",
    ],
    breathingGuidance:
      "Inhale to prepare; exhale to gently lift hips and keep breathing steadily while held.",
    safetyPrecautions: [
      "Never turn your head sideways while hips are lifted.",
      "Lower immediately if you feel lower-back pinching or neck discomfort.",
    ],
    beginnerModifications: [
      "Keep the lift low and gentle, or slide a firm bolster/block under your sacrum for supported rest.",
    ],
  },
  {
    key: "savasana",
    name: "Savasana",
    sanskritName: "Final Resting Pose",
    shortDescription: "Deep stillness and quiet body scanning at the end of a practice.",
    durationMinutes: 10,
    difficulty: "beginner",
    focusTags: ["relaxation", "sleep"],
    purpose: "Supports intentional rest, quiet awareness, and smooth transition to evening wind-down.",
    imagePath: "/mentalwellbeing/yoga-savasana.jpg",
    steps: [
      "Lie flat on your back with legs resting comfortably apart and feet relaxed outward.",
      "Place arms slightly away from your torso with palms turned softly upward.",
      "Gently close your eyes and soften your forehead, jaw, and shoulders.",
      "Scan briefly from toes to crown, releasing unnecessary muscle effort.",
      "Rest quietly, then wiggle fingers and toes and roll gently to one side to finish.",
    ],
    breathingGuidance:
      "Let your breathing become completely natural and unforced—simply observe it.",
    safetyPrecautions: [
      "If lying flat feels uncomfortable for your lower back, bend your knees or place a bolster beneath them.",
    ],
    beginnerModifications: [
      "Cover yourself with a light blanket and support your knees with a pillow for extra warmth and ease.",
    ],
  },
];

export const MEDITATION_SESSIONS: readonly MeditationSessionDefinition[] = [
  {
    key: "quiet-breath-reset",
    title: "Quiet Breath Reset",
    description: "A short guided pause to reconnect with steady, gentle breathing.",
    durationMinutes: 5,
    category: "short",
    imagePath: "/mentalwellbeing/mindful-meditation-preview.jpg",
    steps: [
      "Find a comfortable seat and soften your gaze or close your eyes.",
      "Notice the natural rhythm of your breath without changing it.",
      "Let your shoulders drop slightly on each exhale.",
      "When thoughts arise, acknowledge them lightly and return to the breath.",
      "Finish with one slow inhale and a calm, complete exhale.",
    ],
  },
  {
    key: "calm-evening-unwind",
    title: "Calm Evening Unwind",
    description: "Settle gently after a busy day with a slow body-awareness scan.",
    durationMinutes: 10,
    category: "relaxation",
    imagePath: "/mentalwellbeing/sleep-wellness.jpg",
    steps: [
      "Lie down or recline comfortably in soft lighting.",
      "Bring awareness gently to your feet and calves, softening any effort.",
      "Notice your hips, lower back, and belly rise and fall naturally.",
      "Release tightness across your shoulders, neck, jaw, and forehead.",
      "Rest quietly in this calm space until the timer gently concludes.",
    ],
  },
  {
    key: "mindful-present-anchor",
    title: "Present Moment Anchor",
    description: "Mindfulness practice using simple breath and sound awareness.",
    durationMinutes: 8,
    category: "mindfulness",
    imagePath: "/mentalwellbeing/hero-meditation.jpg",
    steps: [
      "Sit upright yet relaxed with hands resting lightly on your lap.",
      "Notice three quiet sounds around you without judging them.",
      "Shift your attention smoothly to the feeling of air at your nostrils.",
      "Allow your attention to rest simply on one breath at a time.",
      "Slowly widen your awareness back into the room as you finish.",
    ],
  },
  {
    key: "gentle-box-breathing",
    title: "Steady Box Breathing",
    description: "Guided balanced pacing (inhale, hold, exhale) for quiet focus.",
    durationMinutes: 4,
    category: "breathing",
    imagePath: "/mentalwellbeing/mindful-yoga-preview.jpg",
    steps: [
      "Sit comfortably with a relaxed spine and soft jaw.",
      "Inhale steadily through the nose for 4 calm counts.",
      "Pause softly at the top without straining for 4 counts.",
      "Exhale smoothly and gently for 4 counts.",
      "Repeat at a comfortable, unhurried pace — shorten counts anytime.",
    ],
  },
  {
    key: "self-kindness-pause",
    title: "Gentle Self-Kindness Pause",
    description: "A warm guided reflection for moments of self-pressure or fatigue.",
    durationMinutes: 7,
    category: "guided",
    imagePath: "/mentalwellbeing/mindful-meditation-preview.jpg",
    steps: [
      "Place one hand lightly over your heart or rest both palms comfortably.",
      "Acknowledge quietly: 'This moment takes effort, and I am allowed to pause.'",
      "Breathe in gently with calm steadiness; breathe out tension.",
      "Offer yourself one simple, realistic kindness for the rest of today.",
      "Open your eyes softly when the session finishes.",
    ],
  },
];

export const ACUPRESSURE_POINTS: readonly AcupressurePointDefinition[] = [
  {
    key: "yintang",
    name: "Third Eye Area",
    designation: "Yintang (EX-HN3)",
    region: "head",
    shortLocation: "Midpoint between the eyebrows",
    locationDescription:
      "Located in the soft center space directly between the inner edges of both eyebrows.",
    traditionalContext:
      "Widely referenced in traditional East Asian wellness practices as a quiet point associated with centering attention and mindful relaxation.",
    generalWellnessTags: ["Mindful Pause", "Focus", "Evening Calm"],
    gentleGuidance:
      "Rest one clean fingertip very lightly at the center point and breathe slowly for 30 to 60 seconds. Use zero forceful pressure.",
    safetyNote:
      "Avoid if you have sinus tenderness, broken skin, swelling, or headache pain aggravated by touch.",
    imagePath: "/mentalwellbeing/acu-head-yintang.jpg",
  },
  {
    key: "fengchi",
    name: "Base of Skull Area",
    designation: "GB20 (Fengchi)",
    region: "head",
    shortLocation: "Soft hollows below the skull edge",
    locationDescription:
      "Located in the gentle hollow depressions on either side of the back of the neck, just beneath the base of the skull.",
    traditionalContext:
      "Traditionally described in educational acupressure charts in relation to general neck-area tension awareness and quiet winding down.",
    generalWellnessTags: ["Gentle Unwind", "Screen Breaks", "Relaxation"],
    gentleGuidance:
      "Cup the back of your head lightly with relaxed fingers and make tiny, gentle circular motions for up to 1 minute while breathing steadily.",
    safetyNote:
      "Do not press firmly into the neck or spine. Avoid if you have neck injury, dizziness, or recent trauma.",
    imagePath: "/mentalwellbeing/acu-head-neck.jpg",
  },
  {
    key: "hegu",
    name: "Hand Webbing Point",
    designation: "LI4 (Hegu)",
    region: "hand",
    shortLocation: "Soft webbing between thumb & index finger",
    locationDescription:
      "Located on the back of the hand in the cushioned muscle between the thumb and index finger bones.",
    traditionalContext:
      "One of the most commonly illustrated points in traditional acupressure reference guides, often discussed in educational contexts around general relaxation.",
    generalWellnessTags: ["Hand Tension", "Mindful Break", "Grounding"],
    gentleGuidance:
      "Support your hand on a cushion and hold light, comfortable thumb touch for 20 to 30 seconds on each hand. Stop if anything feels tender.",
    safetyNote:
      "Traditionally noted as a point to AVOID during pregnancy. Never press on bruised, injured, or swollen hands.",
    imagePath: "/mentalwellbeing/acu-hand-li4.jpg",
  },
  {
    key: "neiguan",
    name: "Inner Wrist Area",
    designation: "PC6 (Neiguan)",
    region: "wrist",
    shortLocation: "Inner forearm, 3 finger-widths below wrist crease",
    locationDescription:
      "Located on the palm side of the forearm roughly three finger-widths below the wrist crease, softly centered between the two tendons.",
    traditionalContext:
      "Frequently discussed in traditional wellness literature in relation to calm breathing pauses and general comfort awareness.",
    generalWellnessTags: ["Calm Focus", "Breathing Anchor", "Travel Comfort"],
    gentleGuidance:
      "Rest your forearm comfortably on your lap and apply gentle, feather-light touch with the opposite thumb while taking slow breaths for 30 to 60 seconds.",
    safetyNote:
      "Keep touch light and comfortable—never push hard over wrist tendons. Avoid over swollen or injured areas.",
    imagePath: "/mentalwellbeing/mindful-acupressure-preview.jpg",
  },
  {
    key: "quchi",
    name: "Outer Elbow Crease",
    designation: "LI11 (Quchi)",
    region: "arm",
    shortLocation: "Outer end of the bent elbow crease",
    locationDescription:
      "Located on the outer side of the forearm at the end of the crease formed when you bend your elbow gently.",
    traditionalContext:
      "Commonly included in traditional arm-meridian diagrams as an educational point associated with gentle body relaxation routines.",
    generalWellnessTags: ["Arm Unwind", "Gentle Pause", "Comfort"],
    gentleGuidance:
      "Bend your arm lightly across your body and rest the opposite thumb gently on the outer crease for 30 seconds per arm.",
    safetyNote:
      "Avoid if the elbow joint feels inflamed, swollen, sore, or injured.",
    imagePath: "/mentalwellbeing/acu-arm-li11.jpg",
  },
  {
    key: "taichong",
    name: "Top of Foot Point",
    designation: "LV3 (Taichong)",
    region: "foot",
    shortLocation: "Hollow between big toe & second toe",
    locationDescription:
      "Located on the top surface of the foot in the soft hollow just above the webbing between the first (big) and second toes.",
    traditionalContext:
      "Widely described in traditional foot-region acupressure guides as a grounding evening point used alongside quiet breathing.",
    generalWellnessTags: ["Grounding", "Evening Routine", "Stillness"],
    gentleGuidance:
      "Sit comfortably with one foot resting across your knee and apply very light fingertip touch for 30 seconds while exhaling slowly.",
    safetyNote:
      "Avoid pressing on tender, bruised, swollen, or injured feet. Consult a healthcare professional for persistent foot pain or circulation concerns.",
    imagePath: "/mentalwellbeing/acu-foot-lv3.jpg",
  },
];

export const BREATHING_PATTERNS = [
  {
    key: "gentle-4-4-6",
    label: "Gentle Unwind (4-4-6)",
    inhaleSec: 4,
    holdSec: 4,
    exhaleSec: 6,
    description: "Longer soft exhale to help slow your pace comfortably.",
  },
  {
    key: "box-4-4-4",
    label: "Balanced Pace (4-4-4)",
    inhaleSec: 4,
    holdSec: 4,
    exhaleSec: 4,
    description: "Steady equal counts for calm, unhurried focus.",
  },
  {
    key: "soft-3-2-4",
    label: "Easy Starter (3-2-4)",
    inhaleSec: 3,
    holdSec: 2,
    exhaleSec: 4,
    description: "Shorter, gentle counts that feel comfortable anytime.",
  },
] as const;

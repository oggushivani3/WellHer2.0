/**
 * Non-clinical safety screening and guardrail helpers for Mental Wellbeing.
 * Never diagnoses conditions and never replaces professional or emergency care.
 */

const CRISIS_PATTERNS: readonly RegExp[] = [
  /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicide|suicidal)\b/i,
  /\b(self[- ]?harm|hurt\s+myself|cut\s+myself|overdose)\b/i,
  /\b(no\s+reason\s+to\s+live|better\s+off\s+dead|can'?t\s+go\s+on)\b/i,
  /\b(immediate\s+danger|unsafe\s+right\s+now|crisis\s+help)\b/i,
];

export function detectCrisisSignals(message: string): boolean {
  const normalized = message.trim();
  if (!normalized) return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(normalized));
}

export const CRISIS_SUPPORT_RESPONSE =
  "It sounds like you may be going through something really heavy right now, and you do not have to carry it alone. WellHer's wellness assistant cannot provide crisis or emergency care. Please reach out to a trusted person near you and contact a qualified professional or emergency service right away. If you are in India, you can call Tele-MANAS (24/7 national mental health helpline) or Emergency Services (112) — please check our Resources page for official support contacts.";

export const WELLBEING_DISCLAIMER =
  "WellHer Mental Wellbeing provides educational self-care and tracking tools only. It does not diagnose, treat, or replace guidance from a qualified healthcare or mental health professional.";

export const ACUPRESSURE_SAFETY_DISCLAIMER =
  "Acupressure notes are shared for traditional and educational context only—not as medical treatment or guaranteed symptom relief. Use gentle comfort-level pressure only, avoid injured, swollen, bruised, or painful areas, and seek medical advice for persistent symptoms.";

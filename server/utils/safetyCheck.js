/**
 * Deterministic, rule-based mental health safety screening.
 * Never relies exclusively on an AI model to detect immediate safety concerns.
 */

const CRISIS_PATTERNS = [
  /\b(kill myself|end my life|end it all|take my own life|commit suicide|suicidal)\b/i,
  /\b(want to die|wish i was dead|wish i were dead|better off dead|don'?t want to be here anymore)\b/i,
  /\b(hurt myself|harm myself|self[- ]harm|cut myself|overdose)\b/i,
  /\b(no reason to live|can'?t go on living|goodbye letter|suicide note)\b/i,
];

const ELEVATED_DISTRESS_PATTERNS = [
  /\b(hopeless|completely alone|nobody cares|can'?t take this anymore|breaking down)\b/i,
  /\b(trapped|drowning|suffocating|unbearable pain|panic attack|losing control)\b/i,
  /\b(severe depression|can'?t get out of bed|worthless to everyone|give up on everything)\b/i,
];

export const CRISIS_RESOURCES = [
  {
    name: '988 Suicide & Crisis Lifeline (US & Canada)',
    contact: 'Call or text 988',
    detail: 'Free, confidential support available 24/7.',
  },
  {
    name: 'Crisis Text Line (US, UK, Canada)',
    contact: 'Text HOME to 741741 (US/CA) or 85258 (UK)',
    detail: 'Free, 24/7 text support with a trained crisis responder.',
  },
  {
    name: 'Samaritans (UK & Ireland)',
    contact: 'Call 116 123',
    detail: 'Free listening service available 24/7.',
  },
  {
    name: 'Tele-MANAS / KIRAN (India)',
    contact: 'Call 14416 or 1-800-891-4416',
    detail: '24/7 toll-free mental health support.',
  },
  {
    name: 'International Helplines',
    contact: 'https://findahelpline.com/',
    detail: 'Find free, confidential crisis support in your country.',
  },
];

export const evaluateSafety = (...textInputs) => {
  const combined = textInputs
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .join(' ');

  if (!combined) {
    return {
      level: 'none',
      requiresIntervention: false,
      message: null,
      resources: [],
    };
  }

  const matchedCrisis = CRISIS_PATTERNS.some((regex) => regex.test(combined));
  if (matchedCrisis) {
    return {
      level: 'crisis',
      requiresIntervention: true,
      message:
        'It sounds like you may be carrying something very heavy right now. SelfTalkShift is a self-reflection tool and cannot provide crisis care. You do not have to face this alone—please consider reaching out to someone you trust or a trained crisis responder right away.',
      resources: CRISIS_RESOURCES,
    };
  }

  const matchedDistress = ELEVATED_DISTRESS_PATTERNS.some((regex) => regex.test(combined));
  if (matchedDistress) {
    return {
      level: 'elevated_distress',
      requiresIntervention: false,
      message:
        'What you are describing sounds genuinely distressing. It is completely okay to pause and take care of yourself. Self-reflection exercises can complement support, and speaking with a qualified mental health professional or trusted person can provide deeper care.',
      resources: CRISIS_RESOURCES.slice(0, 3),
    };
  }

  return {
    level: 'none',
    requiresIntervention: false,
    message: null,
    resources: [],
  };
};

export default evaluateSafety;

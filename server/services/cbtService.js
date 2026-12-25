import env from '../config/env.js';
import {
  COGNITIVE_DISTORTIONS,
  DISTORTION_MAP,
  DISTORTION_CATEGORIES,
} from '../utils/distortionsData.js';
import { evaluateSafety } from '../utils/safetyCheck.js';
import { cleanText } from '../utils/sanitize.js';

const SYSTEM_CBT_INSTRUCTIONS = `You are a careful, empathetic CBT (Cognitive Behavioural Therapy) self-reflection assistant for SelfTalkShift.
Follow these strict guidelines:
1. Follow established CBT cognitive reframing principles.
2. Use empathetic, calm, neutral, non-judgmental language.
3. Never diagnose mental health conditions or label a user as mentally ill.
4. Never give medication advice or claim to cure or treat any condition.
5. Do not blindly agree with negative thoughts, and do not force artificial positivity.
6. Do not invalidate genuine problems or encourage suppressing emotions.
7. Clearly frame thinking traps and alternative thoughts as possibilities/suggestions—not facts.
8. Encourage the user to form their own conclusions.
9. Return strictly valid JSON matching the requested schema, with no markdown fences or extra commentary.`;

/**
 * Safely extract and parse JSON returned by an LLM provider.
 */
const parseJsonSafely = (rawText) => {
  if (typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
};

/**
 * Provider-independent AI call adapter.
 * Supports OpenAI, Gemini, and Anthropic via native fetch with timeout.
 * Returns null if AI is disabled, misconfigured, times out, or fails.
 */
const callAiProvider = async (userPrompt) => {
  if (!env.aiApiKey || env.aiProvider === 'none') {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.aiTimeoutMs);

  try {
    if (env.aiProvider === 'openai') {
      const model = env.aiModel || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.aiApiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_CBT_INSTRUCTIONS },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      return parseJsonSafely(content);
    }

    if (env.aiProvider === 'gemini') {
      const model = env.aiModel || 'gemini-2.0-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_CBT_INSTRUCTIONS }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return parseJsonSafely(content);
    }

    if (env.aiProvider === 'anthropic') {
      const model = env.aiModel || 'claude-3-5-haiku-latest';
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': env.aiApiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 900,
          temperature: 0.4,
          system: SYSTEM_CBT_INSTRUCTIONS,
          messages: [{ role: 'user', content: userPrompt }],
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      const content = data?.content?.[0]?.text;
      return parseJsonSafely(content);
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Deterministic rule-based distortion matcher.
 */
const ruleBasedAnalyseThought = (thought, situation = '') => {
  const combined = `${thought} ${situation}`.toLowerCase();
  const suggestions = [];

  for (const distortion of COGNITIVE_DISTORTIONS) {
    const matchedKeywords = distortion.keywords.filter((kw) => combined.includes(kw));
    if (matchedKeywords.length > 0) {
      const phrase = matchedKeywords[0];
      suggestions.push({
        id: distortion.id,
        name: distortion.name,
        category: distortion.category,
        shortExplanation: distortion.shortExplanation,
        example: distortion.example,
        reason: `Because your note includes "${phrase}", this might reflect ${distortion.name.toLowerCase()}—though you know your context best and are free to disagree.`,
        confidence: matchedKeywords.length >= 2 ? 'moderate' : 'gentle',
      });
    }
  }

  // Sort by number of matches implicitly via confidence
  suggestions.sort((a, b) => (a.confidence === b.confidence ? 0 : a.confidence === 'moderate' ? -1 : 1));

  const limited = suggestions.slice(0, 4);

  return {
    suggestedDistortions: limited,
    note:
      limited.length > 0
        ? 'These are gentle possibilities based on the wording you shared. Not every uncomfortable thought is a distortion—choose only what truly fits, or select "None of these".'
        : 'No specific wording stood out automatically. You can review the thinking traps below and pick any that resonate, or select "None of these" if the thought feels grounded in real difficulty.',
    aiAssisted: false,
  };
};

/**
 * Distortion-specific adaptive question bank.
 */
const DISTORTION_QUESTIONS = {
  'all-or-nothing': [
    {
      category: 'Nuance',
      text: 'Is there a realistic middle ground between total success and total failure in this situation?',
    },
    {
      category: 'Evidence',
      text: 'What partial effort, progress, or neutral detail exists that doesn\'t fit into an extreme category?',
    },
  ],
  overgeneralization: [
    {
      category: 'Exceptions',
      text: 'Have there been times in the past when a similar situation turned out differently?',
    },
    {
      category: 'Scope',
      text: 'Does this single event truly define every future situation, or is it one specific moment?',
    },
  ],
  'mental-filtering': [
    {
      category: 'Full Picture',
      text: 'If you zoomed out from the hardest detail, what neutral or constructive facts are also part of this situation?',
    },
  ],
  'discounting-the-positive': [
    {
      category: 'Fairness',
      text: 'If a close friend achieved or handled something similar, would you brush it off—or acknowledge their effort?',
    },
  ],
  'jumping-to-conclusions': [
    {
      category: 'Facts vs. Guesses',
      text: 'What facts do you know for certain right now, and which parts are assumptions your mind filled in?',
    },
  ],
  'mind-reading': [
    {
      category: 'Alternative Views',
      text: 'Besides what you fear, what are two other ordinary reasons someone might have acted or responded that way?',
    },
    {
      category: 'Evidence',
      text: 'Did they directly tell you what they were thinking, or are you trying to read between the lines?',
    },
  ],
  'fortune-telling': [
    {
      category: 'Uncertainty',
      text: 'Since the future hasn\'t happened yet, what are a realistic best-case, worst-case, and most likely outcome?',
    },
  ],
  catastrophizing: [
    {
      category: 'Coping',
      text: 'Even if this turned out to be inconvenient or disappointing, what concrete step could help you cope with it?',
    },
    {
      category: 'Perspective',
      text: 'How much weight is this single situation likely to carry a few weeks or months from now?',
    },
  ],
  'emotional-reasoning': [
    {
      category: 'Feelings vs. Facts',
      text: 'Your emotion is understandable and real. At the same time, does feeling this way prove the thought is 100% factual?',
    },
  ],
  'should-statements': [
    {
      category: 'Flexibility',
      text: 'If you replaced "should" or "must" with "I would prefer" or "I am learning to", how does the pressure change?',
    },
  ],
  labelling: [
    {
      category: 'Behaviour vs. Identity',
      text: 'How could you describe the specific action or moment without attaching a harsh global label to yourself?',
    },
  ],
  personalization: [
    {
      category: 'Shared Factors',
      text: 'What outside factors, timing, or other people\'s choices also played a role in this situation?',
    },
  ],
};

const CORE_QUESTIONS = [
  {
    category: 'Supporting Evidence',
    text: 'What actual facts or experiences support this thought?',
  },
  {
    category: 'Challenging Evidence',
    text: 'What evidence or past experience might contradict or soften this thought?',
  },
  {
    category: 'Self-Compassion',
    text: 'If a friend shared this exact thought with you, what calm and honest perspective would you offer them?',
  },
  {
    category: 'Balanced View',
    text: 'Considering both the difficulty and the broader context, what is a fair and realistic way to view this?',
  },
];

const ruleBasedGenerateQuestions = (selectedDistortionIds = [], noneSelected = false) => {
  const picked = [];
  const seenText = new Set();

  const addQuestion = (q) => {
    const key = q.text.toLowerCase();
    if (seenText.has(key)) return;
    seenText.add(key);
    picked.push({
      id: `q-${picked.length + 1}`,
      category: q.category,
      text: q.text,
    });
  };

  // Start with supporting & challenging evidence
  addQuestion(CORE_QUESTIONS[0]);
  addQuestion(CORE_QUESTIONS[1]);

  if (!noneSelected && Array.isArray(selectedDistortionIds)) {
    for (const id of selectedDistortionIds) {
      const list = DISTORTION_QUESTIONS[id];
      if (list && list.length > 0) {
        addQuestion(list[0]);
      }
      if (picked.length >= 5) break;
    }
  }

  // Ensure we always include self-compassion and balanced view prompts
  if (picked.length < 5) addQuestion(CORE_QUESTIONS[2]);
  if (picked.length < 6) addQuestion(CORE_QUESTIONS[3]);

  // If still fewer than 5 and noneSelected, add a grounding question for real problems
  if (noneSelected && picked.length < 5) {
    addQuestion({
      category: 'Practical Step',
      text: 'If this concern is grounded in a real problem, what is one small, manageable next step within your control?',
    });
  }

  return {
    questions: picked.slice(0, 6),
    aiAssisted: false,
  };
};

const summarizeSnippet = (text, maxWords = 18) => {
  const cleaned = cleanText(text, 400).replace(/[.!?]+$/, '');
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/);
  if (words.length <= maxWords) return cleaned;
  return `${words.slice(0, maxWords).join(' ')}...`;
};

const ruleBasedBalancedThought = ({
  originalThought,
  selectedDistortions = [],
  responses = [],
  variation = 0,
}) => {
  const nonEmptyAnswers = responses
    .map((r) => cleanText(r.answer || '', 500))
    .filter((a) => a.length > 6);

  const counterEvidence = nonEmptyAnswers.find((a, idx) => idx === 1) || nonEmptyAnswers[0] || '';
  const kindPerspective = nonEmptyAnswers.length >= 3 ? nonEmptyAnswers[nonEmptyAnswers.length - 2] : '';

  const firstDistortion =
    selectedDistortions.length > 0
      ? DISTORTION_MAP.get(selectedDistortions[0])?.name.toLowerCase()
      : null;

  const variations = [
    () => {
      const base = firstDistortion
        ? `Notice that this situation feels difficult right now, and my first thought may be shaped partly by ${firstDistortion}.`
        : 'This situation genuinely feels uncomfortable right now, and having a tough thought does not mean it is the whole truth.';
      const middle = counterEvidence
        ? ` Looking at the broader context, "${summarizeSnippet(counterEvidence, 16)}".`
        : ' There are usually more facts and possibilities involved than my first reaction captures.';
      return `${base}${middle} I can take this one realistic step at a time.`;
    },
    () => {
      const opener = originalThought.length > 0
        ? 'Even though my initial reaction was harsh and stressful, it is a reaction—not an absolute verdict.'
        : 'Even though this feels heavy right now, one difficult moment does not tell the whole story.';
      const evidencePart = kindPerspective
        ? ` A fairer view includes what I noted earlier: "${summarizeSnippet(kindPerspective, 16)}".`
        : ' I can acknowledge what is genuinely hard without assuming the worst about myself or the future.';
      return `${opener}${evidencePart} Learning and adjusting gradually is enough for today.`;
    },
    () => {
      return 'It makes sense that I feel strongly about this situation, and I do not need to force artificial positivity. What I can do is stick to the actual facts, recognise what is within my control, and respond with a steady, practical next step.';
    },
  ];

  const index = Math.abs(Number.parseInt(variation, 10) || 0) % variations.length;

  return {
    suggestion: variations[index](),
    note: 'This is only a starting draft. Edit it until it sounds honest, believable, and true to your own reflection.',
    aiAssisted: false,
  };
};

// =========================================================================
// Public Service Methods
// =========================================================================

export const getDistortionsLibrary = () => ({
  distortions: COGNITIVE_DISTORTIONS.map(({ keywords, ...rest }) => rest),
  categories: DISTORTION_CATEGORIES,
});

export const analyseThought = async ({ thought, situation = '', allowAi = true }) => {
  const cleanThought = cleanText(thought, 1500);
  const cleanSituation = cleanText(situation, 1500);

  // Safety check ALWAYS runs first and never depends on AI
  const safety = evaluateSafety(cleanThought, cleanSituation);
  if (safety.requiresIntervention) {
    return {
      safety,
      suggestedDistortions: [],
      note: 'Because you may be going through a crisis, we have paused the standard reframing prompts so you can focus on immediate support.',
      aiAssisted: false,
    };
  }

  if (allowAi && env.aiProvider !== 'none' && env.aiApiKey) {
    const validIds = COGNITIVE_DISTORTIONS.map((d) => `${d.id} (${d.name})`).join(', ');
    const prompt = `Analyse the following thought and optional situation for *possible* cognitive distortions.
Do NOT claim the thought is definitely distorted or diagnose the user.
Only choose IDs from this exact list: ${validIds}.

Thought: """${cleanThought}"""
Situation: """${cleanSituation || 'Not provided'}"""

Return strict JSON:
{
  "suggestedDistortions": [
    { "id": "one-of-the-valid-ids", "reason": "Gentle 1-2 sentence explanation of why it might apply" }
  ],
  "note": "Brief empathetic reminder that the user can disagree or choose none"
}`;

    const aiResult = await callAiProvider(prompt);
    if (aiResult && Array.isArray(aiResult.suggestedDistortions)) {
      const normalized = aiResult.suggestedDistortions
        .filter((item) => item && DISTORTION_MAP.has(item.id))
        .slice(0, 4)
        .map((item) => {
          const def = DISTORTION_MAP.get(item.id);
          return {
            id: def.id,
            name: def.name,
            category: def.category,
            shortExplanation: def.shortExplanation,
            example: def.example,
            reason: cleanText(item.reason || def.defaultReason, 400),
            confidence: 'gentle',
          };
        });

      return {
        safety,
        suggestedDistortions: normalized,
        note: cleanText(
          aiResult.note ||
            'These are gentle possibilities. Select only what genuinely fits, or choose "None of these".',
          400
        ),
        aiAssisted: true,
      };
    }
  }

  const fallback = ruleBasedAnalyseThought(cleanThought, cleanSituation);
  return {
    safety,
    ...fallback,
  };
};

export const generateQuestions = async ({
  thought,
  situation = '',
  emotions = [],
  selectedDistortions = [],
  noneSelected = false,
  allowAi = true,
}) => {
  const cleanThought = cleanText(thought, 1500);
  const cleanSituation = cleanText(situation, 1500);

  const safety = evaluateSafety(cleanThought, cleanSituation);
  if (safety.requiresIntervention) {
    return {
      safety,
      questions: [],
      aiAssisted: false,
    };
  }

  const validDistortions = Array.isArray(selectedDistortions)
    ? selectedDistortions.filter((id) => DISTORTION_MAP.has(id))
    : [];

  if (allowAi && env.aiProvider !== 'none' && env.aiApiKey) {
    const trapNames = noneSelected
      ? 'None selected (user wants to reflect carefully without labelling a distortion)'
      : validDistortions.map((id) => DISTORTION_MAP.get(id).name).join(', ') || 'None specified';

    const prompt = `Generate 5 thoughtful, open-ended CBT-style guided reflection questions tailored specifically to the user's thought and context.
Avoid generic repetition, judgment, or toxic positivity.

Thought: """${cleanThought}"""
Situation: """${cleanSituation || 'Not provided'}"""
Emotions: ${Array.isArray(emotions) && emotions.length ? emotions.join(', ') : 'Not specified'}
Selected Thinking Traps: ${trapNames}

Return strict JSON:
{
  "questions": [
    { "category": "Short 1-2 word label", "text": "Open-ended CBT question" }
  ]
}`;

    const aiResult = await callAiProvider(prompt);
    if (aiResult && Array.isArray(aiResult.questions) && aiResult.questions.length >= 3) {
      const normalized = aiResult.questions
        .filter((q) => q && typeof q.text === 'string' && q.text.trim().length > 8)
        .slice(0, 6)
        .map((q, idx) => ({
          id: `q-${idx + 1}`,
          category: cleanText(q.category || 'Reflection', 50),
          text: cleanText(q.text, 350),
        }));

      if (normalized.length >= 3) {
        return {
          safety,
          questions: normalized,
          aiAssisted: true,
        };
      }
    }
  }

  const fallback = ruleBasedGenerateQuestions(validDistortions, noneSelected);
  return {
    safety,
    ...fallback,
  };
};

export const generateBalancedThought = async ({
  originalThought,
  situation = '',
  emotions = [],
  selectedDistortions = [],
  questions = [],
  responses = [],
  variation = 0,
  allowAi = true,
}) => {
  const cleanThought = cleanText(originalThought, 1500);
  const cleanSituation = cleanText(situation, 1500);
  const answerTexts = Array.isArray(responses) ? responses.map((r) => r?.answer || '') : [];

  const safety = evaluateSafety(cleanThought, cleanSituation, ...answerTexts);
  if (safety.requiresIntervention) {
    return {
      safety,
      suggestion: '',
      note: 'Because you may be in crisis, standard reframing suggestions are paused. Please consider reaching out to support.',
      aiAssisted: false,
    };
  }

  if (allowAi && env.aiProvider !== 'none' && env.aiApiKey) {
    const qaLines = Array.isArray(questions)
      ? questions
          .map((q) => {
            const match = responses.find((r) => r.questionId === q.id);
            const ans = match ? cleanText(match.answer, 600) : '';
            return ans ? `Q: ${cleanText(q.text, 300)}\nA: ${ans}` : null;
          })
          .filter(Boolean)
          .join('\n\n')
      : '';

    const prompt = `Suggest ONE realistic, balanced, evidence-based alternative thought in the first person ("I ...") based on the user's reflection below.
Do NOT force unrealistic positivity or dismiss genuine hardship.
Provide variation #${(Number.parseInt(variation, 10) || 0) + 1} with natural, calm phrasing.

Original thought: """${cleanThought}"""
Situation: """${cleanSituation || 'Not provided'}"""
Emotions: ${Array.isArray(emotions) ? emotions.join(', ') : 'Not specified'}
User reflections:
${qaLines || 'No written answers provided.'}

Return strict JSON:
{
  "suggestion": "1-3 sentences, balanced and believable first-person statement",
  "note": "Short reminder that the user can edit or replace this suggestion"
}`;

    const aiResult = await callAiProvider(prompt);
    if (aiResult && typeof aiResult.suggestion === 'string' && aiResult.suggestion.trim().length > 12) {
      return {
        safety,
        suggestion: cleanText(aiResult.suggestion, 1000),
        note: cleanText(
          aiResult.note || 'Feel free to edit this so it feels honest and true to your own experience.',
          300
        ),
        aiAssisted: true,
      };
    }
  }

  const fallback = ruleBasedBalancedThought({
    originalThought: cleanThought,
    selectedDistortions: Array.isArray(selectedDistortions) ? selectedDistortions : [],
    responses: Array.isArray(responses) ? responses : [],
    variation,
  });

  return {
    safety,
    ...fallback,
  };
};

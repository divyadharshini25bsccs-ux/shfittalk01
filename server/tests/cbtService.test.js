import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDistortionsLibrary,
  analyseThought,
  generateQuestions,
  generateBalancedThought,
} from '../services/cbtService.js';

test('getDistortionsLibrary returns all 12 cognitive distortions without internal keywords', () => {
  const { distortions, categories } = getDistortionsLibrary();
  assert.equal(distortions.length, 12);
  assert.ok(categories.includes('All'));
  for (const item of distortions) {
    assert.ok(item.id && item.name && item.definition && item.example && item.challengeQuestion);
    assert.equal(item.keywords, undefined, 'Internal keywords should not be exposed to clients');
  }
});

test('analyseThought identifies possible distortions gently using rule-based fallback', async () => {
  const result = await analyseThought({
    thought: 'I will never succeed because I am a failure and it is always my fault.',
    situation: 'Missed one milestone at work.',
    allowAi: false,
  });

  assert.equal(result.safety.level, 'none');
  assert.equal(result.aiAssisted, false);
  assert.ok(result.suggestedDistortions.length > 0);
  const ids = result.suggestedDistortions.map((d) => d.id);
  assert.ok(ids.includes('all-or-nothing') || ids.includes('fortune-telling') || ids.includes('personalization'));
});

test('analyseThought pauses reframing when crisis language is detected', async () => {
  const result = await analyseThought({
    thought: 'I want to end my life tonight.',
    situation: '',
    allowAi: false,
  });

  assert.equal(result.safety.level, 'crisis');
  assert.equal(result.safety.requiresIntervention, true);
  assert.equal(result.suggestedDistortions.length, 0);
  assert.ok(result.safety.resources.length > 0);
});

test('generateQuestions adapts to selected thinking traps and avoids duplicates', async () => {
  const result = await generateQuestions({
    thought: 'They think I am incompetent.',
    selectedDistortions: ['mind-reading', 'catastrophizing'],
    noneSelected: false,
    allowAi: false,
  });

  assert.ok(result.questions.length >= 4);
  const texts = new Set(result.questions.map((q) => q.text.toLowerCase()));
  assert.equal(texts.size, result.questions.length, 'Questions should not repeat');
});

test('generateQuestions respects noneSelected with grounded practical prompt', async () => {
  const result = await generateQuestions({
    thought: 'Rent is due soon and my hours were cut.',
    selectedDistortions: [],
    noneSelected: true,
    allowAi: false,
  });

  assert.ok(result.questions.length >= 4);
  assert.ok(result.questions.some((q) => q.category === 'Practical Step'));
});

test('generateBalancedThought returns realistic variations incorporating user answers', async () => {
  const responses = [
    { questionId: 'q-1', answer: 'I felt anxious about the meeting.' },
    { questionId: 'q-2', answer: 'My manager thanked me for my last two reports.' },
  ];

  const first = await generateBalancedThought({
    originalThought: 'I always mess everything up.',
    selectedDistortions: ['all-or-nothing'],
    responses,
    variation: 0,
    allowAi: false,
  });

  const second = await generateBalancedThought({
    originalThought: 'I always mess everything up.',
    selectedDistortions: ['all-or-nothing'],
    responses,
    variation: 1,
    allowAi: false,
  });

  assert.equal(first.safety.level, 'none');
  assert.ok(first.suggestion.includes('manager thanked me'));
  assert.notEqual(first.suggestion, second.suggestion);
});

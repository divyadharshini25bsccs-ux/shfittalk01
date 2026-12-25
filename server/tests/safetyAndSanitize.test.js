import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafety } from '../utils/safetyCheck.js';
import { cleanText, escapeRegex, stripMongoOperators } from '../utils/sanitize.js';

test('evaluateSafety detects crisis expressions deterministically', () => {
  const res = evaluateSafety('I feel overwhelmed and want to hurt myself');
  assert.equal(res.level, 'crisis');
  assert.equal(res.requiresIntervention, true);
  assert.ok(Array.isArray(res.resources) && res.resources.length >= 3);
});

test('evaluateSafety detects elevated distress without falsely marking crisis', () => {
  const res = evaluateSafety('I feel completely hopeless and trapped right now.');
  assert.equal(res.level, 'elevated_distress');
  assert.equal(res.requiresIntervention, false);
});

test('evaluateSafety returns none for ordinary negative thoughts', () => {
  const res = evaluateSafety('I am nervous about giving a presentation tomorrow.');
  assert.equal(res.level, 'none');
  assert.equal(res.requiresIntervention, false);
});

test('stripMongoOperators removes $ and dot keys recursively', () => {
  const dirty = {
    email: 'test@example.com',
    $gt: '',
    nested: {
      'a.b': 1,
      $ne: null,
      safe: 'value',
    },
  };
  const cleaned = stripMongoOperators(dirty);
  assert.deepEqual(cleaned, {
    email: 'test@example.com',
    nested: {
      safe: 'value',
    },
  });
});

test('escapeRegex neutralizes regex metacharacters', () => {
  assert.equal(escapeRegex('a.*+?^${}()|[]\\b'), 'a\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\b');
});

test('cleanText trims, collapses extra spaces, and removes null bytes', () => {
  assert.equal(cleanText('  hello\u0000   world  ', 50), 'hello world');
});

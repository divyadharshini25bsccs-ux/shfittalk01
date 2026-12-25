/**
 * Single source of truth for the 12 CBT cognitive distortions (thinking traps).
 * Used by both the Thinking Traps educational library API and the rule-based CBT engine.
 */

export const EMOTION_OPTIONS = [
  'Anxiety',
  'Sadness',
  'Anger',
  'Fear',
  'Frustration',
  'Guilt',
  'Shame',
  'Disappointment',
  'Loneliness',
  'Other',
];

export const COGNITIVE_DISTORTIONS = [
  {
    id: 'all-or-nothing',
    name: 'All-or-Nothing Thinking',
    category: 'Rigid Thinking',
    shortExplanation: 'Seeing situations in absolute black-and-white terms, with little room for middle ground.',
    definition:
      'Viewing events, performance, or yourself strictly as total success or total failure, without recognising partial progress or nuance.',
    example: '"If this presentation isn\'t flawless, I completely failed."',
    howToRecognise:
      'Notice absolute words like "always", "never", "completely", "totally", "perfect", or "ruined".',
    challengeQuestion:
      'What would a realistic middle ground look like between total success and total failure?',
    defaultReason:
      'Your thought may be framing a complex situation in strict extremes rather than on a spectrum.',
    keywords: ['always', 'never', 'perfect', 'completely', 'totally', 'nothing', 'everything', 'ruined', 'failed', 'failure', 'flawless'],
  },
  {
    id: 'overgeneralization',
    name: 'Overgeneralization',
    category: 'Rigid Thinking',
    shortExplanation: 'Drawing a broad, lasting conclusion from one single event or setback.',
    definition:
      'Treating a single difficult experience as proof that a permanent, repeating pattern will continue everywhere.',
    example: '"I made one mistake in the interview, so I will never get hired anywhere."',
    howToRecognise:
      'Look for phrases like "this always happens to me", "nothing ever works out", or "every time I try".',
    challengeQuestion:
      'Does one event truly predict every future situation, or are there exceptions?',
    defaultReason:
      'This thought may be stretching one specific moment into a broad rule about your life or future.',
    keywords: ['every time', 'everyone', 'no one', 'nobody', 'nothing ever', 'always happens', 'never works', 'all the time', 'never get', 'never succeed'],
  },
  {
    id: 'mental-filtering',
    name: 'Mental Filtering',
    category: 'Attention Bias',
    shortExplanation: 'Zooming in on one negative detail while overlooking the rest of the picture.',
    definition:
      'Focusing heavily on a single flaw or difficult moment so that it overshadows neutral or helpful facts.',
    example: '"Nine people liked my idea, but one person had a question—so it must be terrible."',
    howToRecognise:
      'Ask yourself whether you are replaying one uncomfortable moment while ignoring everything else that happened.',
    challengeQuestion:
      'If I zoomed out to see the whole picture, what neutral or positive facts am I leaving out?',
    defaultReason:
      'Your attention might be resting heavily on one negative detail while filtering out broader context.',
    keywords: ['only', 'just one', 'single mistake', 'focus on', 'can\'t stop thinking', 'the bad', 'ruined it', 'wrong'],
  },
  {
    id: 'discounting-the-positive',
    name: 'Discounting the Positive',
    category: 'Attention Bias',
    shortExplanation: 'Brushing aside genuine strengths or progress as luck or "not counting".',
    definition:
      'Dismissing positive feedback, effort, or accomplishments by telling yourself they were easy, accidental, or unimportant.',
    example: '"They only complimented my work to be polite; anyone could have done it."',
    howToRecognise:
      'Notice "yes, but..." statements that quickly cancel out a fair acknowledgement of your effort.',
    challengeQuestion:
      'Would I dismiss a friend\'s effort or success the same way I am dismissing mine?',
    defaultReason:
      'You may be giving less weight to your real effort or progress than to perceived shortcomings.',
    keywords: ['doesn\'t count', 'just luck', 'lucky', 'anyone could', 'only said', 'to be polite', 'not good enough', 'yes but', 'fluke'],
  },
  {
    id: 'jumping-to-conclusions',
    name: 'Jumping to Conclusions',
    category: 'Assumptions',
    shortExplanation: 'Reaching a strong conclusion without enough clear evidence to support it.',
    definition:
      'Interpreting a situation negatively and treating that interpretation as a fact before checking all available information.',
    example: '"They didn\'t reply right away, so they must be upset with me."',
    howToRecognise:
      'Check whether you actually know what happened or whether your mind filled in the blanks quickly.',
    challengeQuestion:
      'What facts do I actually have right now, and what parts am I inferring?',
    defaultReason:
      'This thought may be moving quickly from a small clue to a firm conclusion.',
    keywords: ['must be', 'obviously', 'clearly', 'means that', 'definitely', 'no doubt', 'for sure', 'they hate'],
  },
  {
    id: 'mind-reading',
    name: 'Mind Reading',
    category: 'Assumptions',
    shortExplanation: 'Assuming you know what others are thinking or judging without confirming it.',
    definition:
      'Believing you can tell what someone else thinks about you based on tone, silence, or a brief expression.',
    example: '"Everyone in the room thinks I don\'t know what I\'m talking about."',
    howToRecognise:
      'Notice thoughts starting with "they think...", "everyone knows...", or "he/she must see me as...".',
    challengeQuestion:
      'What other reasonable explanations could there be for their reaction besides what I fear?',
    defaultReason:
      'Your thought may be guessing someone else\'s internal thoughts without direct confirmation.',
    keywords: ['they think', 'thinks i', 'judging', 'everyone thinks', 'she thinks', 'he thinks', 'people think', 'must think', 'looking at me', 'disappointed in me'],
  },
  {
    id: 'fortune-telling',
    name: 'Fortune Telling',
    category: 'Assumptions',
    shortExplanation: 'Predicting a negative outcome as if it is already certain to happen.',
    definition:
      'Treating a worried guess about the future as a guaranteed fact, which can increase anxiety before an event even begins.',
    example: '"I\'m definitely going to freeze up and embarrass myself tomorrow."',
    howToRecognise:
      'Watch for certainty about future events: "I will fail", "it\'s going to go badly", "things won\'t change".',
    challengeQuestion:
      'How certain is this outcome really, and what other realistic outcomes are possible?',
    defaultReason:
      'This thought appears to predict how the future will turn out before it has actually happened.',
    keywords: ['will never', 'going to fail', 'gonna fail', 'won\'t work', 'will go wrong', 'will happen', 'definitely fail', 'will end up', 'bound to', 'going to be terrible'],
  },
  {
    id: 'catastrophizing',
    name: 'Catastrophizing',
    category: 'Exaggeration',
    shortExplanation: 'Imagining the worst-case scenario as the most likely and unmanageable outcome.',
    definition:
      'Magnifying a difficulty or uncertainty into a disaster and underestimating your ability to cope with it.',
    example: '"If I miss this deadline, my entire career will be over."',
    howToRecognise:
      'Notice chain-reaction thoughts ("and then... and then...") or words like "disaster", "awful", "catastrophe", or "unbearable".',
    challengeQuestion:
      'Even if things did not go smoothly, what is the most likely outcome—and how could I cope step by step?',
    defaultReason:
      'Your thought may be magnifying the potential impact into a worst-case scenario.',
    keywords: ['worst', 'disaster', 'catastrophe', 'end of the world', 'unbearable', 'can\'t handle', 'can\'t cope', 'horrible', 'terrible', 'career over', 'life is over', 'panic', 'everything will collapse'],
  },
  {
    id: 'emotional-reasoning',
    name: 'Emotional Reasoning',
    category: 'Self-Evaluation',
    shortExplanation: 'Treating a strong feeling as proof that something negative must be objectively true.',
    definition:
      'Assuming that because you feel anxious, guilty, or inadequate, the situation must genuinely be unsafe or that you really are failing.',
    example: '"I feel like a fraud, so I must not belong here."',
    howToRecognise:
      'Listen for "I feel X, therefore I am X" or "because I\'m nervous, something bad must happen".',
    challengeQuestion:
      'My feeling is real and deserves care—does it also prove my thought is completely true?',
    defaultReason:
      'A strong emotion can make a thought feel like an absolute fact, even when the evidence is mixed.',
    keywords: ['i feel like', 'feel stupid', 'feel useless', 'feel helpless', 'feel worthless', 'must be true', 'feels so real', 'because i feel', 'anxious so'],
  },
  {
    id: 'should-statements',
    name: 'Should Statements',
    category: 'Rigid Thinking',
    shortExplanation: 'Pressuring yourself or others with strict rules about how things "must" be.',
    definition:
      'Using rigid rules like "should", "must", "ought to", or "have to" that create unnecessary guilt, pressure, or frustration.',
    example: '"I should always know the answer without needing help."',
    howToRecognise:
      'Count how often your inner dialogue uses "should", "shouldn\'t", "must", or "ought to".',
    challengeQuestion:
      'What happens if I swap "should" for a kinder, more flexible preference or realistic expectation?',
    defaultReason:
      'This thought may be holding you or others to a rigid rule that leaves little room for being human.',
    keywords: ['should', 'shouldn\'t', 'must ', 'ought to', 'have to be', 'supposed to'],
  },
  {
    id: 'labelling',
    name: 'Labelling',
    category: 'Self-Evaluation',
    shortExplanation: 'Defining yourself or someone else by one mistake or trait with a harsh label.',
    definition:
      'Attaching a fixed, global label (like "lazy", "loser", "broken", or "stupid") to yourself or another person based on specific behaviour.',
    example: '"I procrastinated today, which means I\'m just lazy."',
    howToRecognise:
      'Notice statements shaped like "I am a [negative noun/adjective]" rather than describing a specific action.',
    challengeQuestion:
      'Can a whole person be reduced to one label based on a single action or moment?',
    defaultReason:
      'Your thought may be turning a specific behaviour or moment into a fixed label about who you are.',
    keywords: ['i am a', 'i\'m a', 'loser', 'idiot', 'stupid', 'pathetic', 'worthless', 'weak', 'lazy', 'broken', 'useless', 'failure', 'burden', 'not good enough'],
  },
  {
    id: 'personalization',
    name: 'Personalization',
    category: 'Self-Evaluation',
    shortExplanation: 'Taking excessive blame for events that depend on many outside factors.',
    definition:
      'Assuming you are solely responsible for a negative outcome or another person\'s mood, even when other factors played a major role.',
    example: '"The team meeting felt tense; it must be my fault."',
    howToRecognise:
      'Ask yourself if you are taking 100% of the responsibility for something shared or outside your control.',
    challengeQuestion:
      'What other factors or circumstances outside my control also influenced this situation?',
    defaultReason:
      'This thought may be assigning more personal blame than the actual facts justify.',
    keywords: ['my fault', 'to blame', 'blame myself', 'because of me', 'i caused', 'i ruined', 'let everyone down', 'responsible for'],
  },
];

export const DISTORTION_MAP = new Map(COGNITIVE_DISTORTIONS.map((d) => [d.id, d]));

export const DISTORTION_CATEGORIES = [
  'All',
  ...Array.from(new Set(COGNITIVE_DISTORTIONS.map((d) => d.category))),
];

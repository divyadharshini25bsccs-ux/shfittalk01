import ThoughtRecord from '../models/ThoughtRecord.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { cleanText, escapeRegex } from '../utils/sanitize.js';
import { DISTORTION_MAP, EMOTION_OPTIONS } from '../utils/distortionsData.js';
import { evaluateSafety } from '../utils/safetyCheck.js';

const normalizeDistortions = (items) => {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const output = [];
  for (const item of items) {
    const id = typeof item === 'string' ? item : item?.id;
    if (!id || seen.has(id)) continue;
    const def = DISTORTION_MAP.get(id);
    if (!def) continue;
    seen.add(id);
    output.push({
      id: def.id,
      name: def.name,
      reason: cleanText(typeof item === 'object' ? item.reason || '' : '', 600),
      userSelected: typeof item === 'object' ? item.userSelected !== false : true,
    });
  }
  return output;
};

const normalizeEmotions = (items) => {
  if (!Array.isArray(items)) return [];
  const allowed = new Set(EMOTION_OPTIONS);
  return Array.from(
    new Set(
      items
        .map((e) => cleanText(String(e), 40))
        .filter((e) => e && (allowed.has(e) || e.length > 1))
    )
  ).slice(0, 12);
};

const normalizeQuestions = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .filter((q) => q && typeof q.text === 'string' && q.text.trim())
    .slice(0, 10)
    .map((q, idx) => ({
      id: cleanText(String(q.id || `q-${idx + 1}`), 40),
      text: cleanText(q.text, 500),
      category: cleanText(q.category || 'Reflection', 80),
    }));
};

const normalizeResponses = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .filter((r) => r && r.questionId)
    .slice(0, 10)
    .map((r) => ({
      questionId: cleanText(String(r.questionId), 40),
      answer: cleanText(r.answer || '', 2000),
    }));
};

export const createThought = asyncHandler(async (req, res) => {
  const originalThought = cleanText(req.body.originalThought, 1500);
  const situation = cleanText(req.body.situation || '', 1500);
  const balancedThought = cleanText(req.body.balancedThought, 1500);
  const userResponses = normalizeResponses(req.body.userResponses);

  const safety = evaluateSafety(
    originalThought,
    situation,
    balancedThought,
    ...userResponses.map((r) => r.answer)
  );

  const record = await ThoughtRecord.create({
    userId: req.user._id,
    originalThought,
    situation,
    thoughtDate: req.body.thoughtDate ? new Date(req.body.thoughtDate) : new Date(),
    emotions: normalizeEmotions(req.body.emotions),
    otherEmotion: cleanText(req.body.otherEmotion || '', 80),
    initialIntensity: Number(req.body.initialIntensity),
    cognitiveDistortions: req.body.noneSelected
      ? []
      : normalizeDistortions(req.body.cognitiveDistortions),
    noneSelected: Boolean(req.body.noneSelected),
    cbtQuestions: normalizeQuestions(req.body.cbtQuestions),
    userResponses,
    balancedThought,
    finalIntensity: Number(req.body.finalIntensity),
    safetyFlag: safety.level,
    aiAssisted: Boolean(req.body.aiAssisted),
    status: 'completed',
  });

  res.status(201).json({
    success: true,
    message: 'Your thought record has been saved.',
    record,
    safety: safety.level !== 'none' ? safety : null,
  });
});

export const getThoughts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId: req.user._id };

  // Search across original thought, situation, and balanced thought
  if (req.query.search && String(req.query.search).trim()) {
    const safePattern = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [
      { originalThought: safePattern },
      { situation: safePattern },
      { balancedThought: safePattern },
    ];
  }

  // Filter by thinking trap
  if (req.query.distortion && String(req.query.distortion).trim()) {
    const trap = String(req.query.distortion).trim();
    if (trap === 'none') {
      filter.noneSelected = true;
    } else {
      filter['cognitiveDistortions.id'] = trap;
    }
  }

  // Filter by emotion
  if (req.query.emotion && String(req.query.emotion).trim()) {
    filter.emotions = String(req.query.emotion).trim();
  }

  // Filter by date range
  if (req.query.startDate || req.query.endDate) {
    filter.createdAt = {};
    if (req.query.startDate) {
      const start = new Date(req.query.startDate);
      if (!Number.isNaN(start.getTime())) {
        filter.createdAt.$gte = start;
      }
    }
    if (req.query.endDate) {
      const end = new Date(req.query.endDate);
      if (!Number.isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  const sortOrder = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [records, total] = await Promise.all([
    ThoughtRecord.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    ThoughtRecord.countDocuments(filter),
  ]);

  res.json({
    success: true,
    records,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

export const getThoughtById = asyncHandler(async (req, res) => {
  const record = await ThoughtRecord.findById(req.params.id).lean();
  if (!record) {
    throw ApiError.notFound('Thought record not found.');
  }
  if (String(record.userId) !== String(req.user._id)) {
    throw ApiError.forbidden('You do not have access to this thought record.');
  }

  res.json({
    success: true,
    record,
  });
});

export const updateThought = asyncHandler(async (req, res) => {
  const record = await ThoughtRecord.findById(req.params.id);
  if (!record) {
    throw ApiError.notFound('Thought record not found.');
  }
  if (String(record.userId) !== String(req.user._id)) {
    throw ApiError.forbidden('You do not have permission to edit this thought record.');
  }

  if (req.body.originalThought !== undefined) {
    record.originalThought = cleanText(req.body.originalThought, 1500);
  }
  if (req.body.situation !== undefined) {
    record.situation = cleanText(req.body.situation, 1500);
  }
  if (req.body.thoughtDate !== undefined) {
    record.thoughtDate = new Date(req.body.thoughtDate);
  }
  if (req.body.emotions !== undefined) {
    record.emotions = normalizeEmotions(req.body.emotions);
  }
  if (req.body.otherEmotion !== undefined) {
    record.otherEmotion = cleanText(req.body.otherEmotion, 80);
  }
  if (req.body.initialIntensity !== undefined) {
    record.initialIntensity = Number(req.body.initialIntensity);
  }
  if (req.body.noneSelected !== undefined) {
    record.noneSelected = Boolean(req.body.noneSelected);
    if (record.noneSelected) {
      record.cognitiveDistortions = [];
    }
  }
  if (req.body.cognitiveDistortions !== undefined && !record.noneSelected) {
    record.cognitiveDistortions = normalizeDistortions(req.body.cognitiveDistortions);
  }
  if (req.body.cbtQuestions !== undefined) {
    record.cbtQuestions = normalizeQuestions(req.body.cbtQuestions);
  }
  if (req.body.userResponses !== undefined) {
    record.userResponses = normalizeResponses(req.body.userResponses);
  }
  if (req.body.balancedThought !== undefined) {
    record.balancedThought = cleanText(req.body.balancedThought, 1500);
  }
  if (req.body.finalIntensity !== undefined) {
    record.finalIntensity = Number(req.body.finalIntensity);
  }

  const safety = evaluateSafety(
    record.originalThought,
    record.situation,
    record.balancedThought,
    ...record.userResponses.map((r) => r.answer)
  );
  record.safetyFlag = safety.level;

  await record.save();

  res.json({
    success: true,
    message: 'Thought record updated.',
    record,
    safety: safety.level !== 'none' ? safety : null,
  });
});

export const deleteThought = asyncHandler(async (req, res) => {
  const record = await ThoughtRecord.findById(req.params.id);
  if (!record) {
    throw ApiError.notFound('Thought record not found.');
  }
  if (String(record.userId) !== String(req.user._id)) {
    throw ApiError.forbidden('You do not have permission to delete this thought record.');
  }

  await record.deleteOne();

  res.json({
    success: true,
    message: 'Thought record deleted.',
  });
});

export const exportThoughts = asyncHandler(async (req, res) => {
  const records = await ThoughtRecord.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select('-__v')
    .lean();

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="selftalkshift-thought-records.json"');
  res.json({
    exportedAt: new Date().toISOString(),
    application: 'SelfTalkShift',
    recordCount: records.length,
    records,
  });
});

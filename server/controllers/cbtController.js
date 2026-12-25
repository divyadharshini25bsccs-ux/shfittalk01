import asyncHandler from '../utils/asyncHandler.js';
import {
  analyseThought as analyseThoughtService,
  generateQuestions as generateQuestionsService,
  generateBalancedThought as generateBalancedThoughtService,
  getDistortionsLibrary,
} from '../services/cbtService.js';

export const analyseThought = asyncHandler(async (req, res) => {
  const allowAi = req.user?.preferences?.allowAiSuggestions !== false;
  const result = await analyseThoughtService({
    thought: req.body.thought,
    situation: req.body.situation || '',
    allowAi,
  });

  res.json({
    success: true,
    ...result,
  });
});

export const generateQuestions = asyncHandler(async (req, res) => {
  const allowAi = req.user?.preferences?.allowAiSuggestions !== false;
  const result = await generateQuestionsService({
    thought: req.body.thought,
    situation: req.body.situation || '',
    emotions: req.body.emotions || [],
    selectedDistortions: req.body.selectedDistortions || [],
    noneSelected: Boolean(req.body.noneSelected),
    allowAi,
  });

  res.json({
    success: true,
    ...result,
  });
});

export const generateBalancedThought = asyncHandler(async (req, res) => {
  const allowAi = req.user?.preferences?.allowAiSuggestions !== false;
  const result = await generateBalancedThoughtService({
    originalThought: req.body.originalThought,
    situation: req.body.situation || '',
    emotions: req.body.emotions || [],
    selectedDistortions: req.body.selectedDistortions || [],
    questions: req.body.questions || [],
    responses: req.body.responses || [],
    variation: req.body.variation || 0,
    allowAi,
  });

  res.json({
    success: true,
    ...result,
  });
});

export const getDistortions = asyncHandler(async (_req, res) => {
  const library = getDistortionsLibrary();
  res.json({
    success: true,
    ...library,
  });
});

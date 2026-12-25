import mongoose from 'mongoose';
import ThoughtRecord from '../models/ThoughtRecord.js';
import asyncHandler from '../utils/asyncHandler.js';

const getLastNDaysLabels = (days) => {
  const list = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    list.push({
      date: key,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      sessions: 0,
    });
  }
  return list;
};

export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [totalsAgg, topTraps, recentRecords, weeklyAgg] = await Promise.all([
    ThoughtRecord.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          completedSessions: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          avgInitialIntensity: { $avg: '$initialIntensity' },
          avgFinalIntensity: { $avg: '$finalIntensity' },
        },
      },
    ]),
    ThoughtRecord.aggregate([
      { $match: { userId } },
      { $unwind: '$cognitiveDistortions' },
      {
        $group: {
          _id: '$cognitiveDistortions.id',
          name: { $first: '$cognitiveDistortions.name' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    ThoughtRecord.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('originalThought balancedThought cognitiveDistortions emotions initialIntensity finalIntensity createdAt noneSelected')
      .lean(),
    ThoughtRecord.aggregate([
      { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sessions: { $sum: 1 },
        },
      },
    ]),
  ]);

  const weeklyMap = new Map(weeklyAgg.map((item) => [item._id, item.sessions]));
  const weeklyActivity = getLastNDaysLabels(7).map((day) => ({
    ...day,
    sessions: weeklyMap.get(day.date) || 0,
  }));

  const stats = totalsAgg[0] || {
    totalRecords: 0,
    completedSessions: 0,
    avgInitialIntensity: null,
    avgFinalIntensity: null,
  };

  res.json({
    success: true,
    summary: {
      totalRecords: stats.totalRecords,
      completedSessions: stats.completedSessions,
      sessionsLast7Days: weeklyActivity.reduce((sum, d) => sum + d.sessions, 0),
      avgInitialIntensity:
        stats.avgInitialIntensity !== null ? Number(stats.avgInitialIntensity.toFixed(1)) : null,
      avgFinalIntensity:
        stats.avgFinalIntensity !== null ? Number(stats.avgFinalIntensity.toFixed(1)) : null,
    },
    commonThinkingTraps: topTraps.map((t) => ({ id: t._id, name: t.name, count: t.count })),
    weeklyActivity,
    recentRecords,
  });
});

export const getThinkingTrapAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const [traps, noneCount] = await Promise.all([
    ThoughtRecord.aggregate([
      { $match: { userId } },
      { $unwind: '$cognitiveDistortions' },
      {
        $group: {
          _id: '$cognitiveDistortions.id',
          name: { $first: '$cognitiveDistortions.name' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    ThoughtRecord.countDocuments({ userId, noneSelected: true }),
  ]);

  res.json({
    success: true,
    thinkingTraps: traps.map((t) => ({ id: t._id, name: t.name, count: t.count })),
    noneSelectedCount: noneCount,
  });
});

export const getEmotionAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const [emotionCounts, intensityTrends] = await Promise.all([
    ThoughtRecord.aggregate([
      { $match: { userId } },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: '$emotions',
          count: { $sum: 1 },
          avgInitialIntensity: { $avg: '$initialIntensity' },
          avgFinalIntensity: { $avg: '$finalIntensity' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    ThoughtRecord.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('initialIntensity finalIntensity createdAt')
      .lean(),
  ]);

  const trendPoints = intensityTrends.reverse().map((r, idx) => ({
    index: idx + 1,
    date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    before: r.initialIntensity,
    after: r.finalIntensity,
  }));

  res.json({
    success: true,
    emotions: emotionCounts.map((e) => ({
      emotion: e._id,
      count: e.count,
      avgInitialIntensity: Number(e.avgInitialIntensity.toFixed(1)),
      avgFinalIntensity: Number(e.avgFinalIntensity.toFixed(1)),
    })),
    intensityTrends: trendPoints,
  });
});

export const getActivityAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const range = req.query.range === 'monthly' ? 30 : 7;

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - (range - 1));

  const agg = await ThoughtRecord.aggregate([
    { $match: { userId, createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        sessions: { $sum: 1 },
        avgInitial: { $avg: '$initialIntensity' },
        avgFinal: { $avg: '$finalIntensity' },
      },
    },
  ]);

  const map = new Map(agg.map((item) => [item._id, item]));
  const activity = getLastNDaysLabels(range).map((day) => {
    const match = map.get(day.date);
    return {
      ...day,
      sessions: match ? match.sessions : 0,
      avgInitial: match ? Number(match.avgInitial.toFixed(1)) : null,
      avgFinal: match ? Number(match.avgFinal.toFixed(1)) : null,
    };
  });

  res.json({
    success: true,
    range: range === 30 ? 'monthly' : 'weekly',
    activity,
  });
});

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Sparkles, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { CardSkeleton } from '../../components/Skeleton.jsx';
import analyticsService from '../../services/analyticsService.js';
import { CHART_COLORS } from '../../utils/constants.js';

export const AnalyticsPage = () => {
  const [range, setRange] = useState('weekly');
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [traps, setTraps] = useState([]);
  const [noneCount, setNoneCount] = useState(0);
  const [emotionsData, setEmotionsData] = useState({ emotions: [], intensityTrends: [] });
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      setLoading(true);
      try {
        const [dashRes, trapsRes, emoRes, actRes] = await Promise.all([
          analyticsService.dashboard(),
          analyticsService.thinkingTraps(),
          analyticsService.emotions(),
          analyticsService.activity(range),
        ]);
        if (!active) return;
        setDashboard(dashRes);
        setTraps(trapsRes.thinkingTraps || []);
        setNoneCount(trapsRes.noneSelectedCount || 0);
        setEmotionsData({
          emotions: emoRes.emotions || [],
          intensityTrends: emoRes.intensityTrends || [],
        });
        setActivity(actRes.activity || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load your progress analytics.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAll();
    return () => {
      active = false;
    };
  }, [range]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-60 rounded-2xl bg-sand-200/70 animate-pulse" />
        <div className="grid md:grid-cols-2 gap-6">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={5} />
        </div>
      </div>
    );
  }

  const totalRecords = dashboard?.summary?.totalRecords || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-charcoal-900">
            Progress &amp; Patterns
          </h1>
          <p className="text-sm text-charcoal-500">
            Visual summaries generated solely from your saved thought records.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-sand-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setRange('weekly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              range === 'weekly'
                ? 'bg-lavender-600 text-white'
                : 'text-charcoal-600 hover:bg-sand-100'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setRange('monthly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              range === 'monthly'
                ? 'bg-lavender-600 text-white'
                : 'text-charcoal-600 hover:bg-sand-100'
            }`}
          >
            Last 30 Days
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {totalRecords === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics yet"
          description="Once you save your first reframing session, your real thought patterns, emotion check-ins, and reflection activity will appear here."
          action={
            <Link to="/reframe">
              <Button>
                <Sparkles className="w-4 h-4" />
                Start a Reframing Session
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <p className="text-xs font-medium text-charcoal-500">Total Thought Records</p>
              <p className="font-display text-3xl font-bold text-charcoal-900 mt-1">
                {totalRecords}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium text-charcoal-500">Completed Sessions</p>
              <p className="font-display text-3xl font-bold text-charcoal-900 mt-1">
                {dashboard.summary.completedSessions}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium text-charcoal-500">Avg Before Intensity</p>
              <p className="font-display text-3xl font-bold text-lavender-700 mt-1">
                {dashboard.summary.avgInitialIntensity ?? '-'}/10
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium text-charcoal-500">Avg After Intensity</p>
              <p className="font-display text-3xl font-bold text-sage-700 mt-1">
                {dashboard.summary.avgFinalIntensity ?? '-'}/10
              </p>
            </Card>
          </div>

          <div className="rounded-2xl border border-sand-200 bg-sand-100/80 px-4 py-3 text-xs text-charcoal-600 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-sage-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Intensity ratings reflect your momentary self-reports before and after journaling. A
              lower number is simply a personal check-in, not proof of clinical improvement.
            </p>
          </div>

          {/* Activity Area Chart */}
          <Card className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-charcoal-900">
                {range === 'monthly' ? 'Monthly' : 'Weekly'} Reflection Activity
              </h2>
              <p className="text-xs text-charcoal-500">
                Number of completed thought records saved per day
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activity} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7E6BC4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7E6BC4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8E0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#5E646E', fontSize: 11 }}
                    interval={range === 'monthly' ? 4 : 0}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#777D87', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #ECE8E0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sessions"
                    name="Sessions"
                    stroke="#6753AE"
                    strokeWidth={2}
                    fill="url(#activityGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Thinking Traps Chart */}
            <Card className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-charcoal-900">
                  Frequently Identified Thinking Traps
                </h2>
                <p className="text-xs text-charcoal-500">
                  {noneCount > 0
                    ? `You chose "None of these" on ${noneCount} ${noneCount === 1 ? 'record' : 'records'}.`
                    : 'Counts based on thinking traps you chose to tag.'}
                </p>
              </div>
              {traps.length === 0 ? (
                <p className="text-sm text-charcoal-500 py-12 text-center">
                  No thinking traps tagged yet.
                </p>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={traps.slice(0, 7)}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECE8E0" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={130}
                        tick={{ fontSize: 11, fill: '#474C54' }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #ECE8E0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Records" radius={[0, 8, 8, 0]}>
                        {traps.slice(0, 7).map((entry, idx) => (
                          <Cell
                            key={entry.id}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            {/* Emotion Intensity Trends */}
            <Card className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-charcoal-900">
                  Emotion Intensity Check-Ins
                </h2>
                <p className="text-xs text-charcoal-500">
                  Your recent self-reported ratings before and after reframing
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={emotionsData.intensityTrends}
                    margin={{ top: 8, right: 12, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECE8E0" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5E646E' }} />
                    <YAxis domain={[1, 10]} tick={{ fontSize: 11, fill: '#777D87' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #ECE8E0',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="before"
                      name="Before (1–10)"
                      stroke="#7E6BC4"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="after"
                      name="After (1–10)"
                      stroke="#5F8A74"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;

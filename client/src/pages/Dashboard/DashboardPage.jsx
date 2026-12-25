import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  CalendarDays,
  ArrowRight,
  Compass,
  TrendingDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { CardSkeleton } from '../../components/Skeleton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import analyticsService from '../../services/analyticsService.js';
import { formatDate, getGreeting, truncateText } from '../../utils/formatters.js';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const res = await analyticsService.dashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard insights.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 w-72 rounded-2xl bg-sand-200/70 animate-pulse" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <CardSkeleton key={k} lines={1} />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CardSkeleton lines={5} />
          </div>
          <CardSkeleton lines={5} />
        </div>
      </div>
    );
  }

  const summary = data?.summary || {
    totalRecords: 0,
    completedSessions: 0,
    sessionsLast7Days: 0,
    avgInitialIntensity: null,
    avgFinalIntensity: null,
  };
  const weeklyActivity = data?.weeklyActivity || [];
  const commonTraps = data?.commonThinkingTraps || [];
  const recentRecords = data?.recentRecords || [];
  const isNewUser = summary.totalRecords === 0;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-sage-700">{getGreeting()},</p>
          <h1 className="font-display text-3xl font-bold text-charcoal-900">{firstName}</h1>
          <p className="text-sm text-charcoal-500">
            Take a quiet moment to check in with your thoughts whenever you are ready.
          </p>
        </div>

        <Link to="/reframe">
          <Button size="lg">
            <Sparkles className="w-4 h-4" />
            Start New Thought Session
          </Button>
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Onboarding Empty State */}
      {isNewUser ? (
        <div className="space-y-6">
          <EmptyState
            icon={Sparkles}
            title="Begin your first cognitive reframing session"
            description="Your dashboard updates automatically from your own saved thought records. Start with one small uncomfortable thought—explore it calmly, answer a few guided questions, and build a balanced perspective."
            action={
              <Link to="/reframe">
                <Button size="lg">
                  Start Your First Session
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            }
          />

          <div className="grid sm:grid-cols-3 gap-4">
            <Card className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-lavender-100 text-lavender-700 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-charcoal-900">
                Learn the 12 Thinking Traps
              </h3>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                Explore simple definitions and examples of common cognitive distortions.
              </p>
              <Link
                to="/thinking-traps"
                className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-700 hover:underline pt-1"
              >
                Open Library <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Card>
            <Card className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sage-100 text-sage-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-charcoal-900">
                Private Thought Journal
              </h3>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                Every completed session is saved strictly to your private account.
              </p>
            </Card>
            <Card className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-lavender-100 text-lavender-700 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-charcoal-900">
                Honest Progress Insights
              </h3>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                All charts reflect your actual reflections—never invented sample data.
              </p>
            </Card>
          </div>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 space-y-2">
              <div className="flex items-center justify-between text-charcoal-500">
                <span className="text-xs font-medium">Total Records</span>
                <BookOpen className="w-4 h-4 text-lavender-600" />
              </div>
              <p className="font-display text-3xl font-bold text-charcoal-900">
                {summary.totalRecords}
              </p>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="flex items-center justify-between text-charcoal-500">
                <span className="text-xs font-medium">Sessions Completed</span>
                <CheckCircle2 className="w-4 h-4 text-sage-600" />
              </div>
              <p className="font-display text-3xl font-bold text-charcoal-900">
                {summary.completedSessions}
              </p>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="flex items-center justify-between text-charcoal-500">
                <span className="text-xs font-medium">Last 7 Days</span>
                <CalendarDays className="w-4 h-4 text-lavender-600" />
              </div>
              <p className="font-display text-3xl font-bold text-charcoal-900">
                {summary.sessionsLast7Days}
              </p>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="flex items-center justify-between text-charcoal-500">
                <span className="text-xs font-medium">Avg Intensity Shift</span>
                <TrendingDown className="w-4 h-4 text-sage-600" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
                {summary.avgInitialIntensity ?? '-'} → {summary.avgFinalIntensity ?? '-'}
              </p>
            </Card>
          </div>

          {/* Charts & Common Traps */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-charcoal-900">
                    Weekly Activity
                  </h2>
                  <p className="text-xs text-charcoal-500">
                    Completed reframing sessions over the past 7 days
                  </p>
                </div>
                <Link
                  to="/analytics"
                  className="text-xs font-semibold text-lavender-700 hover:underline"
                >
                  View all progress
                </Link>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECE8E0" vertical={false} />
                    <XAxis
                      dataKey="weekday"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#5E646E', fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#777D87', fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: '#F7F5FC' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #ECE8E0',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="sessions" name="Sessions" fill="#7E6BC4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-charcoal-900">
                  Common Thinking Traps
                </h2>
                <p className="text-xs text-charcoal-500">
                  Patterns you selected most often in your records
                </p>
              </div>

              {commonTraps.length === 0 ? (
                <p className="text-sm text-charcoal-500 py-8 text-center">
                  You haven&apos;t tagged any thinking traps yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {commonTraps.map((trap) => {
                    const max = commonTraps[0]?.count || 1;
                    const width = Math.round((trap.count / max) * 100);
                    return (
                      <div key={trap.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-charcoal-800">{trap.name}</span>
                          <span className="text-xs font-semibold text-charcoal-500">
                            {trap.count} {trap.count === 1 ? 'record' : 'records'}
                          </span>
                        </div>
                        <div className="h-2 bg-sand-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sage-500 rounded-full"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Recent Records */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-charcoal-900">
                  Recent Thought Records
                </h2>
                <p className="text-xs text-charcoal-500">
                  Your latest reflections and balanced perspectives
                </p>
              </div>
              <Link
                to="/journal"
                className="text-xs font-semibold text-lavender-700 hover:underline inline-flex items-center gap-1"
              >
                Open journal <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-sand-100">
              {recentRecords.map((record) => (
                <Link
                  key={record._id}
                  to={`/journal/${record._id}`}
                  className="block py-4 first:pt-1 last:pb-1 hover:bg-sand-50/70 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-1.5">
                    <p className="text-sm font-medium text-charcoal-900 leading-relaxed">
                      &ldquo;{truncateText(record.originalThought, 120)}&rdquo;
                    </p>
                    <span className="text-xs text-charcoal-400 shrink-0">
                      {formatDate(record.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-sage-700 leading-relaxed mb-2">
                    Balanced: {truncateText(record.balancedThought, 140)}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {record.cognitiveDistortions?.slice(0, 2).map((d) => (
                      <Badge key={d.id} tone="lavender">
                        {d.name}
                      </Badge>
                    ))}
                    <Badge tone="sage">
                      Intensity: {record.initialIntensity} → {record.finalIntensity}/10
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default DashboardPage;

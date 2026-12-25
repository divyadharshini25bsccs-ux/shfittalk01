import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  BookOpen,
  BarChart3,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  MessageSquareHeart,
  Layers,
  TrendingDown,
} from 'lucide-react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Badge from '../../components/Badge.jsx';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Identify your thoughts',
    description: 'Write down the automatic negative or uncomfortable thought and the situation around it—without pressure or judgment.',
  },
  {
    step: '02',
    title: 'Explore your thinking patterns',
    description: 'Notice common thinking traps like overgeneralization or catastrophizing. You stay in control and can always disagree.',
  },
  {
    step: '03',
    title: 'Challenge your assumptions',
    description: 'Answer calm, CBT-style questions that help separate verified facts from anxious guesses or harsh self-labels.',
  },
  {
    step: '04',
    title: 'Create balanced alternatives',
    description: 'Craft a realistic, evidence-based perspective—never forced positivity—that acknowledges both reality and nuance.',
  },
  {
    step: '05',
    title: 'Track your progress',
    description: 'Save your reflections privately to notice recurring patterns and see how your perspective shifts over time.',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Guided Cognitive Reframing',
    description:
      'A calm, 7-step interactive workflow that takes you from capturing an unhelpful thought to building a balanced alternative.',
    tone: 'bg-lavender-100 text-lavender-700',
  },
  {
    icon: HelpCircle,
    title: 'CBT-Based Questioning',
    description:
      'Adaptive, contextual prompts encourage you to examine evidence, consider other explanations, and speak kindly to yourself.',
    tone: 'bg-sage-100 text-sage-700',
  },
  {
    icon: Compass,
    title: 'Thinking Trap Identification',
    description:
      'Explore 12 common cognitive distortions with plain-language examples and gentle suggestions you can accept or set aside.',
    tone: 'bg-lavender-100 text-lavender-700',
  },
  {
    icon: BookOpen,
    title: 'Personal Thought Journal',
    description:
      'A private, searchable archive of your completed reframing sessions with filters for date, emotions, and thinking traps.',
    tone: 'bg-sage-100 text-sage-700',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    description:
      'Clear charts generated strictly from your own saved records—tracking your reflection habits and common patterns.',
    tone: 'bg-lavender-100 text-lavender-700',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Safety First',
    description:
      'Private by default with strict account isolation, built-in safety screening, data export, and full account deletion.',
    tone: 'bg-sage-100 text-sage-700',
  },
];

export const LandingPage = () => {
  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section id="home" className="wellness-gradient pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-slide-up">
            <Badge tone="sage" className="px-3.5 py-1">
              CBT-inspired cognitive reframing
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-charcoal-900 leading-[1.12]">
              Your thoughts don&apos;t define you. How you understand them matters.
            </h1>

            <p className="text-base sm:text-lg text-charcoal-600 leading-relaxed max-w-2xl">
              Recognise negative thinking patterns, challenge unhelpful thoughts, and discover
              balanced perspectives through guided CBT exercises.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/register">
                <Button size="lg">
                  Start Your Journey
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="secondary" size="lg">
                  Explore How It Works
                </Button>
              </a>
            </div>

            <p className="text-xs text-charcoal-500 pt-1">
              Private by default · Evidence-based structure · No unrealistic positivity
            </p>
          </div>

          {/* Illustrative Preview Card */}
          <div className="lg:col-span-5">
            <Card className="p-6 sm:p-7 rounded-3xl shadow-float border-lavender-100/80 space-y-5 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                  Example Reframing Flow
                </span>
                <Badge tone="lavender">CBT Exercise</Badge>
              </div>

              <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal-400">
                  Automatic Thought
                </p>
                <p className="text-sm text-charcoal-800 italic">
                  &ldquo;I will never succeed at reaching my goals.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge tone="amber">All-or-Nothing Thinking</Badge>
                <Badge tone="lavender">Fortune Telling</Badge>
              </div>

              <div className="rounded-2xl bg-sage-50 border border-sage-200/80 p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sage-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Balanced Alternative
                </p>
                <p className="text-sm text-charcoal-800 leading-relaxed">
                  &ldquo;I may face difficulties, but that does not mean I cannot improve. I can
                  learn from my experiences and take smaller steps towards my goals.&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-sand-100">
                <span className="text-charcoal-500">Emotional intensity check-in</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-sage-700">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Illustrative reflection
                </span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-y border-sand-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <Badge tone="lavender">How It Works</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900">
              A calm, structured path from overwhelm to clarity
            </h2>
            <p className="text-charcoal-600 leading-relaxed">
              Rather than replacing your thoughts with generic quotes, SelfTalkShift guides you to
              examine them carefully and draw your own realistic conclusions.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-sand-200 bg-sand-50/60 p-5 flex flex-col gap-3"
              >
                <span className="text-xs font-bold tracking-wider text-lavender-600 bg-lavender-100 w-fit px-2.5 py-1 rounded-lg">
                  {item.step}
                </span>
                <h3 className="font-display font-semibold text-charcoal-900 text-base">
                  {item.title}
                </h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-sand-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge tone="sage">Features</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900">
              Thoughtful tools built around real CBT principles
            </h2>
            <p className="text-charcoal-600">
              Every feature is designed to feel steady, minimal, and genuinely helpful during
              moments of stress or self-doubt.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description, tone }) => (
              <Card key={title} hover className="space-y-4">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-charcoal-900">{title}</h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white border-t border-sand-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Badge tone="lavender">About SelfTalkShift</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900">
              Built for honest reflection, not artificial positivity
            </h2>
            <p className="text-charcoal-600 leading-relaxed">
              Many wellness apps tell you to &ldquo;just stay positive.&rdquo; Real cognitive
              behavioural practice works differently: it honours your emotions, checks the actual
              facts, and helps you move toward thoughts that are fair, grounded, and believable.
            </p>
            <p className="text-charcoal-600 leading-relaxed">
              SelfTalkShift is designed as a private, structured self-reflection companion. It
              never diagnoses mental health conditions, never replaces professional therapy, and
              keeps your personal journal strictly under your control.
            </p>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            <Card className="bg-lavender-50/70 border-lavender-100 space-y-2">
              <MessageSquareHeart className="w-5 h-5 text-lavender-700" />
              <h3 className="font-display font-semibold text-charcoal-900">Non-judgmental</h3>
              <p className="text-sm text-charcoal-600 leading-relaxed">
                Uncomfortable thoughts are human. You can always disagree with a suggested thinking
                trap.
              </p>
            </Card>
            <Card className="bg-sage-50/70 border-sage-100 space-y-2">
              <Layers className="w-5 h-5 text-sage-700" />
              <h3 className="font-display font-semibold text-charcoal-900">Reliable with or without AI</h3>
              <p className="text-sm text-charcoal-600 leading-relaxed">
                Core CBT questioning works seamlessly with our built-in rule-based engine even when
                external AI is not configured.
              </p>
            </Card>
            <Card className="sm:col-span-2 bg-sand-50 border-sand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-charcoal-900">
                  Ready to try a quiet reflection?
                </h3>
                <p className="text-sm text-charcoal-500">
                  Create your private space in under a minute.
                </p>
              </div>
              <Link to="/register">
                <Button>
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

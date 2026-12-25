import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Check,
  ShieldAlert,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Textarea from '../../components/Textarea.jsx';
import Badge from '../../components/Badge.jsx';
import IntensitySlider from '../../components/IntensitySlider.jsx';
import ProgressStepper from '../../components/ProgressStepper.jsx';
import SafetyNoticeModal from '../../components/SafetyNoticeModal.jsx';
import DisclaimerBanner from '../../components/DisclaimerBanner.jsx';
import cbtService from '../../services/cbtService.js';
import thoughtService from '../../services/thoughtService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { EMOTION_OPTIONS } from '../../utils/constants.js';
import { toDateTimeLocalValue } from '../../utils/formatters.js';

const STEPS = [
  { number: 1, label: 'Identify Thought', shortLabel: 'Thought' },
  { number: 2, label: 'Identify Emotions', shortLabel: 'Emotions' },
  { number: 3, label: 'Thinking Traps', shortLabel: 'Traps' },
  { number: 4, label: 'Guided Questions', shortLabel: 'Questions' },
  { number: 5, label: 'Balanced Thought', shortLabel: 'Reframe' },
  { number: 6, label: 'Emotional Check-In', shortLabel: 'Check-In' },
  { number: 7, label: 'Save Record', shortLabel: 'Summary' },
];

const createInitialState = () => ({
  originalThought: '',
  situation: '',
  thoughtDate: toDateTimeLocalValue(),
  emotions: [],
  otherEmotion: '',
  initialIntensity: 6,
  selectedDistortions: [],
  noneSelected: false,
  cbtQuestions: [],
  userResponses: {},
  balancedThought: '',
  finalIntensity: 5,
  aiAssisted: false,
});

export const ReframingWizardPage = () => {
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(createInitialState);
  const [distortionsLibrary, setDistortionsLibrary] = useState([]);
  const [suggestedDistortions, setSuggestedDistortions] = useState([]);
  const [analysisNote, setAnalysisNote] = useState('');
  const [suggestionDraft, setSuggestionDraft] = useState('');
  const [suggestionNote, setSuggestionNote] = useState('');
  const [variation, setVariation] = useState(0);
  const [loadingStep, setLoadingStep] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);
  const [safetyModal, setSafetyModal] = useState({ open: false, safety: null });
  const [crisisBlocked, setCrisisBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDistortions = async () => {
      try {
        const data = await cbtService.getDistortions();
        if (active) setDistortionsLibrary(data.distortions || []);
      } catch {
        toast.error('Could not load the thinking traps list. Please refresh the page.');
      }
    };
    loadDistortions();
    return () => {
      active = false;
    };
  }, [toast]);

  const suggestedMap = new Map(suggestedDistortions.map((d) => [d.id, d]));

  const toggleEmotion = (emotion) => {
    setForm((prev) => {
      const exists = prev.emotions.includes(emotion);
      return {
        ...prev,
        emotions: exists
          ? prev.emotions.filter((e) => e !== emotion)
          : [...prev.emotions, emotion],
      };
    });
  };

  const toggleDistortion = (id) => {
    setForm((prev) => {
      const exists = prev.selectedDistortions.includes(id);
      return {
        ...prev,
        noneSelected: false,
        selectedDistortions: exists
          ? prev.selectedDistortions.filter((item) => item !== id)
          : [...prev.selectedDistortions, id],
      };
    });
  };

  const selectNoneDistortions = () => {
    setForm((prev) => ({
      ...prev,
      noneSelected: !prev.noneSelected,
      selectedDistortions: !prev.noneSelected ? [] : prev.selectedDistortions,
    }));
  };

  const handleStep1Next = async () => {
    if (!form.originalThought.trim()) {
      toast.warning('Please describe the thought that is bothering you before continuing.');
      return;
    }

    setLoadingStep(true);
    setCrisisBlocked(false);
    try {
      const result = await cbtService.analyseThought({
        thought: form.originalThought.trim(),
        situation: form.situation.trim(),
      });

      if (result.safety && result.safety.level !== 'none') {
        setSafetyModal({ open: true, safety: result.safety });
        if (result.safety.requiresIntervention) {
          setCrisisBlocked(true);
          return;
        }
      }

      setSuggestedDistortions(result.suggestedDistortions || []);
      setAnalysisNote(result.note || '');
      if (result.aiAssisted) {
        setForm((prev) => ({ ...prev, aiAssisted: true }));
      }
      setStep(2);
    } catch (err) {
      toast.error(err.message || 'Could not analyse your thought right now.');
    } finally {
      setLoadingStep(false);
    }
  };

  const handleStep2Next = () => {
    if (form.emotions.length === 0) {
      toast.warning('Select at least one emotion—even if it feels approximate.');
      return;
    }
    setStep(3);
  };

  const handleStep3Next = async () => {
    setLoadingStep(true);
    try {
      const result = await cbtService.generateQuestions({
        thought: form.originalThought.trim(),
        situation: form.situation.trim(),
        emotions: form.emotions,
        selectedDistortions: form.selectedDistortions,
        noneSelected: form.noneSelected,
      });

      if (result.safety?.requiresIntervention) {
        setSafetyModal({ open: true, safety: result.safety });
        setCrisisBlocked(true);
        return;
      }

      const questions = result.questions || [];
      setForm((prev) => ({
        ...prev,
        cbtQuestions: questions,
        aiAssisted: prev.aiAssisted || Boolean(result.aiAssisted),
      }));
      setStep(4);
    } catch (err) {
      toast.error(err.message || 'Could not generate guided questions.');
    } finally {
      setLoadingStep(false);
    }
  };

  const fetchBalancedSuggestion = async (nextVariation = 0) => {
    setLoadingStep(true);
    try {
      const responsesArray = form.cbtQuestions.map((q) => ({
        questionId: q.id,
        answer: form.userResponses[q.id] || '',
      }));

      const result = await cbtService.generateBalancedThought({
        originalThought: form.originalThought.trim(),
        situation: form.situation.trim(),
        emotions: form.emotions,
        selectedDistortions: form.selectedDistortions,
        questions: form.cbtQuestions,
        responses: responsesArray,
        variation: nextVariation,
      });

      if (result.safety?.requiresIntervention) {
        setSafetyModal({ open: true, safety: result.safety });
        setCrisisBlocked(true);
        return;
      }

      setSuggestionDraft(result.suggestion || '');
      setSuggestionNote(result.note || '');
      setVariation(nextVariation);
      if (result.aiAssisted) {
        setForm((prev) => ({ ...prev, aiAssisted: true }));
      }
    } catch (err) {
      toast.error(err.message || 'Could not generate a suggestion right now.');
    } finally {
      setLoadingStep(false);
    }
  };

  const handleStep4Next = async () => {
    setStep(5);
    if (!suggestionDraft) {
      await fetchBalancedSuggestion(0);
    }
  };

  const handleStep5Next = () => {
    if (!form.balancedThought.trim()) {
      toast.warning('Please accept, edit, or write your own balanced alternative thought.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      finalIntensity: prev.finalIntensity || prev.initialIntensity,
    }));
    setStep(6);
  };

  const handleSaveRecord = async () => {
    setSaving(true);
    try {
      const distortionPayload = form.noneSelected
        ? []
        : form.selectedDistortions.map((id) => {
            const def = distortionsLibrary.find((d) => d.id === id);
            const suggested = suggestedMap.get(id);
            return {
              id,
              name: def?.name || suggested?.name || id,
              reason: suggested?.reason || def?.defaultReason || '',
              userSelected: true,
            };
          });

      const responsesPayload = form.cbtQuestions.map((q) => ({
        questionId: q.id,
        answer: (form.userResponses[q.id] || '').trim(),
      }));

      const emotionList = form.emotions.includes('Other') && form.otherEmotion.trim()
        ? [...form.emotions.filter((e) => e !== 'Other'), form.otherEmotion.trim()]
        : form.emotions;

      const payload = {
        originalThought: form.originalThought.trim(),
        situation: form.situation.trim(),
        thoughtDate: form.thoughtDate ? new Date(form.thoughtDate).toISOString() : new Date().toISOString(),
        emotions: emotionList,
        otherEmotion: form.otherEmotion.trim(),
        initialIntensity: form.initialIntensity,
        cognitiveDistortions: distortionPayload,
        noneSelected: form.noneSelected,
        cbtQuestions: form.cbtQuestions,
        userResponses: responsesPayload,
        balancedThought: form.balancedThought.trim(),
        finalIntensity: form.finalIntensity,
        aiAssisted: form.aiAssisted,
      };

      const data = await thoughtService.create(payload);
      setSavedRecord(data.record);
      toast.success('Your thought record has been saved privately.');
      if (data.safety?.level === 'crisis') {
        setSafetyModal({ open: true, safety: data.safety });
      }
    } catch (err) {
      toast.error(err.message || 'Could not save your thought record.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartNew = () => {
    setForm(createInitialState());
    setSuggestedDistortions([]);
    setAnalysisNote('');
    setSuggestionDraft('');
    setSuggestionNote('');
    setVariation(0);
    setSavedRecord(null);
    setCrisisBlocked(false);
    setStep(1);
  };

  // Completion Screen
  if (savedRecord) {
    const delta = savedRecord.initialIntensity - savedRecord.finalIntensity;
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
        <Card className="p-8 sm:p-10 text-center space-y-5 rounded-3xl">
          <div className="w-16 h-16 rounded-full bg-sage-100 text-sage-700 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-charcoal-900">
              Reflection saved
            </h1>
            <p className="text-sm text-charcoal-600 max-w-md mx-auto leading-relaxed">
              You took time to pause, examine a tough thought, and shape a more grounded
              perspective. Your record is stored privately in your journal.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-left pt-2">
            <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal-400">
                Original Thought
              </p>
              <p className="text-sm text-charcoal-800 italic">&ldquo;{savedRecord.originalThought}&rdquo;</p>
            </div>
            <div className="rounded-2xl bg-sage-50 border border-sage-200 p-4 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sage-700">
                Balanced Alternative
              </p>
              <p className="text-sm text-charcoal-900">{savedRecord.balancedThought}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-lavender-100 bg-lavender-50/70 px-5 py-3.5 inline-flex flex-wrap items-center justify-center gap-4 text-sm">
            <span className="text-charcoal-600">
              Before: <strong className="text-charcoal-900">{savedRecord.initialIntensity}/10</strong>
            </span>
            <span className="text-charcoal-400">→</span>
            <span className="text-charcoal-600">
              After: <strong className="text-sage-700">{savedRecord.finalIntensity}/10</strong>
            </span>
            {delta !== 0 && (
              <Badge tone={delta > 0 ? 'sage' : 'lavender'}>
                {delta > 0 ? `${delta} points calmer right now` : `${Math.abs(delta)} points higher right now`}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link to={`/journal/${savedRecord._id}`}>
              <Button variant="secondary">
                <BookOpen className="w-4 h-4" />
                View Full Record
              </Button>
            </Link>
            <Button onClick={handleStartNew}>
              <RotateCcw className="w-4 h-4" />
              Start Another Session
            </Button>
          </div>
        </Card>

        <DisclaimerBanner compact />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
          Thought Reframing Session
        </h1>
        <p className="text-sm text-charcoal-500">
          Move at your own pace. You do not need to share sensitive personal details to reflect clearly.
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <ProgressStepper
          steps={STEPS}
          currentStep={step}
          onStepClick={(target) => {
            if (target < step) setStep(target);
          }}
        />
      </Card>

      {/* Safety Pause Banner if Crisis Flagged */}
      {crisisBlocked && (
        <Card className="border-rose-200 bg-rose-50/80 space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="font-display font-semibold text-rose-900">
                Standard reframing prompts are paused for your safety
              </h2>
              <p className="text-sm text-rose-800 leading-relaxed">
                It sounds like you may be experiencing intense distress right now. Please consider
                reaching out to a trusted person or a free 24/7 crisis support line.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSafetyModal((prev) => ({ ...prev, open: true }))}
              >
                View Crisis Support Resources
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Main Step Card */}
      <Card className="p-6 sm:p-8 rounded-3xl space-y-6">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Badge tone="lavender">Step 1 · Identify the Thought</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                What negative or uncomfortable thought is bothering you?
              </h2>
              <p className="text-sm text-charcoal-500">
                Write it just as it showed up in your mind—even if it feels blunt or messy.
              </p>
            </div>

            <Textarea
              label="Your automatic thought"
              name="originalThought"
              rows={4}
              maxLength={1500}
              placeholder='For example: "I am not good enough to achieve my goals."'
              value={form.originalThought}
              onChange={(e) => {
                setCrisisBlocked(false);
                setForm((p) => ({ ...p, originalThought: e.target.value }));
              }}
              required
            />

            <Textarea
              label="Situation or context (optional)"
              name="situation"
              rows={3}
              maxLength={1500}
              placeholder="What was happening right before this thought appeared? Skip any personal details you prefer not to share."
              value={form.situation}
              onChange={(e) => setForm((p) => ({ ...p, situation: e.target.value }))}
            />

            <Input
              label="Date & time (optional)"
              name="thoughtDate"
              type="datetime-local"
              value={form.thoughtDate}
              onChange={(e) => setForm((p) => ({ ...p, thoughtDate: e.target.value }))}
            />

            <div className="flex justify-end pt-2">
              <Button onClick={handleStep1Next} loading={loadingStep} size="lg">
                Continue to Emotions
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="lavender">Step 2 · Identify Emotions</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                How does this thought make you feel?
              </h2>
              <p className="text-sm text-charcoal-500">
                Select one or more emotions that match your experience.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {EMOTION_OPTIONS.map((emotion) => {
                const selected = form.emotions.includes(emotion);
                return (
                  <button
                    key={emotion}
                    type="button"
                    onClick={() => toggleEmotion(emotion)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      selected
                        ? 'bg-lavender-600 text-white border-lavender-600 shadow-soft'
                        : 'bg-sand-50 text-charcoal-700 border-sand-200 hover:border-lavender-300 hover:bg-lavender-50'
                    }`}
                  >
                    {emotion}
                  </button>
                );
              })}
            </div>

            {form.emotions.includes('Other') && (
              <Input
                label="Describe the emotion"
                name="otherEmotion"
                maxLength={80}
                placeholder="e.g., Overwhelmed, uneasy, helpless"
                value={form.otherEmotion}
                onChange={(e) => setForm((p) => ({ ...p, otherEmotion: e.target.value }))}
              />
            )}

            <div className="pt-2 border-t border-sand-100">
              <IntensitySlider
                value={form.initialIntensity}
                onChange={(val) => setForm((p) => ({ ...p, initialIntensity: val }))}
                label="Emotional intensity before reframing"
                helperText="Rate how strongly these feelings are showing up right now (1 = mild, 10 = peak)."
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button onClick={handleStep2Next} size="lg">
                Explore Thinking Traps
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="lavender">Step 3 · Thinking Traps</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                Do any of these thinking traps feel familiar here?
              </h2>
              <p className="text-sm text-charcoal-500">
                {analysisNote ||
                  'Not every uncomfortable thought is distorted. Pick only what fits, or choose "None of these".'}
              </p>
            </div>

            {suggestedDistortions.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-lavender-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Possible patterns noticed
                </p>
                <div className="space-y-2.5">
                  {suggestedDistortions.map((item) => {
                    const selected = form.selectedDistortions.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleDistortion(item.id)}
                        className={`w-full text-left rounded-2xl border p-4 transition-all ${
                          selected
                            ? 'bg-lavender-50 border-lavender-400 shadow-sm'
                            : 'bg-white border-lavender-200/80 hover:border-lavender-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-charcoal-900">{item.name}</p>
                            <p className="text-xs text-charcoal-600 leading-relaxed">
                              {item.shortExplanation}
                            </p>
                            <p className="text-xs text-lavender-800 bg-lavender-100/70 rounded-lg px-2.5 py-1.5 mt-1.5 leading-relaxed">
                              <strong>Why it might apply:</strong> {item.reason}
                            </p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                              selected
                                ? 'bg-lavender-600 border-lavender-600 text-white'
                                : 'border-sand-300 bg-white'
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                All 12 thinking traps
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {distortionsLibrary
                  .filter((d) => !suggestedMap.has(d.id))
                  .map((item) => {
                    const selected = form.selectedDistortions.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleDistortion(item.id)}
                        className={`text-left rounded-2xl border p-3.5 transition-all space-y-1 ${
                          selected
                            ? 'bg-lavender-50 border-lavender-400 shadow-sm'
                            : 'bg-sand-50/70 border-sand-200 hover:border-lavender-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-charcoal-900">{item.name}</p>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                              selected
                                ? 'bg-lavender-600 border-lavender-600 text-white'
                                : 'border-sand-300 bg-white'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <p className="text-xs text-charcoal-500 leading-relaxed">
                          {item.shortExplanation}
                        </p>
                        <p className="text-[11px] text-charcoal-400 italic">{item.example}</p>
                      </button>
                    );
                  })}
              </div>
            </div>

            <button
              type="button"
              onClick={selectNoneDistortions}
              className={`w-full rounded-2xl border p-3.5 text-sm font-medium transition-all flex items-center justify-between ${
                form.noneSelected
                  ? 'bg-sage-50 border-sage-400 text-sage-800'
                  : 'bg-white border-dashed border-sand-300 text-charcoal-600 hover:border-sage-300'
              }`}
            >
              <span>None of these fit — my thought may reflect a real difficulty</span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                  form.noneSelected
                    ? 'bg-sage-600 border-sage-600 text-white'
                    : 'border-sand-300 bg-white'
                }`}
              >
                {form.noneSelected && <Check className="w-3 h-3" />}
              </span>
            </button>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button onClick={handleStep3Next} loading={loadingStep} size="lg">
                Continue to Questions
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="lavender">Step 4 · Guided CBT Questioning</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                Examine the thought gently
              </h2>
              <p className="text-sm text-charcoal-500">
                Answer whichever questions feel most useful—short, honest notes are completely fine.
              </p>
            </div>

            <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 text-sm text-charcoal-700">
              <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 block mb-1">
                Reflecting on
              </span>
              <span className="italic">&ldquo;{form.originalThought}&rdquo;</span>
            </div>

            <div className="space-y-5">
              {form.cbtQuestions.map((q, index) => (
                <div key={q.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-lavender-700 bg-lavender-100 px-2.5 py-0.5 rounded-full">
                      {q.category || `Question ${index + 1}`}
                    </span>
                  </div>
                  <Textarea
                    label={q.text}
                    name={q.id}
                    rows={3}
                    maxLength={1500}
                    placeholder="Write your honest reflection..."
                    value={form.userResponses[q.id] || ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        userResponses: {
                          ...prev.userResponses,
                          [q.id]: e.target.value,
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(3)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button onClick={handleStep4Next} size="lg">
                Create Balanced Thought
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="sage">Step 5 · Balanced Alternative</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                After considering the evidence, how could you describe this situation more realistically?
              </h2>
              <p className="text-sm text-charcoal-500">
                Aim for something fair and believable—not forced positivity.
              </p>
            </div>

            {/* Optional Starting Draft */}
            <div className="rounded-2xl border border-lavender-200 bg-lavender-50/70 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-lavender-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Optional Starting Suggestion
                </span>
                <button
                  type="button"
                  disabled={loadingStep}
                  onClick={() => fetchBalancedSuggestion(variation + 1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-700 hover:underline disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingStep ? 'animate-spin' : ''}`} />
                  Request another
                </button>
              </div>

              {loadingStep ? (
                <p className="text-sm text-charcoal-500 italic">Preparing a calm suggestion...</p>
              ) : (
                <p className="text-sm text-charcoal-800 leading-relaxed">{suggestionDraft}</p>
              )}

              {suggestionNote && <p className="text-xs text-charcoal-500">{suggestionNote}</p>}

              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  size="sm"
                  variant="soft"
                  disabled={!suggestionDraft || loadingStep}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, balancedThought: suggestionDraft }))
                  }
                >
                  Accept &amp; Edit Suggestion
                </Button>
              </div>
            </div>

            <Textarea
              label="Your balanced alternative thought"
              name="balancedThought"
              rows={4}
              maxLength={1500}
              placeholder="Write a balanced perspective in your own words..."
              value={form.balancedThought}
              onChange={(e) => setForm((p) => ({ ...p, balancedThought: e.target.value }))}
              required
            />

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(4)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button onClick={handleStep5Next} size="lg">
                Review Emotional Changes
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6 */}
        {step === 6 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="sage">Step 6 · Emotional Check-In</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                How intense do those feelings feel right now?
              </h2>
              <p className="text-sm text-charcoal-500">
                It is completely normal if the rating stays the same, shifts slightly, or moves up.
                This is simply an honest check-in.
              </p>
            </div>

            <IntensitySlider
              value={form.finalIntensity}
              onChange={(val) => setForm((p) => ({ ...p, finalIntensity: val }))}
              label="Emotional intensity after reframing"
              accent="sage"
            />

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-4 text-center space-y-1">
                <p className="text-xs font-medium text-charcoal-500">Before reframing</p>
                <p className="font-display text-3xl font-bold text-lavender-700">
                  {form.initialIntensity}/10
                </p>
              </div>
              <div className="rounded-2xl bg-sage-50 border border-sage-200 p-4 text-center space-y-1">
                <p className="text-xs font-medium text-charcoal-500">After reframing</p>
                <p className="font-display text-3xl font-bold text-sage-700">
                  {form.finalIntensity}/10
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(5)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button onClick={() => setStep(7)} size="lg">
                Review Summary
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 7 */}
        {step === 7 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <Badge tone="sage">Step 7 · Review &amp; Save</Badge>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal-900">
                Save this thought record
              </h2>
              <p className="text-sm text-charcoal-500">
                Review your reflection below. It will be stored privately in your Thought Journal.
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                  Original Thought
                </p>
                <p className="text-sm text-charcoal-900 italic">&ldquo;{form.originalThought}&rdquo;</p>
                {form.situation && (
                  <p className="text-xs text-charcoal-500 pt-1">Situation: {form.situation}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {form.emotions.map((emotion) => (
                  <Badge key={emotion} tone="lavender">
                    {emotion === 'Other' && form.otherEmotion ? form.otherEmotion : emotion}
                  </Badge>
                ))}
                <Badge tone="sand">
                  Intensity: {form.initialIntensity}/10 → {form.finalIntensity}/10
                </Badge>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                  Thinking Traps
                </p>
                {form.noneSelected ? (
                  <p className="text-sm text-charcoal-600">None selected</p>
                ) : form.selectedDistortions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {form.selectedDistortions.map((id) => {
                      const def = distortionsLibrary.find((d) => d.id === id);
                      return (
                        <Badge key={id} tone="amber">
                          {def?.name || id}
                        </Badge>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-charcoal-500">None tagged</p>
                )}
              </div>

              <div className="rounded-2xl bg-sage-50 border border-sage-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-sage-700">
                  Balanced Alternative Thought
                </p>
                <p className="text-sm text-charcoal-900 leading-relaxed">{form.balancedThought}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(6)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button variant="sage" size="lg" onClick={handleSaveRecord} loading={saving}>
                <CheckCircle2 className="w-4 h-4" />
                Save Thought Record
              </Button>
            </div>
          </div>
        )}
      </Card>

      <SafetyNoticeModal
        isOpen={safetyModal.open}
        safety={safetyModal.safety}
        canContinue={safetyModal.safety?.level === 'elevated_distress'}
        onClose={() => setSafetyModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};

export default ReframingWizardPage;

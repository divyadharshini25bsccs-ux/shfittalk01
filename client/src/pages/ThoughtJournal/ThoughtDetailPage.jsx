import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Save, X } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Textarea from '../../components/Textarea.jsx';
import IntensitySlider from '../../components/IntensitySlider.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import thoughtService from '../../services/thoughtService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDateTime } from '../../utils/formatters.js';

export const ThoughtDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [draft, setDraft] = useState({
    originalThought: '',
    situation: '',
    balancedThought: '',
    initialIntensity: 5,
    finalIntensity: 5,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await thoughtService.getById(id);
        if (!active) return;
        setRecord(data.record);
        setDraft({
          originalThought: data.record.originalThought,
          situation: data.record.situation || '',
          balancedThought: data.record.balancedThought,
          initialIntensity: data.record.initialIntensity,
          finalIntensity: data.record.finalIntensity,
        });
      } catch (err) {
        toast.error(err.message || 'Could not load this thought record.');
        navigate('/journal', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, navigate, toast]);

  const handleSave = async () => {
    if (!draft.originalThought.trim() || !draft.balancedThought.trim()) {
      toast.warning('Original thought and balanced alternative cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const data = await thoughtService.update(id, {
        originalThought: draft.originalThought.trim(),
        situation: draft.situation.trim(),
        balancedThought: draft.balancedThought.trim(),
        initialIntensity: draft.initialIntensity,
        finalIntensity: draft.finalIntensity,
      });
      setRecord(data.record);
      setEditing(false);
      toast.success('Thought record updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update this record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await thoughtService.remove(id);
      toast.success('Thought record deleted.');
      navigate('/journal', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not delete this record.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading thought record..." />;
  if (!record) return null;

  const responseMap = new Map(
    (record.userResponses || []).map((r) => [r.questionId, r.answer])
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/journal"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 hover:text-lavender-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Thought Journal
        </Link>

        <div className="flex items-center gap-2">
          {!editing ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                <Pencil className="w-4 h-4" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button variant="sage" size="sm" loading={saving} onClick={handleSave}>
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sand-100">
          <p className="text-xs text-charcoal-500">
            Recorded on {formatDateTime(record.createdAt)}
          </p>
          <Badge tone="sage">
            Intensity: {record.initialIntensity}/10 → {record.finalIntensity}/10
          </Badge>
        </div>

        {editing ? (
          <div className="space-y-5">
            <Textarea
              label="Original thought"
              rows={3}
              value={draft.originalThought}
              onChange={(e) => setDraft((p) => ({ ...p, originalThought: e.target.value }))}
            />
            <Textarea
              label="Situation"
              rows={2}
              value={draft.situation}
              onChange={(e) => setDraft((p) => ({ ...p, situation: e.target.value }))}
            />
            <Textarea
              label="Balanced alternative thought"
              rows={4}
              value={draft.balancedThought}
              onChange={(e) => setDraft((p) => ({ ...p, balancedThought: e.target.value }))}
            />
            <div className="grid sm:grid-cols-2 gap-6 pt-2">
              <IntensitySlider
                label="Before reframing"
                value={draft.initialIntensity}
                onChange={(val) => setDraft((p) => ({ ...p, initialIntensity: val }))}
              />
              <IntensitySlider
                label="After reframing"
                value={draft.finalIntensity}
                onChange={(val) => setDraft((p) => ({ ...p, finalIntensity: val }))}
                accent="sage"
              />
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                Original Thought
              </p>
              <p className="text-base text-charcoal-900 italic leading-relaxed">
                &ldquo;{record.originalThought}&rdquo;
              </p>
              {record.situation && (
                <p className="text-sm text-charcoal-600 pt-1">
                  <strong>Situation:</strong> {record.situation}
                </p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                  Emotions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {record.emotions?.length ? (
                    record.emotions.map((e) => (
                      <Badge key={e} tone="lavender">
                        {e}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-charcoal-400">None recorded</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                  Thinking Traps
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {record.noneSelected ? (
                    <Badge tone="sand">None selected</Badge>
                  ) : record.cognitiveDistortions?.length ? (
                    record.cognitiveDistortions.map((d) => (
                      <Badge key={d.id} tone="amber">
                        {d.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-charcoal-400">None tagged</span>
                  )}
                </div>
              </div>
            </div>

            {record.cbtQuestions?.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-sand-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                  Guided CBT Reflection
                </p>
                <div className="space-y-3">
                  {record.cbtQuestions.map((q) => {
                    const answer = responseMap.get(q.id);
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl bg-sand-50 border border-sand-200 p-4 space-y-1.5"
                      >
                        <p className="text-xs font-semibold text-lavender-700">{q.text}</p>
                        <p className="text-sm text-charcoal-700 leading-relaxed">
                          {answer || (
                            <span className="italic text-charcoal-400">No answer written</span>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-sage-50 border border-sage-200 p-5 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">
                Balanced Alternative Thought
              </p>
              <p className="text-base text-charcoal-900 leading-relaxed">
                {record.balancedThought}
              </p>
            </div>
          </>
        )}
      </Card>

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete thought record?"
        description="This will permanently remove this reflection from your journal."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
};

export default ThoughtDetailPage;

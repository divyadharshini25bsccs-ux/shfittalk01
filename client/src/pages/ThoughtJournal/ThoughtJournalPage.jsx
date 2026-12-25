import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Trash2,
  Eye,
  ArrowRight,
  BookOpen,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { CardSkeleton } from '../../components/Skeleton.jsx';
import thoughtService from '../../services/thoughtService.js';
import cbtService from '../../services/cbtService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { EMOTION_OPTIONS } from '../../utils/constants.js';
import { formatDate, truncateText } from '../../utils/formatters.js';

export const ThoughtJournalPage = () => {
  const toast = useToast();

  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [distortions, setDistortions] = useState([]);

  const [filters, setFilters] = useState({
    search: '',
    distortion: '',
    emotion: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    cbtService
      .getDistortions()
      .then((res) => setDistortions(res.distortions || []))
      .catch(() => {});
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: 8,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.distortion) params.distortion = filters.distortion;
      if (filters.emotion) params.emotion = filters.emotion;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const data = await thoughtService.list(params);
      setRecords(data.records || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message || 'Could not load your thought journal.');
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchRecords, 200);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  const clearFilters = () => {
    setFilters({
      search: '',
      distortion: '',
      emotion: '',
      startDate: '',
      endDate: '',
      page: 1,
    });
  };

  const hasActiveFilters = Boolean(
    filters.search || filters.distortion || filters.emotion || filters.startDate || filters.endDate
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await thoughtService.remove(deleteTarget._id);
      toast.success('Thought record deleted.');
      setDeleteTarget(null);
      fetchRecords();
    } catch (err) {
      toast.error(err.message || 'Could not delete this record.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-charcoal-900">Thought Journal</h1>
          <p className="text-sm text-charcoal-500">
            Search, revisit, edit, or remove your saved cognitive reframing sessions.
          </p>
        </div>
        <Link to="/reframe">
          <Button>
            <Plus className="w-4 h-4" />
            New Thought Session
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search thoughts, situations, or balanced notes..."
              value={filters.search}
              onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-lavender-400 focus:outline-none focus:ring-2 focus:ring-lavender-100"
            />
          </div>

          <select
            value={filters.distortion}
            onChange={(e) => setFilters((p) => ({ ...p, distortion: e.target.value, page: 1 }))}
            className="rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5 text-sm text-charcoal-700 focus:bg-white focus:border-lavender-400 focus:outline-none"
            aria-label="Filter by thinking trap"
          >
            <option value="">All thinking traps</option>
            <option value="none">None selected</option>
            {distortions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={filters.emotion}
            onChange={(e) => setFilters((p) => ({ ...p, emotion: e.target.value, page: 1 }))}
            className="rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5 text-sm text-charcoal-700 focus:bg-white focus:border-lavender-400 focus:outline-none"
            aria-label="Filter by emotion"
          >
            <option value="">All emotions</option>
            {EMOTION_OPTIONS.filter((e) => e !== 'Other').map((emotion) => (
              <option key={emotion} value={emotion}>
                {emotion}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value, page: 1 }))}
            className="rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5 text-sm text-charcoal-700 focus:bg-white focus:border-lavender-400 focus:outline-none"
            aria-label="From date"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Showing {records.length} of {pagination.total}{' '}
            {pagination.total === 1 ? 'record' : 'records'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-lavender-700 font-medium hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {/* Records List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((k) => (
            <CardSkeleton key={k} lines={3} />
          ))}
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={hasActiveFilters ? 'No matching records found' : 'Your thought journal is empty'}
          description={
            hasActiveFilters
              ? 'Try clearing one of your search terms or filters to see more saved reflections.'
              : 'When you complete a reframing session, it will appear here in a private, searchable timeline.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Link to="/reframe">
                <Button>Start Your First Session</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card key={record._id} hover className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-charcoal-400">
                    {formatDate(record.createdAt)}
                  </span>
                  <Badge tone="sage">
                    Intensity: {record.initialIntensity} → {record.finalIntensity}/10
                  </Badge>
                </div>

                <div className="flex items-center gap-1.5">
                  <Link to={`/journal/${record._id}`}>
                    <Button variant="ghost" size="sm" className="px-2.5 py-1.5 text-xs">
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(record)}
                    className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                </div>
              </div>

              {/* Original -> Thinking trap -> Balanced */}
              <div className="grid md:grid-cols-12 gap-3 items-stretch">
                <div className="md:col-span-4 rounded-xl bg-sand-50 border border-sand-200 p-3.5 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal-400">
                    Original Thought
                  </p>
                  <p className="text-sm text-charcoal-800 italic leading-relaxed">
                    &ldquo;{truncateText(record.originalThought, 130)}&rdquo;
                  </p>
                </div>

                <div className="md:col-span-3 flex flex-col justify-center items-start md:items-center gap-2 px-1">
                  <ArrowRight className="hidden md:block w-4 h-4 text-charcoal-300" />
                  <div className="flex flex-wrap md:justify-center gap-1.5">
                    {record.noneSelected ? (
                      <Badge tone="sand">None selected</Badge>
                    ) : record.cognitiveDistortions?.length > 0 ? (
                      record.cognitiveDistortions.slice(0, 2).map((d) => (
                        <Badge key={d.id} tone="amber">
                          {d.name}
                        </Badge>
                      ))
                    ) : (
                      <Badge tone="sand">Untagged</Badge>
                    )}
                    {record.cognitiveDistortions?.length > 2 && (
                      <Badge tone="sand">+{record.cognitiveDistortions.length - 2}</Badge>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 rounded-xl bg-sage-50 border border-sage-200/80 p-3.5 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-sage-700">
                    Balanced Thought
                  </p>
                  <p className="text-sm text-charcoal-900 leading-relaxed">
                    {truncateText(record.balancedThought, 150)}
                  </p>
                </div>
              </div>

              {record.emotions?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {record.emotions.map((emotion) => (
                    <Badge key={emotion} tone="lavender">
                      {emotion}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ))}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>
              <span className="text-sm text-charcoal-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() =>
                  setFilters((p) => ({ ...p, page: Math.min(pagination.pages, p.page + 1) }))
                }
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete thought record?"
        description="This will permanently remove this reflection from your private Thought Journal. This action cannot be undone."
        confirmLabel="Delete Record"
        loading={deleting}
      />
    </div>
  );
};

export default ThoughtJournalPage;

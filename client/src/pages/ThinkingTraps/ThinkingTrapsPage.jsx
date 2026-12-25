import { useEffect, useMemo, useState } from 'react';
import { Search, HelpCircle, Eye } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Badge from '../../components/Badge.jsx';
import { CardSkeleton } from '../../components/Skeleton.jsx';
import cbtService from '../../services/cbtService.js';

export const ThinkingTrapsPage = () => {
  const [distortions, setDistortions] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await cbtService.getDistortions();
        if (!active) return;
        setDistortions(data.distortions || []);
        setCategories(data.categories || ['All']);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load the Thinking Traps library.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return distortions.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query) ||
        item.example.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [distortions, selectedCategory, search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1.5 max-w-2xl">
        <Badge tone="lavender">Educational Library</Badge>
        <h1 className="font-display text-3xl font-bold text-charcoal-900">
          Thinking Traps Library
        </h1>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          Cognitive distortions are common mental habits everyone experiences from time to time.
          Recognising them gently makes it easier to step back and see a fuller picture.
        </p>
      </div>

      {/* Search & Category Filters */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search thinking traps, definitions, or examples..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-sand-200 bg-sand-50/70 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-lavender-400 focus:outline-none focus:ring-2 focus:ring-lavender-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedCategory === cat
                  ? 'bg-lavender-600 text-white border-lavender-600'
                  : 'bg-sand-50 text-charcoal-600 border-sand-200 hover:border-lavender-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((k) => (
            <CardSkeleton key={k} lines={4} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-charcoal-500">
          No thinking traps match &ldquo;{search}&rdquo;. Try another keyword or category.
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <Card key={item.id} hover className="p-6 space-y-4 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-charcoal-900">
                  {item.name}
                </h2>
                <Badge tone="sage">{item.category}</Badge>
              </div>

              <p className="text-sm text-charcoal-600 leading-relaxed">{item.definition}</p>

              <div className="rounded-xl bg-sand-50 border border-sand-200 p-3.5 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal-400">
                  Everyday example
                </p>
                <p className="text-sm text-charcoal-800 italic">{item.example}</p>
              </div>

              <div className="space-y-2.5 text-xs text-charcoal-600 mt-auto pt-1">
                <div className="flex items-start gap-2">
                  <Eye className="w-4 h-4 text-lavender-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong className="text-charcoal-800">How to recognise it:</strong>{' '}
                    {item.howToRecognise}
                  </p>
                </div>
                <div className="flex items-start gap-2 rounded-xl bg-lavender-50/70 border border-lavender-100 p-3">
                  <HelpCircle className="w-4 h-4 text-lavender-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed text-lavender-900">
                    <strong>Challenge question:</strong> {item.challengeQuestion}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThinkingTrapsPage;

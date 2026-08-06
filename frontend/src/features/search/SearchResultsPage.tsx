import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { SearchX } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { SearchBar } from '../../components/SearchBar';
import { TagPill } from '../../components/TagPill';
import { matchBusinesses } from '../../mocks/businesses';
import { SPECIALTY_TAGS } from '../../mocks/tags';
import { toSearchParams } from '../home/HomePage';
import type { SearchFilters } from '../../types';

import { ListingCard } from './ListingCard';

function parseFilters(params: URLSearchParams): SearchFilters {
  return {
    query: params.get('q') ?? undefined,
    tagIds: params.get('tags')?.split(',').filter(Boolean) ?? [],
    minRating: params.get('minRating') ? Number(params.get('minRating')) : undefined,
    maxDistanceKm: params.get('maxKm') ? Number(params.get('maxKm')) : undefined,
  };
}

export function SearchResultsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);

  // Multi-select: services the user wants for their request.
  // Pre-select the specialty tags that came from the quiz/search.
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() =>
    filters.tagIds.filter((id) => SPECIALTY_TAGS.some((t) => t.id === id)),
  );

  const toggleService = (id: string) =>
    setSelectedServiceIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const results = useMemo(() => {
    let list = matchBusinesses(filters.tagIds);
    if (filters.query) {
      const q = filters.query.toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(q));
    }
    if (filters.minRating) list = list.filter((b) => b.rating >= filters.minRating!);
    if (filters.maxDistanceKm) list = list.filter((b) => b.distanceKm <= filters.maxDistanceKm!);
    return list;
  }, [filters]);

  const suggestedServices = useMemo(() => {
    // Show searched specialties first, then a few more options.
    const searched = SPECIALTY_TAGS.filter((t) => filters.tagIds.includes(t.id));
    const rest = SPECIALTY_TAGS.filter((t) => !filters.tagIds.includes(t.id)).slice(0, 6);
    return [...searched, ...rest];
  }, [filters.tagIds]);

  const sendRequest = () =>
    navigate({
      pathname: '/request-sent',
      search: `?${toSearchParams({ tagIds: selectedServiceIds })}`,
    });

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem', paddingBottom: '7rem' }}>
      <SearchBar
        initial={filters}
        onSearch={(f) => navigate({ pathname: '/search', search: `?${toSearchParams(f)}` })}
      />

      <p className="has-text-weight-semibold is-size-7 mt-4 mb-2">
        Which service(s) do you want?{' '}
        <span className="has-text-grey has-text-weight-normal">(pick one or more)</span>
      </p>
      <div className="tags">
        {suggestedServices.map((t) => (
          <TagPill
            key={t.id}
            tag={t}
            selected={selectedServiceIds.includes(t.id)}
            onClick={() => toggleService(t.id)}
          />
        ))}
      </div>

      <h1 className="title is-6 mt-4 mb-3">
        {results.length} match{results.length === 1 ? '' : 'es'} near you
      </h1>

      {results.length === 0 ? (
        <EmptyState
          icon={<SearchX size={40} />}
          title="No matches found"
          subtitle="Try removing a filter or widening the distance."
        />
      ) : (
        results.map((b) => <ListingCard key={b.id} business={b} searchedTagIds={filters.tagIds} />)
      )}

      {selectedServiceIds.length > 0 && (
        <div className="sticky-action-bar">
          <div
            className="container is-flex is-align-items-center is-justify-content-space-between"
            style={{ maxWidth: '48rem', gap: '1rem' }}
          >
            <span className="is-size-7">
              <strong>{selectedServiceIds.length}</strong> service
              {selectedServiceIds.length > 1 ? 's' : ''} selected
            </span>
            <button className="button is-primary is-rounded" onClick={sendRequest}>
              Send request to nearby barbers
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

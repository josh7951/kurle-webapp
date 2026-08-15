import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

import { SPECIALTY_TAGS, CARE_TAGS } from '../mocks/tags';
import type { SearchFilters } from '../types';

import { Modal } from './Modal';
import { TagPill } from './TagPill';

interface SearchBarProps {
  initial?: Partial<SearchFilters>;
  onSearch: (filters: SearchFilters) => void;
}

export function SearchBar({ initial, onSearch }: SearchBarProps) {
  const [query, setQuery] = useState(initial?.query ?? '');
  const [tagIds, setTagIds] = useState<string[]>(initial?.tagIds ?? []);
  const [minRating, setMinRating] = useState<number | undefined>(initial?.minRating);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | undefined>(initial?.maxDistanceKm);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleTag = (id: string) =>
    setTagIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const submit = () => {
    setFiltersOpen(false);
    onSearch({ query: query || undefined, tagIds, minRating, maxDistanceKm });
  };

  const activeFilterCount = tagIds.length + (minRating ? 1 : 0) + (maxDistanceKm ? 1 : 0);

  return (
    <>
      <div className="search-bar-sticky">
        <form
          className="field has-addons mb-0"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="control is-expanded has-icons-left">
            <input
              className="input is-rounded"
              type="search"
              placeholder="Search styles, services, or shops…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="icon is-left">
              <Search size={16} />
            </span>
          </div>
          <div className="control">
            <button
              type="button"
              className="button is-rounded"
              onClick={() => setFiltersOpen(true)}
              aria-label="Filters"
            >
              <span className="icon">
                <SlidersHorizontal size={16} />
              </span>
              {activeFilterCount > 0 && (
                <span className="tag is-primary is-rounded ml-1">{activeFilterCount}</span>
              )}
            </button>
          </div>
        </form>
      </div>

      <Modal open={filtersOpen} title="Filters" onClose={() => setFiltersOpen(false)}>
        <p className="has-text-weight-semibold is-size-7 mb-2">Services</p>
        <div className="tags mb-4">
          {SPECIALTY_TAGS.map((t) => (
            <TagPill
              key={t.id}
              tag={t}
              selected={tagIds.includes(t.id)}
              onClick={() => toggleTag(t.id)}
            />
          ))}
        </div>

        <p className="has-text-weight-semibold is-size-7 mb-2">Care needs</p>
        <div className="tags mb-4">
          {CARE_TAGS.map((t) => (
            <TagPill
              key={t.id}
              tag={t}
              selected={tagIds.includes(t.id)}
              onClick={() => toggleTag(t.id)}
            />
          ))}
        </div>

        <div className="field is-grouped">
          <div className="control is-expanded">
            <label className="label is-size-7">Min rating</label>
            <div className="select is-fullwidth is-small">
              <select
                value={minRating ?? ''}
                onChange={(e) => setMinRating(e.target.value ? Number(e.target.value) : undefined)}
              >
                <option value="">Any</option>
                <option value="4">4.0+</option>
                <option value="4.5">4.5+</option>
              </select>
            </div>
          </div>
          <div className="control is-expanded">
            <label className="label is-size-7">Distance</label>
            <div className="select is-fullwidth is-small">
              <select
                value={maxDistanceKm ?? ''}
                onChange={(e) =>
                  setMaxDistanceKm(e.target.value ? Number(e.target.value) : undefined)
                }
              >
                <option value="">Any</option>
                <option value="2">Within 2 km</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
              </select>
            </div>
          </div>
        </div>

        <button className="button is-primary is-fullwidth mt-2" onClick={submit}>
          Apply filters
        </button>
      </Modal>
    </>
  );
}

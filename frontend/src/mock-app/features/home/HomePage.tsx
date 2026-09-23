import { useEffect, useState } from 'react';
import { useNavigate, createSearchParams } from 'react-router';
import { ChevronDown, Sparkles } from 'lucide-react';

import { MediaCard } from '../../components/MediaCard';
import { SearchBar } from '../../components/SearchBar';
import { STYLES } from '../../mocks/styles';
import { BUSINESSES } from '../../mocks/businesses';
import { ListingCard } from '../search/ListingCard';
import { useAuth } from '../auth/AuthContext';
import type { SearchFilters } from '../../types';

export function toSearchParams(filters: SearchFilters) {
  const params: Record<string, string> = {};
  if (filters.query) params.q = filters.query;
  if (filters.tagIds.length) params.tags = filters.tagIds.join(',');
  if (filters.minRating) params.minRating = String(filters.minRating);
  if (filters.maxDistanceKm) params.maxKm = String(filters.maxDistanceKm);
  return createSearchParams(params);
}

// Matches the `.styles-grid` column breakpoints in main.scss (xs=2, sm=3,
// md=4, lg=5, xl=6), so "3 rows" collapses to the right item count no matter
// the viewport width.
function getStylesGridColumns() {
  if (typeof window === 'undefined') return 2;
  const w = window.innerWidth;
  if (w >= 1408) return 6;
  if (w >= 1216) return 5;
  if (w >= 1024) return 4;
  if (w >= 769) return 3;
  return 2;
}

function useStylesGridColumns() {
  const [columns, setColumns] = useState(getStylesGridColumns);
  useEffect(() => {
    const onResize = () => setColumns(getStylesGridColumns());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return columns;
}

interface ShowMoreButtonProps {
  expanded: boolean;
  onClick: () => void;
}

function ShowMoreButton({ expanded, onClick }: ShowMoreButtonProps) {
  return (
    <div className="is-flex is-justify-content-center mt-3">
      <button className="button is-rounded is-small is-light" onClick={onClick}>
        <span
          className="icon"
          style={{
            transform: expanded ? 'rotate(180deg)' : undefined,
            transition: 'transform 0.2s ease',
          }}
        >
          <ChevronDown size={16} />
        </span>
        <span>{expanded ? 'Show less' : 'More'}</span>
      </button>
    </div>
  );
}

const ROWS_BEFORE_COLLAPSE = 3;
const BARBERS_BEFORE_COLLAPSE = 3;

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const columns = useStylesGridColumns();
  const [stylesExpanded, setStylesExpanded] = useState(false);
  const [barbersExpanded, setBarbersExpanded] = useState(false);

  const goSearch = (filters: SearchFilters) =>
    navigate({ pathname: '/search', search: `?${toSearchParams(filters)}` });

  const visibleStylesCount = columns * ROWS_BEFORE_COLLAPSE;
  const visibleStyles = stylesExpanded ? STYLES : STYLES.slice(0, visibleStylesCount);
  const hasMoreStyles = STYLES.length > visibleStylesCount;

  const nearbyBarbers = [...BUSINESSES].sort((a, b) => a.distanceKm - b.distanceKm);
  const visibleBarbers = barbersExpanded
    ? nearbyBarbers
    : nearbyBarbers.slice(0, BARBERS_BEFORE_COLLAPSE);
  const hasMoreBarbers = nearbyBarbers.length > BARBERS_BEFORE_COLLAPSE;

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '64rem' }}>
      <p className="is-size-7 has-text-grey mb-1">Good to see you,</p>
      <h1 className="title is-4 mb-4">{user?.displayName?.split(' ')[0]} 👋</h1>

      <SearchBar onSearch={goSearch} />

      {/* Quiz CTA */}
      <div
        className="notification is-primary is-light mt-4 is-clickable"
        role="button"
        tabIndex={0}
        onClick={() => navigate('/quiz')}
      >
        <div className="is-flex is-align-items-center" style={{ gap: '0.75rem' }}>
          <Sparkles size={28} />
          <div>
            <p className="has-text-weight-semibold">Not sure what you want?</p>
            <p className="is-size-7">Take our quiz to find your next style →</p>
          </div>
        </div>
      </div>

      {/* Popular styles */}
      <div className="is-flex is-justify-content-space-between is-align-items-baseline mt-5 mb-3">
        <h2 className="title is-5 mb-0">Popular styles</h2>
        <span className="is-size-7 has-text-grey">Tap a style to find who does it</span>
      </div>
      <div className="styles-grid">
        {visibleStyles.map((style) => (
          <MediaCard
            key={style.id}
            style={style}
            onClick={() => goSearch({ tagIds: style.tagIds })}
          />
        ))}
      </div>
      {hasMoreStyles && (
        <ShowMoreButton expanded={stylesExpanded} onClick={() => setStylesExpanded((v) => !v)} />
      )}

      {/* Barbers near you */}
      <div className="is-flex is-justify-content-space-between is-align-items-baseline mt-5 mb-3">
        <h2 className="title is-5 mb-0">Barbers near you</h2>
        <span className="is-size-7 has-text-grey">Sorted by distance</span>
      </div>
      {visibleBarbers.map((business) => (
        <ListingCard key={business.id} business={business} searchedTagIds={[]} />
      ))}
      {hasMoreBarbers && (
        <ShowMoreButton expanded={barbersExpanded} onClick={() => setBarbersExpanded((v) => !v)} />
      )}
    </div>
  );
}

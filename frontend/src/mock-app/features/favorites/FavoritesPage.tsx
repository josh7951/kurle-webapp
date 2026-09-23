import { Heart } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '../../components/EmptyState';
import { MediaCard } from '../../components/MediaCard';
import { BUSINESSES } from '../../mocks/businesses';
import { STYLES } from '../../mocks/styles';
import { ListingCard } from '../search/ListingCard';

import { useFavorites } from './FavoritesContext';

export function FavoritesPage() {
  const { businessIds, styleIds } = useFavorites();

  const savedBusinesses = BUSINESSES.filter((b) => businessIds.includes(b.id));
  const savedStyles = STYLES.filter((s) => styleIds.includes(s.id));

  const isEmpty = savedBusinesses.length === 0 && savedStyles.length === 0;

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <h1 className="title is-4">Favorites</h1>

      {isEmpty && (
        <EmptyState
          icon={<Heart size={36} />}
          title="Nothing saved yet"
          subtitle="Save shops and styles you love to find them here."
          action={
            <Link className="button is-primary" to="/home">
              Browse styles
            </Link>
          }
        />
      )}

      {savedStyles.length > 0 && (
        <>
          <h2 className="title is-6 mb-3">Saved styles</h2>
          <div className="styles-grid mb-5">
            {savedStyles.map((style) => (
              <MediaCard key={style.id} style={style} />
            ))}
          </div>
        </>
      )}

      {savedBusinesses.length > 0 && (
        <>
          <h2 className="title is-6 mb-3">Saved shops</h2>
          {savedBusinesses.map((b) => (
            <ListingCard key={b.id} business={b} searchedTagIds={[]} />
          ))}
        </>
      )}
    </div>
  );
}

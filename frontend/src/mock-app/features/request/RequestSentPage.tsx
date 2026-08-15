import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CheckCircle2 } from 'lucide-react';

import { matchBusinesses } from '../../mocks/businesses';
import { tagsByIds } from '../../mocks/tags';
import { TagPill } from '../../components/TagPill';
import { ListingCard } from '../search/ListingCard';

export function RequestSentPage() {
  const [params] = useSearchParams();
  const tagIds = useMemo(() => params.get('tags')?.split(',').filter(Boolean) ?? [], [params]);
  const requestedTags = tagsByIds(tagIds);
  const matched = useMemo(() => matchBusinesses(tagIds), [tagIds]);

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <div className="notification is-success is-light">
        <div className="is-flex is-align-items-flex-start" style={{ gap: '0.75rem' }}>
          <CheckCircle2 size={28} />
          <div>
            <p className="has-text-weight-semibold">Request sent!</p>
            <p className="is-size-7">
              Nearby barbers &amp; shops that offer your services have been notified. You'll hear
              back in your <Link to="/inbox">Inbox</Link> — usually within a few hours.
            </p>
            <div className="tags mt-2 mb-0">
              {requestedTags.map((t) => (
                <TagPill key={t.id} tag={t} matched />
              ))}
            </div>
          </div>
        </div>
      </div>

      <h2 className="title is-6 mt-5 mb-3">
        {matched.length} shop{matched.length === 1 ? '' : 's'} match your request
      </h2>
      {matched.map((b) => (
        <ListingCard key={b.id} business={b} searchedTagIds={tagIds} />
      ))}
    </div>
  );
}

import { useState } from 'react';
import { ArrowLeft, SendHorizonal } from 'lucide-react';

import { businessById } from '../../mocks/businesses';
import { THREADS } from '../../mocks/userData';
import type { MessageThread } from '../../types';

function ThreadView({ thread, onBack }: { thread: MessageThread; onBack: () => void }) {
  const business = businessById(thread.businessId);

  return (
    <div>
      <div className="is-flex is-align-items-center mb-4" style={{ gap: '0.5rem' }}>
        <button className="button is-small is-rounded" onClick={onBack} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <p className="has-text-weight-semibold">{business?.name}</p>
      </div>

      <div className="is-flex is-flex-direction-column" style={{ gap: '0.5rem' }}>
        {thread.messages.map((m) => (
          <div
            key={m.id}
            className={`notification py-2 px-3 is-size-7 mb-0 ${m.from === 'USER' ? 'is-primary' : 'is-light'}`}
            style={{
              maxWidth: '75%',
              alignSelf: m.from === 'USER' ? 'flex-end' : 'flex-start',
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="field has-addons mt-4">
        <div className="control is-expanded">
          <input className="input is-rounded" placeholder="Type a message… (mock)" />
        </div>
        <div className="control">
          <button className="button is-primary is-rounded" aria-label="Send">
            <SendHorizonal size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function InboxPage() {
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const openThread = THREADS.find((t) => t.id === openThreadId);

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      {openThread ? (
        <ThreadView thread={openThread} onBack={() => setOpenThreadId(null)} />
      ) : (
        <>
          <h1 className="title is-4">Inbox</h1>
          {THREADS.map((t) => {
            const business = businessById(t.businessId);
            const last = t.messages[t.messages.length - 1];
            return (
              <div
                key={t.id}
                className="card mb-3 is-clickable"
                role="button"
                tabIndex={0}
                onClick={() => setOpenThreadId(t.id)}
              >
                <div className="card-content py-3">
                  <div className="is-flex is-justify-content-space-between">
                    <p className="has-text-weight-semibold is-size-6">{business?.name}</p>
                    <span className="is-size-7 has-text-grey">
                      {new Date(last.sentAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p
                    className="is-size-7 has-text-grey mt-1"
                    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {last.from === 'USER' ? 'You: ' : ''}
                    {last.text}
                  </p>
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

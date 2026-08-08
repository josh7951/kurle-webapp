import { useState } from 'react';
import { ArrowLeft, MessageCircle, SendHorizonal } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import type { MessageThread } from '../../types';

import { useBarber } from './BarberContext';
import { shortDate } from './format';

/** Best-effort client name for a thread — the mock threads have no author field. */
const CLIENT_NAMES: Record<string, string> = {
  bt1: 'Amara Johnson',
  bt2: 'Keisha Moore',
  bt3: 'Dele Okafor',
  bt4: 'Simone Baptiste',
};

const clientName = (threadId: string) => CLIENT_NAMES[threadId] ?? 'Client';

function ThreadView({ thread, onBack }: { thread: MessageThread; onBack: () => void }) {
  const { sendBusinessReply } = useBarber();
  const [draft, setDraft] = useState('');

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    sendBusinessReply(thread.id, text);
    setDraft('');
  };

  return (
    <div>
      <div className="is-flex is-align-items-center mb-4" style={{ gap: '0.5rem' }}>
        <button className="button is-small is-rounded" onClick={onBack} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <p className="has-text-weight-semibold">{clientName(thread.id)}</p>
      </div>

      <div className="is-flex is-flex-direction-column" style={{ gap: '0.5rem' }}>
        {thread.messages.map((m) => (
          <div
            key={m.id}
            className={`notification py-2 px-3 is-size-7 mb-0 ${m.from === 'BUSINESS' ? 'is-primary' : 'is-light'}`}
            style={{
              maxWidth: '75%',
              alignSelf: m.from === 'BUSINESS' ? 'flex-end' : 'flex-start',
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="field has-addons mt-4">
        <div className="control is-expanded">
          <input
            className="input is-rounded"
            placeholder="Reply to your client…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') send();
            }}
          />
        </div>
        <div className="control">
          <button className="button is-primary is-rounded" onClick={send} aria-label="Send">
            <SendHorizonal size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BarberInboxPage() {
  const { threads } = useBarber();
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const openThread = threads.find((t) => t.id === openThreadId);

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      {openThread ? (
        <ThreadView thread={openThread} onBack={() => setOpenThreadId(null)} />
      ) : (
        <>
          <h1 className="title is-4 mb-1">Client messages</h1>
          <p className="is-size-7 has-text-grey mb-4">Reply to inquiries and confirm bookings.</p>

          {threads.length === 0 ? (
            <EmptyState
              icon={<MessageCircle size={36} />}
              title="No messages yet"
              subtitle="Client inquiries about your services will show up here."
            />
          ) : (
            threads.map((t) => {
              const last = t.messages[t.messages.length - 1];
              const needsReply = last?.from === 'USER';
              return (
                <div
                  key={t.id}
                  className="card mb-3 is-clickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setOpenThreadId(t.id)}
                >
                  <div className="card-content py-3">
                    <div className="is-flex is-justify-content-space-between is-align-items-baseline">
                      <p
                        className="has-text-weight-semibold is-size-6 is-flex is-align-items-center"
                        style={{ gap: 6 }}
                      >
                        {clientName(t.id)}
                        {needsReply && <span className="tag is-small is-primary">Needs reply</span>}
                      </p>
                      <span className="is-size-7 has-text-grey">{shortDate(last.sentAt)}</span>
                    </div>
                    <p
                      className="is-size-7 has-text-grey mt-1"
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {last.from === 'BUSINESS' ? 'You: ' : ''}
                      {last.text}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </>
      )}
    </div>
  );
}

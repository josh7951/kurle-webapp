import { useState } from 'react'
import { CalendarClock, Check, MapPin, X } from 'lucide-react'
import { EmptyState } from '../../components/EmptyState'
import { Modal } from '../../components/Modal'
import { TagPill } from '../../components/TagPill'
import { DECLINE_REASONS } from '../../mocks/barberData'
import { tagsByIds } from '../../mocks/tags'
import type { IncomingRequest, IncomingRequestStatus } from '../../types'
import { useBarber } from './BarberContext'
import { longDateTime, relativeTime } from './format'

const FILTERS: { key: IncomingRequestStatus; label: string }[] = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'DECLINED', label: 'Declined' },
]

/** Default the date picker to tomorrow at 10:00, formatted for datetime-local. */
function defaultProposedTime(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(10, 0, 0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function IncomingRequestsPage() {
  const { requests, respondToRequest } = useBarber()

  const [filter, setFilter] = useState<IncomingRequestStatus>('PENDING')
  const [accepting, setAccepting] = useState<IncomingRequest | null>(null)
  const [declining, setDeclining] = useState<IncomingRequest | null>(null)
  const [proposedTime, setProposedTime] = useState(defaultProposedTime)
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0])

  const visible = requests.filter((r) => r.status === filter)

  const openAccept = (request: IncomingRequest) => {
    setProposedTime(defaultProposedTime())
    setAccepting(request)
  }

  const openDecline = (request: IncomingRequest) => {
    setDeclineReason(DECLINE_REASONS[0])
    setDeclining(request)
  }

  const confirmAccept = () => {
    if (!accepting) return
    respondToRequest(accepting.id, 'ACCEPTED', { proposedTime: new Date(proposedTime).toISOString() })
    setAccepting(null)
  }

  const confirmDecline = () => {
    if (!declining) return
    respondToRequest(declining.id, 'DECLINED', { declineReason })
    setDeclining(null)
  }

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <h1 className="title is-4 mb-1">Incoming requests</h1>
      <p className="is-size-7 has-text-grey mb-3">
        Clients send these when their search matches your services.
      </p>

      <div className="tabs is-boxed is-small">
        <ul>
          {FILTERS.map(({ key, label }) => {
            const count = requests.filter((r) => r.status === key).length
            return (
              <li key={key} className={filter === key ? 'is-active' : ''}>
                <a onClick={() => setFilter(key)}>
                  {label}
                  <span className="tag is-small is-rounded ml-2">{count}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={36} />}
          title={`No ${filter.toLowerCase()} requests`}
          subtitle="New client requests will land here as they come in."
        />
      ) : (
        visible.map((request) => (
          <div key={request.id} className="box">
            <div className="is-flex is-align-items-flex-start" style={{ gap: '0.75rem' }}>
              <figure className="image is-48x48 is-flex-shrink-0">
                <img className="is-rounded" src={request.clientAvatarUrl} alt="" />
              </figure>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="is-flex is-justify-content-space-between is-align-items-baseline">
                  <p className="has-text-weight-semibold">{request.clientName}</p>
                  <span className="is-size-7 has-text-grey">{relativeTime(request.createdAt)}</span>
                </div>

                <p className="is-size-7 has-text-grey is-flex is-align-items-center mt-1" style={{ gap: 10 }}>
                  <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
                    <CalendarClock size={13} /> {request.preferredWindow}
                  </span>
                  <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
                    <MapPin size={13} /> {request.distanceKm.toFixed(1)} km
                  </span>
                </p>

                <div className="tags mt-2 mb-1">
                  {tagsByIds(request.tagIds).map((t) => (
                    <TagPill key={t.id} tag={t} matched />
                  ))}
                </div>

                {request.note && <p className="is-size-7 mt-2">{request.note}</p>}

                {request.status === 'PENDING' && (
                  <div className="is-flex mt-3" style={{ gap: '0.5rem' }}>
                    <button className="button is-small is-primary" onClick={() => openAccept(request)}>
                      <Check size={15} className="mr-1" /> Accept
                    </button>
                    <button className="button is-small" onClick={() => openDecline(request)}>
                      <X size={15} className="mr-1" /> Decline
                    </button>
                  </div>
                )}

                {request.status === 'ACCEPTED' && request.proposedTime && (
                  <p className="is-size-7 has-text-success mt-2 has-text-weight-medium">
                    Accepted for {longDateTime(request.proposedTime)}
                  </p>
                )}

                {request.status === 'DECLINED' && (
                  <p className="is-size-7 has-text-grey mt-2">Declined — {request.declineReason}</p>
                )}
              </div>
            </div>
          </div>
        ))
      )}

      <Modal open={accepting !== null} title="Propose a time" onClose={() => setAccepting(null)}>
        <p className="is-size-7 has-text-grey mb-3">
          {accepting?.clientName} is available: {accepting?.preferredWindow}
        </p>
        <div className="field">
          <label className="label is-small" htmlFor="proposed-time">Appointment time</label>
          <div className="control">
            <input
              id="proposed-time"
              className="input"
              type="datetime-local"
              value={proposedTime}
              onChange={(e) => setProposedTime(e.target.value)}
            />
          </div>
        </div>
        <button className="button is-primary is-fullwidth mt-3" onClick={confirmAccept}>
          Accept &amp; send time
        </button>
      </Modal>

      <Modal open={declining !== null} title="Decline request" onClose={() => setDeclining(null)}>
        <p className="is-size-7 has-text-grey mb-3">
          {declining?.clientName} will be told you can&apos;t take this one.
        </p>
        <div className="field">
          <label className="label is-small" htmlFor="decline-reason">Reason</label>
          <div className="control">
            <div className="select is-fullwidth">
              <select
                id="decline-reason"
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
              >
                {DECLINE_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <button className="button is-danger is-light is-fullwidth mt-3" onClick={confirmDecline}>
          Decline request
        </button>
      </Modal>
    </div>
  )
}

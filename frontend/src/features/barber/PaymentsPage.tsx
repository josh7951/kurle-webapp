import { useMemo, useState } from 'react';
import {
  Banknote,
  Clock,
  CreditCard,
  Download,
  Landmark,
  Plus,
  RotateCcw,
  TrendingUp,
  Wallet,
} from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { tagsByIds } from '../../mocks/tags';
import type { PaymentMethodKind, Transaction, TransactionStatus } from '../../types';

import { useBarber } from './BarberContext';
import {
  currency,
  isWithinLastDays,
  longDateTime,
  monthKey,
  monthLabel,
  shortDate,
} from './format';

type Filter = 'ALL' | TransactionStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PAID', label: 'Paid' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'REFUNDED', label: 'Refunded' },
];

const STATUS_TAG: Record<TransactionStatus, string> = {
  PAID: 'is-success',
  PENDING: 'is-warning',
  REFUNDED: 'is-light',
  FAILED: 'is-danger',
};

const METHOD_LABEL: Record<PaymentMethodKind, string> = {
  CARD: 'Card',
  CASH: 'Cash',
  APPLE_PAY: 'Apple Pay',
  GOOGLE_PAY: 'Google Pay',
};

export function PaymentsPage() {
  const {
    transactions,
    payoutMethods,
    refundTransaction,
    addPayoutMethod,
    setDefaultPayoutMethod,
  } = useBarber();

  const [filter, setFilter] = useState<Filter>('ALL');
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState<{ kind: 'BANK' | 'CARD'; label: string; last4: string }>({
    kind: 'BANK',
    label: '',
    last4: '',
  });

  const summary = useMemo(() => {
    const paid = transactions.filter((t) => t.status === 'PAID');
    return {
      available: paid.reduce((s, t) => s + t.net, 0),
      last30: paid.filter((t) => isWithinLastDays(t.occurredAt, 30)).reduce((s, t) => s + t.net, 0),
      pending: transactions.filter((t) => t.status === 'PENDING').reduce((s, t) => s + t.net, 0),
      fees: paid.reduce((s, t) => s + t.platformFee, 0),
    };
  }, [transactions]);

  const groups = useMemo(() => {
    const visible = transactions
      .filter((t) => filter === 'ALL' || t.status === filter)
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

    const byMonth = new Map<string, Transaction[]>();
    for (const t of visible) {
      const key = monthKey(t.occurredAt);
      byMonth.set(key, [...(byMonth.get(key) ?? []), t]);
    }
    return [...byMonth.entries()].map(([key, items]) => ({
      key,
      label: monthLabel(items[0].occurredAt),
      items,
      subtotal: items.filter((t) => t.status === 'PAID').reduce((s, t) => s + t.net, 0),
    }));
  }, [transactions, filter]);

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 1800);
  };

  const stats = [
    { label: 'Available balance', value: currency(summary.available), icon: Wallet },
    { label: 'Last 30 days', value: currency(summary.last30), icon: TrendingUp },
    { label: 'Pending payout', value: currency(summary.pending), icon: Clock },
    { label: 'Platform fees paid', value: currency(summary.fees), icon: Banknote },
  ];

  const canAddPayout = form.label.trim() !== '' && /^\d{4}$/.test(form.last4);

  const submitPayout = () => {
    if (!canAddPayout) return;
    addPayoutMethod({
      id: `po-${Date.now()}`,
      kind: form.kind,
      label: form.label.trim(),
      last4: form.last4,
      isDefault: payoutMethods.length === 0,
    });
    setForm({ kind: 'BANK', label: '', last4: '' });
    setAddOpen(false);
    flash('Payout method added');
  };

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <h1 className="title is-4 mb-1">Payments</h1>
      <p className="is-size-7 has-text-grey mb-4">
        Earnings, transaction history, and where your payouts land.
      </p>

      <div className="barber-stat-grid mb-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="box py-3">
            <div className="is-flex is-align-items-center" style={{ gap: '0.6rem' }}>
              <Icon size={18} className="has-text-primary" />
              <span className="is-size-7 has-text-grey">{label}</span>
            </div>
            <p className="title is-4 mt-2 mb-0">{value}</p>
          </div>
        ))}
      </div>

      <h2 className="title is-6 mb-2">Transaction history</h2>
      <div className="tabs is-boxed is-small">
        <ul>
          {FILTERS.map(({ key, label }) => (
            <li key={key} className={filter === key ? 'is-active' : ''}>
              <a onClick={() => setFilter(key)}>{label}</a>
            </li>
          ))}
        </ul>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<Wallet size={36} />}
          title="No transactions"
          subtitle="Completed appointments will show up here."
        />
      ) : (
        groups.map((group) => (
          <div key={group.key} className="mb-4">
            <div className="is-flex is-justify-content-space-between is-align-items-baseline mb-2">
              <p className="has-text-weight-semibold is-size-7 has-text-grey">
                {group.label.toUpperCase()}
              </p>
              <p className="is-size-7 has-text-grey">{currency(group.subtotal)} net</p>
            </div>
            <div className="box p-0">
              {group.items.map((t, i) => (
                <div
                  key={t.id}
                  className="txn-row is-flex is-align-items-center is-justify-content-space-between px-4 py-3"
                  style={{ borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined }}
                  role="button"
                  tabIndex={0}
                  onClick={() => setDetail(t)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDetail(t);
                    }
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p className="is-size-7 has-text-weight-semibold">{t.clientName}</p>
                    <p
                      className="is-size-7 has-text-grey"
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {tagsByIds(t.tagIds)
                        .map((tag) => tag.label)
                        .join(' · ')}{' '}
                      · {shortDate(t.occurredAt)}
                    </p>
                  </div>
                  <div className="has-text-right is-flex-shrink-0 ml-3">
                    <p className="is-size-6 has-text-weight-semibold">{currency(t.net)}</p>
                    <span className={`tag is-small ${STATUS_TAG[t.status]}`}>
                      {t.status.toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <div className="is-flex is-justify-content-space-between is-align-items-baseline mt-5 mb-2">
        <h2 className="title is-6 mb-0">Payout methods</h2>
        <button className="button is-small is-rounded" onClick={() => setAddOpen(true)}>
          <Plus size={14} className="mr-1" /> Add
        </button>
      </div>
      <div className="box p-0">
        {payoutMethods.map((m, i) => (
          <div
            key={m.id}
            className="is-flex is-align-items-center is-justify-content-space-between px-4 py-3"
            style={{ borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined }}
          >
            <span className="is-flex is-align-items-center is-size-7" style={{ gap: '0.6rem' }}>
              {m.kind === 'BANK' ? (
                <Landmark size={16} className="has-text-grey" />
              ) : (
                <CreditCard size={16} className="has-text-grey" />
              )}
              <span>
                <span className="has-text-weight-medium">{m.label}</span>
                <span className="has-text-grey"> ···· {m.last4}</span>
              </span>
            </span>
            {m.isDefault ? (
              <span className="tag is-small is-primary">Default</span>
            ) : (
              <button
                className="button is-small is-rounded"
                onClick={() => setDefaultPayoutMethod(m.id)}
              >
                Make default
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="is-size-7 has-text-grey mt-2">
        Payouts arrive 2–3 business days after an appointment is completed.
      </p>

      {toast && <div className="notification is-primary is-light mt-3 py-2 is-size-7">{toast}</div>}

      <Modal open={detail !== null} title="Transaction" onClose={() => setDetail(null)}>
        {detail && (
          <>
            <p className="title is-4 mb-1">{currency(detail.net)}</p>
            <span className={`tag is-small ${STATUS_TAG[detail.status]}`}>
              {detail.status.toLowerCase()}
            </span>

            <table className="table is-fullwidth is-narrow mt-4 is-size-7">
              <tbody>
                <tr>
                  <td className="has-text-grey">Client</td>
                  <td className="has-text-right">{detail.clientName}</td>
                </tr>
                <tr>
                  <td className="has-text-grey">Services</td>
                  <td className="has-text-right">
                    {tagsByIds(detail.tagIds)
                      .map((t) => t.label)
                      .join(', ')}
                  </td>
                </tr>
                <tr>
                  <td className="has-text-grey">Date</td>
                  <td className="has-text-right">{longDateTime(detail.occurredAt)}</td>
                </tr>
                <tr>
                  <td className="has-text-grey">Method</td>
                  <td className="has-text-right">{METHOD_LABEL[detail.method]}</td>
                </tr>
                <tr>
                  <td className="has-text-grey">Charged to client</td>
                  <td className="has-text-right">{currency(detail.gross)}</td>
                </tr>
                <tr>
                  <td className="has-text-grey">Platform fee</td>
                  <td className="has-text-right">−{currency(detail.platformFee)}</td>
                </tr>
                <tr>
                  <td className="has-text-weight-semibold">You receive</td>
                  <td className="has-text-right has-text-weight-semibold">
                    {currency(detail.net)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="is-flex mt-3" style={{ gap: '0.5rem' }}>
              <button
                className="button is-small is-fullwidth"
                onClick={() => flash('Receipt download — mock action for now')}
              >
                <Download size={14} className="mr-1" /> Receipt
              </button>
              <button
                className="button is-small is-fullwidth is-danger is-light"
                disabled={detail.status !== 'PAID'}
                onClick={() => {
                  refundTransaction(detail.id);
                  setDetail(null);
                  flash('Refund issued');
                }}
              >
                <RotateCcw size={14} className="mr-1" /> Refund
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal open={addOpen} title="Add payout method" onClose={() => setAddOpen(false)}>
        <p className="is-size-7 has-text-grey mb-3">
          Demo only — no real account details are collected or stored.
        </p>
        <div className="field">
          <label className="label is-small" htmlFor="payout-kind">
            Type
          </label>
          <div className="control">
            <div className="select is-fullwidth">
              <select
                id="payout-kind"
                value={form.kind}
                onChange={(e) =>
                  setForm((f) => ({ ...f, kind: e.target.value as 'BANK' | 'CARD' }))
                }
              >
                <option value="BANK">Bank account</option>
                <option value="CARD">Debit card</option>
              </select>
            </div>
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="payout-label">
            Label
          </label>
          <div className="control">
            <input
              id="payout-label"
              className="input"
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              placeholder={form.kind === 'BANK' ? 'Meridian Bank · Checking' : 'Visa Debit'}
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="payout-last4">
            Last 4 digits
          </label>
          <div className="control">
            <input
              id="payout-last4"
              className="input"
              inputMode="numeric"
              maxLength={4}
              value={form.last4}
              onChange={(e) => setForm((f) => ({ ...f, last4: e.target.value.replace(/\D/g, '') }))}
              placeholder="4417"
            />
          </div>
        </div>
        <button
          className="button is-primary is-fullwidth mt-2"
          disabled={!canAddPayout}
          onClick={submitPayout}
        >
          Add method
        </button>
      </Modal>
    </div>
  );
}

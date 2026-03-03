'use client';

import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import type { AuditLog } from '@/lib/types';
import { toIsoMaybe } from '@/lib/format';

export default function AuditPage() {
  const [eventId, setEventId] = useState('');
  const [userId, setUserId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [limit, setLimit] = useState<number>(25);
  const [offset, setOffset] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState<AuditLog[]>([]);

  const q = useMemo(() => ({
    eventId: eventId || undefined,
    userId: userId || undefined,
    bookingId: bookingId || undefined,
    limit,
    offset,
  }), [eventId, userId, bookingId, limit, offset]);

  const search = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.audit(q);
      if (!res.success) throw new Error(res.message ?? 'Audit query failed');
      setLogs(res.data ?? []);
    } catch (e: any) {
      setError(e.message ?? String(e));
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const next = () => setOffset((o) => o + limit);
  const prev = () => setOffset((o) => Math.max(0, o - limit));

  return (
    <div className="grid">
      <div className="h1">Audit logs</div>

      <div className="card">
        <div className="h2">Search</div>
        <p className="muted">
          Calls <span className="kbd">GET /audit</span> with optional filters: <span className="kbd">eventId</span>, <span className="kbd">userId</span>, <span className="kbd">bookingId</span>, <span className="kbd">limit</span>, <span className="kbd">offset</span>.
        </p>

        <div className="grid grid-2">
          <div>
            <label>Event ID (optional)</label>
            <input value={eventId} onChange={(e) => setEventId(e.target.value)} placeholder="uuid" />
          </div>
          <div>
            <label>User ID (optional)</label>
            <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="uuid" />
          </div>
          <div>
            <label>Booking ID (optional)</label>
            <input value={bookingId} onChange={(e) => setBookingId(e.target.value)} placeholder="uuid" />
          </div>
          <div className="row" style={{ alignItems: 'end' }}>
            <div style={{ width: 150 }}>
              <label>Limit</label>
              <input type="number" min={1} value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
            </div>
            <div style={{ width: 150 }}>
              <label>Offset</label>
              <input type="number" min={0} value={offset} onChange={(e) => setOffset(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <button disabled={loading} onClick={search}>{loading ? 'Searching…' : 'Search'}</button>
          <button className="secondary" disabled={loading || offset === 0} onClick={() => { prev(); }}>
            Prev page
          </button>
          <button className="secondary" disabled={loading || logs.length < limit} onClick={() => { next(); }}>
            Next page
          </button>
          <button className="secondary" disabled={loading} onClick={() => { setEventId(''); setUserId(''); setBookingId(''); setOffset(0); }}>
            Clear
          </button>
        </div>

        {error ? <div className="err" style={{ marginTop: 10 }}>{error}</div> : null}
      </div>

      <div className="card">
        <div className="h2">Results</div>
        <table className="table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Operation</th>
              <th>Outcome</th>
              <th>Event</th>
              <th>Booking</th>
              <th>User</th>
              <th>Spots</th>
              <th>Cancelled</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td>{toIsoMaybe(l.timestamp)}</td>
                <td>{l.operation}</td>
                <td>{l.outcome}</td>
                <td><span className="kbd">{l.eventId ?? ''}</span></td>
                <td><span className="kbd">{l.bookingId ?? ''}</span></td>
                <td><span className="kbd">{l.userId ?? ''}</span></td>
                <td>{l.numberOfSpots ?? ''}</td>
                <td>{l.numberOfSpotsCancelled ?? ''}</td>
                <td className="muted">{l.reason ?? ''}</td>
              </tr>
            ))}
            {logs.length === 0 ? <tr><td colSpan={9} className="muted">No logs loaded</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

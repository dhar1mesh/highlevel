'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Event } from '@/lib/types';
import { Result } from '@/components/Result';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [newName, setNewName] = useState('');
  const [newStatus, setNewStatus] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getEvent(id);
      setEvent(res);
      setNewName(res.name);
      setNewStatus(String(res.status ?? ''));
    } catch (e: any) {
      setError(e.message ?? String(e));
      setEvent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const update = async () => {
    setLoading(true);
    setError('');
    try {
      const updates: any = {};
      if (newName && newName !== event?.name) updates.name = newName;
      if (newStatus && newStatus !== String(event?.status ?? '')) updates.status = newStatus;
      const res = await api.updateEvent(id, updates);
      setEvent(res);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <div className="card">
        <div className="h1">Event details</div>
        <p className="muted">
          Calls <span className="kbd">GET /event/:id</span> and <span className="kbd">PUT /event/:id</span>.
          <span style={{ marginLeft: 10 }}><Link className="kbd" href="/events">Back to events</Link></span>
        </p>
        {error ? <div className="err">{error}</div> : null}

        <div className="grid grid-2" style={{ marginTop: 10 }}>
          <div>
            <label>Name</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div>
            <label>Status</label>
            <input value={newStatus} onChange={(e) => setNewStatus(e.target.value)} placeholder="ACTIVE / FULL / CANCELLED" />
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <button disabled={loading || !event} onClick={update}>Update</button>
          <button className="secondary" disabled={loading} onClick={load}>Reload</button>
        </div>
      </div>

      <Result title="Current event JSON" data={event} />

      <div className="card">
        <div className="h2">Next actions</div>
        <p className="muted">You can book against this event from the Bookings page.</p>
        <Link className="kbd" href={`/bookings?eventId=${encodeURIComponent(id)}`}>Open Bookings with eventId prefilled</Link>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Event } from '@/lib/types';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState<number>(10);

  const refresh = async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await api.listEvents();
      setEvents(res);
    } catch (e: any) {
      setErr(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async () => {
    setLoading(true);
    setErr('');
    try {
      await api.createEvent({ name, capacity });
      setName('');
      await refresh();
    } catch (e: any) {
      setErr(e.message ?? String(e));
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <div className="h1">Events</div>

      <div className="card">
        <div className="h2">Create event</div>
        <p className="muted">Calls <span className="kbd">POST /event</span>. Capacity is immutable after creation (backend behaviour).</p>
        <div className="row">
          <div style={{ flex: 1 }}>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Event-1" />
          </div>
          <div style={{ width: 180 }}>
            <label>Capacity</label>
            <input type="number" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} min={1} />
          </div>
          <button disabled={loading || !name || capacity <= 0} onClick={create}>Create</button>
          <button className="secondary" disabled={loading} onClick={refresh}>Refresh</button>
        </div>
        {err ? <div className="err" style={{ marginTop: 10 }}>{err}</div> : null}
      </div>

      <div className="card">
        <div className="h2">All events</div>
        <p className="muted">Calls <span className="kbd">GET /event</span>. Click an event to view details (and update).</p>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>ID</th>
              <th>Capacity</th>
              <th>Booked</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id}>
                <td><Link href={`/events/${ev.id}`}>{ev.name}</Link></td>
                <td><span className="kbd">{ev.id}</span></td>
                <td>{ev.capacity}</td>
                <td>{ev.bookedCount}</td>
                <td>{ev.status}</td>
              </tr>
            ))}
            {events.length === 0 ? (
              <tr><td colSpan={5} className="muted">No events</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

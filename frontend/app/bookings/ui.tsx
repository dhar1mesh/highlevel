'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import type { Booking } from '@/lib/types';
import { Result } from '@/components/Result';

export default function BookingsClient({ initialEventId }: { initialEventId: string }) {
  const [userId, setUserId] = useState('');
  const [eventId, setEventId] = useState(initialEventId);
  const [spots, setSpots] = useState<number>(1);

  const [bookingId, setBookingId] = useState('');
  const [cancelSpots, setCancelSpots] = useState<number>(1);

  const [lookupBookingId, setLookupBookingId] = useState('');

  const [listEventId, setListEventId] = useState(initialEventId);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState('');

  const canBook = useMemo(() => !!userId && !!eventId && spots > 0, [userId, eventId, spots]);

  async function run<T>(fn: () => Promise<T>) {
    setLoading(true);
    setError('');
    try {
      const res = await fn();
      setData(res);
      return res;
    } catch (e: any) {
      setError(e.message ?? String(e));
      setData(null);
      return null;
    } finally {
      setLoading(false);
    }
  }

  const listByEvent = async () => {
    if (!listEventId) return;
    const res = await run(() => api.listActiveBookingsByEvent(listEventId));
    if (Array.isArray(res)) setBookings(res as Booking[]);
  };

  useEffect(() => {
    if (initialEventId) {
      // auto load when coming from event details
      listByEvent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid">
      <div className="h1">Bookings</div>

      <div className="grid grid-2">
        <div className="card">
          <div className="h2">Book a spot</div>
          <p className="muted">Calls <span className="kbd">POST /booking</span>.</p>
          <div className="grid" style={{ gap: 10 }}>
            <div>
              <label>User ID</label>
              <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="uuid" />
            </div>
            <div>
              <label>Event ID</label>
              <input value={eventId} onChange={(e) => setEventId(e.target.value)} placeholder="uuid" />
            </div>
            <div>
              <label>Number of spots</label>
              <input type="number" min={1} value={spots} onChange={(e) => setSpots(Number(e.target.value))} />
            </div>
            <button disabled={loading || !canBook} onClick={() => run(() => api.bookSpot({ userId, eventId, numberOfSpots: spots }))}>Book</button>
          </div>
        </div>

        <div className="card">
          <div className="h2">Cancel booking</div>
          <p className="muted">Calls <span className="kbd">PUT /booking/cancel/:bookingId</span>.</p>
          <div className="grid" style={{ gap: 10 }}>
            <div>
              <label>Booking ID</label>
              <input value={bookingId} onChange={(e) => setBookingId(e.target.value)} placeholder="uuid" />
            </div>
            <div>
              <label>Spots to cancel</label>
              <input type="number" min={1} value={cancelSpots} onChange={(e) => setCancelSpots(Number(e.target.value))} />
            </div>
            <button disabled={loading || !bookingId || cancelSpots <= 0} onClick={() => run(() => api.cancelBooking(bookingId, { numberOfSpots: cancelSpots }))}>Cancel</button>
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="h2">Get booking by ID</div>
          <p className="muted">Calls <span className="kbd">GET /booking/:bookingId</span>.</p>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>Booking ID</label>
              <input value={lookupBookingId} onChange={(e) => setLookupBookingId(e.target.value)} placeholder="uuid" />
            </div>
            <button disabled={loading || !lookupBookingId} onClick={async () => {
              const res = await run(() => api.getBooking(lookupBookingId));
              if (res && (res as any).id) {
                // allow deep link
              }
            }}>Fetch</button>
            {lookupBookingId ? <Link className="kbd" href={`/bookings/${encodeURIComponent(lookupBookingId)}`}>Open detail</Link> : null}
          </div>
        </div>

        <div className="card">
          <div className="h2">List active bookings by event</div>
          <p className="muted">Calls <span className="kbd">GET /booking/event/:eventId</span>.</p>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>Event ID</label>
              <input value={listEventId} onChange={(e) => setListEventId(e.target.value)} placeholder="uuid" />
            </div>
            <button disabled={loading || !listEventId} onClick={listByEvent}>List</button>
          </div>
        </div>
      </div>

      {error ? <div className="card err">{error}</div> : null}
      <Result title="Last response" data={data} />

      <div className="card">
        <div className="h2">Bookings table (active by event)</div>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Event</th>
              <th>Status</th>
              <th>Spots</th>
              <th>Cancelled</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td><Link href={`/bookings/${b.id}`}>{b.id}</Link></td>
                <td><span className="kbd">{b.userId}</span></td>
                <td><span className="kbd">{b.eventId}</span></td>
                <td>{b.status}</td>
                <td>{b.numberOfSpots ?? ''}</td>
                <td>{b.cancelledSpots ?? ''}</td>
              </tr>
            ))}
            {bookings.length === 0 ? <tr><td colSpan={6} className="muted">No bookings loaded</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

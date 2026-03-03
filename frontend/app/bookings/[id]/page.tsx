'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Booking } from '@/lib/types';
import { Result } from '@/components/Result';

export default function BookingDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getBooking(id);
      setBooking(res);
    } catch (e: any) {
      setError(e.message ?? String(e));
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="grid">
      <div className="card">
        <div className="h1">Booking detail</div>
        <p className="muted">
          Calls <span className="kbd">GET /booking/:bookingId</span>.{' '}
          <Link className="kbd" href="/bookings">Back to bookings</Link>
        </p>
        {error ? <div className="err">{error}</div> : null}
        <div className="row">
          <button disabled={loading} onClick={load}>Reload</button>
          {booking?.eventId ? <Link className="kbd" href={`/events/${booking.eventId}`}>Open event</Link> : null}
          {booking?.userId ? <Link className="kbd" href={`/users`}>Users page</Link> : null}
        </div>
      </div>

      <Result title="Booking JSON" data={booking} />
    </div>
  );
}

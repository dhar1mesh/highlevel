import type { AuditResponse, Booking, Event, User } from './types';

const BASE = (process.env.NEXT_PUBLIC_API_BASE?.trim() || "http://localhost:3001").replace(/\/\/+$/, "");


async function request<T>(path: string, init?: RequestInit): Promise<T> {  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    // don't cache in dev admin UI
    cache: 'no-store',
  });

  const text = await res.text();
  const json = text ? (JSON.parse(text) as unknown) : null;

  if (!res.ok) {
    const msg = (json as any)?.error || (json as any)?.message || res.statusText;
    throw new Error(`${res.status} ${msg}`);
  }

  return json as T;
}

// Health
export const api = {
  health: () => request<{ status: string }>(`/health`),

  // Users
  createUser: (input: { name: string; mobile: string }) => request<{ id: string }>(`/user`, { method: 'POST', body: JSON.stringify(input) }),
  getUserById: (id: string) => request<User>(`/user/${encodeURIComponent(id)}`),
  getUserByQuery: (q: { id?: string; mobile?: string }) => {
    const params = new URLSearchParams();
    if (q.id) params.set('id', q.id);
    if (q.mobile) params.set('mobile', q.mobile);
    return request<User>(`/user?${params.toString()}`);
  },

  // Events
  createEvent: (input: { name: string; capacity: number }) => request<Event>(`/event`, { method: 'POST', body: JSON.stringify(input) }),
  listEvents: () => request<Event[]>(`/event`),
  getEvent: (id: string) => request<Event>(`/event/${encodeURIComponent(id)}`),
  updateEvent: (id: string, updates: Partial<Pick<Event, 'name' | 'status'>>) =>
    request<Event>(`/event/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(updates) }),

  // Bookings
  bookSpot: (input: { userId: string; eventId: string; numberOfSpots?: number }) =>
    request<Booking>(`/booking`, { method: 'POST', body: JSON.stringify(input) }),
  cancelBooking: (bookingId: string, input: { numberOfSpots?: number }) =>
    request<{ message: string; booking: Booking }>(`/booking/cancel/${encodeURIComponent(bookingId)}`,
      { method: 'PUT', body: JSON.stringify(input) }),
  getBooking: (bookingId: string) => request<Booking>(`/booking/${encodeURIComponent(bookingId)}`),
  listActiveBookingsByEvent: (eventId: string) => request<Booking[]>(`/booking/event/${encodeURIComponent(eventId)}`),

  // Audit
  audit: (q: { eventId?: string; userId?: string; bookingId?: string; limit?: number; offset?: number }) => {
    const params = new URLSearchParams();
    if (q.eventId) params.set('eventId', q.eventId);
    if (q.userId) params.set('userId', q.userId);
    if (q.bookingId) params.set('bookingId', q.bookingId);
    if (typeof q.limit === 'number') params.set('limit', String(q.limit));
    if (typeof q.offset === 'number') params.set('offset', String(q.offset));
    return request<AuditResponse>(`/audit?${params.toString()}`);
  },
};

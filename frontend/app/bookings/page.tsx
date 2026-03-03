import BookingsClient from './ui';

export default function BookingsPage({ searchParams }: { searchParams?: { eventId?: string } }) {
  return <BookingsClient initialEventId={searchParams?.eventId ?? ''} />;
}

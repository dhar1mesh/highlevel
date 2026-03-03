import Link from 'next/link';

export function Nav() {
  return (
    <div className="nav">
      <Link href="/">Home</Link>
      <Link href="/health">Health</Link>
      <Link href="/users">Users</Link>
      <Link href="/events">Events</Link>
      <Link href="/bookings">Bookings</Link>
      <Link href="/audit">Audit</Link>
    </div>
  );
}
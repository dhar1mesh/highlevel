export default function HomePage() {
  return (
    <div className="card">
      <div className="h1">Highlevel Admin UI</div>
      <p className="muted">
        This Next.js app covers every backend endpoint: <span className="kbd">/health</span>, <span className="kbd">/user</span>,
        <span className="kbd">/event</span>, <span className="kbd">/booking</span>, and <span className="kbd">/audit</span>.
      </p>
      <ul className="muted">
        <li>Users: create + fetch by id/mobile</li>
        <li>Events: create + list + details + update</li>
        <li>Bookings: book spot + cancel + fetch by id + list by event</li>
        <li>Audit: query logs with filters + pagination</li>
      </ul>
    </div>
  );
}

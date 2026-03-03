'use client';

import { jsonPretty } from '@/lib/format';

export function Result({ title, data, error }: { title: string; data: unknown; error?: string }) {
  return (
    <div className="card">
      <div className="h2">{title}</div>
      {error ? <div className="err">{error}</div> : null}
      <div className="pre">{jsonPretty(data)}</div>
    </div>
  );
}

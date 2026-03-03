'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Result } from '@/components/Result';

export default function HealthPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState<string>('');

  const run = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.health();
      setData(res);
    } catch (e: any) {
      setError(e.message ?? String(e));
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <div className="card">
        <div className="h1">Health</div>
        <p className="muted">Calls <span className="kbd">GET /health</span>.</p>
        <button onClick={run} disabled={loading}>{loading ? 'Checking…' : 'Check health'}</button>
      </div>
      <Result title="Response" data={data} error={error} />
    </div>
  );
}

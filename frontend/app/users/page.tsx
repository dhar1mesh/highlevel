'use client';

import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';
import { Result } from '@/components/Result';

export default function UsersPage() {
  const [createName, setCreateName] = useState('');
  const [createMobile, setCreateMobile] = useState('');

  const [queryId, setQueryId] = useState('');
  const [queryMobile, setQueryMobile] = useState('');

  const [pathId, setPathId] = useState('');

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState('');

  const queryDisabled = useMemo(() => !queryId && !queryMobile, [queryId, queryMobile]);

  async function run<T>(fn: () => Promise<T>) {
    setLoading(true);
    setError('');
    try {
      const res = await fn();
      setData(res);
    } catch (e: any) {
      setError(e.message ?? String(e));
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid">
      <div className="h1">Users</div>

      <div className="grid grid-2">
        <div className="card">
          <div className="h2">Create user</div>
          <p className="muted">Calls <span className="kbd">POST /user</span>.</p>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>Name</label>
              <input value={createName} onChange={(e) => setCreateName(e.target.value)} placeholder="Dharmesh" />
            </div>
            <div style={{ flex: 1 }}>
              <label>Mobile</label>
              <input value={createMobile} onChange={(e) => setCreateMobile(e.target.value)} placeholder="+9197…" />
            </div>
            <button
              disabled={loading || !createName || !createMobile}
              onClick={() => run(() => api.createUser({ name: createName, mobile: createMobile }))}
            >
              Create
            </button>
          </div>
        </div>

        <div className="card">
          <div className="h2">Get user (query)</div>
          <p className="muted">Calls <span className="kbd">GET /user?id=</span> or <span className="kbd">GET /user?mobile=</span>.</p>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>User ID (optional)</label>
              <input value={queryId} onChange={(e) => setQueryId(e.target.value)} placeholder="uuid" />
            </div>
            <div style={{ flex: 1 }}>
              <label>Mobile (optional)</label>
              <input value={queryMobile} onChange={(e) => setQueryMobile(e.target.value)} placeholder="+9197…" />
            </div>
            <button disabled={loading || queryDisabled} onClick={() => run(() => api.getUserByQuery({ id: queryId || undefined, mobile: queryMobile || undefined }))}>
              Fetch
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="h2">Get user (path)</div>
        <p className="muted">Calls <span className="kbd">GET /user/:id</span>.</p>
        <div className="row">
          <div style={{ flex: 1 }}>
            <label>User ID</label>
            <input value={pathId} onChange={(e) => setPathId(e.target.value)} placeholder="uuid" />
          </div>
          <button disabled={loading || !pathId} onClick={() => run(() => api.getUserById(pathId))}>Fetch</button>
        </div>
      </div>

      <Result title="Response" data={data} error={error} />
    </div>
  );
}

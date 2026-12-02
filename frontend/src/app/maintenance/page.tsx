'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const statusColor: Record<string, string> = {
  OPEN: 'bg-red-100 text-red-700',
  ASSIGNED: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-100 text-gray-700',
};

export default function MaintenancePage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [unitId, setUnitId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');

  const maintenance = useQuery({ queryKey: ['maintenance'], queryFn: async () => (await api.get('/api/maintenance')).data });
  const units = useQuery({ queryKey: ['units'], queryFn: async () => (await api.get('/api/units')).data });

  const create = useMutation({
    mutationFn: async () => api.post('/api/maintenance', { unitId, title, priority }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['maintenance'] });
      setTitle('');
    },
  });

  const field = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none';

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Maintenance Requests</h1>
      <p className="text-sm text-gray-600">Raise and track facility issues across units.</p>

      <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row">
          <select className={field} value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">Select unit…</option>
            {units.data?.items?.map((u: any) => (
              <option key={u.id} value={u.id}>{u.property?.name} · {u.name}</option>
            ))}
          </select>
          <input className={`${field} flex-1`} placeholder="Issue title (e.g. Leaking tap)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className={field} value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <button
            disabled={!unitId || !title || create.isPending}
            onClick={() => create.mutate()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {create.isPending ? 'Creating…' : 'Create'}
          </button>
        </div>
        {create.isError && <p className="mt-2 text-sm text-red-700">Could not create request. Please sign in first.</p>}
      </div>

      <div className="mt-5 space-y-3">
        {maintenance.data?.items?.map((m: any) => (
          <div key={m.id} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div>
              <div className="font-medium text-gray-900">{m.title}</div>
              <div className="text-sm text-gray-500">{m.unit?.property?.name} · {m.unit?.name}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">{m.priority}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor[m.status] ?? 'bg-gray-100 text-gray-700'}`}>{m.status}</span>
            </div>
          </div>
        ))}
        {maintenance.data?.items?.length === 0 && <div className="rounded-xl bg-white p-6 text-gray-600 shadow-sm">No maintenance requests yet.</div>}
      </div>
    </div>
  );
}
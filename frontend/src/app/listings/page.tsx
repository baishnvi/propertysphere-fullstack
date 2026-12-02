'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const badge: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  DRAFT: 'bg-gray-100 text-gray-700',
  PAUSED: 'bg-yellow-100 text-yellow-700',
  CLOSED: 'bg-red-100 text-red-700',
};

export default function ListingsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['listings'],
    queryFn: async () => (await api.get('/api/listings')).data,
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Active Listings</h1>
      <p className="text-sm text-gray-600">Rental listings published by owners and brokers.</p>

      {isLoading && <div className="mt-6 rounded-xl bg-white p-6 text-gray-600 shadow-sm">Loading listings…</div>}
      {isError && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">Could not load listings.</div>}

      {!isLoading && !isError && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.items?.map((l: any) => (
            <div key={l.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge[l.status] ?? 'bg-gray-100 text-gray-700'}`}>{l.status}</span>
                <span className="text-sm font-semibold text-blue-700">₹{Number(l.price).toLocaleString('en-IN')}/mo</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-gray-900">{l.title}</h2>
              <p className="mt-1 text-sm text-gray-600">
                {l.unit?.property?.name} · Unit {l.unit?.name}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {l.unit?.bedrooms ?? 0} bed · {l.unit?.bathrooms ?? 0} bath · {l.unit?.areaSqft ?? '—'} sqft
              </p>
              <p className="mt-2 text-xs text-gray-500">
                {l.unit?.property?.city}, {l.unit?.property?.state}
              </p>
            </div>
          ))}
          {data?.items?.length === 0 && <div className="col-span-full rounded-xl bg-white p-6 text-gray-600 shadow-sm">No listings yet.</div>}
        </div>
      )}
    </div>
  );
}
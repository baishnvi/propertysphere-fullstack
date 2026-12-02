'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function PropertiesPage() {
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['properties', city, type],
    queryFn: async () => (await api.get('/api/properties', { params: { city: city || undefined, type: type || undefined } })).data,
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
          <p className="text-sm text-gray-600">Browse available properties and their units.</p>
        </div>
        <div className="flex gap-2">
          <input
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
            placeholder="Filter by city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <select
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All types</option>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="LAND">Land</option>
          </select>
        </div>
      </div>

      {isLoading && <div className="rounded-xl bg-white p-6 text-gray-600 shadow-sm">Loading properties…</div>}
      {isError && <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">Could not load properties. Is the backend running on port 4000?</div>}

      {!isLoading && !isError && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.items?.map((p: any) => (
            <Link key={p.id} href={`/properties/${p.id}`} className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{p.type}</span>
                <span className="text-xs text-gray-500">{p.units?.length ?? 0} units</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-gray-900 group-hover:text-blue-700">{p.name}</h2>
              <p className="mt-1 text-sm text-gray-600">{p.address}, {p.city}</p>
              <p className="mt-3 text-sm text-gray-500">{p.state} {p.postalCode ?? ''}</p>
            </Link>
          ))}
          {data?.items?.length === 0 && (
            <div className="col-span-full rounded-xl bg-white p-6 text-gray-600 shadow-sm">No properties match your filters.</div>
          )}
        </div>
      )}
    </div>
  );
}
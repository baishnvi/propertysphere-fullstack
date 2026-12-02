'use client';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  const properties = useQuery({ queryKey: ['dash-properties'], queryFn: async () => (await api.get('/api/properties')).data });
  const listings = useQuery({ queryKey: ['dash-listings'], queryFn: async () => (await api.get('/api/listings')).data });
  const leases = useQuery({ queryKey: ['dash-leases'], queryFn: async () => (await api.get('/api/applications/leases')).data });
  const maintenance = useQuery({ queryKey: ['dash-maintenance'], queryFn: async () => (await api.get('/api/maintenance')).data });

  if (loading || !user) {
    return <div className="mx-auto max-w-6xl px-6 py-10 text-gray-600">Loading dashboard…</div>;
  }

  const stats = [
    { label: 'Properties', value: properties.data?.total ?? properties.data?.items?.length ?? 0, href: '/properties', color: 'bg-blue-50 text-blue-700' },
    { label: 'Listings', value: listings.data?.total ?? listings.data?.items?.length ?? 0, href: '/listings', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Leases', value: leases.data?.items?.length ?? 0, href: '/listings', color: 'bg-violet-50 text-violet-700' },
    { label: 'Maintenance', value: maintenance.data?.items?.length ?? 0, href: '/maintenance', color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow">
        <p className="text-sm text-blue-100">Signed in as {user.role}</p>
        <h1 className="mt-1 text-2xl font-bold">Welcome, {user.firstName} 👋</h1>
        <p className="mt-1 text-sm text-blue-50">Here is a snapshot of your PropertySphere workspace.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${s.color}`}>{s.label}</div>
            <div className="mt-3 text-3xl font-bold text-gray-900">{s.value}</div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent listings</h2>
            <Link href="/listings" className="text-sm font-medium text-blue-700">View all</Link>
          </div>
          <div className="mt-3 space-y-2">
            {listings.data?.items?.slice(0, 5).map((l: any) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm">
                <span className="truncate text-gray-800">{l.title}</span>
                <span className="ml-3 shrink-0 font-semibold text-blue-700">₹{Number(l.price).toLocaleString('en-IN')}</span>
              </div>
            ))}
            {listings.data?.items?.length === 0 && <p className="text-sm text-gray-500">No listings yet.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Open maintenance</h2>
            <Link href="/maintenance" className="text-sm font-medium text-blue-700">Manage</Link>
          </div>
          <div className="mt-3 space-y-2">
            {maintenance.data?.items?.slice(0, 5).map((m: any) => (
              <div key={m.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm">
                <span className="truncate text-gray-800">{m.title}</span>
                <span className="ml-3 shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">{m.status}</span>
              </div>
            ))}
            {maintenance.data?.items?.length === 0 && <p className="text-sm text-gray-500">No maintenance requests.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
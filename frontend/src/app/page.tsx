import Link from 'next/link';

const features = [
  { title: 'Property Listings', desc: 'Search, filter and explore verified properties with live availability.', href: '/properties', icon: '🏠' },
  { title: 'Rental Lifecycle', desc: 'Inquiries, site visits, applications, leases and rent schedules in one flow.', href: '/listings', icon: '🔑' },
  { title: 'Facility Management', desc: 'Raise and track maintenance requests with priority and assignment.', href: '/maintenance', icon: '🛠️' },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <section className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 px-8 py-14 text-white shadow-xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-100">Real Estate & Rental Management</p>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">PropertySphere</h1>
        <p className="mt-4 max-w-2xl text-lg text-blue-50">
          A complete platform for owners, brokers, tenants and facility managers — from listing discovery to lease signing and maintenance.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/properties" className="rounded-lg bg-white px-5 py-3 font-semibold text-blue-700 shadow hover:bg-blue-50">
            Browse Properties
          </Link>
          <Link href="/listings" className="rounded-lg border border-white/40 bg-white/10 px-5 py-3 font-semibold text-white hover:bg-white/20">
            View Listings
          </Link>
          <Link href="/register" className="rounded-lg border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">
            Create Account
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-5 sm:grid-cols-3">
        {features.map((f) => (
          <Link key={f.title} href={f.href} className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="text-3xl">{f.icon}</div>
            <h2 className="mt-3 text-lg font-semibold text-gray-900 group-hover:text-blue-700">{f.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{f.desc}</p>
          </Link>
        ))}
      </section>

      <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Demo accounts</h2>
        <p className="mt-1 text-sm text-gray-600">Use any of these to explore the role-based portals.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Tenant', 'tenant@propertysphere.com'],
            ['Owner', 'owner@propertysphere.com'],
            ['Broker', 'broker@propertysphere.com'],
            ['Admin', 'admin@propertysphere.com'],
          ].map(([role, email]) => (
            <div key={role} className="rounded-lg bg-gray-50 p-3 text-sm">
              <div className="font-semibold text-gray-900">{role}</div>
              <div className="text-gray-600">{email}</div>
              <div className="text-gray-500">Password123!</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
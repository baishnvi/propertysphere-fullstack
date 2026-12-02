'use client';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-blue-700">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm text-white">PS</span>
          PropertySphere
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium text-gray-700">
          <Link href="/properties" className="hover:text-blue-700">Properties</Link>
          <Link href="/listings" className="hover:text-blue-700">Listings</Link>
          <Link href="/maintenance" className="hover:text-blue-700">Maintenance</Link>
          {!loading && user ? (
            <>
              <Link href="/dashboard" className="rounded-md bg-blue-50 px-3 py-1.5 text-blue-700 hover:bg-blue-100">Dashboard</Link>
              <span className="hidden text-gray-500 sm:inline">{user.firstName} · {user.role}</span>
              <button onClick={logout} className="rounded-md border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-50">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-blue-700">Login</Link>
              <Link href="/register" className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
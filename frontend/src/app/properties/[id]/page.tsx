'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';

export default function PropertyDetail() {
  const params = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['property', params.id],
    queryFn: async () => (await api.get(`/api/properties/${params.id}`)).data,
  });
  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!data) return <div className="p-8">Not found</div>;
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <p className="text-gray-600">{data.address}, {data.city}, {data.state}</p>
      <h2 className="text-lg font-semibold mt-6 mb-2">Units</h2>
      <div className="grid gap-3">
        {data.units?.map((u: any) => (
          <div key={u.id} className="bg-white p-3 rounded shadow">
            <div className="font-medium">{u.name}</div>
            <div className="text-sm text-gray-500">{u.bedrooms}BR/{u.bathrooms}BA • {u.areaSqft} sqft • ₹{u.rent}/mo • {u.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
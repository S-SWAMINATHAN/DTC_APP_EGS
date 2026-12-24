'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [selectedTenant, setSelectedTenant] = useState('11111111-1111-1111-1111-111111111111');
  const [rlsResult, setRlsResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('hms_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogout = () => {
    document.cookie = 'hms_token=; path=/; max-age=0';
    localStorage.removeItem('hms_user');
    router.push('/login');
  };

  const testTenantIsolation = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/users/rls-test', {
        headers: { 'x-hospital-id': selectedTenant },
      });
      const data = await res.json();
      setRlsResult(data);
    } catch (err) {
      setRlsResult({ error: 'Ensure NestJS backend is running on port 3000' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-950 text-white p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold">HMS Admin</h2>
          <p className="text-xs text-indigo-300 mt-1">Multi-Tenant Control</p>
          <nav className="mt-8 space-y-2 text-sm">
            <div className="bg-indigo-800 px-3 py-2 rounded-lg font-medium">RLS Test Console</div>
            <div className="px-3 py-2 text-indigo-300">Hospitals</div>
            <div className="px-3 py-2 text-indigo-300">Staff & RBAC</div>
          </nav>
        </div>
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded-lg"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Interactive Auth & RLS Test Console</h1>
            <p className="text-xs text-slate-500">Verify 100% PostgreSQL Row-Level Security Isolation</p>
          </div>
          {user && (
            <span className="text-xs bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full font-medium">
              {user.email} ({user.role})
            </span>
          )}
        </div>

        <div className="mt-6 bg-white p-6 rounded-xl shadow-sm max-w-2xl">
          <label className="block text-sm font-medium text-slate-700">
            Select Hospital Tenant (`SET app.current_hospital_id`)
          </label>
          <select
            value={selectedTenant}
            onChange={(e) => setSelectedTenant(e.target.value)}
            className="mt-2 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
          >
            <option value="11111111-1111-1111-1111-111111111111">
              Apollo Clinic (11111111-1111-1111-1111-111111111111)
            </option>
            <option value="22222222-2222-2222-2222-222222222222">
              Kauvery Hospital (22222222-2222-2222-2222-222222222222)
            </option>
          </select>

          <button
            onClick={testTenantIsolation}
            disabled={loading}
            className="mt-4 bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-medium px-5 py-2.5 rounded-lg"
          >
            {loading ? 'Querying PostgreSQL RLS...' : 'Run Tenant Isolation Query'}
          </button>

          {rlsResult && (
            <pre className="mt-4 bg-slate-900 text-green-400 p-4 rounded-lg text-xs overflow-auto">
              {JSON.stringify(rlsResult, null, 2)}
            </pre>
          )}
        </div>
      </main>
    </div>
  );
}

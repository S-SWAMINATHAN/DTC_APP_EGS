'use client';
import React, { useState } from 'react';

export default function AuthRlsTestConsole() {
  const [selectedUser, setSelectedUser] = useState('admin@dtc.com');
  const [targetTenant, setTargetTenant] = useState('hosp-1');
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState<string | null>(null);
  const [rlsResult, setRlsResult] = useState('');

  const loginAsTenant = async () => {
    const res = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: selectedUser, password: 'Password123!' }),
    });
    const data = await res.json();
    if (data.access_token) {
      setToken(data.access_token);
      const payload = JSON.parse(atob(data.access_token.split('.')[1]));
      setDecoded(JSON.stringify(payload, null, 2));
    }
  };

  const testRLSIsolation = async () => {
    const res = await fetch(`http://localhost:3000/auth/tenant-records?hospitalId=${targetTenant}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setRlsResult(`STATUS ${res.status}:\n${JSON.stringify(data, null, 2)}`);
  };

  return (
    <div style={ maxWidth: '800px', margin: '0 auto' }>
      <h3>Interactive Auth / RLS Test Console</h3>
      <div style={ display: 'flex', gap: '1rem', marginBottom: '1rem' }>
        <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
          <option value="admin@dtc.com">Hospital A Admin (hosp-1)</option>
          <option value="doctor@dtc.com">Hospital A Doctor (hosp-1)</option>
          <option value="admin@hosp2.com">Hospital B Admin (hosp-2)</option>
        </select>
        <button onClick={loginAsTenant}>1. Login & Inspect TOKEN</button>
      </div>
      {decoded && <pre style={ background: '#f1f5f9', padding: '1rem' }>{decoded}</pre>}
      <div style={ display: 'flex', gap: '1rem', marginTop: '1rem' }>
        <select value={targetTenant} onChange={(e) => setTargetTenant(e.target.value)}>
          <option value="hosp-1">Target Tenant: Hospital A (hosp-1)</option>
          <option value="hosp-2">Target Tenant: Hospital B (hosp-2)</option>
        </select>
        <button onClick={testRLSIsolation}>2. Test Cross-Tenant RLS Isolation</button>
      </div>
      {rlsResult && <pre style={ background: '#0f172a', color: '#38bdf8', padding: '1rem', marginTop: '1rem' }>{rlsResult}</pre>}
    </div>
  );
}

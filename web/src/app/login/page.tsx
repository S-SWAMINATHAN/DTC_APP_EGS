'use client';
import React, { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@dtc.com');
  const [password, setPassword] = useState('Password123!');
  const [status, setStatus] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      document.cookie = `auth_token=${data.access_token}; path=/`;
      setStatus('Login successful! Redirecting to /admin...');
      window.location.href = '/admin';
    } else {
      setStatus('Login failed: ' + (data.message || 'Unauthorized'));
    }
  };

  return (
    <form onSubmit={handleLogin} style={ maxWidth: '400px', margin: '2rem auto', display: 'flex', flexDirection: 'column', gap: '1rem' }>
      <h3>Admin Login</h3>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
      <button type="submit">Sign In</button>
      <p>{status}</p>
    </form>
  );
}

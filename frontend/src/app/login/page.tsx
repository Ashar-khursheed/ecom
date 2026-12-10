'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@sensz.store');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({ name, email, password });

      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/account');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-[#EAEAE6] px-6 py-16">
      <div className="w-full max-w-md border border-[#c8c8c8] bg-white p-8 shadow-xl">
        <p className="text-[10px] font-semibold tracking-[0.24em] text-[#66625c] uppercase">
          SenSz STUDIO ACCOUNT
        </p>
        <h1 className="mt-2 text-3xl font-normal tracking-[-0.02em] text-[#151413]">
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </h1>

        <div className="mt-6 grid grid-cols-2 border border-black/15">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`cursor-pointer py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase ${
              mode === 'login'
                ? 'bg-[#111111] text-white'
                : 'bg-transparent text-[#444340]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`cursor-pointer py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase ${
              mode === 'register'
                ? 'bg-[#111111] text-white'
                : 'bg-transparent text-[#444340]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mt-5 border border-[#C81D25]/30 bg-[#C81D25]/10 px-4 py-3 text-xs text-[#C81D25]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-[#444340] uppercase">
                Full Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-black/15 bg-white px-3.5 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-[#444340] uppercase">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-black/15 bg-white px-3.5 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-[#444340] uppercase">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-black/15 bg-white px-3.5 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full cursor-pointer bg-[#111111] py-3.5 text-[10px] font-semibold tracking-[0.24em] text-white uppercase transition-colors hover:bg-[#C81D25] disabled:opacity-50"
          >
            {loading
              ? 'Please Wait...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        {/* Quick Demo Credentials Box */}
        <div className="mt-6 border-t border-black/10 pt-5 text-[11px] text-[#444340]">
          <p className="text-[9px] font-semibold tracking-[0.2em] text-[#6B6A66] uppercase">
            Quick Demo Access
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setEmail('admin@sensz.store');
                setPassword('admin123');
              }}
              className="flex-1 cursor-pointer border border-[#c8c8c8] bg-white px-3 py-2 text-[10px] font-medium hover:border-[#151413]"
            >
              Admin Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setEmail('customer@sensz.store');
                setPassword('customer123');
              }}
              className="flex-1 cursor-pointer border border-black/15 bg-white px-3 py-2 text-[10px] font-medium hover:border-[#111111]"
            >
              Customer Demo
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

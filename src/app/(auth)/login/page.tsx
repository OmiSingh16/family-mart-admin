'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Lock, ArrowRight } from 'lucide-react';
import { login as saveSession } from '@/src/lib/auth';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        saveSession();
        toast.success('Welcome back!');
        router.push('/products');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Wrong password');
        setLoading(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{
        background:
          'linear-gradient(135deg, #faf7f0 0%, #fffef9 50%, #f5f0e6 100%)',
      }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div
            className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl text-4xl"
            style={{
              background:
                'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 6px rgba(0,0,0,0.15), inset 2px 2px 6px rgba(255,255,255,0.25)',
            }}
          >
            🛒
          </div>
          <h1
            className="font-display text-3xl font-black tracking-tight"
            style={{
              color: '#064e3b',
              textShadow:
                '2px 2px 0px rgba(255,255,255,0.8), 4px 4px 12px rgba(6,78,59,0.15)',
            }}
          >
            Family Mart
          </h1>
          <p className="mt-2 text-sm font-medium" style={{ color: '#78716c' }}>
            Admin Panel
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl p-8"
          style={{
            background:
              'linear-gradient(135deg, #ffffff 0%, #fffef9 100%)',
            boxShadow:
              '12px 12px 32px rgba(22,163,74,0.1), -8px -8px 24px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(22,163,74,0.03), inset 2px 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <div>
            <label
              htmlFor="password"
              className="mb-2 flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: '#374151' }}
            >
              <Lock className="h-4 w-4" style={{ color: '#16a34a' }} />
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="clay-input"
              autoFocus
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-bold text-white transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              background:
                'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
              boxShadow:
                '8px 8px 20px rgba(22,163,74,0.35), -4px -4px 16px rgba(255,255,255,0.4), inset -2px -2px 5px rgba(0,0,0,0.15), inset 2px 2px 5px rgba(255,255,255,0.25)',
            }}
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p
            className="text-center text-xs font-medium"
            style={{ color: '#a8a29e' }}
          >
            🔒 Only authorized access
          </p>
        </form>

        <p
          className="mt-6 text-center text-xs font-medium"
          style={{ color: '#a8a29e' }}
        >
          Family Mart Admin v1.0
        </p>
      </div>
    </div>
  );
}
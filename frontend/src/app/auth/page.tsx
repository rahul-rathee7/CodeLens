'use client';

import { useState, useEffect, FormEvent, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

function AuthForm() {
  const searchParams = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login, user } = useAuth();
  const router = useRouter();

  useEffect(() => { if (user) router.push('/dashboard'); }, [user, router]);

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      login(data.token, data.user);
      toast.success(isRegister ? `Welcome, ${data.user?.name || 'User'}!` : 'Welcome back!');
      router.push('/dashboard');
    } catch (err: unknown) {
      console.log('Login/Signup error:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Something went wrong'
        : 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '24px',
      background: 'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(167,139,250,0.06) 0%, transparent 70%)',
    }}>
      <Link href="/" style={{
        fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '22px',
        letterSpacing: '-0.5px', marginBottom: '40px',
      }}>
        Code<span style={{ color: 'var(--accent)' }}>Lens</span>
      </Link>

      <div style={{
        width: '100%', maxWidth: '420px',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '36px',
        animation: 'fadeIn 0.3s ease',
      }}>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '24px',
          letterSpacing: '-0.5px', marginBottom: '8px',
        }}>
          {isRegister ? 'Create account' : 'Sign in'}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '28px' }}>
          {isRegister ? 'Start reviewing code with AI' : 'Welcome back to CodeLens'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isRegister && (
            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
                Name
              </label>
              <input
                type="text"
                required
                placeholder="Your name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
              Email
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>

          <button type="submit" disabled={loading} style={{
            marginTop: '8px', padding: '12px', borderRadius: 'var(--radius)',
            background: loading ? 'var(--accent-dim)' : 'var(--accent)',
            color: '#fff', fontWeight: 600, fontSize: '15px',
            border: 'none', transition: 'all 0.15s',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}>
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsRegister(r => !r)}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 500, cursor: 'pointer', fontSize: '14px' }}
          >
            {isRegister ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}

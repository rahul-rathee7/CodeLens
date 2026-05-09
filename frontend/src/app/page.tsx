'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.push('/dashboard');
  }, [user, loading, router]);

  if (loading) return null;

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 40px', borderBottom: '1px solid var(--border)',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '20px', letterSpacing: '-0.5px' }}>
          Code<span style={{ color: 'var(--accent)' }}>Lens</span>
        </span>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link href="/auth" style={{
            padding: '8px 20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
            fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)',
            transition: 'all 0.15s',
          }}>
            Sign in
          </Link>
          <Link href="/auth?mode=register" style={{
            padding: '8px 20px', borderRadius: 'var(--radius)',
            background: 'var(--accent)', color: '#fff',
            fontSize: '14px', fontWeight: 600, transition: 'opacity 0.15s',
          }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', textAlign: 'center', padding: '80px 24px',
        background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(167,139,250,0.08) 0%, transparent 70%)',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'var(--accent-glow)', border: '1px solid rgba(167,139,250,0.3)',
          borderRadius: '99px', padding: '6px 16px', marginBottom: '32px',
          fontSize: '13px', color: 'var(--accent)', fontWeight: 500,
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }}/>
          Powered by Gemini AI
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 'clamp(40px, 7vw, 80px)', lineHeight: 1.05,
          letterSpacing: '-2px', marginBottom: '24px', maxWidth: '800px',
        }}>
          Code reviews that{' '}
          <span style={{
            color: 'var(--accent)',
            textShadow: '0 0 60px rgba(167,139,250,0.4)',
          }}>
            actually help
          </span>
        </h1>

        <p style={{
          color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '540px',
          lineHeight: 1.7, marginBottom: '48px', fontWeight: 300,
        }}>
          Paste your code, get instant AI feedback on bugs, security vulnerabilities,
          performance issues, and best practices — in seconds.
        </p>

        <Link href="/auth?mode=register" style={{
          padding: '14px 36px', borderRadius: 'var(--radius)', background: 'var(--accent)',
          color: '#fff', fontSize: '16px', fontWeight: 600, letterSpacing: '-0.2px',
          transition: 'all 0.2s', boxShadow: '0 8px 32px rgba(167,139,250,0.3)',
          display: 'inline-block',
        }}>
          Start reviewing for free
        </Link>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '64px', justifyContent: 'center' }}>
          {[
            { icon: '🐛', label: 'Bug detection' },
            { icon: '🔐', label: 'Security analysis' },
            { icon: '⚡', label: 'Performance tips' },
            { icon: '📐', label: 'Best practices' },
            { icon: '📊', label: 'Quality score' },
            { icon: '📜', label: 'Review history' },
          ].map(({ icon, label }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 16px',
              fontSize: '14px', color: 'var(--text-secondary)',
            }}>
              <span style={{ fontSize: '15px' }}>{icon}</span> {label}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

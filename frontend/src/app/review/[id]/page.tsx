'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { Review, LANGUAGE_LABELS, Language } from '@/types';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import dynamic from 'next/dynamic';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface FeedbackSection {
  key: keyof Review['feedback'];
  label: string;
  icon: string;
  color: string;
  bg: string;
}

const SECTIONS: FeedbackSection[] = [
  { key: 'bugs', label: 'Bugs', icon: '🐛', color: 'var(--red)', bg: 'var(--red-dim)' },
  { key: 'security', label: 'Security', icon: '🔐', color: 'var(--amber)', bg: 'var(--amber-dim)' },
  { key: 'performance', label: 'Performance', icon: '⚡', color: 'var(--blue)', bg: 'var(--blue-dim)' },
  { key: 'bestPractices', label: 'Best practices', icon: '📐', color: 'var(--green)', bg: 'var(--green-dim)' },
];

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)';
  const r = 36;
  const circ = 2 * Math.PI * r;
  const progress = ((100 - score) / 100) * circ;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="var(--border)" strokeWidth="6"/>
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={progress}
          strokeLinecap="round"
          transform="rotate(-90 48 48)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="48" y="48" textAnchor="middle" dominantBaseline="central"
          fill={color} fontSize="20" fontWeight="700" fontFamily="DM Mono, monospace">
          {score}
        </text>
      </svg>
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '22px', color }}>
          {score >= 80 ? 'Great code' : score >= 60 ? 'Needs work' : 'Critical issues'}
        </div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '2px' }}>
          Quality score out of 100
        </div>
      </div>
    </div>
  );
}

export default function ReviewDetailPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'feedback' | 'code'>('feedback');

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || !id) return;
    api.get(`/api/reviews/${id}`).then(({ data }) => {
      setReview(data.review);
    }).catch(() => {
      router.push('/dashboard');
    }).finally(() => setLoading(false));
  }, [user, id, router]);

  if (authLoading || loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading review…</div>
      </div>
    );
  }

  if (!review) return null;

  const totalIssues = review.feedback.bugs.length + review.feedback.security.length +
    review.feedback.performance.length + review.feedback.bestPractices.length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 32px', borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '20px', lineHeight: 1 }}>←</Link>
          <Link href="/" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '20px', letterSpacing: '-0.5px' }}>
            Code<span style={{ color: 'var(--accent)' }}>Lens</span>
          </Link>
        </div>
        <Link href="/review" style={{
          padding: '8px 18px', borderRadius: 'var(--radius)',
          background: 'var(--accent)', color: '#fff', fontSize: '14px', fontWeight: 600,
        }}>
          + New review
        </Link>
      </header>

      <main style={{ flex: 1, maxWidth: '960px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
        {/* Meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <div style={{
            background: 'var(--accent-glow)', color: 'var(--accent)',
            border: '1px solid rgba(167,139,250,0.2)',
            borderRadius: 'var(--radius-sm)', padding: '4px 12px',
            fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-mono)',
          }}>
            {LANGUAGE_LABELS[review.language as Language]}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            · {totalIssues} issue{totalIssues !== 1 ? 's' : ''} found
          </span>
        </div>

        {/* Score + Summary */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '28px 32px', marginBottom: '24px',
        }}>
          <ScoreRing score={review.feedback.score} />
          <p style={{
            marginTop: '20px', padding: '16px', borderRadius: 'var(--radius)',
            background: 'var(--bg-hover)', color: 'var(--text-secondary)',
            fontSize: '14px', lineHeight: 1.7, borderLeft: '3px solid var(--accent)',
          }}>
            {review.feedback.summary}
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '4px', width: 'fit-content' }}>
          {(['feedback', 'code'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '8px 20px', borderRadius: 'calc(var(--radius) - 2px)',
              background: activeTab === tab ? 'var(--bg-hover)' : 'transparent',
              border: `1px solid ${activeTab === tab ? 'var(--border-accent)' : 'transparent'}`,
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: '14px', fontWeight: activeTab === tab ? 500 : 400,
              cursor: 'pointer', transition: 'all 0.15s', textTransform: 'capitalize',
            }}>
              {tab === 'feedback' ? '📋 Feedback' : '💻 Code'}
            </button>
          ))}
        </div>

        {activeTab === 'feedback' ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            {SECTIONS.map(({ key, label, icon, color, bg }) => {
              const items = review.feedback[key] as string[];
              if (items.length === 0) return (
                <div key={key} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '18px 20px',
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <span>{icon}</span>
                  <span style={{ fontWeight: 500, fontSize: '14px' }}>{label}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--green)', background: 'var(--green-dim)', padding: '3px 10px', borderRadius: '99px' }}>
                    ✓ No issues
                  </span>
                </div>
              );
              return (
                <div key={key} style={{
                  background: 'var(--bg-card)', border: `1px solid ${color}33`,
                  borderRadius: 'var(--radius-lg)', overflow: 'hidden',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '14px 20px', background: bg,
                    borderBottom: `1px solid ${color}22`,
                  }}>
                    <span>{icon}</span>
                    <span style={{ fontWeight: 600, fontSize: '14px', color }}>{label}</span>
                    <span style={{
                      marginLeft: 'auto', background: `${color}22`, color,
                      border: `1px solid ${color}44`, borderRadius: '99px',
                      padding: '2px 10px', fontSize: '12px', fontWeight: 600,
                    }}>
                      {items.length}
                    </span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: '4px 0' }}>
                    {items.map((item, i) => (
                      <li key={i} style={{
                        padding: '12px 20px',
                        borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none',
                        fontSize: '14px', lineHeight: 1.6, color: 'var(--text-secondary)',
                        display: 'flex', gap: '12px', alignItems: 'flex-start',
                      }}>
                        <span style={{ color, marginTop: '1px', flexShrink: 0 }}>›</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            height: '500px', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)', overflow: 'hidden',
          }}>
            <MonacoEditor
              height="100%"
              language={review.language === 'cpp' ? 'cpp' : review.language}
              value={review.code || '// Code not available'}
              theme="vs-dark"
              options={{
                readOnly: true, fontSize: 14,
                fontFamily: 'DM Mono, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                padding: { top: 20 },
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}

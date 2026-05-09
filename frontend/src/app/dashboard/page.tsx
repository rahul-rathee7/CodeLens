'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { Review, LANGUAGE_LABELS, Language } from '@/types';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)';
  const bg = score >= 80 ? 'var(--green-dim)' : score >= 60 ? 'var(--amber-dim)' : 'var(--red-dim)';
  return (
    <div style={{
      background: bg, color, border: `1px solid ${color}33`,
      borderRadius: 'var(--radius-sm)', padding: '3px 10px',
      fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-mono)',
      flexShrink: 0,
    }}>
      {score}/100
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user?.id || hasFetched.current) return;

    hasFetched.current = true;

    api.get('/api/reviews').then(({ data }) => {
      setReviews(data.reviews);
    }).catch(() => {
      toast.error('Failed to load reviews');
    }).finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await api.delete(`/api/reviews/${id}`);
      setReviews(r => r.filter(rev => rev._id !== id));
      toast.success('Review deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  if (authLoading) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 32px', borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 10,
      }}>
        <Link href="/" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '20px', letterSpacing: '-0.5px' }}>
          Code<span style={{ color: 'var(--accent)' }}>Lens</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            {user?.name}
          </span>
          <Link href="/review" style={{
            padding: '8px 18px', borderRadius: 'var(--radius)',
            background: 'var(--accent)', color: '#fff', fontSize: '14px', fontWeight: 600,
          }}>
            + New review
          </Link>
          <button onClick={() => { logout(); router.push('/'); }} style={{
            padding: '8px 14px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'transparent',
            color: 'var(--text-secondary)', fontSize: '14px',
          }}>
            Sign out
          </button>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: '900px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '28px', letterSpacing: '-0.5px' }}>
              Your reviews
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '14px' }}>
              {reviews.length} review{reviews.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton" style={{ height: '88px' }} />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '80px 24px',
            border: '1px dashed var(--border)', borderRadius: 'var(--radius-lg)',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔍</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '20px', marginBottom: '8px' }}>
              No reviews yet
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Paste your first code snippet to get started
            </p>
            <Link href="/review" style={{
              padding: '10px 24px', borderRadius: 'var(--radius)',
              background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: '14px',
            }}>
              Review code now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {reviews.map((review, i) => (
              <div key={review._id} className="animate-in" style={{
                animationDelay: `${i * 40}ms`,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '18px 20px',
                display: 'flex', alignItems: 'center', gap: '16px',
                transition: 'border-color 0.15s',
              }}>
                {/* Language badge */}
                <div style={{
                  background: 'var(--accent-glow)', color: 'var(--accent)',
                  border: '1px solid rgba(167,139,250,0.2)',
                  borderRadius: 'var(--radius-sm)', padding: '4px 10px',
                  fontSize: '12px', fontWeight: 600, fontFamily: 'var(--font-mono)',
                  flexShrink: 0, minWidth: '80px', textAlign: 'center',
                }}>
                  {LANGUAGE_LABELS[review.language as Language]}
                </div>

                {/* Summary */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '14px', color: 'var(--text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {review.feedback.summary}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                    {' · '}
                    {review.feedback.bugs.length} bug{review.feedback.bugs.length !== 1 ? 's' : ''}
                    {' · '}
                    {review.feedback.security.length} security issue{review.feedback.security.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <ScoreBadge score={review.feedback.score} />

                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link href={`/review/${review._id}`} style={{
                    padding: '7px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)', fontSize: '13px',
                    color: 'var(--text-secondary)', fontWeight: 500,
                    transition: 'all 0.15s', background: 'transparent',
                  }}>
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(review._id)}
                    disabled={deleting === review._id}
                    style={{
                      padding: '7px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid transparent', background: 'transparent',
                      color: 'var(--text-muted)', fontSize: '13px',
                      transition: 'all 0.15s', cursor: 'pointer',
                    }}
                  >
                    {deleting === review._id ? '…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

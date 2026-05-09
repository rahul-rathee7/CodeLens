'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { Language, LANGUAGE_LABELS } from '@/types';
import toast from 'react-hot-toast';
import Link from 'next/link';

// Monaco needs to be loaded client-side only
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

const LANGUAGES: Language[] = ['javascript', 'typescript', 'python', 'java', 'go', 'rust', 'cpp', 'csharp', 'php', 'ruby'];

const MONACO_LANG: Record<Language, string> = {
  javascript: 'javascript', typescript: 'typescript', python: 'python',
  java: 'java', go: 'go', rust: 'rust', cpp: 'cpp',
  csharp: 'csharp', php: 'php', ruby: 'ruby',
};

const SAMPLE_CODE: Partial<Record<Language, string>> = {
  javascript: `function fetchUserData(userId) {
  const user = db.query("SELECT * FROM users WHERE id = " + userId);
  
  var password = user.password;
  console.log("User password: " + password);
  
  for (var i = 0; i <= user.orders.length; i++) {
    processOrder(user.orders[i]);
  }
  
  return user;
}`,
  python: `import pickle
import os

def load_user_config(filename):
    f = open(filename)
    config = pickle.loads(f.read())
    
    password = config['password']
    print(f"Password: {password}")
    
    return config

def process_items(items):
    result = []
    for i in range(0, len(items)):
        result = result + [items[i] * 2]
    return result`,
};

export default function NewReviewPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState(SAMPLE_CODE['javascript'] || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth');
  }, [user, authLoading, router]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    if (SAMPLE_CODE[lang]) setCode(SAMPLE_CODE[lang]!);
    else setCode('// Paste your code here\n');
  };

  const handleSubmit = async () => {
    if (!code.trim()) { toast.error('Please enter some code'); return; }
    if (code.length > 10000) { toast.error('Code too long (max 10,000 chars)'); return; }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/reviews', { code, language });
      toast.success('Review complete!');
      router.push(`/review/${data.review._id}`);
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Review failed'
        : 'Review failed';
      toast.error(msg);
    } finally {
      setSubmitting(false);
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '20px', lineHeight: 1 }}>←</Link>
          <Link href="/" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '20px', letterSpacing: '-0.5px' }}>
            Code<span style={{ color: 'var(--accent)' }}>Lens</span>
          </Link>
          <span style={{ color: 'var(--border)', fontSize: '18px' }}>/</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>New review</span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            padding: '10px 24px', borderRadius: 'var(--radius)',
            background: submitting ? 'var(--accent-dim)' : 'var(--accent)',
            color: '#fff', fontWeight: 600, fontSize: '14px', border: 'none',
            cursor: submitting ? 'not-allowed' : 'pointer', transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}
        >
          {submitting ? (
            <>
              <span style={{
                width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: '#fff', borderRadius: '50%',
                display: 'inline-block', animation: 'spin 0.8s linear infinite',
              }} />
              Analyzing…
            </>
          ) : '⚡ Review code'}
        </button>
      </header>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Language selector */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '12px 24px', borderBottom: '1px solid var(--border)',
          background: 'var(--bg-surface)', overflowX: 'auto',
        }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', flexShrink: 0, marginRight: '4px' }}>Language:</span>
          {LANGUAGES.map(lang => (
            <button
              key={lang}
              onClick={() => handleLanguageChange(lang)}
              style={{
                padding: '5px 14px', borderRadius: 'var(--radius-sm)',
                border: `1px solid ${language === lang ? 'var(--accent)' : 'var(--border)'}`,
                background: language === lang ? 'var(--accent-glow)' : 'transparent',
                color: language === lang ? 'var(--accent)' : 'var(--text-secondary)',
                fontSize: '13px', fontWeight: language === lang ? 600 : 400,
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>

        {/* Editor */}
        {/* 1. Yeh container flex-grow karega aur bachi hui space occupy karega */}
<div style={{ 
  flex: 1, 
  width: '100%', 
  position: 'relative', // Critical: Monaco ispe depend karega
  minHeight: '400px',   // Taaki ek minimum size maintain rahe
  border: '1px solid var(--border)',
}}>
  {/* 2. Absolute wrapper jo parent ki puri height/width lega */}
  <div style={{ 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0 
  }}>
    <MonacoEditor
      height="100%"
      width="100%"
      language={MONACO_LANG[language]}
      value={code}
      onChange={val => setCode(val || '')}
      theme="vs-dark"
      options={{
        automaticLayout: true, // Sabse important line
        fontSize: 14,
        fontFamily: 'DM Mono, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        lineNumbers: 'on',
        padding: { top: 20, bottom: 20 },
        wordWrap: 'on', // Agar text screen se bahar ja raha hai
        wrappingIndent: 'indent',
      }}
    />
  </div>
</div>

        {/* Footer bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 24px', borderTop: '1px solid var(--border)',
          background: 'var(--bg-surface)', fontSize: '12px', color: 'var(--text-muted)',
        }}>
          <span>{code.length.toLocaleString()} / 10,000 characters</span>
          <span>The sample code contains intentional issues — try reviewing it!</span>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

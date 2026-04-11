import { useState, useEffect } from 'react';
import Head from 'next/head';
import { connectDB } from '../lib/db';
import TrackLink from '../models/TrackLink';

function getIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

// ─── Server-side: load link data & record click ───────────────────────────────
export async function getServerSideProps(context) {
  const { linkId } = context.params;

  try {
    await connectDB();
    const link = await TrackLink.findOne({ linkId });
    if (!link) return { notFound: true };

    // Record click (IP-day deduplicated — safe to call on every page render)
    const ip = getIp(context.req);
    await link.recordClick(ip);

    return {
      props: {
        linkId:      link.linkId,
        productName: link.productName,
        productDesc: link.productDesc || '',
        // Don't expose productUrl — only returned after clicking Buy
      },
    };
  } catch (err) {
    console.error('[tracker] getServerSideProps:', err.message);
    return { notFound: true };
  }
}

// ─── Landing Page Component ───────────────────────────────────────────────────
export default function LandingPage({ linkId, productName, productDesc }) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleBuy = async () => {
    if (status === 'loading') return;
    setStatus('loading');

    try {
      const res = await fetch('/api/convert', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ linkId }),
      });
      const data = await res.json();

      if (!data.redirectUrl) throw new Error('Could not resolve product link');
      setStatus('done');
      window.location.href = data.redirectUrl;
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  return (
    <>
      <Head>
        <title>{productName} — Exclusive Offer</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #111 60%, #0a0a0a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '24px',
          padding: '48px 40px',
          maxWidth: '480px',
          width: '100%',
          boxShadow: '0 0 80px rgba(208,225,122,0.06), 0 40px 80px rgba(0,0,0,0.6)',
          backdropFilter: 'blur(20px)',
          position: 'relative',
          overflow: 'hidden',
        }}>

          {/* Background glow */}
          <div style={{
            position: 'absolute',
            top: '-60px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(208,225,122,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(208,225,122,0.1)',
            border: '1px solid rgba(208,225,122,0.2)',
            borderRadius: '100px',
            padding: '5px 14px',
            marginBottom: '28px',
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d0e17a', display: 'inline-block', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#d0e17a', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Exclusive Offer
            </span>
          </div>

          {/* Product name */}
          <h1 style={{
            color: '#ffffff',
            fontSize: 'clamp(28px, 5vw, 40px)',
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: '16px',
            letterSpacing: '-0.02em',
          }}>
            {productName}
          </h1>

          {/* Description */}
          {productDesc && (
            <p style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: '15px',
              lineHeight: 1.7,
              marginBottom: '36px',
            }}>
              {productDesc}
            </p>
          )}

          {/* Divider */}
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '36px' }} />

          {/* Social proof row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '28px',
          }}>
            {/* Avatar stack */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {['#a78bfa', '#60a5fa', '#f472b6', '#34d399'].map((color, i) => (
                <div key={i} style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: color,
                  border: '2px solid #0a0a0a',
                  marginLeft: i === 0 ? '0' : '-8px',
                }} />
              ))}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: 0 }}>
              <span style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>2,000+ people</span> already grabbed this deal
            </p>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleBuy}
            disabled={status === 'loading' || status === 'done'}
            style={{
              width: '100%',
              padding: '18px 24px',
              background: status === 'done' ? '#4ade80' : '#d0e17a',
              color: '#080808',
              border: 'none',
              borderRadius: '14px',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              cursor: status === 'loading' || status === 'done' ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 0 30px rgba(208,225,122,0.3)',
              opacity: status === 'loading' ? 0.75 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
            onMouseEnter={e => { if (status === 'idle') e.currentTarget.style.transform = 'scale(1.02)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
          >
            {status === 'loading' && (
              <svg width="18" height="18" viewBox="0 0 24 24" style={{ animation: 'spin 1s linear infinite' }}>
                <circle cx="12" cy="12" r="10" fill="none" stroke="#080808" strokeWidth="3" strokeDasharray="60" strokeDashoffset="45" />
              </svg>
            )}
            {status === 'done' ? '✓ Redirecting...' : status === 'loading' ? 'Opening...' : '→ Get This Deal'}
          </button>

          {/* Error */}
          {status === 'error' && (
            <p style={{ color: '#f87171', fontSize: '13px', textAlign: 'center', marginTop: '12px' }}>
              {errorMsg}
            </p>
          )}

          {/* Disclaimer */}
          <p style={{
            color: 'rgba(255,255,255,0.2)',
            fontSize: '11px',
            textAlign: 'center',
            marginTop: '24px',
            lineHeight: 1.5,
          }}>
            You will be redirected to the seller's official page. No personal data is collected beyond click analytics.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}

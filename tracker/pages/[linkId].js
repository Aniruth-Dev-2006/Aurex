import { connectDB } from '../lib/db';
import TrackLink from '../models/TrackLink';
import { useState } from 'react';

// ── Server-side: fetch product info + record click ────────────────────────────
export async function getServerSideProps(context) {
  const { linkId } = context.params;

  const ip =
    context.req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    context.req.socket?.remoteAddress ||
    'unknown';

  try {
    await connectDB();
    const link = await TrackLink.findOne({ linkId });
    if (!link) return { notFound: true };

    await link.recordClick(ip);

    return {
      props: {
        linkId:      link.linkId,
        productName: link.productName,
        productDesc: link.productDesc || '',
        productUrl:  link.productUrl,
        error:       null,
      },
    };
  } catch (err) {
    console.error('[tracker/[linkId]] DB error:', err.message);
    return {
      props: {
        linkId,
        productName: '',
        productDesc: '',
        productUrl:  '',
        error: 'Could not load this link right now. Please try again in a moment.',
      },
    };
  }
}

// ── Page Component ─────────────────────────────────────────────────────────────
export default function TrackerPage({ linkId, productName, productDesc, productUrl, error }) {
  const [loading, setLoading] = useState(false);
  const [converted, setConverted] = useState(false);

  // ── Shared page shell styles ────────────────────────────────────────────────
  const shell = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    background: 'linear-gradient(135deg, #0a0a0a 0%, #111111 100%)',
    fontFamily: "'Inter', system-ui, sans-serif",
  };

  // ── Error state ─────────────────────────────────────────────────────────────
  if (error) {
    return (
      <main style={shell}>
        <div style={{
          width: '100%', maxWidth: 420,
          background: 'rgba(255,80,80,0.06)',
          border: '1px solid rgba(255,80,80,0.2)',
          borderRadius: 20, padding: '36px 32px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Something went wrong</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, lineHeight: 1.6 }}>{error}</p>
          <button onClick={() => window.location.reload()} style={{
            marginTop: 24, padding: '10px 24px',
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 10, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  const handleBuy = async () => {
    setLoading(true);
    try {
      await fetch('/api/convert', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ linkId }),
      });
    } catch (_) { /* silently continue */ }
    setConverted(true);
    // Small delay so user sees the confirmation flash, then redirect
    setTimeout(() => { window.location.href = productUrl; }, 600);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { min-height: 100vh; background: #080808; font-family: 'Inter', system-ui, sans-serif; }
      `}</style>

      <main style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #111111 100%)',
      }}>

        {/* Aurex brand mark */}
        <div style={{ marginBottom: '48px', textAlign: 'center' }}>
          <p style={{ fontSize: '11px', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase' }}>
            Powered by Aurex
          </p>
        </div>

        {/* Product card */}
        <div style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '40px 36px',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        }}>
          {/* Pill badge */}
          <div style={{
            display: 'inline-block',
            background: 'rgba(208,225,122,0.12)',
            border: '1px solid rgba(208,225,122,0.25)',
            borderRadius: '100px',
            padding: '4px 12px',
            marginBottom: '24px',
          }}>
            <span style={{ color: '#d0e17a', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Featured Product
            </span>
          </div>

          {/* Product name */}
          <h1 style={{
            color: '#ffffff',
            fontSize: '26px',
            fontWeight: 700,
            lineHeight: 1.25,
            marginBottom: '12px',
            letterSpacing: '-0.02em',
          }}>
            {productName}
          </h1>

          {/* Product description */}
          {productDesc && (
            <p style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: '14px',
              lineHeight: 1.65,
              marginBottom: '32px',
            }}>
              {productDesc}
            </p>
          )}

          {/* Divider */}
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '32px' }} />

          {/* CTA Button */}
          <button
            onClick={handleBuy}
            disabled={loading || converted}
            style={{
              width: '100%',
              padding: '16px',
              background: converted
                ? 'rgba(208,225,122,0.2)'
                : loading
                  ? 'rgba(208,225,122,0.4)'
                  : '#d0e17a',
              color: converted || loading ? '#d0e17a' : '#0a0a0a',
              border: converted || loading ? '1px solid rgba(208,225,122,0.3)' : 'none',
              borderRadius: '14px',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              cursor: loading || converted ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
          >
            {converted ? '✓ Redirecting you now...' : loading ? 'Just a moment...' : '→ Get This Deal'}
          </button>

          <p style={{
            textAlign: 'center',
            color: 'rgba(255,255,255,0.2)',
            fontSize: '11px',
            marginTop: '16px',
            lineHeight: 1.5,
          }}>
            You'll be taken to the seller's site to complete your purchase.
          </p>
        </div>

        {/* Bottom subtle note */}
        <p style={{ marginTop: '32px', color: 'rgba(255,255,255,0.1)', fontSize: '11px' }}>
          This is an affiliate link — clicking tracks engagement anonymously.
        </p>
      </main>
    </>
  );
}

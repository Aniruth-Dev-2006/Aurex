export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'linear-gradient(160deg, #0d0d0d 0%, #111111 100%)',
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      {/* Logo mark */}
      <div style={{
        width: 52,
        height: 52,
        borderRadius: 16,
        background: 'rgba(208,225,122,0.1)',
        border: '1px solid rgba(208,225,122,0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d0e17a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </div>

      <h1 style={{
        fontSize: 28,
        fontWeight: 800,
        color: '#ffffff',
        letterSpacing: '-0.03em',
        marginBottom: 10,
        textAlign: 'center',
      }}>
        Aurex Affiliate Tracker
      </h1>

      <p style={{
        fontSize: 15,
        color: 'rgba(255,255,255,0.4)',
        textAlign: 'center',
        maxWidth: 340,
        lineHeight: 1.6,
        marginBottom: 36,
      }}>
        Smart click &amp; conversion tracking for Instagram campaigns. Generate tracking links from your Aurex dashboard.
      </p>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        width: '100%',
        maxWidth: 320,
      }}>
        {[{
          icon: '📊',
          title: 'Click Tracking',
          desc: 'Unique clicks counted per device per day',
        }, {
          icon: '🛒',
          title: 'Conversion Tracking',
          desc: 'Button taps to your product page',
        }, {
          icon: '🔗',
          title: 'Affiliate Links',
          desc: 'Short links ready to paste in Instagram captions',
        }].map(f => (
          <div key={f.title} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '14px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 12,
          }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>{f.icon}</span>
            <div>
              <p style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{f.title}</p>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <p style={{
        marginTop: 40,
        fontSize: 11,
        color: 'rgba(255,255,255,0.15)',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
      }}>
        Powered by Aurex
      </p>
    </main>
  );
}

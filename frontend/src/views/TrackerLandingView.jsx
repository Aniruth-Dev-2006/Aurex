import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { API_URL } from '../lib/constants';

export const TrackerLandingView = () => {
  const { linkId } = useParams();
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/tracker/public/${linkId}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Unable to load this tracking link.');
        }
        if (isMounted) setLink(data.link);
      } catch (err) {
        if (isMounted) setError(err.message || 'Unable to load this tracking link.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (linkId) load();
    else {
      setLoading(false);
      setError('Invalid tracking link.');
    }

    return () => {
      isMounted = false;
    };
  }, [linkId]);

  const handleGo = () => {
    if (!linkId || redirecting) return;
    setRedirecting(true);
    window.location.href = `${API_URL}/api/tracker/redirect/${linkId}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d0f0f] via-[#121414] to-[#0a0b0b] text-white flex items-center justify-center px-5">
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl shadow-[0_40px_100px_rgba(0,0,0,0.6)] p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500 mb-6">Powered by Aurex</p>

        {loading ? (
          <div className="h-[220px] flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#d0e17a]" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
            <h2 className="text-red-300 font-semibold mb-2">Unable to open offer</h2>
            <p className="text-red-200/80 text-sm">{error}</p>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center rounded-full border border-[#d0e17a]/35 bg-[#d0e17a]/12 px-3 py-1 text-[11px] tracking-[0.08em] uppercase text-[#d0e17a] font-semibold mb-5">
              Exclusive Offer
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-3">
              {link?.productName || 'Featured Product'}
            </h1>

            {link?.productDesc ? (
              <p className="text-zinc-400 text-sm sm:text-[15px] leading-relaxed mb-8">{link.productDesc}</p>
            ) : (
              <p className="text-zinc-500 text-sm mb-8">Limited-time link shared via Aurex campaign tracking.</p>
            )}

            <button
              onClick={handleGo}
              disabled={redirecting}
              className="w-full rounded-xl py-4 font-semibold text-[15px] tracking-wide transition-all bg-[#d0e17a] text-[#0d0f0f] hover:bg-[#c3d763] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {redirecting ? 'Redirecting...' : 'Get This Deal'}
            </button>

            <p className="text-[11px] text-zinc-600 mt-4 text-center">
              Click and conversion are tracked anonymously for campaign analytics.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

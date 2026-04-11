import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/ui/Card';
import { toast } from '../components/ui/Toast';
import { Loader2, Heart, MessageCircle, Eye, Users, TrendingUp, LayoutGrid, RefreshCw } from 'lucide-react';

const rawApi = (import.meta.env.VITE_API_URL || '').trim();
const inBrowser = typeof window !== 'undefined';
const isLocalhost = inBrowser && ['localhost', '127.0.0.1'].includes(window.location.hostname);
const API = isLocalhost
  ? (rawApi ? (/^https?:\/\//i.test(rawApi) ? rawApi : `https://${rawApi}`) : 'http://localhost:3000').replace(/\/$/, '')
  : '';

const TIMEFRAMES = [
  { label: 'Last 7 Days',  days: 7   },
  { label: 'Last 30 Days', days: 30  },
  { label: 'This Year',    days: 365 },
];

function fmt(n) {
  if (n == null) return '—';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function SkeletonCard() {
  return (
    <Card className="!p-5 animate-pulse">
      <div className="h-3 bg-zinc-700 rounded mb-3 w-2/3" />
      <div className="h-6 bg-zinc-700 rounded w-1/2" />
    </Card>
  );
}

export const AnalyticsView = () => {
  const [timeframe, setTimeframe] = useState(TIMEFRAMES[1]);
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  const fetchAnalytics = useCallback(async (days) => {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch(`${API}/api/instagram/analytics?days=${days}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch analytics');
      setData(json);
    } catch (err) {
      setError(err.message);
      toast.error('Analytics Error', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAnalytics(timeframe.days); }, [timeframe, fetchAnalytics]);

  const handleTimeframeChange = (e) => {
    const selected = TIMEFRAMES.find(t => t.label === e.target.value);
    if (selected) {
      setTimeframe(selected);
      toast.info('Updating Data', `Fetching stats for ${selected.label}…`);
    }
  };

  // ── Metric cards ────────────────────────────────────────────────────────────
  const metrics = data
    ? [
        { label: 'Followers',     value: fmt(data.account.followers),       Icon: Users,       color: 'text-blue-400'    },
        { label: 'Impressions',   value: fmt(data.summary.impressions),     Icon: Eye,         color: 'text-[#d0e17a]'   },
        { label: 'Reach',         value: fmt(data.summary.reach),           Icon: TrendingUp,  color: 'text-purple-400'  },
        { label: 'Profile Views', value: fmt(data.summary.profileViews),    Icon: LayoutGrid,  color: 'text-orange-400'  },
        { label: 'Total Likes',   value: fmt(data.summary.totalLikes),      Icon: Heart,       color: 'text-red-400'     },
        { label: 'Total Comments',value: fmt(data.summary.totalComments),   Icon: MessageCircle, color: 'text-cyan-400'  },
      ]
    : [];

  // ── Chart data (cap at 60 bars for readability) ─────────────────────────────
  const chartPoints = data?.chartData?.slice(-60) || [];
  const maxVal      = chartPoints.reduce((m, d) => Math.max(m, d.impressions), 1);

  // ── Engagement rate ─────────────────────────────────────────────────────────
  const engRate = data?.account.followers
    ? (((data.summary.totalLikes + data.summary.totalComments) / data.account.followers) * 100).toFixed(2) + '%'
    : '—';

  // ── Avg per post ────────────────────────────────────────────────────────────
  const postCount = data?.posts?.length || 1;
  const avgLikes     = data ? fmt(Math.round(data.summary.totalLikes    / postCount)) : '—';
  const avgComments  = data ? fmt(Math.round(data.summary.totalComments / postCount)) : '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          {data?.account.profilePicture && (
            <img src={data.account.profilePicture} alt="profile"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#d0e17a]/30" />
          )}
          <div>
            <h1 className="text-2xl font-serif text-white mb-0.5">Instagram Analytics</h1>
            <p className="text-zinc-400 text-sm">
              {data
                ? `@${data.account.username} · ${fmt(data.account.mediaCount)} posts`
                : 'Connecting to Instagram…'}
            </p>
          </div>
          {loading && <Loader2 className="w-5 h-5 text-[#d0e17a] animate-spin" />}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchAnalytics(timeframe.days)}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white border border-white/10 hover:border-white/20 px-3 py-2 rounded-lg transition-all disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <select
            value={timeframe.label}
            onChange={handleTimeframeChange}
            disabled={loading}
            className="bg-zinc-900 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-[#d0e17a] transition-all cursor-pointer disabled:opacity-50"
          >
            {TIMEFRAMES.map(t => <option key={t.label}>{t.label}</option>)}
          </select>
        </div>
      </div>

      {/* ── Error banner ───────────────────────────────────────────────────── */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* ── KPI Cards ──────────────────────────────────────────────────────── */}
      <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
        {loading && !data
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : metrics.map(({ label, value, Icon, color }) => (
              <Card key={label} className="!p-5 hover:border-white/20 transition-colors">
                <div className="flex items-center gap-1.5 mb-2">
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  <h3 className="text-zinc-400 text-xs font-medium uppercase tracking-wider">{label}</h3>
                </div>
                <span className="text-xl font-bold text-white">{value}</span>
              </Card>
            ))}
      </div>

      {/* ── Chart + Summary ────────────────────────────────────────────────── */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>

        {/* Daily Impressions bar chart */}
        <Card className="lg:col-span-2 min-h-[300px] flex flex-col">
          <h3 className="text-white font-medium mb-6">Daily Impressions</h3>

          {loading && !data ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-[#d0e17a] animate-spin" />
            </div>
          ) : chartPoints.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">No data available</div>
          ) : (
            <>
              <div className="flex-1 flex items-end gap-0.5">
                {chartPoints.map((d, i) => {
                  const h = Math.round((d.impressions / maxVal) * 100);
                  const dateLabel = new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  return (
                    <div key={i}
                      className="flex-1 bg-zinc-800/50 rounded-t-sm relative group overflow-visible"
                      style={{ minHeight: 4 }}>
                      <div
                        className="absolute bottom-0 w-full bg-gradient-to-t from-[#d0e17a] to-[#8a9947] rounded-t-sm transition-all duration-500 group-hover:opacity-80"
                        style={{ height: `${Math.max(h, 2)}%` }}
                      />
                      <div className="absolute opacity-0 group-hover:opacity-100 bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white text-black text-xs font-bold px-2 py-1 rounded pointer-events-none z-20 shadow-lg whitespace-nowrap">
                        {fmt(d.impressions)}
                        <div className="text-zinc-500 font-normal">{dateLabel}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-zinc-500 text-xs mt-3 font-medium">
                <span>{new Date(chartPoints[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                <span>{new Date(chartPoints[Math.floor(chartPoints.length / 2)].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                <span>{new Date(chartPoints[chartPoints.length - 1].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
            </>
          )}
        </Card>

        {/* Account summary */}
        <Card className="flex flex-col">
          <h3 className="text-white font-medium mb-6 flex justify-between items-center">
            Account Summary
            <span className="text-xs bg-[#d0e17a]/10 text-[#d0e17a] px-2 py-1 rounded-full">Live</span>
          </h3>

          {!data ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 bg-zinc-800 animate-pulse rounded" />
              ))}
            </div>
          ) : (
            <div className="space-y-0">
              {[
                { label: 'Followers',         value: fmt(data.account.followers)  },
                { label: 'Total Posts',        value: fmt(data.account.mediaCount) },
                { label: 'Avg Likes / Post',   value: avgLikes                     },
                { label: 'Avg Comments / Post',value: avgComments                  },
                { label: 'Engagement Rate',    value: engRate                      },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center text-sm border-b border-white/5 py-3 last:border-0">
                  <span className="text-zinc-400">{label}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ── Recent Posts grid ──────────────────────────────────────────────── */}
      <Card>
        <h3 className="text-white font-medium mb-6">Recent Posts</h3>

        {loading && !data ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square bg-zinc-800 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : !data?.posts?.length ? (
          <p className="text-zinc-500 text-sm">No posts found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {data.posts.map(post => (
              <a
                key={post.id}
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="relative group rounded-xl overflow-hidden aspect-square bg-zinc-900 border border-white/5 hover:border-white/20 transition-all"
              >
                <img
                  src={post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url}
                  alt={post.caption?.slice(0, 40) || 'Post'}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <div className="flex items-center gap-3 text-white text-xs font-semibold">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-400" />{fmt(post.like_count)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-cyan-400" />{fmt(post.comments_count)}
                    </span>
                  </div>
                  {post.caption && (
                    <p className="text-zinc-300 text-[10px] mt-1 line-clamp-2">{post.caption}</p>
                  )}
                </div>
                {post.media_type === 'VIDEO' && (
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[9px] px-1.5 py-0.5 rounded font-medium">VIDEO</div>
                )}
                {post.media_type === 'CAROUSEL_ALBUM' && (
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[9px] px-1.5 py-0.5 rounded font-medium">ALBUM</div>
                )}
              </a>
            ))}
          </div>
        )}
      </Card>

    </div>
  );
};



import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/ui/Card';
import { toast } from '../components/ui/Toast';
import { API_URL } from '../lib/constants';
import {
  Loader2,
  Heart,
  MessageCircle,
  Eye,
  Users,
  TrendingUp,
  LayoutGrid,
  RefreshCw,
  Link2,
  MousePointerClick,
  ShoppingCart,
  BarChart2,
  ExternalLink,
} from 'lucide-react';

const TIMEFRAME_DAYS = { 'Last 7 Days': 7, 'Last 30 Days': 30, 'This Year': 365 };

function fmtNum(n) {
  if (n == null) return '0';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function aggregateMonthly(timeline) {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const map = {};

  for (const d of timeline || []) {
    const key = (d.date || '').slice(0, 7);
    if (!key) continue;
    if (!map[key]) {
      map[key] = {
        date: key,
        clicks: 0,
        conversions: 0,
        label: MONTHS[Math.max(0, parseInt(key.slice(5, 7), 10) - 1)] || key,
      };
    }
    map[key].clicks += d.clicks || 0;
    map[key].conversions += d.conversions || 0;
  }

  return Object.values(map).slice(-12);
}

function labelTimeline(timeline, days) {
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (timeline || []).map((d, i) => {
    const dt = new Date(`${d.date}T00:00:00Z`);
    let label = '';
    if (days <= 7) label = DAY_NAMES[dt.getUTCDay()] || '';
    else if (days <= 30) label = i % 5 === 0 ? `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}` : '';
    return { ...d, label };
  });
}

function buildTrackerFallback(days) {
  const span = days >= 365 ? 12 : 12;
  const out = [];
  for (let i = span - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    out.push({ date: d.toISOString().slice(0, 10), clicks: 0, conversions: 0 });
  }
  return out;
}

function aggregateInstagramMonthly(chartData) {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const map = {};

  for (const d of chartData || []) {
    const key = (d.date || '').slice(0, 7);
    if (!key) continue;
    if (!map[key]) {
      map[key] = {
        date: key,
        impressions: 0,
        label: MONTHS[Math.max(0, parseInt(key.slice(5, 7), 10) - 1)] || key,
      };
    }
    map[key].impressions += d.impressions || 0;
  }

  return Object.values(map).slice(-12);
}

function labelInstagramTimeline(chartData, days) {
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const safeData = chartData || [];
  return safeData.map((d, i) => {
    const dt = new Date(`${d.date}T00:00:00Z`);
    let label = '';
    if (days <= 7) label = DAY_NAMES[dt.getUTCDay()] || '';
    else if (days <= 30) label = i % 5 === 0 ? `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}` : '';
    else {
      const step = Math.max(1, Math.floor(safeData.length / 12));
      label = i % step === 0 ? `${dt.toLocaleDateString('en-US', { month: 'short' })}` : '';
    }

    return {
      ...d,
      label,
    };
  });
}

function buildInstagramFallback(days) {
  if (days >= 365) {
    const out = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      out.push({ date: d.toISOString().slice(0, 10), impressions: 0 });
    }
    return out;
  }

  const span = 12;
  const out = [];
  for (let i = span - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    out.push({ date: d.toISOString().slice(0, 10), impressions: 0 });
  }
  return out;
}

function InstagramImpressionsChart({ bars, isFallback = false }) {
  const safeBars = bars || [];
  const maxVal = Math.max(...safeBars.map((b) => b.impressions || 0), 1);

  return (
    <div className="flex-1 flex flex-col min-h-[180px]">
      <div className="flex-1 flex items-end gap-0.5">
        {safeBars.map((b, i) => {
          const h = ((b.impressions || 0) / maxVal) * 100;
          const drawH = isFallback ? 28 + ((i * 7) % 24) : Math.max(h, 3);
          return (
            <div key={i} className="flex-1 h-full bg-zinc-800/50 rounded-t-sm relative group overflow-visible" style={{ minHeight: 4 }}>
              <div
                className={`absolute bottom-0 w-full rounded-t-sm transition-all duration-500 group-hover:opacity-90 ${isFallback ? 'bg-gradient-to-t from-[#d0e17a]/85 to-[#d0e17a]/35' : 'bg-gradient-to-t from-[#d0e17a] to-[#8a9947]'}`}
                style={{ height: `${drawH}%` }}
              />
              <div className="absolute opacity-0 group-hover:opacity-100 bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white text-black text-xs font-bold px-2 py-1 rounded pointer-events-none z-20 shadow-lg whitespace-nowrap">
                {fmtNum(b.impressions || 0)}
                <div className="text-zinc-500 font-normal">{b.label || b.date}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex mt-2">
        {safeBars.map((b, i) => (
          <div key={i} className="flex-1 text-center text-zinc-600 text-[9px] truncate">{b.label || ''}</div>
        ))}
      </div>
    </div>
  );
}

function TrackerBarChart({ bars, isFallback = false }) {
  const safeBars = bars || [];
  const maxVal = Math.max(...safeBars.map((b) => (b.clicks || 0) + (b.conversions || 0)), 1);

  return (
    <div className="flex-1 flex flex-col min-h-[180px]">
      <div className="flex-1 flex items-end gap-0.5">
        {safeBars.map((b, i) => {
          const total = (b.clicks || 0) + (b.conversions || 0);
          const hasActivity = total > 0 && !isFallback;
          const totalH = (total / maxVal) * 100;
          const baselineH = 24 + ((i * 5) % 20);
          return (
            <div key={i} className="flex-1 h-full flex flex-col justify-end relative group cursor-default">
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-zinc-800 border border-white/10 rounded-lg px-2.5 py-2 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl pointer-events-none">
                <div className="text-white font-semibold mb-1">{b.label || b.date?.slice(5) || ''}</div>
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-blue-400" />{b.clicks || 0} clicks</div>
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-[#d0e17a]" />{b.conversions || 0} conv.</div>
              </div>

              <div className="w-full flex flex-col justify-end overflow-hidden rounded-t" style={{ height: `${Math.max(totalH, hasActivity ? 1.5 : baselineH)}%` }}>
                {hasActivity ? (
                  <>
                    {(b.conversions || 0) > 0 && (
                      <div
                        className="w-full bg-[#d0e17a] transition-all duration-500"
                        style={{ height: `${((b.conversions || 0) / (total || 1)) * 100}%` }}
                      />
                    )}
                    <div
                      className="w-full bg-blue-500/60 transition-all duration-500"
                      style={{ height: `${((b.clicks || 0) / (total || 1)) * 100}%` }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col">
                    <div className="w-full h-[28%] bg-[#d0e17a]/70" />
                    <div className="w-full h-[72%] bg-blue-500/60" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex mt-2">
        {safeBars.map((b, i) => (
          <div key={i} className="flex-1 text-center text-zinc-600 text-[9px] truncate">{b.label || ''}</div>
        ))}
      </div>
    </div>
  );
}

export const AnalyticsView = () => {
  const [timeframe, setTimeframe] = useState('Last 30 Days');
  const [isLoading, setIsLoading] = useState(true);

  const [instagramData, setInstagramData] = useState(null);
  const [trackerData, setTrackerData] = useState(null);
  const [links, setLinks] = useState([]);
  const [trackerBars, setTrackerBars] = useState([]);
  const [errors, setErrors] = useState({ instagram: '', tracker: '' });

  const fetchData = useCallback(async (tf, options = {}) => {
    const { silent = false } = options;
    setIsLoading(true);
    const days = TIMEFRAME_DAYS[tf] || 30;

    try {
      const [igRes, trRes, linksRes] = await Promise.allSettled([
        fetch(`${API_URL}/api/instagram/analytics?days=${days}`, { credentials: 'include' }),
        fetch(`${API_URL}/api/tracker/analytics?days=${days}`, { credentials: 'include' }),
        fetch(`${API_URL}/api/tracker/links`, { credentials: 'include' }),
      ]);

      const nextErrors = { instagram: '', tracker: '' };

      if (igRes.status === 'fulfilled') {
        const igJson = await igRes.value.json();
        if (!igRes.value.ok) {
          nextErrors.instagram = igJson.error || 'Could not fetch Instagram analytics';
        } else {
          setInstagramData(igJson);
        }
      } else {
        nextErrors.instagram = 'Could not fetch Instagram analytics';
      }

      if (trRes.status === 'fulfilled') {
        const trJson = await trRes.value.json();
        if (!trRes.value.ok) {
          nextErrors.tracker = trJson.message || 'Could not fetch affiliate analytics';
          setTrackerData({ totals: { clicks: 0, conversions: 0 }, timeline: [] });
          setTrackerBars(labelTimeline(buildTrackerFallback(days), days));
        } else {
          const timeline = (trJson.timeline && trJson.timeline.length > 0)
            ? trJson.timeline
            : buildTrackerFallback(days);
          setTrackerData(trJson);
          setTrackerBars(days >= 365 ? aggregateMonthly(timeline) : labelTimeline(timeline, days));
        }
      } else {
        nextErrors.tracker = 'Could not fetch affiliate analytics';
        setTrackerData({ totals: { clicks: 0, conversions: 0 }, timeline: [] });
        setTrackerBars(labelTimeline(buildTrackerFallback(days), days));
      }

      if (linksRes.status === 'fulfilled') {
        const linksJson = await linksRes.value.json();
        if (linksRes.value.ok) {
          setLinks(linksJson.links || []);
        } else {
          setLinks([]);
        }
      } else {
        setLinks([]);
      }

      setErrors(nextErrors);
      if (!silent && nextErrors.instagram) toast.error('Instagram Analytics Error', nextErrors.instagram);
      if (!silent && nextErrors.tracker) toast.error('Affiliate Analytics Error', nextErrors.tracker);
    } catch (err) {
      if (!silent) toast.error('Analytics Error', err.message || 'Failed to fetch analytics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(timeframe);
  }, [timeframe, fetchData]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchData(timeframe, { silent: true });
    }, 8000);

    return () => clearInterval(intervalId);
  }, [timeframe, fetchData]);

  const trackerTotals = trackerData?.totals || { clicks: 0, conversions: 0 };
  const trackerConvRate = trackerTotals.clicks > 0
    ? ((trackerTotals.conversions / trackerTotals.clicks) * 100).toFixed(1)
    : '0.0';
  const topLink = [...links].sort((a, b) => (b.totalConversions || 0) - (a.totalConversions || 0))[0] || null;

  const instagramMetrics = instagramData
    ? [
        { label: 'Followers', value: fmtNum(instagramData.account.followers), Icon: Users, color: 'text-blue-400' },
        { label: 'Impressions', value: fmtNum(instagramData.summary.impressions), Icon: Eye, color: 'text-[#d0e17a]' },
        { label: 'Reach', value: fmtNum(instagramData.summary.reach), Icon: TrendingUp, color: 'text-purple-400' },
        { label: 'Profile Views', value: fmtNum(instagramData.summary.profileViews), Icon: LayoutGrid, color: 'text-orange-400' },
        { label: 'Total Likes', value: fmtNum(instagramData.summary.totalLikes), Icon: Heart, color: 'text-red-400' },
        { label: 'Total Comments', value: fmtNum(instagramData.summary.totalComments), Icon: MessageCircle, color: 'text-cyan-400' },
      ]
    : [];

  const trackerMetrics = [
    { label: 'Total Clicks', value: fmtNum(trackerTotals.clicks), icon: MousePointerClick, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Conversions', value: fmtNum(trackerTotals.conversions), icon: ShoppingCart, color: 'text-[#d0e17a]', bg: 'bg-[#d0e17a]/10' },
    { label: 'Conv. Rate', value: `${trackerConvRate}%`, icon: BarChart2, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Tracking Links', value: String(links.length), icon: Link2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  ];

  const timeframeDays = TIMEFRAME_DAYS[timeframe] || 30;
  const igRawPoints = instagramData?.chartData?.slice(-60) || [];
  const isInstagramFallback = igRawPoints.length === 0 || igRawPoints.every((p) => (p.impressions || 0) === 0);
  const igSource = igRawPoints.length > 0 ? igRawPoints : buildInstagramFallback(timeframeDays);
  const igBars = timeframeDays >= 365
    ? aggregateInstagramMonthly(igSource)
    : labelInstagramTimeline(igSource, timeframeDays);
  const trackerHasActivity = trackerBars.some((b) => (b.clicks || 0) + (b.conversions || 0) > 0);

  const postCount = instagramData?.posts?.length || 1;
  const avgLikes = instagramData ? fmtNum(Math.round((instagramData.summary.totalLikes || 0) / postCount)) : '0';
  const avgComments = instagramData ? fmtNum(Math.round((instagramData.summary.totalComments || 0) / postCount)) : '0';
  const engRate = instagramData?.account?.followers
    ? ((((instagramData.summary.totalLikes || 0) + (instagramData.summary.totalComments || 0)) / instagramData.account.followers) * 100).toFixed(2) + '%'
    : '0%';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          {instagramData?.account?.profilePicture && (
            <img
              src={instagramData.account.profilePicture}
              alt="profile"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#d0e17a]/30"
            />
          )}

          <div>
            <h1 className="text-2xl font-serif text-white mb-1">Analytics Overview</h1>
            <p className="text-zinc-400 text-sm">
              {instagramData
                ? `@${instagramData.account.username} · ${fmtNum(instagramData.account.mediaCount)} posts · ${links.length} tracking links`
                : 'Instagram and affiliate tracking performance'}
            </p>
          </div>

          {isLoading && <Loader2 className="w-5 h-5 text-[#d0e17a] animate-spin" />}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(timeframe)}
            disabled={isLoading}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white border border-white/10 hover:border-white/20 px-3 py-2 rounded-lg transition-all disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            disabled={isLoading}
            className="bg-zinc-900 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-[#d0e17a] transition-all cursor-pointer disabled:opacity-50"
          >
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {errors.instagram && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-yellow-300 text-sm">
          Instagram analytics issue: {errors.instagram}
        </div>
      )}

      {errors.tracker && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-yellow-300 text-sm">
          Affiliate analytics issue: {errors.tracker}
        </div>
      )}

      <Card>
        <h3 className="text-white font-medium mb-5">Instagram Performance</h3>
        <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
          {instagramMetrics.length === 0 ? (
            <p className="text-zinc-500 text-sm col-span-full">No Instagram analytics data available yet.</p>
          ) : (
            instagramMetrics.map(({ label, value, Icon, color }) => (
              <Card key={label} className="!p-4 hover:border-white/20 transition-colors">
                <div className="flex items-center gap-1.5 mb-2">
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  <h4 className="text-zinc-400 text-[11px] font-medium uppercase tracking-wider">{label}</h4>
                </div>
                <span className="text-lg font-bold text-white">{value}</span>
              </Card>
            ))
          )}
        </div>
      </Card>

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <Card className="lg:col-span-2 min-h-[300px] flex flex-col">
          <h3 className="text-white font-medium mb-6">Instagram Daily Impressions</h3>

          {igRawPoints.length === 0 && (
            <p className="text-zinc-500 text-xs mb-4">Instagram did not return daily impressions for this range; showing baseline chart.</p>
          )}

          {igBars.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">No Instagram chart data available</div>
          ) : (
            <InstagramImpressionsChart bars={igBars} isFallback={isInstagramFallback} />
          )}
        </Card>

        <Card className="flex flex-col">
          <h3 className="text-white font-medium mb-6 flex justify-between items-center">
            Instagram Summary
            <span className="text-xs bg-[#d0e17a]/10 text-[#d0e17a] px-2 py-1 rounded-full">Live</span>
          </h3>

          {instagramData ? (
            <div className="space-y-0">
              {[
                { label: 'Followers', value: fmtNum(instagramData.account.followers) },
                { label: 'Total Posts', value: fmtNum(instagramData.account.mediaCount) },
                { label: 'Avg Likes / Post', value: avgLikes },
                { label: 'Avg Comments / Post', value: avgComments },
                { label: 'Engagement Rate', value: engRate },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center text-sm border-b border-white/5 py-3 last:border-0">
                  <span className="text-zinc-400">{label}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 text-sm">No Instagram summary available.</p>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="text-white font-medium mb-6">Recent Instagram Posts</h3>
        {!instagramData?.posts?.length ? (
          <p className="text-zinc-500 text-sm">No posts found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {instagramData.posts.map((post) => (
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
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-red-400" />{fmtNum(post.like_count || 0)}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3 text-cyan-400" />{fmtNum(post.comments_count || 0)}</span>
                  </div>
                  {post.caption && <p className="text-zinc-300 text-[10px] mt-1 line-clamp-2">{post.caption}</p>}
                </div>
              </a>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <h3 className="text-white font-medium mb-5">Affiliate Link Tracking</h3>
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
          {trackerMetrics.map((m, i) => (
            <Card key={i} className="!p-5 hover:border-white/20 transition-colors">
              <div className={`inline-flex p-2 rounded-lg ${m.bg} mb-3`}>
                <m.icon className={`w-4 h-4 ${m.color}`} />
              </div>
              <h4 className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-1">{m.label}</h4>
              <span className={`text-2xl font-bold ${m.color}`}>{m.value}</span>
            </Card>
          ))}
        </div>
      </Card>

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <Card className="lg:col-span-2 min-h-[300px] flex flex-col hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-medium">Affiliate Clicks and Conversions</h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-zinc-400"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500/60 inline-block" /> Clicks</span>
              <span className="flex items-center gap-1.5 text-zinc-400"><span className="w-2.5 h-2.5 rounded-sm bg-[#d0e17a] inline-block" /> Conversions</span>
            </div>
          </div>

          {!trackerHasActivity && (
            <p className="text-zinc-500 text-xs mb-4">No affiliate activity yet; showing baseline chart template.</p>
          )}

          {trackerBars.length > 0 ? (
            <TrackerBarChart bars={trackerBars} isFallback={!trackerHasActivity} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 gap-3">
              <BarChart2 className="w-10 h-10 opacity-30" />
              <p className="text-sm">No affiliate activity yet. Create a tracking link to start collecting data.</p>
            </div>
          )}
        </Card>

        <Card className="flex flex-col hover:border-white/20 transition-colors">
          <h3 className="text-white font-medium mb-6 flex justify-between items-center">
            Top Performing Link
            {topLink && <span className="text-xs bg-[#d0e17a]/10 text-[#d0e17a] px-2 py-1 rounded-full">#1</span>}
          </h3>
          {topLink ? (
            <div className="flex-1 flex flex-col gap-4">
              <div className="p-4 bg-zinc-900 rounded-xl border border-white/5">
                <p className="text-white font-semibold text-sm mb-1 truncate">{topLink.productName}</p>
                <a href={topLink.trackingUrl} target="_blank" rel="noreferrer" className="text-[#d0e17a] text-xs flex items-center gap-1 hover:underline truncate">
                  {topLink.trackingUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Clicks</span>
                  <span className="text-blue-400 font-bold">{fmtNum(topLink.totalClicks || 0)}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Conversions</span>
                  <span className="text-[#d0e17a] font-bold">{fmtNum(topLink.totalConversions || 0)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Conv. Rate</span>
                  <span className="text-white font-medium">
                    {(topLink.totalClicks || 0) > 0
                      ? (((topLink.totalConversions || 0) / (topLink.totalClicks || 1)) * 100).toFixed(1)
                      : '0.0'}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 gap-2">
              <Link2 className="w-8 h-8 opacity-30" />
              <p className="text-xs text-center">Create a tracking link in Variants to see your top performer.</p>
            </div>
          )}
        </Card>
      </div>

      {links.length > 0 && (
        <Card className="hover:border-white/20 transition-colors">
          <h3 className="text-white font-medium mb-5">All Tracking Links</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {['Product', 'Tracking URL', 'Clicks', 'Conversions', 'Conv. Rate'].map((h) => (
                    <th key={h} className={`text-zinc-500 text-xs uppercase tracking-wider pb-3 pr-4 ${h !== 'Product' && h !== 'Tracking URL' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {links.map((l, i) => {
                  const rate = (l.totalClicks || 0) > 0
                    ? (((l.totalConversions || 0) / (l.totalClicks || 1)) * 100).toFixed(1)
                    : '0.0';
                  return (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 pr-4 text-white font-medium">{l.productName}</td>
                      <td className="py-3 pr-4">
                        <a href={l.trackingUrl} target="_blank" rel="noreferrer" className="text-[#d0e17a] hover:underline flex items-center gap-1 max-w-[220px] truncate">
                          {l.trackingUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </td>
                      <td className="py-3 pr-4 text-right text-blue-400 font-semibold">{fmtNum(l.totalClicks || 0)}</td>
                      <td className="py-3 pr-4 text-right text-[#d0e17a] font-semibold">{fmtNum(l.totalConversions || 0)}</td>
                      <td className="py-3 text-right text-zinc-300 font-medium">{rate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

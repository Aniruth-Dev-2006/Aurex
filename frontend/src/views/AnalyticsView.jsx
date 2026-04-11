import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/ui/Card';
import { toast } from '../components/ui/Toast';
import { API_URL } from '../lib/constants';
import { Loader2, Link2, MousePointerClick, ShoppingCart, BarChart2, ExternalLink } from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────
const TIMEFRAME_DAYS = { 'Last 7 Days': 7, 'Last 30 Days': 30, 'This Year': 365 };

function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function aggregateMonthly(timeline) {
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const map = {};
  for (const d of timeline) {
    const key = d.date.slice(0, 7);
    if (!map[key]) map[key] = { date: key, clicks: 0, conversions: 0, label: MONTHS[parseInt(key.slice(5,7)) - 1] };
    map[key].clicks      += d.clicks;
    map[key].conversions += d.conversions;
  }
  return Object.values(map).slice(-12);
}

function labelTimeline(timeline, days) {
  const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  return timeline.map((d, i) => {
    const dt = new Date(d.date + 'T00:00:00Z');
    let label = '';
    if (days <= 7) label = DAY_NAMES[dt.getUTCDay()];
    else if (days <= 30) label = i % 5 === 0 ? `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}` : '';
    return { ...d, label };
  });
}

// ── Bar Chart ─────────────────────────────────────────────────────────────────
function BarChart({ bars }) {
  const maxVal = Math.max(...bars.map(b => b.clicks + b.conversions), 1);
  return (
    <div className="flex-1 flex flex-col min-h-[180px]">
      <div className="flex-1 flex items-end gap-0.5">
        {bars.map((b, i) => {
          const totalH = ((b.clicks + b.conversions) / maxVal) * 100;
          const total  = b.clicks + b.conversions;
          return (
            <div key={i} className="flex-1 flex flex-col justify-end relative group cursor-default">
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-zinc-800 border border-white/10 rounded-lg px-2.5 py-2 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl pointer-events-none">
                <div className="text-white font-semibold mb-1">{b.label || b.date?.slice(5) || ''}</div>
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-blue-400" />{b.clicks} clicks</div>
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-[#d0e17a]" />{b.conversions} conv.</div>
              </div>
              {/* Bar stack */}
              <div className="w-full flex flex-col justify-end overflow-hidden rounded-t" style={{ height: `${Math.max(totalH, 1.5)}%` }}>
                {b.conversions > 0 && (
                  <div className="w-full bg-[#d0e17a] transition-all duration-500"
                       style={{ height: `${(b.conversions / (total || 1)) * 100}%` }} />
                )}
                <div className="w-full bg-blue-500/60 transition-all duration-500"
                     style={{ height: `${(b.clicks / (total || 1)) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex mt-2">
        {bars.map((b, i) => (
          <div key={i} className="flex-1 text-center text-zinc-600 text-[9px] truncate">{b.label || ''}</div>
        ))}
      </div>
    </div>
  );
}

// ── Main View ─────────────────────────────────────────────────────────────────
export const AnalyticsView = () => {
  const [timeframe, setTimeframe] = useState('Last 30 Days');
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [links, setLinks]         = useState([]);
  const [chartBars, setChartBars] = useState([]);

  const fetchData = useCallback(async (tf) => {
    setIsLoading(true);
    const days = TIMEFRAME_DAYS[tf] || 30;
    try {
      const [aRes, lRes] = await Promise.all([
        fetch(`${API_URL}/api/tracker/analytics?days=${days}`, { credentials: 'include' }),
        fetch(`${API_URL}/api/tracker/links`,                  { credentials: 'include' }),
      ]);
      if (!aRes.ok) throw new Error('Could not fetch analytics');
      const aData = await aRes.json();
      const lData = lRes.ok ? await lRes.json() : { links: [] };
      setAnalytics(aData);
      setLinks(lData.links || []);
      setChartBars(days >= 365 ? aggregateMonthly(aData.timeline) : labelTimeline(aData.timeline, days));
    } catch (err) {
      toast.error('Analytics Error', err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(timeframe); }, [timeframe, fetchData]);

  const totals   = analytics?.totals || { clicks: 0, conversions: 0 };
  const convRate = totals.clicks > 0 ? ((totals.conversions / totals.clicks) * 100).toFixed(1) : '0.0';
  const topLink  = [...links].sort((a, b) => b.totalConversions - a.totalConversions)[0] || null;

  const metrics = [
    { label: 'Total Clicks',   value: fmtNum(totals.clicks),      icon: MousePointerClick, color: 'text-blue-400',    bg: 'bg-blue-400/10'    },
    { label: 'Conversions',    value: fmtNum(totals.conversions),  icon: ShoppingCart,      color: 'text-[#d0e17a]',   bg: 'bg-[#d0e17a]/10'   },
    { label: 'Conv. Rate',     value: `${convRate}%`,              icon: BarChart2,         color: 'text-purple-400',  bg: 'bg-purple-400/10'  },
    { label: 'Tracking Links', value: String(links.length),        icon: Link2,             color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white mb-1">Performance Overview</h1>
            <p className="text-zinc-400 text-sm">Real click & conversion data from your affiliate tracking links</p>
          </div>
          {isLoading && <Loader2 className="w-5 h-5 text-[#d0e17a] animate-spin" />}
        </div>
        <select
          value={timeframe}
          onChange={e => setTimeframe(e.target.value)}
          disabled={isLoading}
          className="bg-zinc-900 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-[#d0e17a] transition-all cursor-pointer disabled:opacity-50"
        >
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
          <option>This Year</option>
        </select>
      </div>

      {/* Metric Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        {metrics.map((m, i) => (
          <Card key={i} className="!p-5 hover:border-white/20 transition-colors">
            <div className={`inline-flex p-2 rounded-lg ${m.bg} mb-3`}>
              <m.icon className={`w-4 h-4 ${m.color}`} />
            </div>
            <h3 className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-1">{m.label}</h3>
            <span className={`text-2xl font-bold ${m.color}`}>{isLoading ? '—' : m.value}</span>
          </Card>
        ))}
      </div>

      {/* Chart + Top Link */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>

        {/* Bar Chart */}
        <Card className="lg:col-span-2 min-h-[300px] flex flex-col hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-medium">Clicks & Conversions Over Time</h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/60 inline-block" /> Clicks
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#d0e17a] inline-block" /> Conversions
              </span>
            </div>
          </div>
          {chartBars.length > 0 ? (
            <BarChart bars={chartBars} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 gap-3">
              <BarChart2 className="w-10 h-10 opacity-30" />
              <p className="text-sm">No data yet — create a tracking link to get started.</p>
            </div>
          )}
        </Card>

        {/* Top Performing Link */}
        <Card className="flex flex-col hover:border-white/20 transition-colors">
          <h3 className="text-white font-medium mb-6 flex justify-between items-center">
            Top Performing Link
            {topLink && <span className="text-xs bg-[#d0e17a]/10 text-[#d0e17a] px-2 py-1 rounded-full">#1</span>}
          </h3>
          {topLink ? (
            <div className="flex-1 flex flex-col gap-4">
              <div className="p-4 bg-zinc-900 rounded-xl border border-white/5">
                <p className="text-white font-semibold text-sm mb-1 truncate">{topLink.productName}</p>
                <a href={topLink.trackingUrl} target="_blank" rel="noreferrer"
                   className="text-[#d0e17a] text-xs flex items-center gap-1 hover:underline truncate">
                  {topLink.trackingUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Clicks</span>
                  <span className="text-blue-400 font-bold">{fmtNum(topLink.totalClicks)}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Conversions</span>
                  <span className="text-[#d0e17a] font-bold">{fmtNum(topLink.totalConversions)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Conv. Rate</span>
                  <span className="text-white font-medium">
                    {topLink.totalClicks > 0 ? ((topLink.totalConversions / topLink.totalClicks) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 gap-2">
              <Link2 className="w-8 h-8 opacity-30" />
              <p className="text-xs text-center">Create a tracking link in the Variants panel to see your top performer here.</p>
            </div>
          )}
        </Card>
      </div>

      {/* Links Table */}
      {links.length > 0 && (
        <Card className="hover:border-white/20 transition-colors">
          <h3 className="text-white font-medium mb-5">All Tracking Links</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {['Product', 'Tracking URL', 'Clicks', 'Conversions', 'Conv. Rate'].map(h => (
                    <th key={h} className={`text-zinc-500 text-xs uppercase tracking-wider pb-3 pr-4 ${h !== 'Product' && h !== 'Tracking URL' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {links.map((l, i) => {
                  const rate = l.totalClicks > 0 ? ((l.totalConversions / l.totalClicks) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 pr-4 text-white font-medium">{l.productName}</td>
                      <td className="py-3 pr-4">
                        <a href={l.trackingUrl} target="_blank" rel="noreferrer"
                           className="text-[#d0e17a] hover:underline flex items-center gap-1 max-w-[220px] truncate">
                          {l.trackingUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </td>
                      <td className="py-3 pr-4 text-right text-blue-400 font-semibold">{fmtNum(l.totalClicks)}</td>
                      <td className="py-3 pr-4 text-right text-[#d0e17a] font-semibold">{fmtNum(l.totalConversions)}</td>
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

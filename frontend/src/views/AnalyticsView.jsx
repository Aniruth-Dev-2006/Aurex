import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';
import { Loader2 } from 'lucide-react';

export const AnalyticsView = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [timeframe, setTimeframe] = useState('Last 30 Days');

  const handleTimeframeChange = (e) => {
    const val = e.target.value;
    setTimeframe(val);
    setIsLoading(true);
    toast.info("Updating Data", `Fetching stats for ${val}...`);
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Metrics Updated", "Dashboard reflects new timeframe.");
    }, 1200);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white mb-1">Performance Overview</h1>
            <p className="text-zinc-400 text-sm">Track your campaign success and variant performance</p>
          </div>
          {isLoading && <Loader2 className="w-5 h-5 text-[#d0e17a] animate-spin" />}
        </div>
        <select 
          value={timeframe}
          onChange={handleTimeframeChange}
          disabled={isLoading}
          className="bg-zinc-900 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-[#d0e17a] transition-all cursor-pointer disabled:opacity-50"
        >
          <option>Last 30 Days</option>
          <option>Last 7 Days</option>
          <option>This Year</option>
        </select>
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        {[
          { label: 'Total Spend', value: '$4,250', change: '+12%', up: true },
          { label: 'Impressions', value: '1.2M', change: '+8%', up: true },
          { label: 'Clicks', value: '48.5K', change: '-2%', up: false },
          { label: 'Conversions', value: '3,240', change: '+15%', up: true }
        ].map((metric, i) => (
          <Card key={i} className="!p-5 hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.info(`Detailed ${metric.label}`, `Opening detailed graph for ${metric.label}...`)}>
            <h3 className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2">{metric.label}</h3>
            <div className="flex items-end gap-3">
              <span className="text-2xl font-bold text-white">{metric.value}</span>
              <span className={`text-xs mb-1 font-medium ${metric.up ? 'text-[#d0e17a]' : 'text-red-400'}`}>
                {metric.up ? '↑' : '↓'} {metric.change}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <Card className="lg:col-span-2 min-h-[300px] flex flex-col hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.info("Engagement Chart", "Exporting chart data to CSV...")}>
          <h3 className="text-white font-medium mb-6">Engagement Over Time</h3>
          <div className="flex-1 flex items-end gap-2">
            {[40, 60, 45, 80, 50, 90, 75, 100, 85, 60, 70, 95].map((h, i) => (
              <div key={i} className="flex-1 bg-zinc-800/50 rounded-t-lg relative group overflow-hidden">
                <div
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#d0e17a] to-[#8a9947] rounded-t-lg transition-all duration-500 group-hover:opacity-80"
                  style={{ height: `${h}%` }}
                ></div>
                {/* Tooltip on hover */}
                <div className="absolute opacity-0 group-hover:opacity-100 bottom-full translate-y-[20px] group-hover:translate-y-[-10px] left-1/2 -translate-x-1/2 bg-white text-black text-xs font-bold px-2 py-1 rounded pointer-events-none transition-all z-10 shadow-lg">
                  {h * 100}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-zinc-500 text-xs mt-4 font-medium px-1">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
          </div>
        </Card>

        <Card className="flex flex-col hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.success("Variant Copied", "Top performing variant transferred to current draft.")}>
           <h3 className="text-white font-medium mb-6 flex justify-between items-center">
              Top Performing Variant
              <span className="text-xs bg-[#d0e17a]/10 text-[#d0e17a] px-2 py-1 rounded-full">Winning</span>
           </h3>
           <div className="flex-1 bg-zinc-900 rounded-xl overflow-hidden mb-4 relative group">
              <img src={MOCK_IMAGES[2]} alt="top" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300 group-hover:scale-105" />
              <div className="absolute top-3 left-3 bg-[#d0e17a] text-black text-xs font-bold px-2 py-1 rounded shadow-md">#1 Win</div>
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-full border border-white/10">Social Proof</div>
           </div>
           <div className="space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                 <span className="text-zinc-400">CTR</span>
                 <span className="text-[#d0e17a] font-bold">6.8%</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                 <span className="text-zinc-400">Conv. Rate</span>
                 <span className="text-white font-medium">3.2%</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                 <span className="text-zinc-400">Cost per Action</span>
                 <span className="text-white font-medium">$1.24</span>
              </div>
           </div>
        </Card>
      </div>
    </div>
  );
};

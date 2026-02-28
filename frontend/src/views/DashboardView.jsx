import React, { useState } from 'react';
import { Sparkles, ArrowUpRight, MonitorSmartphone } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';

export const DashboardView = () => {
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
    : 'Creator';

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      toast.success("Metrics Updated", "Latest campaign data synced.");
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif text-white mb-2">Welcome back, {displayName}</h1>
          <p className="text-zinc-400">Here is what's happening with your campaigns today.</p>
        </div>
        <Button variant="ghost" className="text-zinc-400 hover:text-white" onClick={handleRefresh}>
          {refreshing ? "Syncing..." : "Refresh Data"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.info("Ads Report", "Exporting detailed generation report...")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-white/5 rounded-xl"><Sparkles className="w-6 h-6 text-[#d0e17a]" /></div>
            <span className="flex items-center text-xs text-[#d0e17a] bg-[#d0e17a]/10 px-2 py-1 rounded-full">+12.5%</span>
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Total Ads Generated</h3>
          <p className="text-3xl font-bold text-white mt-1">1,248</p>
        </Card>
        <Card className="hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.info("CTR Analysis", "Opening CTR trend analysis graph...")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-white/5 rounded-xl"><ArrowUpRight className="w-6 h-6 text-blue-400" /></div>
            <span className="flex items-center text-xs text-[#d0e17a] bg-[#d0e17a]/10 px-2 py-1 rounded-full">+5.2%</span>
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Avg. Click-Through Rate</h3>
          <p className="text-3xl font-bold text-white mt-1">4.8%</p>
        </Card>
        <Card className="hover:border-white/20 transition-colors cursor-pointer" onClick={() => toast.info("Platform Setup", "Redirecting to platform integration settings...")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-white/5 rounded-xl"><MonitorSmartphone className="w-6 h-6 text-purple-400" /></div>
            <span className="flex items-center text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-full">-1.2%</span>
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Active Platforms</h3>
          <p className="text-3xl font-bold text-white mt-1">6</p>
        </Card>
      </div>

      <div>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl font-medium text-white">Recent Creatives</h2>
            <p className="text-sm text-zinc-400 mt-1">Your latest generated assets</p>
          </div>
          <Button variant="ghost" onClick={() => toast.success("Gallery Opened", "Navigating to full creative gallery.")}>View All</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {MOCK_IMAGES.map((img, i) => (
            <div 
              key={i} 
              className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-zinc-800 cursor-pointer"
              onClick={() => toast.info("Opening Asset", `Loading details for Summer Campaign ${i+1}...`)}
            >
              <img src={img} alt="Creative" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                <span className="text-white font-medium text-sm">Summer Campaign {i+1}</span>
                <span className="text-zinc-300 text-xs mt-1">Instagram Story</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

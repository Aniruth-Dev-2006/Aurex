import React, { useState } from 'react';
import { Download, MoreVertical, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';

export const AdaptView = () => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      toast.success("Export Complete", "All formatted assets bundled as ZIP.");
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-serif text-white mb-1">Platform Adaptation</h1>
          <p className="text-zinc-400 text-sm">Review how your ad looks across different channels with automated smart-cropping.</p>
        </div>
        <Button onClick={handleExport} disabled={isExporting}>
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {isExporting ? 'Packaging...' : 'Export All Formats'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
        {/* IG Story */}
        <div className="space-y-4 flex flex-col items-center">
          <div className="w-full max-w-[300px] aspect-[9/16] bg-zinc-900 rounded-3xl border-[8px] border-zinc-800 overflow-hidden relative shadow-2xl group">
            <img src={MOCK_IMAGES[1]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="story" />
            
            {/* Safe Zone Overlay */}
            <div className="absolute inset-0 border border-dashed border-[#d0e17a]/40 m-8 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
               <span className="bg-black/80 text-xs text-[#d0e17a] px-2 py-1 rounded">Safe Zone</span>
            </div>

            <div className="absolute top-4 left-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-zinc-700 border-2 border-white shadow-md"></div>
              <span className="text-white font-medium text-sm drop-shadow-md">Aurex Promo</span>
            </div>
            <div 
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[80%] bg-white/20 backdrop-blur-md rounded-full py-3 text-center text-white font-medium text-sm border border-white/30 hover:bg-white/30 transition-colors cursor-pointer"
              onClick={() => toast.info('Link Clicks', 'Link interactions tracked via UTM.')}
            >
              Shop Now
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-white font-medium">Instagram Story</h3>
            <p className="text-zinc-500 text-xs">1080 x 1920 (9:16)</p>
          </div>
        </div>

        {/* IG Post */}
        <div className="space-y-4 flex flex-col items-center">
          <div className="w-full max-w-[350px] aspect-square bg-zinc-900 rounded-xl border border-white/10 overflow-hidden relative shadow-2xl">
            <div className="p-3 flex items-center justify-between bg-[#181818] border-b border-white/5">
               <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-zinc-800 shadow-inner"></div>
                <span className="text-white font-medium text-sm">Aurex Promo</span>
               </div>
               <MoreVertical 
                 className="w-4 h-4 text-zinc-500 cursor-pointer" 
                 onClick={() => toast.info('Post Options', 'Opening native options...')}
               />
            </div>
            <div className="relative aspect-square overflow-hidden group">
              <img src={MOCK_IMAGES[1]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="post" />
            </div>
            <div className="p-4 bg-[#181818] border-t border-white/5">
               <div className="flex gap-4 mb-3">
                  <div className="w-6 h-6 rounded-full border border-zinc-500/50 cursor-pointer hover:border-[#d0e17a] transition-colors" onClick={() => toast.success('Liked!', 'Post engaged.')}></div>
                  <div className="w-6 h-6 rounded-full border border-zinc-500/50 cursor-pointer hover:border-white transition-colors"></div>
                  <div className="w-6 h-6 rounded-full border border-zinc-500/50 cursor-pointer hover:border-white transition-colors"></div>
               </div>
               <p className="text-zinc-300 text-xs leading-relaxed"><span className="text-white font-bold cursor-pointer">Aurex Promo</span> Discover the new collection today. Elevate your everyday style with our latest drop. ✨ #aurex #new</p>
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-white font-medium">Instagram Post</h3>
            <p className="text-zinc-500 text-xs">1080 x 1080 (1:1)</p>
          </div>
        </div>

        {/* YouTube Banner/Pre-roll */}
        <div className="space-y-4 flex flex-col items-center justify-center">
          <div className="w-full max-w-[450px] aspect-[16/9] bg-zinc-900 rounded-xl border border-white/10 overflow-hidden relative shadow-2xl group">
             <img src={MOCK_IMAGES[1]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="youtube" />
             <div 
               className="absolute inset-0 bg-black/20 flex items-center justify-center cursor-pointer group-hover:bg-black/40 transition-colors"
               onClick={() => toast.info('Preview Video', 'Playing generated ad video...')}
             >
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center pl-1 shadow-lg transform group-hover:scale-110 transition-transform">
                   <div className="w-0 h-0 border-y-8 border-y-transparent border-l-[12px] border-l-white"></div>
                </div>
             </div>
             <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
                <span className="bg-black/80 text-white text-xs px-2 py-1 rounded backdrop-blur-md">0:15 / 0:30</span>
                <Button className="!py-1.5 !px-3 !text-xs !bg-zinc-800/90 !text-white border border-white/20 hover:!bg-zinc-700 pointer-events-auto">Skip Ad</Button>
             </div>
          </div>
          <div className="text-center">
            <h3 className="text-white font-medium">YouTube Pre-roll</h3>
            <p className="text-zinc-500 text-xs">1920 x 1080 (16:9)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

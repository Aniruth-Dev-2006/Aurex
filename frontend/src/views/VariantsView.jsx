import React, { useState } from 'react';
import { RefreshCw, Download, Check, SlidersHorizontal, MoreVertical, Sparkles, MessageSquare, Paintbrush, Lock, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';

export const VariantsView = () => {
  const [activeVariant, setActiveVariant] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [promptText, setPromptText] = useState("Change the background to a sunset beach, keep the product in focus.");

  const variants = [
    { id: 1, tag: 'Urgency', text: 'Limited Stock! Grab yours today.' },
    { id: 2, tag: 'Social Proof', text: 'Used by 1,000+ adventurers.' },
    { id: 3, tag: 'Emotional', text: 'Feel the freedom every day.' },
    { id: 4, tag: 'Feature', text: '24hr Cold Insulation.' },
  ];

  const handleAction = (title, msg) => {
    setIsProcessing(true);
    toast.info("AI Processing", `Running: ${title}...`);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("Complete", msg || "Variant successfully updated.");
    }, 2500);
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif text-white mb-1">Variant Intelligence</h1>
          <p className="text-zinc-400 text-sm">Select a generated angle to refine or lock brand styles</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => handleAction("Regeneration", "All 4 variants have been regenerated.")}>
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} 
            Regenerate All
          </Button>
          <Button onClick={() => toast.success("Exported", "High-res variant saved to local downloads.")}>
            <Download className="w-4 h-4" /> Export Selected
          </Button>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col md:flex-row gap-8 min-h-0">
        {/* Left: Grid of Variants */}
        <div className="flex-1 grid grid-cols-2 gap-4 auto-rows-max overflow-y-auto pr-2 custom-scrollbar">
          {variants.map((v) => (
            <div 
              key={v.id} 
              onClick={() => setActiveVariant(v.id)}
              className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                activeVariant === v.id ? 'border-[#d0e17a] shadow-[0_0_20px_rgba(208,225,122,0.15)] glow' : 'border-transparent hover:border-white/20'
              }`}
            >
              <img src={MOCK_IMAGES[(v.id - 1) % 4]} alt={v.tag} className="w-full h-full object-cover" />
              {activeVariant === v.id && (
                <div className="absolute top-3 right-3 bg-[#d0e17a] text-black p-1.5 rounded-full shadow-lg">
                  <Check className="w-4 h-4" />
                </div>
              )}
              {/* Marketing Angle overlay */}
              <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <span className="text-xs text-white font-medium">{v.tag}</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                <p className="text-sm font-medium text-white">"{v.text}"</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Right: AI Editor Panel */}
        <div className="w-full md:w-[420px] flex flex-col shrink-0">
          <Card className="flex-1 flex flex-col !p-0 overflow-hidden shadow-xl border-white/10">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
              <h3 className="text-white font-medium flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#d0e17a]" /> 
                Refine Variant {activeVariant}
              </h3>
              <MoreVertical className="w-4 h-4 text-zinc-400 cursor-pointer" onClick={() => toast.info('Options', 'Opening advanced settings...')} />
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto space-y-8 custom-scrollbar">
              
              {/* Brand Lock Status */}
              <div className="bg-[#181818] border border-[#d0e17a]/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-[#d0e17a] transition-colors" onClick={() => toast.info('Brand Locked', 'Current edit respects Global Brand Design Settings.')}>
                <div className="p-2 bg-[#d0e17a]/10 rounded-lg"><Lock className="w-5 h-5 text-[#d0e17a]" /></div>
                <div>
                  <h4 className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Brand Scope Active</h4>
                  <div className="flex gap-2 items-center">
                    <span className="w-3 h-3 rounded-full bg-[#1a1a1a] border border-white/20"></span>
                    <span className="w-3 h-3 rounded-full bg-[#ff6e46]"></span>
                    <span className="text-xs text-white ml-1">Barlow Font</span>
                  </div>
                </div>
              </div>

              {/* AI Tools */}
              <div className="space-y-4">
                <h4 className="text-sm text-white font-medium border-b border-white/5 pb-2">AI Copilot</h4>
                
                <div className="space-y-3">
                  <div className="relative group">
                    <textarea 
                      className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-3 pb-12 text-white text-sm placeholder:text-zinc-600 resize-none min-h-[110px] focus:border-[#d0e17a] focus:ring-1 focus:ring-[#d0e17a] outline-none transition-all"
                      placeholder="Instruct AI to edit this variant..."
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                    />
                    <button 
                      className={`absolute bottom-3 right-3 ${isProcessing ? 'bg-zinc-600 cursor-not-allowed' : 'bg-[#d0e17a] hover:bg-[#c2d65f] hover:scale-105 active:scale-95'} text-black p-2 rounded-lg transition-all shadow-lg`}
                      onClick={() => handleAction("Image Edit", `Applying instruction: "${promptText.substring(0, 20)}..."`)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase tracking-wider font-medium">1-Click Actions</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left"
                      onClick={() => handleAction("New Art", "Inpainted new background scene.")}
                    >
                      <Paintbrush className="w-4 h-4 text-zinc-400" />
                      Generate New Art
                    </button>
                    <button 
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left"
                      onClick={() => handleAction("Rewrite Copy", "Updated overlay text for target audience.")}
                    >
                      <MessageSquare className="w-4 h-4 text-zinc-400" />
                      Rewrite Copy
                    </button>
                    <button 
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left col-span-2"
                      onClick={() => handleAction("Enhance Legibility", "Automatically adjusted text contrast and shadows.")}
                    >
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Make text highly readable (Inpaint)
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

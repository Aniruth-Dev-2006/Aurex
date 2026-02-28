import React, { useState, useRef, useEffect } from 'react';
import { Lock, Upload, Paintbrush, X, Check, Image as ImageIcon, Type } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';

export const BrandLockView = ({ brandSettings, onBrandChange }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [logoText, setLogoText] = useState('AUREX');
  const [isHoveringLogo, setIsHoveringLogo] = useState(false);
  const fileInputRef = useRef(null);
  
  // State for brand attributes — initialized from lifted state if provided
  const [colors, setColors] = useState(
    brandSettings?.colors || [
      { hex: '#1A1A1A', label: 'Dark' },
      { hex: '#FFFFFF', label: 'Light' },
      { hex: '#D0E17A', label: 'Accent' },
    ]
  );
  const [font, setFont] = useState(brandSettings?.font || 'Barlow');
  
  // State for mock uploaded assets
  const [assets, setAssets] = useState(MOCK_IMAGES.slice(0, 7)); // Start with 7 mock assets
  const [isUploading, setIsUploading] = useState(false);

  // Modal States
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [tempLogoText, setTempLogoText] = useState('AUREX');

  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [activeColorIndex, setActiveColorIndex] = useState(0);
  const [tempColor, setTempColor] = useState('');

  const [isFontModalOpen, setIsFontModalOpen] = useState(false);

  useEffect(() => {
    // Sync temp logo text when modal opens
    if (isLogoModalOpen) setTempLogoText(logoText);
  }, [isLogoModalOpen, logoText]);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      if (onBrandChange) {
        onBrandChange({
          colors,
          font,
          logoText,
          mood: font.toLowerCase().includes('playfair') || font.toLowerCase().includes('raleway') ? 'luxury' : 'bold and modern',
          assets,
        });
      }
      toast.success("Brand Lock Saved", "Your brand guidelines have been successfully updated and locked.");
    }, 1000);
  };

  const openLogoModal = () => {
    setIsLogoModalOpen(true);
  };

  const saveLogo = () => {
    if (tempLogoText && tempLogoText.trim() !== '') {
      setLogoText(tempLogoText.toUpperCase());
    }
    setIsLogoModalOpen(false);
    toast.success("Identity Updated", "Brand name and logo have been updated.");
  };

  const openColorModal = (index) => {
    setActiveColorIndex(index);
    setTempColor(colors[index].hex);
    setIsColorModalOpen(true);
  };

  const saveColor = () => {
    const newColors = [...colors];
    newColors[activeColorIndex].hex = tempColor.toUpperCase();
    setColors(newColors);
    setIsColorModalOpen(false);
    toast.success("Palette Updated", `${newColors[activeColorIndex].label} color changed to ${tempColor.toUpperCase()}`);
  };

  const openFontModal = () => {
    setIsFontModalOpen(true);
  };

  const selectFont = (selectedFont) => {
    setFont(selectedFont);
    setIsFontModalOpen(false);
    toast.success("Typography Updated", `Brand font changed to ${selectedFont}.`);
  };

  const simulateUpload = () => {
    if (fileInputRef.current) {
        // fileInputRef.current.click(); // Real implementation
    }
    
    setIsUploading(true);
    toast.info("Uploading Asset", "Processing image...");
    
    setTimeout(() => {
      setIsUploading(false);
      const randomAsset = MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)];
      setAssets([randomAsset, ...assets]);
      toast.success("Asset Added", "New brand asset successfully uploaded.");
    }, 1500);
  };

  const removeAsset = (indexToRemove) => {
    setAssets(assets.filter((_, index) => index !== indexToRemove));
    toast.info("Asset Removed", "Asset has been removed from brand guidelines.");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-serif text-white mb-2 flex items-center gap-3">
             <Lock className="w-8 h-8 text-[#d0e17a]" /> 
             Brand Style Lock
          </h1>
          <p className="text-zinc-400 text-sm">
             Elements defined here act as strict constraints for the AI across all generated variants.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="!px-6">
          {isSaving ? 'Locking Brand...' : 'Save & Lock Brand'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
         
         {/* Left Column: Core Identity */}
         <div className="lg:col-span-5 space-y-6">
            <Card className="!p-6 border-[#d0e17a]/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-[#d0e17a]/5 blur-[60px] rounded-full"></div>
               
               <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                 Core Identity <Lock className="w-4 h-4 text-[#d0e17a] opacity-50" />
               </h3>

               <div className="space-y-8">
                  {/* Logo preview */}
                  <div>
                    <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3 block">Logo Mark / Wordmark</label>
                    <div 
                        className="bg-[#EFECE6] rounded-2xl h-48 flex items-center justify-center relative group overflow-hidden border border-white/10 transition-all cursor-pointer"
                        onMouseEnter={() => setIsHoveringLogo(true)}
                        onMouseLeave={() => setIsHoveringLogo(false)}
                        onClick={openLogoModal}
                    >
                        <h1 className="text-5xl font-bold tracking-tight text-[#1a1a1a] transition-transform group-hover:scale-105 duration-300">
                          {logoText}
                        </h1>
                        <div className={`absolute inset-0 bg-black/60 transition-opacity flex items-center justify-center backdrop-blur-sm ${isHoveringLogo ? 'opacity-100' : 'opacity-0'}`}>
                        <span className="text-white text-sm font-medium border border-white/20 px-4 py-2 rounded-full bg-black/40 flex items-center gap-2 shadow-xl">
                            <Upload className="w-4 h-4" /> Edit Logo & Wordmark
                        </span>
                        </div>
                    </div>
                  </div>
                  
                  {/* Colors */}
                  <div>
                    <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3 block">Primary Palette</label>
                    <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
                        <div className="flex justify-between items-center gap-4">
                            {colors.map((color, idx) => (
                                <div key={idx} className="flex flex-col items-center gap-3 w-full">
                                    <div 
                                        className="w-16 h-16 rounded-full shadow-lg border-2 hover:scale-110 transition-transform cursor-pointer relative group flex items-center justify-center"
                                        style={{ backgroundColor: color.hex, borderColor: idx === 0 ? 'rgba(255,255,255,0.2)' : 'transparent' }}
                                        onClick={() => openColorModal(idx)}
                                    >
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-full transition-colors flex items-center justify-center">
                                            <Paintbrush className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-xs text-white font-medium">{color.label}</span>
                                        <span className="block text-[10px] text-zinc-500 font-mono mt-1">{color.hex}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                  </div>

                  {/* Fonts */}
                  <div>
                    <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3 block">Typography</label>
                    <div 
                        className="bg-black/40 rounded-2xl p-8 border border-white/5 flex flex-col justify-center items-center hover:border-white/10 transition-colors cursor-pointer group"
                        onClick={openFontModal}
                    >
                        <div className="text-center">
                        <span className="text-6xl text-[#d0e17a] font-serif group-hover:scale-110 inline-block transition-transform duration-300 drop-shadow-[0_0_15px_rgba(208,225,122,0.2)]">Aa</span>
                        <div className="mt-4 flex flex-col items-center">
                            <p className="text-white font-medium bg-white/5 px-4 py-1.5 rounded-full text-sm flex items-center gap-2 border border-white/10 hover:bg-white/10 transition-colors">
                                {font} <Type className="w-3 h-3 text-zinc-400" />
                            </p>
                            <p className="text-[10px] text-zinc-500 mt-3 max-w-[200px]">Primary display and body font used across all generated variants.</p>
                        </div>
                        </div>
                    </div>
                  </div>

               </div>
            </Card>
         </div>

         {/* Right Column: Assets Grid */}
         <div className="lg:col-span-7 space-y-6">
            <Card className="!p-6 h-full flex flex-col border-[#d0e17a]/10">
               <div className="flex justify-between items-start mb-6">
                   <div>
                       <h3 className="text-lg font-medium text-white mb-1 flex items-center gap-2">
                           Approved Assets <Lock className="w-4 h-4 text-[#d0e17a] opacity-50" />
                       </h3>
                       <p className="text-xs text-zinc-400">Imagery, textures, and lifestyle shots the AI is allowed to sample from.</p>
                   </div>
                   <span className="text-xs text-[#1a1a1a] bg-[#d0e17a] px-3 py-1.5 rounded-md font-bold shadow-lg shadow-[#d0e17a]/20">
                       {assets.length} Assets Locked
                   </span>
               </div>
               
               {/* Hidden file input for simulation */}
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />

               <div className="bg-black/30 rounded-2xl p-6 border border-white/5 flex-1">
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                       
                       {/* Upload Button */}
                       <button 
                         className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all border-2 border-dashed ${isUploading ? 'bg-[#d0e17a]/5 border-[#d0e17a]/30 text-[#d0e17a]' : 'bg-black/50 border-zinc-700/50 hover:border-[#d0e17a]/50 hover:bg-white/5 text-zinc-400'} group relative overflow-hidden`}
                         onClick={simulateUpload}
                         disabled={isUploading}
                       >
                           {isUploading ? (
                               <div className="flex flex-col items-center space-y-3">
                                   <div className="w-8 h-8 rounded-full border-2 border-[#d0e17a]/20 border-t-[#d0e17a] animate-spin"></div>
                                   <span className="text-xs font-medium">Encrypting & Locking...</span>
                               </div>
                           ) : (
                               <>
                                   <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                       <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform duration-300" />
                                   </div>
                                   <span className="text-sm font-medium text-white">Upload Asset</span>
                                   <span className="text-[10px] text-zinc-500 mt-1">PNG, JPG, SVG up to 10MB</span>
                               </>
                           )}
                       </button>

                       {/* Asset Grid */}
                       {assets.map((assetSrc, i) => (
                         <div key={i} className="aspect-square bg-zinc-900 rounded-xl overflow-hidden border border-white/10 relative group hover:border-[#d0e17a]/50 transition-colors shadow-lg">
                           <img src={assetSrc} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={`brand asset ${i}`} />
                           
                           {/* Overlay Actions */}
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
                               <div className="flex justify-end">
                                   <button 
                                      onClick={(e) => { e.stopPropagation(); removeAsset(i); }}
                                      className="w-7 h-7 bg-red-500/80 hover:bg-red-500 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-colors"
                                   >
                                       <X className="w-3.5 h-3.5" />
                                   </button>
                               </div>
                               <div className="flex items-center gap-1.5 text-[#d0e17a]">
                                   <Check className="w-3.5 h-3.5" />
                                   <span className="text-[10px] font-bold uppercase tracking-wider">Locked</span>
                               </div>
                           </div>
                         </div>
                       ))}
                   </div>
               </div>
            </Card>
         </div>

      </div>

      {/* --- MODALS --- */}

      {/* Logo / Wordmark Modal */}
      {isLogoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200 p-4">
          <div className="bg-[#161616] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-xl font-medium text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#d0e17a]" /> Update Brand Identity
              </h3>
              <button onClick={() => setIsLogoModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Left: Logo Upload */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Upload Logo Mark</label>
                  <p className="text-[11px] text-zinc-500 mt-1">Primary visual symbol or icon.</p>
                </div>
                <div onClick={() => toast.info('File Browser', 'Simulating file selection for logo.')} className="h-44 border-2 border-dashed border-zinc-700/60 rounded-xl flex flex-col items-center justify-center hover:border-[#d0e17a] hover:bg-[#d0e17a]/5 transition-all cursor-pointer group bg-black/30">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-[#d0e17a]/20 transition-colors mb-3">
                     <Upload className="w-5 h-5 text-zinc-400 group-hover:text-[#d0e17a]" />
                  </div>
                  <span className="text-sm font-medium text-zinc-300 group-hover:text-white">Click to Browse</span>
                  <span className="text-[10px] text-zinc-600 mt-2">SVG, PNG (Transparent) • Max 5MB</span>
                </div>
              </div>

              {/* Right: Wordmark */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Enter Wordmark</label>
                  <p className="text-[11px] text-zinc-500 mt-1">Text representation of your brand.</p>
                </div>
                <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-4">
                    <input 
                      type="text" 
                      value={tempLogoText} 
                      onChange={(e) => setTempLogoText(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-lg font-bold text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                      placeholder="e.g. AUREX"
                    />
                    <div className="bg-[#EFECE6] h-16 rounded-md flex items-center justify-center border border-white/10 overflow-hidden">
                       <span className="text-zinc-900 font-bold text-2xl truncate px-4">{tempLogoText || 'Preview'}</span>
                    </div>
                </div>
              </div>
            </div>
            
            <div className="p-5 border-t border-white/5 bg-black/40 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setIsLogoModalOpen(false)}>Cancel</Button>
              <Button onClick={saveLogo}>Save Identity</Button>
            </div>
          </div>
        </div>
      )}

      {/* Color Picker Modal */}
      {isColorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200 p-4">
          <div className="bg-[#161616] border border-white/10 rounded-2xl w-full max-w-sm overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/20">
              <h3 className="text-lg font-medium text-white flex items-center gap-2">
                 <Paintbrush className="w-4 h-4 text-[#d0e17a]" />
                 Edit {colors[activeColorIndex]?.label} Color
              </h3>
              <button onClick={() => setIsColorModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            <div className="p-6 space-y-8">
              {/* Preview and Hex Input */}
              <div className="flex items-center gap-5">
                <div 
                  className="w-20 h-20 rounded-2xl border-2 border-white/10 shadow-lg shrink-0 flex items-center justify-center" 
                  style={{ backgroundColor: tempColor || '#000000' }}
                >
                    <span className="text-[10px] font-mono tracking-wider mix-blend-difference text-white/80 opacity-50">PREVIEW</span>
                </div>
                
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Hex Value</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-mono">#</span>
                    <input 
                      type="text" 
                      value={tempColor.replace('#', '')}
                      onChange={(e) => setTempColor('#' + e.target.value)}
                      maxLength={6}
                      className="w-full bg-black/50 border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-white focus:outline-none focus:border-[#d0e17a] font-mono text-sm uppercase transition-colors"
                    />
                  </div>
                </div>
              </div>
              
              {/* Quick Select Palette */}
              <div>
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4 block flex justify-between">
                   <span>Brand Palettes</span>
                   <span className="text-zinc-600">Quick Select</span>
                </label>
                <div className="grid grid-cols-6 gap-2.5">
                  {['#1A1A1A', '#FFFFFF', '#D0E17A', '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E', '#14B8A6'].map(c => (
                    <button 
                      key={c} 
                      onClick={() => setTempColor(c)}
                      className={`w-full aspect-square rounded-lg border-2 transition-transform hover:scale-110 focus:outline-none ${tempColor.toUpperCase() === c ? 'border-white scale-110 shadow-md' : 'border-white/5'}`} 
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-black/40 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setIsColorModalOpen(false)}>Cancel</Button>
              <Button onClick={saveColor}>Apply Color</Button>
            </div>
          </div>
        </div>
      )}

      {/* Typography Modal */}
      {isFontModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200 p-4">
          <div className="bg-[#161616] border border-white/10 rounded-2xl w-full max-w-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-white/5 flex justify-between items-center shrink-0 bg-black/20">
              <div>
                <h3 className="text-xl font-medium text-white flex items-center gap-2">
                   <Type className="w-5 h-5 text-[#d0e17a]" /> Match Brand Typography
                </h3>
                <p className="text-sm text-zinc-400 mt-1">Select the primary typeface for your generated ads.</p>
              </div>
              <button onClick={() => setIsFontModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar bg-black/10">
              {[
                  { name: 'Barlow', type: 'Sans Serif' }, 
                  { name: 'Inter', type: 'Sans Serif' }, 
                  { name: 'Roboto', type: 'Sans Serif' }, 
                  { name: 'Playfair Display', type: 'Serif' }, 
                  { name: 'Space Grotesk', type: 'Sans Serif' }, 
                  { name: 'Montserrat', type: 'Sans Serif' }, 
                  { name: 'Oswald', type: 'Sans Serif' }, 
                  { name: 'Poppins', type: 'Sans Serif' }, 
                  { name: 'Lato', type: 'Sans Serif' }, 
                  { name: 'Merriweather', type: 'Serif' }
              ].map(f => (
                <button 
                  key={f.name}
                  onClick={() => selectFont(f.name)}
                  className={`p-5 rounded-2xl border text-left flex flex-col gap-3 transition-all group ${font === f.name ? 'border-[#d0e17a] bg-[#d0e17a]/5 shadow-[0_0_15px_rgba(208,225,122,0.1)]' : 'border-white/5 bg-black/40 hover:bg-white/5 hover:border-white/20'}`}
                >
                  <div className="flex justify-between items-start">
                     <span className="text-xl text-white font-medium group-hover:text-[#d0e17a] transition-colors" style={{ fontFamily: f.type === 'Serif' ? 'serif' : 'sans-serif' }}>{f.name}</span>
                     <span className="text-[10px] uppercase tracking-wider text-zinc-500 bg-black/50 px-2 py-1 rounded">{f.type}</span>
                  </div>
                  <span className="text-sm text-zinc-400 border-t border-white/5 pt-3 w-full" style={{ fontFamily: f.type === 'Serif' ? 'serif' : 'sans-serif' }}>The quick brown fox jumps over the lazy dog.</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
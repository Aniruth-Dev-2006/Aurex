import React, { useState } from 'react';
import {
  RefreshCw, Download, Check, SlidersHorizontal, MoreVertical,
  Sparkles, MessageSquare, Paintbrush, Lock, Loader2, Edit3,
  Link2, Copy, CheckCheck, Send
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MOCK_IMAGES, API_URL } from '../lib/constants';
import { toast } from '../components/ui/Toast';
import TextEditor from '../components/TextEditor';

// ─── Text preview placement styles ────────────────────────────────────────────
// Each variant card gets one of these, cycling by index.
// All purely CSS — no canvas needed for the preview.
const PLACEMENTS = ['bottom-center', 'top-center', 'center', 'bottom-left', 'top-left'];

function getPlacementClasses(placement) {
  switch (placement) {
    case 'top-center':
      return 'top-0 left-0 right-0 flex flex-col items-center pt-4 text-center px-3';
    case 'center':
      return 'inset-0 flex flex-col items-center justify-center text-center px-3';
    case 'bottom-left':
      return 'bottom-0 left-0 pb-4 pl-4 pr-3 flex flex-col items-start text-left';
    case 'top-left':
      return 'top-0 left-0 pt-4 pl-4 pr-3 flex flex-col items-start text-left';
    case 'bottom-center':
    default:
      return 'bottom-0 left-0 right-0 flex flex-col items-center pb-4 text-center px-3';
  }
}

// Scrim gradient cover — appears where text is to guarantee readability
function ScrimGradient({ placement }) {
  const isTop = placement === 'top-center' || placement === 'top-left';
  const isCenter = placement === 'center';
  if (isCenter) {
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60 pointer-events-none" />
    );
  }
  return (
    <div
      className={`absolute left-0 right-0 h-40 pointer-events-none ${
        isTop
          ? 'top-0 bg-gradient-to-b from-black/80 to-transparent'
          : 'bottom-0 bg-gradient-to-t from-black/90 to-transparent'
      }`}
    />
  );
}

// The actual text overlay preview on each card
function CardTextPreview({ variant, placement, logoText }) {
  return (
    <>
      <ScrimGradient placement={placement} />
      <div className={`absolute ${getPlacementClasses(placement)} z-10 pointer-events-none`}>
        {/* Catchy headline in Bebas Neue */}
        <p
          className="text-white leading-none mb-0.5"
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: '2.2rem',
            letterSpacing: '0.06em',
            textShadow: '0 2px 16px rgba(0,0,0,1), 0 1px 4px rgba(0,0,0,0.95)',
          }}
        >
          {variant.text.replace(/['"]/g, '').toUpperCase()}
        </p>
        {/* Subtitle line from AI copy */}
        {variant.subtitle && (
          <p
            className="text-white/70 leading-snug mb-1"
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: '0.75rem',
              letterSpacing: '0.02em',
              textShadow: '0 1px 8px rgba(0,0,0,0.9)',
            }}
          >
            {variant.subtitle}
          </p>
        )}
        {/* CTA pill */}
        <span
          className="inline-block text-black font-bold rounded-full px-2.5 py-0.5 mt-1.5"
          style={{
            background: '#d0e17a',
            fontSize: '0.68rem',
            letterSpacing: '0.1em',
            lineHeight: 1.5,
          }}
        >
          {(variant.cta || 'SHOP NOW').toUpperCase()}
        </span>
      </div>
      {/* Brand watermark — bottom-right corner */}
      {logoText && (
        <div className="absolute bottom-2 right-2 z-10 pointer-events-none">
          <span
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              color: 'rgba(255,255,255,0.55)',
              textShadow: '0 1px 4px rgba(0,0,0,0.9)',
            }}
          >
            {logoText.toUpperCase()}
          </span>
        </div>
      )}
    </>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────
export const VariantsView = ({ generatedImages = [], productDescription = '', brandSettings, adCopyResults }) => {
  const [activeVariant, setActiveVariant] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [promptText, setPromptText] = useState('Change the background to a sunset beach, keep the product in focus.');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorVariant, setEditorVariant] = useState(null);
  // Stores the exported canvas dataUrl per variant id — replaces the card image + CSS preview
  const [savedImages, setSavedImages] = useState({});

  // ── Tracking Link state ──────────────────────────────────────────────────
  const [productUrl,    setProductUrl]    = useState('');
  const [productName,   setProductName]   = useState(productDescription || '');
  const [productDesc,   setProductDesc]   = useState('');
  const [trackingLink,  setTrackingLink]  = useState(null);  // { trackingUrl, linkId }
  const [isCreating,    setIsCreating]    = useState(false);
  const [isCopied,      setIsCopied]      = useState(false);
  const [isPublishing,  setIsPublishing]  = useState(false);

  const handleGenerateLink = async () => {
    if (!productUrl.trim()) { toast.error('Product URL required', 'Paste the real product link first.'); return; }
    setIsCreating(true);
    try {
      const res  = await fetch(`${API_URL}/api/tracker/links`, {
        method:      'POST',
        credentials: 'include',
        headers:     { 'Content-Type': 'application/json' },
        body:        JSON.stringify({ productUrl: productUrl.trim(), productName: productName.trim() || 'Product', productDesc: productDesc.trim() }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setTrackingLink({ trackingUrl: data.trackingUrl, linkId: data.linkId });
      toast.success('Tracking Link Created!', `Share: ${data.trackingUrl}`);
    } catch (err) {
      toast.error('Failed', err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopy = () => {
    if (!trackingLink) return;
    navigator.clipboard.writeText(trackingLink.trackingUrl);
    setIsCopied(true);
    toast.success('Copied!', 'Tracking link copied to clipboard.');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handlePublishInstagram = async () => {
    const imgSrc = savedImages[activeVariant] || getImageUrl(activeVariant - 1);
    const activeV = variants.find(v => v.id === activeVariant);
    const caption = trackingLink
      ? `${activeV?.text || ''}\n${activeV?.subtitle || ''}\n\n🛒 Get it here: ${trackingLink.trackingUrl}`
      : (activeV?.text || '');

    setIsPublishing(true);
    try {
      // Convert image src → Blob
      const imgRes = await fetch(imgSrc);
      if (!imgRes.ok) throw new Error('Could not load image for upload');
      const blob = await imgRes.blob();
      const form = new FormData();
      form.append('image',   blob, 'variant.jpg');
      form.append('caption', caption);
      form.append('platform', 'instagram');

      const pubRes  = await fetch(`${API_URL}/api/instagram/publish`, {
        method:      'POST',
        credentials: 'include',
        body:        form,
      });
      const pubData = await pubRes.json();
      if (!pubData.success) throw new Error(pubData.message);
      toast.success('Published! 🎉', `Instagram post ID: ${pubData.postId}`);
    } catch (err) {
      toast.error('Publish Failed', err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const variants = [
    { id: 1, tag: 'Urgency',      text: adCopyResults?.[0]?.headline || 'Limited Stock! Grab yours today.',       cta: adCopyResults?.[0]?.cta || 'Shop Now', subtitle: adCopyResults?.[0]?.subtitle || '' },
    { id: 2, tag: 'Social Proof', text: adCopyResults?.[1]?.headline || 'Used by 1,000+ adventurers.',             cta: adCopyResults?.[1]?.cta || 'Shop Now', subtitle: adCopyResults?.[1]?.subtitle || '' },
    { id: 3, tag: 'Emotional',    text: adCopyResults?.[2]?.headline || 'Feel the freedom every day.',             cta: adCopyResults?.[2]?.cta || 'Shop Now', subtitle: adCopyResults?.[2]?.subtitle || '' },
    { id: 4, tag: 'Feature',      text: adCopyResults?.[3]?.headline || '24hr Cold Insulation.',                   cta: adCopyResults?.[3]?.cta || 'Shop Now', subtitle: adCopyResults?.[3]?.subtitle || '' },
  ].slice(0, 2);

  const getImageUrl = (index) => {
    // Each variant slot gets its own dedicated image from the generated set
    if (generatedImages && generatedImages.length > 0) {
      return generatedImages[index % generatedImages.length];
    }
    return MOCK_IMAGES[index % MOCK_IMAGES.length];
  };

  const handleAction = (title, msg) => {
    setIsProcessing(true);
    toast.info('AI Processing', `Running: ${title}...`);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success('Complete', msg || 'Variant successfully updated.');
    }, 2500);
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500 p-8">
      {/* Header row */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif text-white mb-1">Variant Intelligence</h1>
          <p className="text-zinc-400 text-sm">Select a generated angle to refine or lock brand styles</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => handleAction('Regeneration', 'All 2 variants have been regenerated.')}>
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Regenerate All
          </Button>
          <Button onClick={() => toast.success('Exported', 'High-res variant saved to local downloads.')}>
            <Download className="w-4 h-4" /> Export Selected
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-8 min-h-0">

        {/* ── Left: 2×2 variant grid ── */}
        <div className="flex-1 grid grid-cols-2 gap-4 auto-rows-max overflow-y-auto pr-2 custom-scrollbar">
          {variants.map((v, idx) => {
            // Deterministic placement per card — cycles through all 5 options
            const placement = PLACEMENTS[idx % PLACEMENTS.length];
            return (
              <div
                key={v.id}
                onClick={() => setActiveVariant(v.id)}
                className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                  activeVariant === v.id
                    ? 'border-[#d0e17a] shadow-[0_0_20px_rgba(208,225,122,0.15)]'
                    : 'border-transparent hover:border-white/20'
                }`}
              >
                {/* Base image — if user saved from editor, show that exported image */}
                <img
                  src={savedImages[v.id] || getImageUrl(idx)}
                  alt={v.tag}
                  className="w-full h-full object-cover"
                />

                {/* If this variant was saved from editor, hide CSS preview and show a badge */}
                {savedImages[v.id] ? (
                  <div className="absolute bottom-2 left-2 z-20 bg-[#d0e17a] text-black text-[10px] font-bold px-2 py-0.5 rounded-full">
                    ✓ Edited
                  </div>
                ) : (
                  /* ── CSS text overlay preview (scrim + text + CTA + brand watermark) ── */
                  <CardTextPreview variant={v} placement={placement} logoText={brandSettings?.logoText} />
                )}

                {/* Selected tick */}
                {activeVariant === v.id && (
                  <div className="absolute top-3 right-3 bg-[#d0e17a] text-black p-1.5 rounded-full shadow-lg z-20">
                    <Check className="w-4 h-4" />
                  </div>
                )}

                {/* Marketing angle tag — top-left pill */}
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 z-20">
                  <span className="text-xs text-white font-medium">{v.tag}</span>
                </div>

                {/* “Edit Text” hover button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditorVariant({
                      ...v,
                      imageUrl: savedImages[v.id] || getImageUrl(idx),
                      adCopy: adCopyResults?.[idx] || null,
                      cardPlacement: placement,
                    });
                    setEditorOpen(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40 z-30 group"
                >
                  <span className="flex items-center gap-1.5 bg-[#d0e17a] text-black text-xs font-bold px-4 py-2 rounded-full shadow-lg scale-90 group-hover:scale-100 transition-transform">
                    <Edit3 className="w-3.5 h-3.5" /> {savedImages[v.id] ? 'Re-edit Overlay' : 'Edit Text Overlay'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* ── Text Editor full-screen modal ── */}
        {editorOpen && editorVariant && (
          <TextEditor
            imageUrl={editorVariant.imageUrl}
            marketingAngle={editorVariant.tag}
            productDescription={productDescription}
            brandSettings={brandSettings}
            initialAdCopy={editorVariant.adCopy}
            initialPlacement={editorVariant.cardPlacement}
            onClose={() => { setEditorOpen(false); setEditorVariant(null); }}
            onSave={(dataUrl) => {
              setSavedImages(prev => ({ ...prev, [editorVariant.id]: dataUrl }));
              setEditorOpen(false);
              setEditorVariant(null);
              toast.success('Preview Updated', 'Variant card now shows your edited version.');
            }}
          />
        )}

        {/* ── Right: AI Copilot panel ── */}
        <div className="w-full md:w-[420px] flex flex-col shrink-0">
          <Card className="flex-1 flex flex-col !p-0 overflow-hidden shadow-xl border-white/10">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
              <h3 className="text-white font-medium flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#d0e17a]" />
                Refine Variant {activeVariant}
              </h3>
              <MoreVertical
                className="w-4 h-4 text-zinc-400 cursor-pointer"
                onClick={() => toast.info('Options', 'Opening advanced settings...')}
              />
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-8 custom-scrollbar">

              {/* Brand Lock Status */}
              <div
                className="bg-[#181818] border border-[#d0e17a]/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-[#d0e17a] transition-colors"
                onClick={() => toast.info('Brand Locked', 'Current edit respects Global Brand Design Settings.')}
              >
                <div className="p-2 bg-[#d0e17a]/10 rounded-lg">
                  <Lock className="w-5 h-5 text-[#d0e17a]" />
                </div>
                <div>
                  <h4 className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Brand Scope Active</h4>
                  <div className="flex gap-2 items-center">
                    <span className="w-3 h-3 rounded-full bg-[#1a1a1a] border border-white/20" />
                    <span className="w-3 h-3 rounded-full bg-[#ff6e46]" />
                    <span className="text-xs text-white ml-1">Barlow Font</span>
                  </div>
                </div>
              </div>

              {/* AI Copilot */}
              <div className="space-y-4">
                <h4 className="text-sm text-white font-medium border-b border-white/5 pb-2">AI Copilot</h4>
                <div className="relative group">
                  <textarea
                    className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-3 pb-12 text-white text-sm placeholder:text-zinc-600 resize-none min-h-[110px] focus:border-[#d0e17a] focus:ring-1 focus:ring-[#d0e17a] outline-none transition-all"
                    placeholder="Instruct AI to edit this variant..."
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                  />
                  <button
                    className={`absolute bottom-3 right-3 ${isProcessing ? 'bg-zinc-600 cursor-not-allowed' : 'bg-[#d0e17a] hover:bg-[#c2d65f] hover:scale-105 active:scale-95'} text-black p-2 rounded-lg transition-all shadow-lg`}
                    onClick={() => handleAction('Image Edit', `Applying: "${promptText.substring(0, 20)}..."`)}
                    disabled={isProcessing}
                  >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase tracking-wider font-medium">1-Click Actions</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left"
                      onClick={() => handleAction('New Art', 'Inpainted new background scene.')}
                    >
                      <Paintbrush className="w-4 h-4 text-zinc-400" /> Generate New Art
                    </button>
                    <button
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left"
                      onClick={() => handleAction('Rewrite Copy', 'Updated overlay text.')}
                    >
                      <MessageSquare className="w-4 h-4 text-zinc-400" /> Rewrite Copy
                    </button>
                    <button
                      className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs text-white transition-colors text-left col-span-2"
                      onClick={() => handleAction('Enhance Legibility', 'Adjusted text contrast and shadows.')}
                    >
                      <Sparkles className="w-4 h-4 text-purple-400" /> Make text highly readable
                    </button>
                  </div>
                </div>
              </div>

              {/* ── Affiliate Tracking Link ───────────────────────────── */}
              <div className="space-y-4">
                <h4 className="text-sm text-white font-medium border-b border-white/5 pb-2 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#d0e17a]" /> Affiliate Tracking Link
                </h4>

                {!trackingLink ? (
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Product URL (e.g. amazon.com/dp/...)" 
                      value={productUrl}
                      onChange={e => setProductUrl(e.target.value)}
                      className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-3 py-2.5 text-white text-xs placeholder:text-zinc-600 outline-none focus:border-[#d0e17a] transition-all"
                    />
                    <input
                      type="text"
                      placeholder="Product name (shown on landing page)"
                      value={productName}
                      onChange={e => setProductName(e.target.value)}
                      className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-3 py-2.5 text-white text-xs placeholder:text-zinc-600 outline-none focus:border-[#d0e17a] transition-all"
                    />
                    <textarea
                      placeholder="Short description (optional)"
                      value={productDesc}
                      onChange={e => setProductDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-3 py-2 text-white text-xs placeholder:text-zinc-600 resize-none outline-none focus:border-[#d0e17a] transition-all"
                    />
                    <button
                      onClick={handleGenerateLink}
                      disabled={isCreating}
                      className="w-full flex items-center justify-center gap-2 bg-[#d0e17a] hover:bg-[#c2d65f] text-black text-xs font-bold py-2.5 rounded-xl transition-all disabled:opacity-60"
                    >
                      {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
                      {isCreating ? 'Generating...' : 'Generate Tracking Link'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-zinc-900/80 border border-[#d0e17a]/20 rounded-xl p-3">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Your tracking link</p>
                      <p className="text-[#d0e17a] text-xs font-mono break-all leading-relaxed">{trackingLink.trackingUrl}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleCopy}
                        className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs py-2 rounded-xl transition-all"
                      >
                        {isCopied ? <CheckCheck className="w-3.5 h-3.5 text-[#d0e17a]" /> : <Copy className="w-3.5 h-3.5" />}
                        {isCopied ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={() => setTrackingLink(null)}
                        className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 text-xs py-2 rounded-xl transition-all"
                      >
                        New Link
                      </button>
                    </div>
                    {/* Publish to Instagram */}
                    <button
                      onClick={handlePublishInstagram}
                      disabled={isPublishing}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white text-xs font-bold py-2.5 rounded-xl transition-all disabled:opacity-60 shadow-lg"
                    >
                      {isPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      {isPublishing ? 'Publishing...' : 'Publish Variant to Instagram'}
                    </button>
                    <p className="text-[10px] text-zinc-600 text-center">Tracking link auto-appended to caption</p>
                  </div>
                )}
              </div>

            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

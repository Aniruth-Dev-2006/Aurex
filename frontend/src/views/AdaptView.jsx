import React, { useState, useEffect, useRef } from "react";
import {
  Download, CheckCircle2, Send, Instagram, Youtube, Twitter, Facebook,
  Images, ChevronDown, Sparkles, Check, ZoomIn, ZoomOut,
  Crop, Maximize, Wand2,
} from "lucide-react";

const rawApi = (import.meta.env.VITE_API_URL || "").trim();
const inBrowser = typeof window !== "undefined";
const isLocalhost = inBrowser && ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API = isLocalhost
  ? (rawApi ? (/^https?:\/\//i.test(rawApi) ? rawApi : `https://${rawApi}`) : "http://localhost:3000").replace(/\/$/, "")
  : "";

/* ── Platforms ────────────────────────────────────────────────────────────── */
const PLATFORMS = [
  {
    id: "reels", title: "Instagram Reels", sub: "9:16", w: 1080, h: 1920,
    icon: Instagram, ar: 9 / 16, tag: "Short-form vertical",
    overlay: (logo) => (
      <div className="absolute inset-0 flex flex-col justify-between p-3 z-10 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 to-orange-400 border-2 border-white shadow" />
          <span className="text-white text-[11px] font-semibold drop-shadow">{logo}</span>
        </div>
        <div className="flex flex-col items-end gap-2.5 absolute right-2 bottom-16">
          {[["❤️","42K"],["💬","1.2K"]].map(([e,n])=>(
            <div key={e} className="flex flex-col items-center gap-0.5">
              <div className="w-8 h-8 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/20 text-[14px]">{e}</div>
              <span className="text-white text-[9px]">{n}</span>
            </div>
          ))}
        </div>
        <div className="w-full bg-white/15 backdrop-blur rounded-full py-1.5 text-center text-white text-[10px] font-medium border border-white/25">Swipe Up ↑</div>
      </div>
    ),
  },
  {
    id: "post", title: "Instagram Post", sub: "1:1", w: 1080, h: 1080,
    icon: Instagram, ar: 1, tag: "Feed image",
    overlay: (logo) => (
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-4 pb-3 pt-10 z-10 pointer-events-none">
        <p className="text-white text-[11px] font-bold leading-tight">{logo} · New drop ✨</p>
      </div>
    ),
  },
  {
    id: "yt", title: "YouTube Pre-roll", sub: "16:9", w: 1920, h: 1080,
    icon: Youtube, ar: 16 / 9, tag: "Video preroll",
    overlay: (logo) => (
      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between z-10 pointer-events-none">
        <span className="bg-black/75 text-white text-[10px] px-2 py-0.5 rounded">0:07 / 0:30</span>
        <div className="flex gap-1.5">
          <span className="bg-black/75 text-white text-[10px] px-2 py-0.5 rounded">Skip Ad →</span>
          <span className="bg-[#FF0000] text-white text-[10px] font-bold px-2 py-0.5 rounded">{logo}</span>
        </div>
      </div>
    ),
  },
  {
    id: "twitter", title: "X Timeline", sub: "4:5", w: 1080, h: 1350,
    icon: Twitter, ar: 4 / 5, tag: "Timeline image",
    overlay: (logo) => (
      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur rounded-full px-2.5 py-1 z-10 pointer-events-none">
        <span className="text-white text-[10px] font-bold">@{logo.toLowerCase()}</span>
      </div>
    ),
  },
  {
    id: "fb", title: "Facebook Ad", sub: "1.91:1", w: 1200, h: 628,
    icon: Facebook, ar: 1.91, tag: "Wide banner",
    overlay: (logo) => (
      <div className="absolute bottom-0 left-0 right-0 bg-[#1877F2] px-4 py-2 flex items-center justify-between z-10 pointer-events-none">
        <div className="flex-1 min-w-0 mr-3">
          <p className="text-white text-[11px] font-bold uppercase tracking-wider truncate">{logo}</p>
          <p className="text-white/70 text-[9px]">Shop the new collection</p>
        </div>
        <span className="bg-white text-[#1877F2] text-[10px] font-bold px-3 py-1 rounded shrink-0">Shop Now</span>
      </div>
    ),
  },
];

const N = PLATFORMS.length;
const FALLBACKS = [
  "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80",
];

/* ── Toast ────────────────────────────────────────────────────────────────── */
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed top-6 right-6 z-[300] bg-[#d0e17a] text-black px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-[#b8c962]"
      style={{ animation: "fadeSlideIn 0.3s ease-out" }}>
      <Check className="w-5 h-5" />
      <span className="font-semibold text-sm">{msg}</span>
    </div>
  );
}

/* ── Main ─────────────────────────────────────────────────────────────────── */
export function AdaptView({ generatedImages = [], brandSettings = {} }) {
  const logo     = (brandSettings?.logoText || "BRAND").toUpperCase();
  const versions = generatedImages.length > 0 ? generatedImages : FALLBACKS;

  const [selVer, setSelVer]         = useState(0);
  const [verOpen, setVerOpen]       = useState(false);
  const [activeIdx, setActiveIdx]   = useState(0);
  const [toast, setToast]           = useState(null);
  const [publishing, setPub]        = useState(false);
  const [processing, setProcessing] = useState(false);
  const [zoom, setZoom]             = useState(100);
  const dropRef                     = useRef(null);
  const image                       = versions[selVer];
  const fmt                         = PLATFORMS[activeIdx];

  const handleFormatChange = (i) => {
    if (i === activeIdx) return;
    setProcessing(true);
    setActiveIdx(i);
    setTimeout(() => setProcessing(false), 600);
  };

  /* version dropdown outside click */
  useEffect(() => {
    if (!verOpen) return;
    const h = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setVerOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [verOpen]);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 4000); };

  /* Publish the currently-selected image to Instagram (reels / post) */
  const publishAll = async () => {
    const isIg = fmt.id === 'reels' || fmt.id === 'post';

    if (!isIg) {
      // Non-Instagram platforms: mock for now
      setPub(true);
      await new Promise(r => setTimeout(r, 1200));
      setPub(false);
      showToast(`Exported for ${fmt.title}`);
      return;
    }

    /* ── Instagram publish ──────────────────────────────────────────── */
    setPub(true);
    try {
      // 1. Fetch the image (works for data URLs and https URLs)
      const imgRes = await fetch(image);
      if (!imgRes.ok) throw new Error('Could not fetch image for publishing');
      const imgBlob = await imgRes.blob();

      // 2. Build FormData — file + caption
      const caption = brandSettings?.lastPrompt
        ? `${brandSettings.lastPrompt}\n\n#ad #aurex`
        : '#ad #aurex';

      const form = new FormData();
      form.append('image', imgBlob, 'ad.jpg');
      form.append('caption', caption);
      form.append('platform', fmt.id);

      // 3. POST to Express backend
      const res  = await fetch(`${API}/api/instagram/publish`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json();

      if (!data.success) throw new Error(data.message || 'Publish failed');
      showToast(`✓ Published to ${fmt.title}!`);
    } catch (err) {
      showToast(`✗ ${err.message}`);
    } finally {
      setPub(false);
    }
  };

  return (
    <div className="absolute inset-0 flex bg-[#050505] text-zinc-100 overflow-hidden">

      {/* ═══════════════ LEFT SIDEBAR ═══════════════ */}
      <div className="w-[300px] bg-[#0a0a0a] border-r border-white/5 flex flex-col z-20 shrink-0 shadow-2xl">

        {/* Sidebar header */}
        <div className="h-14 flex items-center justify-between px-5 border-b border-white/5">
          <span className="font-serif text-2xl tracking-wide text-white">Smart Resize</span>
          <span className="text-[10px] uppercase tracking-widest text-[#d0e17a] font-medium border border-[#d0e17a]/30 px-2 py-1 rounded-full bg-[#d0e17a]/10">
            {N} formats
          </span>
        </div>

        {/* Source asset / Version picker */}
        <div className="p-4 border-b border-white/5">
          <div className="text-[10px] text-zinc-500 font-medium mb-2.5 uppercase tracking-widest">Source Asset</div>
          <div ref={dropRef} className="relative">
            <button onClick={() => setVerOpen(o => !o)}
              className="w-full flex items-center gap-3 bg-white/[0.02] p-2.5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
              <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/5">
                <img src={image} className="w-full h-full object-cover" alt="Source" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm text-white truncate font-medium">Version {selVer + 1}</div>
                <div className="text-[11px] text-zinc-500">{versions.length} variant{versions.length !== 1 ? "s" : ""} available</div>
              </div>
              <ChevronDown className={"w-4 h-4 text-zinc-500 transition-transform shrink-0 " + (verOpen ? "rotate-180" : "")} />
            </button>
            {verOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#0f0f0f] border border-white/10 rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.9)] z-[150] overflow-hidden">
                <div className="p-2 grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto">
                  {versions.map((src, vi) => (
                    <button key={vi} onClick={() => { setSelVer(vi); setVerOpen(false); }}
                      className={"relative rounded-lg overflow-hidden border-2 transition-all " +
                        (selVer === vi ? "border-[#d0e17a] shadow-[0_0_12px_rgba(208,225,122,0.3)]" : "border-transparent hover:border-white/15")}
                      style={{ aspectRatio: "1" }}>
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <span className={"absolute bottom-0.5 left-0.5 text-[8px] font-bold px-1.5 py-0.5 rounded " +
                        (selVer === vi ? "bg-[#d0e17a] text-black" : "bg-black/70 text-white")}>V{vi+1}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Format list */}
        <div className="flex-1 overflow-y-auto p-4" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
          <div className="text-[10px] text-zinc-500 font-medium mb-2.5 uppercase tracking-widest">Target Formats</div>
          <div className="space-y-1.5">
            {PLATFORMS.map((p, i) => {
              const Icon = p.icon;
              const isActive = i === activeIdx;
              return (
                <button key={p.id} onClick={() => handleFormatChange(i)}
                  className={"w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left border " +
                    (isActive
                      ? "bg-[#d0e17a]/10 border-[#d0e17a]/30"
                      : "bg-transparent border-transparent hover:bg-white/[0.03] hover:border-white/5")}>
                  <div className={"w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all " +
                    (isActive ? "bg-[#d0e17a] text-black shadow-[0_0_15px_rgba(208,225,122,0.3)]" : "bg-white/5 text-zinc-400")}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={"text-sm font-medium transition-colors " + (isActive ? "text-[#d0e17a]" : "text-zinc-200")}>
                      {p.title}
                    </div>
                    <div className="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
                      <span className="bg-white/10 px-1.5 rounded text-[10px] font-mono">{p.sub}</span>
                      <span>{p.tag}</span>
                    </div>
                  </div>
                  {isActive && <Check className="w-4 h-4 text-[#d0e17a] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar footer — actions */}
        <div className="p-4 border-t border-white/5 space-y-2.5">
          <button onClick={() => showToast("Exporting all " + N + " formats to ZIP…")}
            className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all">
            <Download className="w-4 h-4" /> Download All
          </button>
          <button onClick={publishAll} disabled={publishing}
            className="w-full bg-[#d0e17a] hover:bg-[#c2d46a] text-black px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(208,225,122,0.15)] disabled:opacity-50">
            {publishing
              ? <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />Publishing…</>
              : <><Send className="w-4 h-4" /> Publish All</>}
          </button>
        </div>
      </div>

      {/* ═══════════════ MAIN CANVAS ═══════════════ */}
      <div className="flex-1 flex flex-col relative overflow-hidden">

        {/* Dot grid bg */}
        <div className="absolute inset-0 z-0 opacity-[0.08] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at center, #333 1px, transparent 1px)", backgroundSize: "24px 24px" }} />

        {/* Top bar — zoom + AI badge */}
        <div className="h-12 flex items-center justify-between px-6 z-10 shrink-0 bg-gradient-to-b from-[#0a0a0a]/90 to-transparent">
          <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-lg p-0.5">
            <button className="p-1.5 text-zinc-400 hover:text-white rounded-md hover:bg-white/10 transition-colors"
              onClick={() => setZoom(z => Math.max(50, z - 25))}>
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-zinc-300 w-10 text-center select-none">{zoom}%</span>
            <button className="p-1.5 text-zinc-400 hover:text-white rounded-md hover:bg-white/10 transition-colors"
              onClick={() => setZoom(z => Math.min(200, z + 25))}>
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="flex items-center gap-2 text-[11px] text-zinc-400 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <Sparkles className="w-3 h-3 text-[#d0e17a]" /> Auto-framed by AI
          </span>
        </div>

        {/* Canvas area */}
        <main className="flex-1 relative z-10 flex items-center justify-center overflow-hidden p-10">
          <div className="relative transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex items-center justify-center"
            style={{
              aspectRatio: fmt.ar,
              height: fmt.ar < 1 ? "100%" : "auto",
              width: fmt.ar >= 1 ? "100%" : "auto",
              maxHeight: "100%",
              maxWidth: "100%",
              transform: `scale(${zoom / 100})`,
            }}>

            {/* The card */}
            <div className="w-full h-full relative bg-black rounded-sm overflow-hidden shadow-2xl">
              <img src={image} alt={fmt.title} draggable={false}
                className={"w-full h-full object-cover transition-all duration-700 ease-out " +
                  (processing ? "scale-105 blur-sm brightness-75" : "scale-100 blur-0 brightness-100")} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
              {fmt.overlay(logo)}

              {/* Processing scan line */}
              {processing && (
                <div className="absolute inset-0 overflow-hidden rounded-sm pointer-events-none">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-[#d0e17a] shadow-[0_0_15px_#d0e17a]"
                    style={{ animation: "scan 1.5s ease-in-out infinite" }} />
                </div>
              )}
            </div>

            {/* Dimension labels */}
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-mono text-zinc-500 bg-[#111] px-2 py-0.5 rounded border border-white/5 whitespace-nowrap">
              {fmt.w}px
            </div>
            <div className="absolute top-1/2 -right-10 -translate-y-1/2 text-[10px] font-mono text-zinc-500 bg-[#111] px-2 py-0.5 rounded border border-white/5 whitespace-nowrap"
              style={{ writingMode: "vertical-rl" }}>
              {fmt.h}px
            </div>

            {/* Crop border + corner handles */}
            <div className="absolute inset-0 border border-[#d0e17a]/30 pointer-events-none rounded-sm" />
            {["-top-1 -left-1","-top-1 -right-1","-bottom-1 -left-1","-bottom-1 -right-1"].map((pos, k) => (
              <div key={k} className={`absolute ${pos} w-2.5 h-2.5 bg-[#111] border border-[#d0e17a] pointer-events-none`} />
            ))}
          </div>
        </main>

        {/* Bottom toolbar */}
        <div className="shrink-0 flex justify-center py-4 z-20">
          <div className="bg-[#1a1a1a]/90 backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-2xl flex items-center gap-1.5">

            {/* Active format info */}
            <div className="px-4 py-2 flex flex-col items-center border-r border-white/10 pr-5 mr-1">
              <span className="text-white font-medium text-sm">{fmt.title}</span>
              <span className="text-zinc-500 text-[11px]">{fmt.sub} Ratio</span>
            </div>

            <button onClick={() => showToast("Published to " + fmt.title)}
              className="bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 shadow-lg ml-1">
              <Send className="w-4 h-4" /> Publish
            </button>
          </div>
        </div>
      </div>

      <Toast msg={toast} />

      {/* Inline keyframes */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}

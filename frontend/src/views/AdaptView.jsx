import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Download, CheckCircle2, Send, Instagram, Youtube,
  Twitter, Facebook, Hash, Type, AlignLeft, Calendar,
  Globe, Lock, Images, Sparkles, ChevronDown, ChevronUp,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────────── */
const PLATFORMS = [
  {
    id: "reels", title: "Instagram Reels", sub: "9 : 16  ·  Vertical",
    icon: Instagram, accent: "#e91e8c", gradient: "from-pink-500 via-fuchsia-500 to-purple-600",
    ar: 9 / 16, badge: "Reels",
    overlayFn: (logo) => (
      <div className="absolute inset-0 flex flex-col justify-between p-3 z-10 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 to-orange-400 border-2 border-white shadow-lg" />
          <span className="text-white text-[11px] font-semibold drop-shadow-md">{logo}</span>
        </div>
        <div className="flex flex-col items-end gap-3 absolute right-2 bottom-16">
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">❤️</div>
            <span className="text-white text-[9px]">42K</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">💬</div>
            <span className="text-white text-[9px]">1.2K</span>
          </div>
        </div>
        <div className="w-full bg-white/15 backdrop-blur-md rounded-full py-1.5 text-center text-white text-[10px] font-medium border border-white/25">Swipe Up ↑</div>
      </div>
    ),
  },
  {
    id: "post", title: "Instagram Post", sub: "1 : 1  ·  Square",
    icon: Instagram, accent: "#833ab4", gradient: "from-fuchsia-500 to-pink-500",
    ar: 1, badge: "Feed",
    overlayFn: (logo) => (
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pb-3 pt-10 z-10 pointer-events-none">
        <p className="text-white text-sm font-semibold"><span className="font-bold">{logo}</span> · New drop ✨</p>
      </div>
    ),
  },
  {
    id: "yt", title: "YouTube Pre-roll", sub: "16 : 9  ·  Landscape",
    icon: Youtube, accent: "#FF0000", gradient: "from-red-500 to-red-700",
    ar: 16 / 9, badge: "Pre-roll",
    overlayFn: (logo) => (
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
    id: "twitter", title: "X / Twitter", sub: "4 : 5  ·  Portrait",
    icon: Twitter, accent: "#1DA1F2", gradient: "from-sky-400 to-blue-600",
    ar: 4 / 5, badge: "Post",
    overlayFn: (logo) => (
      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-2.5 py-1 z-10 pointer-events-none">
        <span className="text-white text-[10px] font-bold">@{logo.toLowerCase()}</span>
      </div>
    ),
  },
  {
    id: "fb", title: "Facebook Ad", sub: "1.91 : 1  ·  Wide",
    icon: Facebook, accent: "#1877F2", gradient: "from-blue-600 to-blue-800",
    ar: 1.91, badge: "Sponsored",
    overlayFn: (logo) => (
      <div className="absolute bottom-0 left-0 right-0 bg-[#1877F2] px-4 py-2 flex items-center justify-between z-10 pointer-events-none">
        <div>
          <p className="text-white text-[11px] font-bold uppercase tracking-wider">{logo}</p>
          <p className="text-white/70 text-[10px]">Shop the new collection</p>
        </div>
        <span className="bg-white text-[#1877F2] text-[10px] font-bold px-3 py-1 rounded">Shop Now</span>
      </div>
    ),
  },
];

const FALLBACKS = [
  "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80",
];

/* ─── Toast ──────────────────────────────────────────────────────────────── */
function InlineToast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-8 right-8 z-[200] bg-[#d0e17a] text-black px-6 py-3.5 rounded-2xl shadow-[0_10px_40px_rgba(208,225,122,0.35)] flex items-center gap-3 font-semibold text-sm">
      <CheckCircle2 className="w-5 h-5 shrink-0" />{message}
    </div>
  );
}

/* ─── Platform card preview ──────────────────────────────────────────────── */
function PlatformCard({ fmt, image, logo }) {
  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#111] border border-white/8 shadow-[0_32px_80px_rgba(0,0,0,0.8)]">
      <img src={image} alt={fmt.title} draggable={false} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent z-10 pointer-events-none" />
      {fmt.overlayFn(logo)}
      <div className="absolute inset-[14px] border border-white/20 border-dashed rounded-xl z-20 pointer-events-none opacity-20" />
    </div>
  );
}

/* ─── Editable field ─────────────────────────────────────────────────────── */
function Field({ label, icon: Icon, rows, placeholder, value, onChange, mono }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
        <Icon className="w-3.5 h-3.5" />{label}
      </label>
      {rows === 1
        ? <input type="text" placeholder={placeholder} value={value} onChange={onChange}
            className={"w-full bg-white/[0.04] border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-[#d0e17a]/40 transition-colors" + (mono ? " font-mono" : "")} />
        : <textarea rows={rows} placeholder={placeholder} value={value} onChange={onChange}
            className="w-full bg-white/[0.04] border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-[#d0e17a]/40 transition-colors resize-none leading-relaxed" />}
    </div>
  );
}

/* ─── Main view ──────────────────────────────────────────────────────────── */
export function AdaptView({ generatedImages = [], brandSettings = {} }) {
  const logo     = (brandSettings?.logoText || "BRAND").toUpperCase();
  const versions = generatedImages.length > 0 ? generatedImages : FALLBACKS;

  const [selectedVersion, setSelectedVersion] = useState(0);
  const [versionOpen, setVersionOpen]         = useState(false);
  const selectedImage = versions[selectedVersion];

  const [activeIndex, setActiveIndex] = useState(0);
  const [toastMsg, setToastMsg]       = useState(null);
  const [publishing, setPublishing]   = useState(null);
  const [editFields, setEditFields]   = useState(
    PLATFORMS.reduce((acc, p) => ({
      ...acc,
      [p.id]: { caption: "", tagline: "", description: "", hashtags: "", schedule: "", visibility: "public" },
    }), {})
  );

  const scrollRef   = useRef(null);
  const sectionRefs = useRef([]);
  const dropdownRef = useRef(null);

  /* version dropdown outside-click */
  useEffect(() => {
    if (!versionOpen) return;
    const h = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setVersionOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [versionOpen]);

  /* IntersectionObserver — highlight nav rail on scroll */
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const idx = sectionRefs.current.indexOf(en.target);
            if (idx !== -1) setActiveIndex(idx);
          }
        });
      },
      { root, threshold: 0.55 }
    );
    sectionRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const scrollTo = useCallback((idx) => {
    sectionRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const showToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 3000); };

  const handlePublish = async (fmt) => {
    setPublishing(fmt.id);
    await new Promise((r) => setTimeout(r, 1200));
    setPublishing(null);
    showToast("Published to " + fmt.title);
  };

  const handlePublishAll = async () => {
    setPublishing("all");
    await new Promise((r) => setTimeout(r, 1800));
    setPublishing(null);
    showToast("Published to all " + PLATFORMS.length + " platforms");
  };

  const setField = (pid, field, val) =>
    setEditFields((p) => ({ ...p, [pid]: { ...p[pid], [field]: val } }));

  /* ────────────────────────────────────────────────────────────────────── */
  return (
    <div className="absolute inset-0 flex flex-col bg-[#050505] text-white overflow-hidden">

      {/* Noise */}
      <div className="absolute inset-0 opacity-[0.022] pointer-events-none z-0"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="relative z-30 shrink-0 px-6 py-4 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold tracking-tight">Smart Resize</h1>

          <div ref={dropdownRef} className="relative">
            <button onClick={() => setVersionOpen((o) => !o)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10 transition-all text-xs">
              <Images className="w-3.5 h-3.5 text-zinc-400" />
              <img src={selectedImage} alt="" className="w-5 h-5 rounded object-cover" />
              <span className="font-medium">V{selectedVersion + 1}</span>
              <ChevronDown className={"w-3.5 h-3.5 text-zinc-400 transition-transform " + (versionOpen ? "rotate-180" : "")} />
            </button>
            {versionOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-52 bg-[#111] border border-white/10 rounded-xl shadow-2xl z-[150] overflow-hidden">
                <div className="px-3 py-2 border-b border-white/5">
                  <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Select Version</p>
                </div>
                <div className="p-2 grid grid-cols-3 gap-1.5 max-h-64 overflow-y-auto">
                  {versions.map((src, vi) => (
                    <button key={vi} onClick={() => { setSelectedVersion(vi); setVersionOpen(false); }}
                      className={"relative rounded-lg overflow-hidden border-2 transition-all " + (selectedVersion === vi ? "border-[#d0e17a] shadow-[0_0_10px_rgba(208,225,122,0.3)]" : "border-transparent hover:border-white/20")}
                      style={{ aspectRatio: "1/1" }}>
                      <img src={src} alt={"V" + (vi + 1)} className="w-full h-full object-cover" />
                      <div className={"absolute inset-0 " + (selectedVersion === vi ? "bg-[#d0e17a]/10" : "bg-black/20")} />
                      <span className={"absolute bottom-1 left-1 text-[9px] font-bold px-1 py-0.5 rounded " + (selectedVersion === vi ? "bg-[#d0e17a] text-black" : "bg-black/70 text-white")}>V{vi + 1}</span>
                      {vi === 0 && generatedImages.length > 0 && <Sparkles className="absolute top-1 right-1 w-2.5 h-2.5 text-[#d0e17a]" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => showToast("Export package ready")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10 transition-all text-sm">
            <Download className="w-4 h-4" /> Export Package
          </button>
          <button onClick={handlePublishAll} disabled={!!publishing}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#d0e17a] hover:bg-[#bfd45e] active:scale-95 text-black font-semibold text-sm transition-all disabled:opacity-60 shadow-[0_0_24px_rgba(208,225,122,0.22)]">
            {publishing === "all"
              ? <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Publishing…</>
              : <><Send className="w-4 h-4" /> Publish All</>}
          </button>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden min-h-0">

        {/* Left nav rail */}
        <nav className="relative z-20 shrink-0 w-[72px] flex flex-col items-center justify-center gap-1 border-r border-white/5 bg-black/20 py-6">
          {PLATFORMS.map((fmt, i) => {
            const active = i === activeIndex;
            return (
              <button key={fmt.id} onClick={() => scrollTo(i)} title={fmt.title}
                className="group relative flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl transition-all w-14">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-full transition-all duration-300"
                  style={{ background: active ? fmt.accent : "transparent" }} />
                <div className={"w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border " +
                  (active ? "border-white/15" : "border-transparent bg-transparent group-hover:bg-white/5 group-hover:border-white/10")}
                  style={active ? { background: fmt.accent + "22", boxShadow: "0 0 16px " + fmt.accent + "33" } : {}}>
                  <fmt.icon className="w-4 h-4 transition-colors" color={active ? fmt.accent : "#71717a"} />
                </div>
                <span className={"text-[8px] font-semibold tracking-wide transition-colors leading-tight text-center " +
                  (active ? "text-zinc-200" : "text-zinc-600 group-hover:text-zinc-400")}>
                  {fmt.badge}
                </span>
              </button>
            );
          })}
          <div className="absolute bottom-5 flex flex-col items-center gap-0.5 opacity-25 pointer-events-none">
            <ChevronUp className="w-3 h-3 text-zinc-500" />
            <ChevronDown className="w-3 h-3 text-zinc-500" />
          </div>
        </nav>

        {/* Scroll container — snap per section */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-scroll"
          style={{ scrollSnapType: "y mandatory" }}>

          {PLATFORMS.map((fmt, i) => {
            const fields      = editFields[fmt.id];
            const isPublishing = publishing === fmt.id;

            return (
              <section
                key={fmt.id}
                ref={(el) => { sectionRefs.current[i] = el; }}
                className="relative flex items-stretch"
                style={{ height: "100%", scrollSnapAlign: "start", minHeight: 0 }}>

                {/* Ambient glow */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  <div className="absolute rounded-full blur-[200px] opacity-[0.07] transition-all duration-1000"
                    style={{ width: 700, height: 500, left: "30%", top: "50%", transform: "translate(-50%,-50%)", background: fmt.accent }} />
                </div>

                {/* ── Left: image preview ────────────────────────────── */}
                <div className="flex-1 flex flex-col items-center justify-center px-10 pb-10 pt-6 gap-5 relative min-w-0">

                  {/* Platform label */}
                  <div className="self-start flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-xl px-3 py-2 backdrop-blur-sm">
                      <fmt.icon className="w-4 h-4" style={{ color: fmt.accent }} />
                      <span className="text-sm font-semibold text-white">{fmt.title}</span>
                      <span className={"ml-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-gradient-to-r text-white " + fmt.gradient}>{fmt.badge}</span>
                    </div>
                    <span className="text-zinc-600 text-xs font-medium">{fmt.sub}</span>
                  </div>

                  {/* Card — aspect-ratio box that fills available height */}
                  <div className="flex-1 flex items-center justify-center w-full min-h-0">
                    <div style={{ aspectRatio: fmt.ar, maxHeight: "100%", maxWidth: "100%", height: "100%" }}>
                      <PlatformCard fmt={fmt} image={selectedImage} logo={logo} />
                    </div>
                  </div>

                  {/* Dot progress */}
                  <div className="self-start flex items-center gap-3">
                    <span className="text-zinc-700 text-[11px] font-medium tabular-nums">{i + 1} / {PLATFORMS.length}</span>
                    <div className="flex gap-1.5">
                      {PLATFORMS.map((_, di) => (
                        <button key={di} onClick={() => scrollTo(di)}
                          className={"h-1 rounded-full transition-all duration-500 " +
                            (di === activeIndex ? "w-6 bg-[#d0e17a]" : "w-2 bg-white/15 hover:bg-white/30")} />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="w-px bg-white/5 shrink-0 my-12" />

                {/* ── Right: copy + publish panel ───────────────────── */}
                <div className="w-[360px] shrink-0 flex flex-col overflow-y-auto py-8 px-7 gap-5">

                  {/* Heading */}
                  <div className="flex items-center gap-3 pb-4 border-b border-white/6">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center border"
                      style={{ background: fmt.accent + "1a", borderColor: fmt.accent + "40" }}>
                      <fmt.icon className="w-[18px] h-[18px]" style={{ color: fmt.accent }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{fmt.title}</p>
                      <p className="text-[10px] text-zinc-500">{fmt.sub}</p>
                    </div>
                  </div>

                  {/* Copy fields */}
                  <Field label="Caption"     icon={Type}      rows={3} placeholder="Write a short caption…"
                    value={fields.caption}     onChange={(e) => setField(fmt.id, "caption",     e.target.value)} />
                  <Field label="Tagline"     icon={AlignLeft} rows={1} placeholder="Your brand tagline…"
                    value={fields.tagline}     onChange={(e) => setField(fmt.id, "tagline",     e.target.value)} />
                  <Field label="Description" icon={AlignLeft} rows={3} placeholder="Longer ad copy…"
                    value={fields.description} onChange={(e) => setField(fmt.id, "description", e.target.value)} />
                  <Field label="Hashtags"    icon={Hash}      rows={1} placeholder="#brand #campaign" mono
                    value={fields.hashtags}    onChange={(e) => setField(fmt.id, "hashtags",    e.target.value)} />

                  {/* Schedule */}
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
                      <Calendar className="w-3.5 h-3.5" /> Schedule
                    </label>
                    <input type="datetime-local" value={fields.schedule}
                      onChange={(e) => setField(fmt.id, "schedule", e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/8 rounded-xl px-4 py-2.5 text-sm text-zinc-300 focus:outline-none focus:border-[#d0e17a]/40 transition-colors"
                      style={{ colorScheme: "dark" }} />
                    <p className="text-[10px] text-zinc-700">Leave empty to publish immediately.</p>
                  </div>

                  {/* Visibility */}
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
                      <Globe className="w-3.5 h-3.5" /> Visibility
                    </label>
                    <div className="flex gap-2">
                      {["public", "followers", "private"].map((v) => (
                        <button key={v} onClick={() => setField(fmt.id, "visibility", v)}
                          className={"flex-1 py-2 rounded-xl text-xs font-medium border transition-all capitalize " +
                            (fields.visibility === v
                              ? "bg-[#d0e17a]/10 border-[#d0e17a]/40 text-[#d0e17a]"
                              : "bg-white/[0.03] border-white/8 text-zinc-500 hover:text-white")}>
                          {v === "private" && <Lock className="w-3 h-3 inline mr-1" />}{v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Spacer pushes publish button to bottom */}
                  <div className="flex-1" />

                  {/* Publish */}
                  <div className="flex flex-col gap-2 pt-4 border-t border-white/6">
                    <button onClick={() => handlePublish(fmt)} disabled={!!publishing}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#d0e17a] hover:bg-[#bfd45e] active:scale-[0.98] text-black font-semibold text-sm transition-all disabled:opacity-50 shadow-[0_0_24px_rgba(208,225,122,0.18)]">
                      {isPublishing
                        ? <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Publishing…</>
                        : <><Send className="w-4 h-4" /> Publish to {fmt.title}</>}
                    </button>
                    {fields.schedule && (
                      <button className="w-full py-2.5 rounded-xl border border-white/10 text-zinc-400 hover:text-white text-sm transition-all">
                        <Calendar className="w-4 h-4 inline mr-1.5" /> Schedule Post
                      </button>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <InlineToast message={toastMsg} />
    </div>
  );
}

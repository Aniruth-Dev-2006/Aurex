import React, { useState } from "react";
import {
  User, Palette, CreditCard, Link2, Upload, Lock,
  CheckCircle2, AlertCircle,
  Instagram, Youtube, Twitter, Facebook, Linkedin,
  BarChart2, Zap, Globe,
} from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { toast } from "../components/ui/Toast";

// ─── Social platform definitions ─────────────────────────────────────────────
const SOCIAL_PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    color: "#E1306C",
    gradient: "from-pink-500 via-fuchsia-500 to-purple-600",
    features: ["Feed Posts", "Reels", "Stories"],
    authType: "oauth",
  },
  {
    id: "meta_ads",
    name: "Meta Ads",
    icon: BarChart2,
    color: "#1877F2",
    gradient: "from-blue-500 to-blue-700",
    features: ["Campaigns", "Ad Sets", "A/B Testing"],
    authType: "business",
    badge: "Business",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: Facebook,
    color: "#1877F2",
    gradient: "from-blue-600 to-blue-800",
    features: ["Page Posts", "Stories", "Reels"],
    authType: "oauth",
  },
  {
    id: "twitter",
    name: "X / Twitter",
    icon: Twitter,
    color: "#1DA1F2",
    gradient: "from-sky-400 to-blue-600",
    features: ["Tweets", "Media Cards", "Promoted Posts"],
    authType: "oauth",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: Youtube,
    color: "#FF0000",
    gradient: "from-red-500 to-red-700",
    features: ["Video Ads", "Thumbnails", "Shorts"],
    authType: "google",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    color: "#0A66C2",
    gradient: "from-blue-600 to-sky-700",
    features: ["Sponsored Content", "Document Ads", "Carousel"],
    authType: "oauth",
    badge: "B2B",
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: Zap,
    color: "#010101",
    gradient: "from-zinc-700 to-zinc-900",
    features: ["In-Feed Ads", "TopView", "Spark Ads"],
    authType: "oauth",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    icon: Globe,
    color: "#E60023",
    gradient: "from-rose-500 to-red-700",
    features: ["Promoted Pins", "Shopping Ads", "Story Pins"],
    authType: "oauth",
  },
];

// ─── Single platform row ────────────────────────────────────────────────────
function PlatformRow({ platform, connected, onToggle, connecting }) {
  const Icon = platform.icon;
  const isConnecting = connecting === platform.id;

  return (
    <div className={`flex items-center gap-4 px-5 py-4 border-b border-white/5 transition-colors last:border-0 ${connected ? 'bg-white/[0.02]' : 'hover:bg-white/[0.015]'}`}>
      {/* icon */}
      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-zinc-400" />
      </div>

      {/* name + features */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">{platform.name}</span>
          {platform.badge && (
            <span className="text-[10px] text-zinc-500 border border-white/10 px-1.5 py-px rounded">{platform.badge}</span>
          )}
        </div>
        <p className="text-[11px] text-zinc-600 mt-0.5 truncate">{platform.features.join(' · ')}</p>
      </div>

      {/* status */}
      <div className="flex items-center gap-1.5 w-28 shrink-0">
        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${connected ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
        <span className={`text-xs ${connected ? 'text-emerald-400' : 'text-zinc-600'}`}>
          {connected ? 'Connected' : 'Not connected'}
        </span>
      </div>

      {/* action */}
      {connected ? (
        <button
          onClick={() => onToggle(platform.id)}
          className="text-xs text-zinc-500 hover:text-white border border-white/8 hover:border-white/20 px-3 py-1.5 rounded-lg transition-all shrink-0"
        >
          Disconnect
        </button>
      ) : (
        <button
          onClick={() => onToggle(platform.id)}
          disabled={isConnecting}
          className="flex items-center gap-1.5 text-xs font-medium text-white border border-white/12 hover:border-[#d0e17a]/50 hover:text-[#d0e17a] px-3 py-1.5 rounded-lg transition-all shrink-0 disabled:opacity-50"
        >
          {isConnecting ? (
            <><span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> Connecting…</>
          ) : (
            <><Link2 className="w-3 h-3" /> Connect</>
          )}
        </button>
      )}
    </div>
  );
}

// ─── Integrations tab content ──────────────────────────────────────────────────
function IntegrationsPanel() {
  const [connected, setConnected] = useState(new Set(["instagram", "meta_ads"]));
  const [connecting, setConnecting] = useState(null);

  const toggle = async (id) => {
    if (connected.has(id)) {
      setConnected((p) => { const n = new Set(p); n.delete(id); return n; });
      toast.info("Disconnected", `${SOCIAL_PLATFORMS.find(p => p.id === id)?.name} disconnected.`);
      return;
    }
    setConnecting(id);
    await new Promise((r) => setTimeout(r, 1400));
    setConnecting(null);
    setConnected((p) => new Set([...p, id]));
    toast.success("Connected", `${SOCIAL_PLATFORMS.find(p => p.id === id)?.name} is ready to publish.`);
  };

  const connectedCount = connected.size;

  return (
    <div className="space-y-7 animate-in fade-in duration-300">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white mb-1">Integrations</h1>
          <p className="text-zinc-500 text-sm">Connect publishing accounts for Smart Resize automation.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[#d0e17a] font-semibold">{connectedCount}</span>
          <span className="text-zinc-600">/ {SOCIAL_PLATFORMS.length} connected</span>
        </div>
      </div>

      {/* Progress */}
      <div className="h-px bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#d0e17a] rounded-full transition-all duration-700"
          style={{ width: `${(connectedCount / SOCIAL_PLATFORMS.length) * 100}%` }}
        />
      </div>

      {/* Platform list */}
      <div className="rounded-xl border border-white/8 overflow-hidden bg-[#111]">
        {SOCIAL_PLATFORMS.map((platform) => (
          <PlatformRow
            key={platform.id}
            platform={platform}
            connected={connected.has(platform.id)}
            onToggle={toggle}
            connecting={connecting}
          />
        ))}
      </div>

      <p className="text-[11px] text-zinc-700 leading-relaxed">
        All OAuth tokens are encrypted at rest and never shared. Disconnect anytime from this page or from each platform's security settings.
      </p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export const SettingsView = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Settings Saved", "Your configuration has been updated.");
    }, 800);
  };

  const tabs = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "integrations", label: "Integrations", icon: Link2 },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "billing", label: "Billing & Plans", icon: CreditCard },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 animate-in fade-in duration-500">
      {/* Sidebar nav */}
      <div className="w-full md:w-64 shrink-0 space-y-1">
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4 px-4">Settings</h2>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm ${
                activeTab === tab.id
                  ? "bg-white/10 text-white font-medium border border-white/5"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {activeTab === "integrations" && <IntegrationsPanel />}

        {activeTab === "profile" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h1 className="text-3xl font-semibold text-white mb-1">My Profile</h1>
                <p className="text-zinc-400 text-sm">Manage your personal information and preferences.</p>
              </div>
              <Button onClick={handleSave} disabled={isSaving} className="!px-6">
                {isSaving ? "Saving…" : "Save Changes"}
              </Button>
            </div>

            <Card className="!p-8 max-w-2xl">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-white/10 overflow-hidden relative group cursor-pointer">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80"
                    alt="User"
                    className="w-full h-full object-cover group-hover:opacity-50 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-medium text-white mb-1">Jane Doe</h3>
                  <p className="text-sm text-zinc-400 mb-3">jane@coveritup.com</p>
                  <Button variant="secondary" className="!py-1.5 !text-xs" onClick={() => toast.info("Avatar", "Ready to upload new avatar…")}>
                    Change Avatar
                  </Button>
                </div>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">First Name</label>
                    <input type="text" defaultValue="Jane" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">Last Name</label>
                    <input type="text" defaultValue="Doe" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Email Address</label>
                  <input type="email" defaultValue="jane@coveritup.com" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                </div>
                <div className="space-y-2 pt-4 border-t border-white/5">
                  <h4 className="text-sm font-medium text-white mb-4">Security</h4>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-zinc-500" />
                    <Button variant="outline" onClick={() => toast.info("Password Reset", "Instructions sent to email.")}>
                      Change Password
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {(activeTab === "appearance" || activeTab === "billing") && (
          <div className="flex flex-col items-center justify-center p-20 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              {activeTab === "appearance" ? (
                <Palette className="w-8 h-8 text-zinc-500" />
              ) : (
                <CreditCard className="w-8 h-8 text-zinc-500" />
              )}
            </div>
            <h2 className="text-xl font-medium text-white mb-2">
              {activeTab === "appearance" ? "Appearance Settings" : "Billing & Subscription"}
            </h2>
            <p className="text-zinc-500 max-w-sm">This section is under construction for the early MVP build.</p>
          </div>
        )}
      </div>
    </div>
  );
};

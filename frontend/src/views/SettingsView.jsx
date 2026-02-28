import React, { useState, useRef, useEffect } from 'react';
import {
  Upload, User, Palette, CreditCard, Loader2, Eye, EyeOff,
  Link2, Lock, CheckCircle2, AlertCircle,
  Instagram, Youtube, Twitter, Facebook, Linkedin,
  BarChart2, Zap, Globe,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { toast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';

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
  const { user, updateProfile, uploadAvatar, setPassword, changePassword, API } = useAuth();
  const [activeTab, setActiveTab]   = useState('profile');
  const [isSaving, setIsSaving]     = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showPwForm, setShowPwForm]  = useState(false);
  const [showPw, setShowPw]          = useState({ current: false, new_: false, confirm: false });
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    firstName:     user?.firstName     || '',
    lastName:      user?.lastName      || '',
    email:         user?.email         || '',
    workspaceName: user?.workspaceName || '',
  });

  const [pwForm, setPwForm] = useState({ current: '', new_: '', confirm: '' });

  // Sync form when user changes (e.g. after avatar upload)
  useEffect(() => {
    if (user) {
      setForm({
        firstName:     user.firstName     || '',
        lastName:      user.lastName      || '',
        email:         user.email         || '',
        workspaceName: user.workspaceName || '',
      });
    }
  }, [user]);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile(form);
      toast.success('Settings Saved', 'Your profile has been updated successfully.');
    } catch (err) {
      toast.error('Save Failed', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      await uploadAvatar(file);
      toast.success('Avatar Updated', 'Your profile picture has been changed.');
    } catch (err) {
      toast.error('Upload Failed', err.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.new_ !== pwForm.confirm) {
      toast.error('Password Mismatch', 'New password and confirmation do not match.');
      return;
    }
    setIsSaving(true);
    try {
      // If user has no password yet (OAuth user), use set-password endpoint
      if (!user.password && user.authMethod === 'google') {
        await setPassword(pwForm.new_);
        toast.success('Password Set', 'You can now sign in with email & password too.');
      } else {
        await changePassword({ currentPassword: pwForm.current, newPassword: pwForm.new_ });
        toast.success('Password Changed', 'Your password has been updated.');
      }
      setPwForm({ current: '', new_: '', confirm: '' });
      setShowPwForm(false);
    } catch (err) {
      toast.error('Password Error', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const avatarSrc = user?.avatar
    ? user.avatar.startsWith('/uploads/')
      ? `${API}${user.avatar}`
      : user.avatar
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(`${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'U')}&background=d0e17a&color=000&size=200`;

  const tabs = [
    { id: 'profile',      label: 'My Profile',     icon: User },
    { id: 'integrations', label: 'Integrations',   icon: Link2 },
    { id: 'appearance',   label: 'Appearance',     icon: Palette },
    { id: 'billing',      label: 'Billing & Plans', icon: CreditCard },
  ];

  const isOAuthOnly = user?.authMethod === 'google';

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
                {isSaving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : 'Save Changes'}
              </Button>
            </div>

            <Card className="!p-8 max-w-2xl">
              {/* Avatar Section */}
              <div className="flex items-center gap-6 mb-8">
                <div
                  className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-white/10 overflow-hidden relative group cursor-pointer"
                  onClick={handleAvatarClick}
                >
                  {isUploading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  ) : (
                    <>
                      <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Upload className="w-6 h-6 text-white" />
                      </div>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
                <div>
                  <h3 className="text-xl font-medium text-white mb-1">
                    {[form.firstName, form.lastName].filter(Boolean).join(' ') || 'Your Name'}
                  </h3>
                  <p className="text-sm text-zinc-400 mb-3">{user?.email}</p>
                  <Button variant="secondary" className="!py-1.5 !text-xs" onClick={handleAvatarClick} disabled={isUploading}>
                    {isUploading ? 'Uploading...' : 'Change Avatar'}
                  </Button>
                </div>
              </div>

              {/* Profile Fields */}
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">First Name</label>
                    <input name="firstName" type="text" value={form.firstName} onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">Last Name</label>
                    <input name="lastName" type="text" value={form.lastName} onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Email Address</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Workspace Name</label>
                  <input name="workspaceName" type="text" value={form.workspaceName} onChange={handleChange}
                    placeholder="e.g. Acme Corp"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors" />
                </div>

                {/* Security / Password Section */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-white">Security</h4>
                    {isOAuthOnly && (
                      <span className="text-xs text-zinc-500 bg-white/5 px-2 py-1 rounded-full">Signed in via Google</span>
                    )}
                  </div>

                  {isOAuthOnly && !user?.hasPassword && (
                    <p className="text-xs text-zinc-400">
                      You signed up with Google. You can set a password below to also enable email &amp; password sign-in.
                    </p>
                  )}

                  <Button variant="outline" onClick={() => setShowPwForm(p => !p)}>
                    {isOAuthOnly ? 'Set a Password' : 'Change Password'}
                  </Button>

                  {showPwForm && (
                    <form onSubmit={handlePasswordSubmit} className="space-y-4 pt-2 animate-in fade-in duration-200">
                      {!isOAuthOnly && (
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-zinc-400">Current Password</label>
                          <div className="relative">
                            <input
                              type={showPw.current ? 'text' : 'password'}
                              required
                              value={pwForm.current}
                              onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))}
                              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 pr-10 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                            />
                            <button type="button" onClick={() => setShowPw(p => ({...p, current: !p.current}))} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                              {showPw.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-zinc-400">New Password</label>
                        <div className="relative">
                          <input
                            type={showPw.new_ ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={pwForm.new_}
                            onChange={e => setPwForm(p => ({ ...p, new_: e.target.value }))}
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 pr-10 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                          />
                          <button type="button" onClick={() => setShowPw(p => ({...p, new_: !p.new_}))} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                            {showPw.new_ ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-zinc-400">Confirm Password</label>
                        <div className="relative">
                          <input
                            type={showPw.confirm ? 'text' : 'password'}
                            required
                            value={pwForm.confirm}
                            onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 pr-10 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                          />
                          <button type="button" onClick={() => setShowPw(p => ({...p, confirm: !p.confirm}))} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                            {showPw.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-2">
                        <Button type="submit" disabled={isSaving}>
                          {isSaving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : isOAuthOnly ? 'Set Password' : 'Update Password'}
                        </Button>
                        <Button variant="ghost" type="button" onClick={() => setShowPwForm(false)}>Cancel</Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}

        {(activeTab === 'appearance' || activeTab === 'billing') && (
          <div className="flex flex-col items-center justify-center p-20 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              {activeTab === 'appearance' ? <Palette className="w-8 h-8 text-zinc-500" /> : <CreditCard className="w-8 h-8 text-zinc-500" />}
            </div>
            <h2 className="text-xl font-medium text-white mb-2">{tabLabel(activeTab)}</h2>
            <p className="text-zinc-500 max-w-sm">This section is currently under construction for the early MVP build.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const tabLabel = (id) => {
  if (id === 'appearance') return 'Appearance Settings';
  if (id === 'billing')    return 'Billing & Subscription';
  return '';
};


import React, { useState } from 'react';
import { Settings, Upload, Lock, User, Palette, Shield, CreditCard, Paintbrush } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { toast } from '../components/ui/Toast';

export const SettingsView = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Settings Saved", "Your configuration has been updated successfully.");
    }, 800);
  };

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'billing', label: 'Billing & Plans', icon: CreditCard },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 animate-in fade-in duration-500">
      
      {/* Settings Navigation */}
      <div className="w-full md:w-64 shrink-0 space-y-1">
        <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-4 px-4">Settings</h2>
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm ${
                activeTab === tab.id 
                  ? 'bg-white/10 text-white font-medium border border-white/5' 
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          )
        })}
      </div>

      {/* Settings Content */}
      <div className="flex-1">
        {activeTab === 'profile' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h1 className="text-3xl font-serif text-white mb-2">My Profile</h1>
                <p className="text-zinc-400 text-sm">Manage your personal information and preferences.</p>
              </div>
              <Button onClick={handleSave} disabled={isSaving} className="!px-6">
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
            
            <Card className="!p-8 max-w-2xl">
               <div className="flex items-center gap-6 mb-8">
                  <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-white/10 overflow-hidden relative group cursor-pointer">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80" alt="User" className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                       <Upload className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div>
                     <h3 className="text-xl font-medium text-white mb-1">Jane Doe</h3>
                     <p className="text-sm text-zinc-400 mb-3">jane@coveritup.com</p>
                     <Button variant="secondary" className="!py-1.5 !text-xs" onClick={() => toast.info('Avatar', 'Ready to upload new avatar...')}>Change Avatar</Button>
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
                    <Button variant="outline" onClick={() => toast.info('Password Reset', 'Password reset instructions sent to email.')}>Change Password</Button>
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

// Helper for empty states
const tabLabel = (id) => {
  if (id === 'appearance') return 'Appearance Settings';
  if (id === 'billing') return 'Billing & Subscription';
  return '';
};


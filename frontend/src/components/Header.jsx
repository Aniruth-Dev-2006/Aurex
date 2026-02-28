import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Plus, CheckCircle2, Clock } from 'lucide-react';
import { Button } from './ui/Button';
import { toast } from './ui/Toast';

export const Header = ({ setCurrentTab }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      toast.info('Searching...', `Query: "${e.target.value}"`);
      e.target.value = '';
    }
  };

  const handleNewCampaign = () => {
    if (setCurrentTab) {
      setCurrentTab('generate');
    } else {
      toast.info('New Campaign', 'Opening campaign wizard...');
    }
  };

  const notifications = [
    { id: 1, title: 'Export Complete', time: '2m ago', icon: CheckCircle2, color: 'text-[#d0e17a]' },
    { id: 2, title: 'Summer Campaign rendering', time: '15m ago', icon: Clock, color: 'text-blue-400' },
    { id: 3, title: 'New team member joined', time: '1h ago', icon: Bell, color: 'text-zinc-400' }
  ];

  return (
    <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-[#121212]/50 backdrop-blur-md z-20 shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-64 group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-[#d0e17a] transition-colors" />
          <input
            type="text"
            placeholder="Search campaigns... (Press Enter)"
            onKeyDown={handleSearch}
            className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-[#d0e17a] focus:bg-white/10 transition-all"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`text-zinc-400 hover:text-white transition-colors relative p-2 rounded-full hover:bg-white/5 ${showNotifications ? 'bg-white/10 text-white' : ''}`}
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-2 w-2 h-2 bg-[#d0e17a] rounded-full border border-[#121212] shadow-[0_0_8px_rgba(208,225,122,0.8)]"></span>
          </button>

          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center bg-white/5 text-white font-medium text-sm">
                Notifications
                <button 
                  className="text-xs text-zinc-400 hover:text-[#d0e17a] cursor-pointer"
                  onClick={() => {
                    setShowNotifications(false);
                    toast.success("Notifications Cleared", "All marked as read.");
                  }}
                >
                  Mark all as read
                </button>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {notifications.map(n => {
                  const Icon = n.icon;
                  return (
                    <div key={n.id} className="px-4 py-3 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors flex gap-3 items-start"
                      onClick={() => {
                        setShowNotifications(false);
                        toast.info("Viewing Detail", `Opening: ${n.title}`);
                      }}
                    >
                      <div className="mt-0.5"><Icon className={`w-4 h-4 ${n.color}`} /></div>
                      <div className="flex-1">
                        <p className="text-sm text-white font-medium">{n.title}</p>
                        <p className="text-xs text-zinc-500 mt-1">{n.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="px-4 py-2 text-center border-t border-white/5 hover:bg-white/5 cursor-pointer text-xs text-[#d0e17a] font-medium transition-colors">
                View All Notification History
              </div>
            </div>
          )}
        </div>

        <Button className="!py-1.5 !px-4 hover:scale-105 transition-transform" onClick={handleNewCampaign}>
          <Plus className="w-4 h-4" /> New Campaign
        </Button>
      </div>
    </header>
  );
};

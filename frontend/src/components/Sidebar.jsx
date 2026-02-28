import React, { useState, useRef, useEffect } from 'react';
import { LayoutDashboard, Wand2, Copy, MonitorSmartphone, BarChart3, Settings, Sparkles, ChevronUp, User, LogOut, Moon, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'generate', label: 'Generate Ad', icon: Wand2 },
  { id: 'variants', label: 'Variant Engine', icon: Copy },
  { id: 'adapt', label: 'Platform Adaptation', icon: MonitorSmartphone },
  { id: 'brand', label: 'Brand Lock', icon: Lock },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar = ({ currentTab, setCurrentTab, sidebarWidth = 256, setSidebarWidth }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout, API } = useAuth();

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
    : 'User';

  const avatarSrc = user?.avatar
    ? user.avatar.startsWith('/uploads/')
      ? `${API}${user.avatar}`
      : user.avatar
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=d0e17a&color=000&size=80`;

  const isDragging = useRef(false);
  const startX = useRef(0);
  const startW = useRef(256);

  const onDragStart = (e) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startW.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const delta = e.clientX - startX.current;
      const next = Math.min(400, Math.max(180, startW.current + delta));
      setSidebarWidth?.(next);
    };
    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [setSidebarWidth]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = async (action) => {
    setIsUserMenuOpen(false);
    if (action === 'logout') {
      await logout();
      navigate('/login');
    } else if (action === 'profile' || action === 'theme') {
      setCurrentTab('settings');
    }
  };

  return (
    <aside
      className="relative border-r border-white/5 bg-[#161616] flex flex-col z-20 shadow-2xl shrink-0"
      style={{ width: sidebarWidth }}
    >
      {/* Drag handle */}
      <div
        onMouseDown={onDragStart}
        className="absolute top-0 right-0 w-1 h-full z-30 cursor-col-resize group"
      >
        <div className="w-full h-full bg-transparent group-hover:bg-[#d0e17a]/30 transition-colors duration-150" />
      </div>
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-[#d0e17a] to-lime-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(208,225,122,0.2)]">
          <Sparkles className="w-4 h-4 text-black" />
        </div>
        <span className="font-serif text-xl font-medium tracking-wide text-white cursor-pointer" onClick={() => setCurrentTab('dashboard')}>Aurex</span>
      </div>
      
      <nav className="flex-1 px-3 py-4 space-y-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-[#d0e17a] text-black shadow-lg shadow-[#d0e17a]/10 font-medium' 
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-zinc-400'}`} />
              <span className="text-sm">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 pb-6 relative" ref={menuRef}>
        {isUserMenuOpen && (
          <div className="absolute bottom-full left-4 right-4 mb-2 bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl overflow-hidden py-1 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <button 
              onClick={() => handleMenuClick('profile')}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <User className="w-4 h-4" /> My Profile
            </button>
            <button 
              onClick={() => handleMenuClick('theme')}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Moon className="w-4 h-4" /> Theme (Dark)
            </button>
            <div className="h-px bg-white/5 my-1" />
            <button 
              onClick={() => handleMenuClick('logout')}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        )}
        
        <div 
          onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
          className={`flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors ${isUserMenuOpen ? 'bg-white/10' : 'hover:bg-white/5'}`}
        >
          <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 overflow-hidden shrink-0">
            <img src={avatarSrc} alt="User" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{displayName}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.email || ''}</p>
          </div>
          <ChevronUp className={`w-4 h-4 text-zinc-500 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>
    </aside>
  );
};

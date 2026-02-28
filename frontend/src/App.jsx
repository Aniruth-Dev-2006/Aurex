import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './views/DashboardView';
import { GenerateView } from './views/GenerateView';
import { VariantsView } from './views/VariantsView';
import { AdaptView } from './views/AdaptView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';
import { BrandLockView } from './views/BrandLockView';
import { LandingPage } from './views/LandingPage';
import { AuthPage } from './views/AuthPage';
import { ToastContainer } from './components/ui/Toast';

const AppLayout = () => {
  const [currentTab, setCurrentTab] = useState('generate');
  const [generatedImages, setGeneratedImages] = useState([]);
  const [lastPrompt, setLastPrompt] = useState('');
  const [adCopyResults, setAdCopyResults] = useState(null);
  const [sidebarWidth, setSidebarWidth] = useState(256);

  // Brand settings lifted here so TextEditor can access them
  const [brandSettings, setBrandSettings] = useState({
    colors: [
      { hex: '#1A1A1A', label: 'Dark' },
      { hex: '#FFFFFF', label: 'Light' },
      { hex: '#D0E17A', label: 'Accent' },
    ],
    font: 'Barlow',
    mood: 'bold and modern',
    logoText: 'AUREX',
  });

  const renderView = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardView />;
      case 'generate': return (
        <GenerateView
          brandSettings={brandSettings}
          onGenerate={(images, prompt, adCopies) => {
          if (images) setGeneratedImages(images);
          if (prompt) setLastPrompt(prompt);
          if (adCopies) setAdCopyResults(adCopies);
          setCurrentTab('variants');
        }} />
      );
      case 'variants': return (
        <VariantsView
          generatedImages={generatedImages}
          productDescription={lastPrompt}
          brandSettings={brandSettings}
          adCopyResults={adCopyResults}
        />
      );
      case 'adapt': return <AdaptView generatedImages={generatedImages} brandSettings={brandSettings} />;
      case 'analytics': return <AnalyticsView />;
      case 'brand': return <BrandLockView brandSettings={brandSettings} onBrandChange={setBrandSettings} />;
      case 'settings': return <SettingsView />;
      default: return <GenerateView />;
    }
  };

  return (
    <div className="flex h-screen bg-[#121212] text-zinc-100 font-sans overflow-hidden selection:bg-[#d0e17a] selection:text-black">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} sidebarWidth={sidebarWidth} setSidebarWidth={setSidebarWidth} />

      <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-[#121212] via-[#161616] to-[#111111]">
        {/* Subtle Background Effects */}
        <div className="absolute inset-0 bg-[#121212] opacity-5 pointer-events-none"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#d0e17a]/5 rounded-full blur-[120px] pointer-events-none"></div>

        {currentTab === 'generate' && <Header setCurrentTab={setCurrentTab} />}

        <div className={`flex-1 overflow-y-auto z-10 custom-scrollbar relative ${currentTab === 'variants' || currentTab === 'adapt' ? 'p-0' : 'p-8'}`}>
          {renderView()}
        </div>
      </main>
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/app/*" element={<AppLayout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #333;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #444;
        }
        
        .animate-in {
          animation: animate-in 0.5s ease-out forwards;
        }
        @keyframes animate-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}} />
    </BrowserRouter>
  );
}


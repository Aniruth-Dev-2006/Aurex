import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Layers, Wand2, BarChart3, Lock } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#111] overflow-hidden relative font-sans text-zinc-100 pb-24">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-[#d0e17a]/10 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-[#c2d65f]/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[60vw] h-[20vw] bg-white/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#d0e17a] to-lime-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(208,225,122,0.2)]">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-wide text-white">Aurex</span>
        </div>
        <div className="flex items-center gap-6">
          <button className="text-sm font-medium text-zinc-400 hover:text-white transition-colors" onClick={() => navigate('/login')}>Sign In</button>
          <Button onClick={() => navigate('/signup')} className="!px-6 shadow-[0_0_20px_rgba(208,225,122,0.2)]">
            Get Started <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-32 pb-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8">
          <Sparkles className="w-4 h-4 text-[#d0e17a]" />
          <span className="text-xs font-medium tracking-wide uppercase text-zinc-300">Agentic Marketing Platform</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-serif font-bold text-white mb-8 leading-[1.1] tracking-tight">
          Create campaigns <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d0e17a] to-lime-500 italic font-medium">at the speed of thought.</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-zinc-400 max-w-3xl mb-12 leading-relaxed">
          The ultimate AI-native workspace for generating, adapting, and publishing brand-locked advertising creatives in seconds.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Button onClick={() => navigate('/signup')} className="!px-10 !py-4 !text-lg shadow-[0_0_30px_rgba(208,225,122,0.3)] hover:scale-105 transition-transform duration-300">
            Start Generating Free
          </Button>
          <button onClick={() => navigate('/login')} className="px-10 py-4 rounded-full font-medium border border-white/20 hover:bg-white/5 transition-all text-white flex items-center gap-2">
             Book a Demo
          </button>
        </div>
      </main>

      {/* Glassmorphic Feature Showcase */}
      <section className="relative z-10 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Wand2, title: 'Variant Engine', desc: '1 prompt generates 4 distinct psychological marketing angles instantly.' },
            { icon: Lock, title: 'Brand Style Lock', desc: 'Guarantees your precise colors, fonts, and logos across all AI outputs.' },
            { icon: Layers, title: 'Smart Adaptation', desc: 'Auto-crops and reframes perfect assets for IG, YouTube, and TikTok.' },
            { icon: BarChart3, title: 'Predictive Analytics', desc: 'Evaluates creative quality before you spend a dime on ad networks.' }
          ].map((feature, i) => (
            <div key={i} className="bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 hover:bg-white/10 transition-colors group">
              <div className="w-12 h-12 bg-black/50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-white/5">
                <feature.icon className="w-6 h-6 text-[#d0e17a]" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Break / Teaser Image */}
      <div className="mt-32 max-w-6xl mx-auto px-8 relative z-10">
         <div className="relative aspect-[21/9] rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl group">
            <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent z-10"></div>
            <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564" className="w-full h-full object-cover opacity-60 mix-blend-luminosity group-hover:scale-105 transition-transform duration-1000" alt="Dashboard Preview" />
            <div className="absolute bottom-12 left-12 z-20">
               <h2 className="text-4xl font-serif font-bold text-white mb-2">Designed for Scale</h2>
               <p className="text-zinc-400 text-lg">Stop managing files. Start scaling ideas.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

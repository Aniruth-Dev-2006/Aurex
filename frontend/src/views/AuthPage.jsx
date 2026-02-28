import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { toast } from '../components/ui/Toast';

export const AuthPage = ({ mode = 'login' }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const isLogin = mode === 'login';

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success(isLogin ? "Welcome back" : "Account Created", "Redirecting to your workspace...");
      navigate('/app');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#111] flex relative overflow-hidden font-sans text-white">
      {/* Background Decor */}
      <div className="absolute top-1/4 -right-1/4 w-[50vw] h-[50vw] bg-[#d0e17a]/5 rounded-full blur-[150px] pointer-events-none"></div>
      
      {/* Left Pattern/Image side */}
      <div className="hidden lg:flex w-1/2 bg-zinc-900 border-r border-white/5 relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <img
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&q=80"
            alt="Abstract"
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30"
        />
        <div className="relative z-10 max-w-md p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gradient-to-br from-[#d0e17a] to-lime-600 rounded-2xl flex items-center justify-center shadow-lg mb-8">
                <Sparkles className="w-8 h-8 text-black" />
            </div>
            <h2 className="text-4xl font-serif font-bold mb-4">Unleash your creative potential.</h2>
            <p className="text-zinc-400">Join top marketing teams using Aurex to scale their ad production infinitely.</p>
        </div>
      </div>

      {/* Right Form side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-3xl rounded-[2.5rem] p-10 shadow-2xl">
          
          <button type="button" onClick={() => navigate('/')} className="text-zinc-500 hover:text-white mb-8 text-sm flex items-center gap-1 transition-colors">
            ← Back to home
          </button>

          <h1 className="text-3xl font-serif font-bold text-white mb-2">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="text-zinc-400 text-sm mb-8">
            {isLogin ? 'Enter your details to access your workspace.' : 'Start generating high-converting campaigns instantly.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-300">Workspace Name</label>
                <input
                  type="text"
                  placeholder="e.g. Acme Corp"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Email address</label>
              <input
                type="email"
                required
                defaultValue="user@example.com"
                placeholder="name@company.com"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs font-medium text-zinc-300">Password</label>
                {isLogin && <button type="button" onClick={() => toast.info("Reset Link Sent", "Check your email inbox.")} className="text-xs text-[#d0e17a] hover:underline">Forgot password?</button>}
              </div>
              <input
                type="password"
                required
                defaultValue="password123"
                placeholder="••••••••"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full justify-center !py-3 !mt-8 shadow-lg">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isLogin ? (isLoading ? 'Signing In...' : 'Sign In') : (isLoading ? 'Creating...' : 'Create Workspace')} 
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-zinc-400">
            {isLogin ? (
              <>Don't have an account? <button type="button" onClick={() => navigate('/signup')} className="text-white hover:text-[#d0e17a] font-medium transition-colors">Sign up</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => navigate('/login')} className="text-white hover:text-[#d0e17a] font-medium transition-colors">Log in</button></>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

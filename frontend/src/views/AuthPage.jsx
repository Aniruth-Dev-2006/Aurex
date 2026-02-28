import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { toast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';

// Simple Google logo SVG
const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

export const AuthPage = ({ mode = 'login' }) => {
  const navigate   = useNavigate();
  const { login, signup, loginWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const isLogin = mode === 'login';

  const [form, setForm] = useState({
    firstName:     '',
    lastName:      '',
    email:         '',
    password:      '',
    workspaceName: '',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isLogin) {
        await login({ email: form.email, password: form.password });
        toast.success('Welcome back', 'Redirecting to your workspace...');
      } else {
        await signup({
          firstName:     form.firstName,
          lastName:      form.lastName,
          email:         form.email,
          password:      form.password,
          workspaceName: form.workspaceName,
        });
        toast.success('Account Created', 'Redirecting to your workspace...');
      }
      navigate('/app');
    } catch (err) {
      toast.error('Authentication Failed', err.message);
    } finally {
      setIsLoading(false);
    }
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

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm text-white transition-colors mb-6"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-zinc-500">or continue with email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-300">First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="Jane"
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-300">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-300">Workspace Name</label>
                  <input
                    type="text"
                    name="workspaceName"
                    value={form.workspaceName}
                    onChange={handleChange}
                    placeholder="e.g. Acme Corp"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Email address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#d0e17a] transition-colors"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs font-medium text-zinc-300">Password</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => toast.info('Reset Link Sent', 'Check your email inbox.')}
                    className="text-xs text-[#d0e17a] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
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


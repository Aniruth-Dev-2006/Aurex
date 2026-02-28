import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (e) => {
      const newToast = { id: Date.now(), ...e.detail };
      setToasts((current) => [...current, newToast]);
      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.id !== newToast.id));
      }, 3000);
    };

    window.addEventListener('add-toast', handleToast);
    return () => window.removeEventListener('add-toast', handleToast);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="animate-in slide-in-from-right-8 fade-in duration-300">
          <div className="bg-[#1e1e1e] border border-white/10 shadow-2xl rounded-xl p-4 flex items-center gap-3 min-w-[300px]">
             {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#d0e17a]" />}
             {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
             {toast.type === 'info' && <Info className="w-5 h-5 text-blue-400" />}
             <div>
               <p className="text-sm font-medium text-white">{toast.title}</p>
               {toast.message && <p className="text-xs text-zinc-400 mt-0.5">{toast.message}</p>}
             </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const toast = {
  success: (title, message) => window.dispatchEvent(new CustomEvent('add-toast', { detail: { type: 'success', title, message } })),
  error: (title, message) => window.dispatchEvent(new CustomEvent('add-toast', { detail: { type: 'error', title, message } })),
  info: (title, message) => window.dispatchEvent(new CustomEvent('add-toast', { detail: { type: 'info', title, message } })),
};

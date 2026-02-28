import React from 'react';

export const Card = ({ children, className = '' }) => (
  <div className={`bg-[#1e1e1e]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

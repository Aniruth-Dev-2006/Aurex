import React from 'react';

export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-200 text-sm";
  const variants = {
    primary: "bg-[#d0e17a] text-black hover:bg-[#c2d65f]",
    secondary: "bg-white/10 text-white hover:bg-white/20",
    ghost: "text-zinc-400 hover:text-white hover:bg-white/5",
    outline: "border border-white/10 text-white hover:bg-white/5"
  };
  
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

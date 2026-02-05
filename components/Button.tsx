
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  className = '', 
  ...props 
}) => {
  const variants = {
    primary: 'bg-[#fdfcf0] text-[#8e9af5] border-2 border-[#fdfcf0] hover:bg-white hover:scale-105 shadow-[4px_4px_0px_#2b3a67]',
    secondary: 'bg-[#2b3a67] text-[#fdfcf0] border-2 border-[#2b3a67] hover:bg-[#3a4b7c] shadow-[4px_4px_0px_#fdfcf0]',
    danger: 'bg-rose-500 text-white border-2 border-rose-700 shadow-[4px_4px_0px_#2b3a67]',
    outline: 'border-2 border-[#fdfcf0] text-[#fdfcf0] hover:bg-[#fdfcf0]/10',
    ghost: 'text-[#fdfcf0] hover:bg-[#fdfcf0]/10'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-bold uppercase tracking-wider',
    md: 'px-5 py-2.5 text-sm font-black uppercase tracking-widest',
    lg: 'px-8 py-3.5 text-lg font-black uppercase tracking-widest'
  };

  return (
    <button 
      disabled={loading || props.disabled}
      className={`rounded-full font-bungee transition-all duration-150 flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <i className="fas fa-spinner animate-spin"></i>}
      {children}
    </button>
  );
};

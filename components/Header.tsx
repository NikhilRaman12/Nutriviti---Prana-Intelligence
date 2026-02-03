
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full max-w-6xl px-8 py-8 flex flex-col md:flex-row items-center justify-between z-50 gap-6">
      <div className="flex flex-col items-center md:items-start shrink-0">
        <h1 className="serif text-3xl font-bold tracking-tight text-[#1A1D1D]">Nutriviti-Prana</h1>
        <p className="text-[9px] uppercase tracking-[0.5em] font-bold text-sage-light text-center md:text-left">Intelligence Hub</p>
      </div>
      
      <div className="flex-1 flex flex-col items-center text-center px-4">
         <p className="font-semibold text-base md:text-xl tracking-tight text-[#1A1D1D]/90 max-w-2xl">
            Human Performance Intelligence for Food, Breath, and Mind
         </p>
         <p className="text-[10px] uppercase tracking-[0.2em] text-[#4A614C] mt-2 font-bold opacity-60">
            Food + Breath + Mind → Sustainable Human Performance
         </p>
      </div>
      
      <div className="hidden lg:flex items-center gap-6 shrink-0">
        <div className="flex flex-col text-right">
          <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Protocol</span>
          <span className="text-xs font-bold text-[#4A614C] flex items-center gap-2 justify-end">
             Gemini-3 Native
             <span className="w-1.5 h-1.5 rounded-full bg-[#4A614C]/40"></span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;

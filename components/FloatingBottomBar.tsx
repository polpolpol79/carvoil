
import React from 'react';
import { Shield, FileText, Accessibility, Truck, Mail, MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../store.config';

interface FloatingBottomBarProps {
  darkMode: boolean;
  onOpenInfo: (type: string) => void;
}

export const FloatingBottomBar: React.FC<FloatingBottomBarProps> = ({ darkMode, onOpenInfo }) => {
  const navItems = [
    { id: 'terms', label: 'תקנון', icon: <FileText className="w-5 h-5" /> },
    { id: 'privacy', label: 'פרטיות', icon: <Shield className="w-5 h-5" /> },
    { id: 'shipping', label: 'משלוחים', icon: <Truck className="w-5 h-5" /> },
    { id: 'accessibility', label: 'נגישות', icon: <Accessibility className="w-5 h-5" /> },
    { 
      id: 'whatsapp', 
      label: 'WhatsApp', 
      icon: <MessageCircle className="w-5 h-5 text-green-500" />, 
      isExternal: true, 
      link: 'https://wa.me/972553087708' 
    },
  ];

  return (
    <div className="relative z-[150] px-4 py-16 lg:py-32 flex justify-center w-full overflow-hidden">
      <div className={`flex items-center justify-center gap-2 lg:gap-4 p-2.5 lg:p-4 rounded-[2.5rem] lg:rounded-[4rem] hyper-glass border-white/10 shadow-3xl transition-all duration-700 w-full max-w-[96%] lg:max-w-fit hover:border-orange-600/30`}>
        
        <a 
          href={`mailto:${STORE_CONFIG.email.support}`}
          className="flex items-center gap-4 lg:gap-6 px-6 lg:px-12 py-4 lg:py-6 bg-orange-600 text-black rounded-2xl lg:rounded-[2rem] hover:scale-105 active:scale-95 transition-all group shadow-xl shadow-orange-600/20 shrink-0"
        >
          <div className="flex flex-col items-end">
            <div className="text-[12px] lg:text-[14px] font-black italic tracking-tighter leading-none">{STORE_CONFIG.name}●</div>
            <div className="text-[8px] lg:text-[9px] font-black uppercase opacity-60 tracking-widest">CORE_SUPPORT</div>
          </div>
          <Mail className="w-5 h-5 lg:w-7 lg:h-7" />
        </a>

        <div className="w-px h-10 lg:h-16 bg-white/10 mx-2 lg:mx-8 shrink-0" />

        <div className="flex items-center justify-around flex-1 lg:flex-none lg:gap-4">
          {navItems.map((item) => {
            const content = (
              <>
                <div className={`${item.id === 'whatsapp' ? 'opacity-100' : 'text-orange-600 opacity-70 lg:opacity-40 group-hover:opacity-100'} group-hover:scale-125 transition-all duration-500`}>
                  {item.icon}
                </div>
                <span className="text-[10px] lg:text-[12px] font-black uppercase tracking-tight lg:tracking-[0.2em] opacity-60 lg:opacity-20 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {item.label}
                </span>
              </>
            );

            const commonClasses = "flex flex-col items-center gap-2 lg:gap-3 px-3 lg:px-8 py-3 rounded-2xl lg:rounded-[2rem] hover:bg-white/10 transition-all group min-w-[60px] lg:min-w-[100px]";

            if (item.isExternal) {
              return (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={commonClasses}
                >
                  {content}
                </a>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => onOpenInfo(item.id)}
                className={commonClasses}
              >
                {content}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Mic, Scissors, PhoneCall, Globe, BookOpen, Clock, LayoutGrid, CheckCircle } from 'lucide-react';
import { translations } from '../data/translations';

export default function Header({ 
  lang, 
  setLang, 
  onOpenVoiceModal, 
  activeTab, 
  setActiveTab,
  stats
}) {
  const t = translations[lang] || translations.en;

  const navItems = [
    { id: 'overview', labelEn: 'Overview', labelTa: 'முகப்பு', icon: LayoutGrid },
    { id: 'orders', labelEn: 'Orders', labelTa: 'ஆர்டர்கள்', icon: Clock, badge: stats?.activeOrders },
    { id: 'measurements', labelEn: 'Anatomy', labelTa: 'அளவுகள்', icon: BookOpen },
    { id: 'customers', labelEn: 'Customers', labelTa: 'வாடிக்கையாளர்', icon: PhoneCall },
    { id: 'rates', labelEn: 'Rates', labelTa: 'கட்டணம்', icon: Scissors }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F4F0EC]/90 backdrop-blur-md border-b border-[#E5DCD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Brand Logo & Name */}
          <div 
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 cursor-pointer select-none shrink-0"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border border-[#D7CDC5] shadow-xs flex items-center justify-center overflow-hidden p-1">
              <img 
                src="/thaiyalpathivu-logo.jpg" 
                alt="ThaiyalPathivu Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-[#252122] tracking-tight">
                  ThaiyalPathivu
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EAE4DC] text-[#252122] rounded-full border border-[#D7CDC5] font-['Anek_Tamil']">
                  தையல் பதிவு
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] text-[#78716C] font-semibold">
                  Wispr Flow Voice AI • Live
                </span>
              </div>
            </div>
          </div>

          {/* Center: Jamie Windell Floating Segmented Control */}
          <nav className="hidden md:flex items-center bg-[#E8E2D9] p-1.5 rounded-full border border-[#D7CDC5]/80 shadow-inner">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#252122] text-white shadow-sm'
                      : 'text-[#6B6661] hover:text-[#252122] hover:bg-white/40'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C89447]' : 'text-[#8A827A]'}`} />
                  <span>{lang === 'ta' ? item.labelTa : item.labelEn}</span>
                  {item.badge !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                      isActive ? 'bg-[#C89447] text-[#1C191A]' : 'bg-[#D7CDC5] text-[#252122]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right side: Language Switcher + Wispr Voice Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#252122] bg-white hover:bg-[#FAF8F5] rounded-full border border-[#D7CDC5] transition shadow-2xs cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#C89447]" />
              <span>{lang === 'ta' ? 'English' : 'தமிழ்'}</span>
            </button>

            {/* Dictate Button matching Image 2 */}
            <button
              onClick={onOpenVoiceModal}
              className="flex items-center gap-2.5 px-3.5 py-1.5 bg-[#252122] hover:bg-[#322C2D] text-white rounded-full font-bold text-xs shadow-md transition transform active:scale-95 cursor-pointer border border-[#3E383A]"
            >
              <div className="w-7 h-7 rounded-full bg-[#C89447] flex items-center justify-center text-[#1C191A] shrink-0">
                <Mic className="w-4 h-4 text-[#1C191A]" />
              </div>
              <div className="text-left hidden sm:block pr-1">
                <span className="text-[9px] block font-black text-[#C89447] uppercase tracking-wider leading-none">
                  WISPR VOICE
                </span>
                <span className="text-xs font-bold text-white whitespace-nowrap leading-tight">
                  {lang === 'ta' ? 'குரல் வழி பதிவு' : 'Dictate Order / Measure'}
                </span>
              </div>
            </button>

          </div>
        </div>

        {/* Mobile Navigation Segmented Pills */}
        <div className="md:hidden flex space-x-1.5 border-t border-[#E5DCD3] py-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#252122] text-white shadow-2xs'
                    : 'text-[#6B6661] bg-white/60 border border-[#D7CDC5]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C89447]' : 'text-[#8A827A]'}`} />
                <span>{lang === 'ta' ? item.labelTa : item.labelEn}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
}

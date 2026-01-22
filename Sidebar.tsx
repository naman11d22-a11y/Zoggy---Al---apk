
import React from 'react';
import { AppView } from '../types';
import { Icons } from '../constants';
import AlienAvatar from './AlienAvatar';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isOpen, onClose }) => {
  const navItems = [
    { id: AppView.CHAT, label: 'Zoggy Chat', icon: <Icons.Chat /> },
    { id: AppView.BUDDY, label: 'Buddy Mode', icon: <Icons.Buddy /> },
    { id: AppView.ENGLISH_TEACHER, label: 'Emma Tutor', icon: <Icons.Teacher /> },
    { id: AppView.QUIZ, label: 'Space Quiz', icon: <Icons.Quiz /> },
    { id: AppView.HUB, label: 'Study Station', icon: <Icons.Hub /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] md:hidden" 
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`
        fixed md:sticky top-0 left-0 h-screen z-[101] 
        w-[80%] md:w-72 bg-gray-950 border-r border-yellow-500/20 
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlienAvatar size="w-10 h-10" />
            <h1 className="text-xl font-black text-yellow-500 tracking-tighter text-glow-yellow">
              ZOGGY AI
            </h1>
          </div>
          <button onClick={onClose} className="md:hidden text-yellow-500">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-3 py-4 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                onClose();
              }}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                currentView === item.id
                  ? 'bg-yellow-500 text-black shadow-[0_0_15px_rgba(253,185,49,0.4)]'
                  : 'text-yellow-500/60 hover:text-yellow-500 hover:bg-yellow-500/10'
              }`}
            >
              <div className={`${currentView === item.id ? 'text-black' : 'text-yellow-500'}`}>
                {item.icon}
              </div>
              <span className="font-bold uppercase text-xs tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="p-5 bg-gradient-to-br from-indigo-900 to-black rounded-3xl border border-yellow-500/30 shine-yellow">
            <p className="text-xs font-bold text-yellow-500 mb-2 uppercase tracking-widest">Galactic Pro</p>
            <p className="text-[10px] text-yellow-50/70 leading-relaxed">Upgrade your brain with Zoggy's neural space network.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
